import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import { Platform } from 'react-native';
import {
  Product,
  PublicProfileCard,
  PrivateProfileData,
} from '../types';
import { apiService } from '../services/api';
import { isDemoModeActive } from '../config/api';

export interface CartItem {
  product: Product;
  quantity: number;
  variant?: string;
}

export type UserRole = 'buyer' | 'artisan' | 'archivist';

export interface UserAccount {
  id?: number;
  isAuthenticated: boolean;
  name: string;
  email: string;
  role: UserRole;
  city: string;
  preferredLanguage: string;
  artisanGuildId?: number;
  isSeeded?: boolean;
}

export interface OrderRecord {
  orderId: string;
  timestamp: string;
  recipientName: string;
  shippingAddress: string;
  cityPincode: string;
  paymentMethod: string;
  items: CartItem[];
  total: number;
  status: 'Confirmed · Guild Dispatch' | 'Delivered · GI Verified';
}

interface SessionVault {
  activeProfileId: number | null;
  tokens: Record<number, string>;
}

const VAULT_STORAGE_KEY = 'kalasetu_session_vault_v1';

function readSessionVault(): SessionVault {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(VAULT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          activeProfileId: typeof parsed.activeProfileId === 'number' ? parsed.activeProfileId : null,
          tokens: parsed.tokens && typeof parsed.tokens === 'object' ? parsed.tokens : {},
        };
      }
    } catch {
      // Ignore storage corruption
    }
  }
  return { activeProfileId: null, tokens: {} };
}

function writeSessionVault(vault: SessionVault): void {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(vault));
    } catch {
      // Ignore quota errors
    }
  }
}

interface CartContextType {
  cart: CartItem[];
  wishlistIds: number[];
  addToCart: (product: Product, quantity?: number, variant?: string) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: number) => void;
  isWishlisted: (productId: number) => boolean;
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  orders: OrderRecord[];
  recordOrder: (order: OrderRecord) => void;
  user: UserAccount;
  profiles: PublicProfileCard[];
  unlockedProfileIds: number[];
  profileSwitching: boolean;
  preferredLanguage: string;
  setPreferredLanguage: (langCode: string) => void;
  switchProfile: (profileId: number) => Promise<{ ok: boolean; needsPassword?: boolean; error?: string }>;
  loginUser: (email: string, nameOrPassword?: string, role?: UserRole, passwordOverride?: string) => Promise<{ ok: boolean; error?: string }>;
  registerUser: (
    name: string,
    email: string,
    city: string,
    role: UserRole,
    password?: string
  ) => Promise<{ ok: boolean; error?: string }>;
  logoutUser: (profileId?: number) => Promise<void>;
  deleteProfile: (profileId: number) => Promise<{ ok: boolean; error?: string }>;
  switchRole: (role: UserRole) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  refreshProfiles: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const GUEST_USER: UserAccount = {
  isAuthenticated: false,
  name: 'Guest Visitor',
  email: '',
  role: 'buyer',
  city: 'India',
  preferredLanguage: 'en',
};

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [preferredLanguage, setPreferredLanguageState] = useState<string>('en');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const [profiles, setProfiles] = useState<PublicProfileCard[]>([]);
  const [vault, setVault] = useState<SessionVault>(() => readSessionVault());
  const [profileSwitching, setProfileSwitching] = useState<boolean>(false);

  const [user, setUser] = useState<UserAccount>({
    id: 1,
    isAuthenticated: true,
    name: 'Ananya Sharma',
    email: 'ananya.sharma@kalasetu.in',
    role: 'buyer',
    city: 'Bengaluru, Karnataka',
    preferredLanguage: 'en',
    artisanGuildId: undefined,
    isSeeded: true,
  });

  // Track hydration so syncing doesn't overwrite server state during initial load/switch
  const suppressSyncRef = useRef<boolean>(false);

  const applyPrivateProfile = (prof: PrivateProfileData) => {
    suppressSyncRef.current = true;
    setUser({
      id: prof.id,
      isAuthenticated: true,
      name: prof.name,
      email: prof.email,
      role: prof.role,
      city: prof.city,
      preferredLanguage: prof.preferred_language || 'en',
      artisanGuildId: prof.artisan_guild_id ?? (prof.role === 'artisan' ? 1 : undefined),
      isSeeded: Boolean(prof.is_seeded),
    });
    setWishlistIds(Array.isArray(prof.wishlist_ids) ? prof.wishlist_ids : []);
    setCart(Array.isArray(prof.cart_items) ? (prof.cart_items as CartItem[]) : []);
    setOrders(Array.isArray(prof.orders) ? (prof.orders as OrderRecord[]) : []);
    setPreferredLanguageState(prof.preferred_language || 'en');
    setTimeout(() => {
      suppressSyncRef.current = false;
    }, 60);
  };

  const refreshProfiles = async () => {
    if (isDemoModeActive()) return;
    try {
      const list = await apiService.getPublicProfiles();
      setProfiles(list);
    } catch {
      // Backend might be offline in standalone preview
    }
  };

  // Bootstrap multi-profile session state on mount / page refresh
  useEffect(() => {
    let mounted = true;
    const bootstrap = async () => {
      if (isDemoModeActive()) {
        setWishlistIds([1, 37, 73, 145]);
        return;
      }
      try {
        const list = await apiService.getPublicProfiles();
        if (!mounted) return;
        setProfiles(list);

        const stored = readSessionVault();
        const activeId = stored.activeProfileId;
        const activeToken = activeId ? stored.tokens[activeId] : undefined;

        if (activeId && activeToken) {
          try {
            const me = await apiService.getActiveProfile(activeToken);
            if (mounted) {
              applyPrivateProfile(me);
              return;
            }
          } catch {
            // Token expired/invalid; remove stale token
            const nextTokens = { ...stored.tokens };
            delete nextTokens[activeId];
            const cleaned: SessionVault = { activeProfileId: null, tokens: nextTokens };
            writeSessionVault(cleaned);
            if (mounted) setVault(cleaned);
          }
        }

        // First-visit experience: authenticate default seeded Buyer persona #1
        const defaultProfile = list.find((p) => p.is_seeded && p.role === 'buyer') || list.find((p) => p.is_seeded);
        if (defaultProfile && stored.activeProfileId === null && Object.keys(stored.tokens).length === 0) {
          const auth = await apiService.unlockDemoProfile(defaultProfile.id);
          if (!mounted) return;
          const nextVault: SessionVault = {
            activeProfileId: auth.profile.id,
            tokens: { ...stored.tokens, [auth.profile.id]: auth.token },
          };
          writeSessionVault(nextVault);
          setVault(nextVault);
          applyPrivateProfile(auth.profile);
        } else if (stored.activeProfileId === null) {
          // User explicitly signed out of all profiles before refresh
          setUser(GUEST_USER);
          setWishlistIds([]);
          setCart([]);
          setOrders([]);
        }
      } catch {
        // Fallback offline snapshot
        if (mounted) setWishlistIds([1, 37, 73, 145]);
      }
    };
    bootstrap();
    return () => {
      mounted = false;
    };
  }, []);

  // Persist active user's isolated state back to SQLite cleanly (debounced)
  useEffect(() => {
    if (suppressSyncRef.current || isDemoModeActive()) return;
    if (!user.isAuthenticated || !user.id) return;
    const token = vault.tokens[user.id];
    if (!token) return;

    const timer = setTimeout(() => {
      apiService
        .updateProfileState(token, {
          wishlist_ids: wishlistIds,
          cart_items: cart,
          orders,
          preferred_language: preferredLanguage,
        })
        .catch(() => {
          // Ignore background sync failures if server temporarily unreachable
        });
    }, 280);

    return () => clearTimeout(timer);
  }, [wishlistIds, cart, orders, preferredLanguage, user.id, user.isAuthenticated]);

  const addToCart = (product: Product, quantity = 1, variant?: string) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.variant === variant
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      }
      return [...prev, { product, quantity, variant }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: number) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: number) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const isWishlisted = (productId: number) => wishlistIds.includes(productId);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const cartSubtotal = cart.reduce(
    (total, item) => total + item.product.suggested_price * item.quantity,
    0
  );

  const recordOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
  };

  const setPreferredLanguage = (langCode: string) => {
    setPreferredLanguageState(langCode);
    setUser((prev) => ({ ...prev, preferredLanguage: langCode }));
  };

  const switchProfile = async (
    profileId: number
  ): Promise<{ ok: boolean; needsPassword?: boolean; error?: string }> => {
    if (isDemoModeActive()) {
      const target = profiles.find((p) => p.id === profileId);
      if (target) {
        setUser({
          id: target.id,
          isAuthenticated: true,
          name: target.name,
          email: '',
          role: target.role,
          city: target.city,
          preferredLanguage: target.preferred_language,
        });
        return { ok: true };
      }
      return { ok: false, error: 'Profile unavailable in offline demo mode.' };
    }

    setProfileSwitching(true);
    try {
      const existingToken = vault.tokens[profileId];
      if (existingToken) {
        try {
          const me = await apiService.getActiveProfile(existingToken);
          const nextVault: SessionVault = { ...vault, activeProfileId: profileId };
          writeSessionVault(nextVault);
          setVault(nextVault);
          applyPrivateProfile(me);
          return { ok: true };
        } catch {
          // Stale token; remove and continue
          const cleanedTokens = { ...vault.tokens };
          delete cleanedTokens[profileId];
          setVault({ ...vault, tokens: cleanedTokens });
        }
      }

      const targetCard = profiles.find((p) => p.id === profileId);
      if (targetCard?.is_seeded) {
        const auth = await apiService.unlockDemoProfile(profileId);
        const nextVault: SessionVault = {
          activeProfileId: auth.profile.id,
          tokens: { ...vault.tokens, [auth.profile.id]: auth.token },
        };
        writeSessionVault(nextVault);
        setVault(nextVault);
        applyPrivateProfile(auth.profile);
        return { ok: true };
      }

      return {
        ok: false,
        needsPassword: true,
        error: 'Password required to unlock this profile.',
      };
    } catch (err: any) {
      return { ok: false, error: err?.message || 'Failed to switch profile.' };
    } finally {
      setProfileSwitching(false);
    }
  };

  const loginUser = async (
    email: string,
    nameOrPassword?: string,
    role: UserRole = 'buyer',
    passwordOverride?: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const pwd = passwordOverride ?? nameOrPassword ?? '';
    if (isDemoModeActive() || !pwd) {
      setUser({
        isAuthenticated: true,
        name: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        email,
        role,
        city: role === 'artisan' ? 'Varanasi, Uttar Pradesh' : 'New Delhi, India',
        preferredLanguage: 'en',
        artisanGuildId: role === 'artisan' ? 1 : undefined,
      });
      return { ok: true };
    }

    setProfileSwitching(true);
    try {
      const auth = await apiService.loginProfile(email, pwd);
      const nextVault: SessionVault = {
        activeProfileId: auth.profile.id,
        tokens: { ...vault.tokens, [auth.profile.id]: auth.token },
      };
      writeSessionVault(nextVault);
      setVault(nextVault);
      applyPrivateProfile(auth.profile);
      await refreshProfiles();
      return { ok: true };
    } catch (err: any) {
      return { ok: false, error: err?.message || 'Invalid credentials.' };
    } finally {
      setProfileSwitching(false);
    }
  };

  const registerUser = async (
    name: string,
    email: string,
    city: string,
    role: UserRole,
    password: string = 'kalasetu123'
  ): Promise<{ ok: boolean; error?: string }> => {
    if (isDemoModeActive()) {
      setUser({
        isAuthenticated: true,
        name,
        email,
        role,
        city,
        preferredLanguage: 'en',
        artisanGuildId: role === 'artisan' ? 1 : undefined,
      });
      return { ok: true };
    }

    setProfileSwitching(true);
    try {
      const auth = await apiService.registerProfile({
        name,
        email,
        password,
        city,
        role,
        preferred_language: preferredLanguage || 'en',
      });
      const nextVault: SessionVault = {
        activeProfileId: auth.profile.id,
        tokens: { ...vault.tokens, [auth.profile.id]: auth.token },
      };
      writeSessionVault(nextVault);
      setVault(nextVault);
      applyPrivateProfile(auth.profile);
      await refreshProfiles();
      return { ok: true };
    } catch (err: any) {
      return { ok: false, error: err?.message || 'Registration failed.' };
    } finally {
      setProfileSwitching(false);
    }
  };

  const logoutUser = async (targetProfileId?: number): Promise<void> => {
    const pid = targetProfileId ?? user.id;
    const token = pid ? vault.tokens[pid] : undefined;
    if (token && !isDemoModeActive()) {
      await apiService.logoutProfile(token);
    }

    const nextTokens = { ...vault.tokens };
    if (pid) delete nextTokens[pid];

    // If signing out of a secondary profile, keep active user intact
    if (targetProfileId && targetProfileId !== user.id) {
      const nextVault: SessionVault = { ...vault, tokens: nextTokens };
      writeSessionVault(nextVault);
      setVault(nextVault);
      return;
    }

    const remainingIds = Object.keys(nextTokens).map(Number);
    if (remainingIds.length > 0) {
      const fallbackId = remainingIds[0];
      try {
        const me = await apiService.getActiveProfile(nextTokens[fallbackId]);
        const nextVault: SessionVault = { activeProfileId: fallbackId, tokens: nextTokens };
        writeSessionVault(nextVault);
        setVault(nextVault);
        applyPrivateProfile(me);
        return;
      } catch {
        // Fall through to guest state
      }
    }

    const clearedVault: SessionVault = { activeProfileId: null, tokens: nextTokens };
    writeSessionVault(clearedVault);
    setVault(clearedVault);
    suppressSyncRef.current = true;
    setUser(GUEST_USER);
    setWishlistIds([]);
    setCart([]);
    setOrders([]);
    setTimeout(() => {
      suppressSyncRef.current = false;
    }, 50);
  };

  const deleteProfile = async (profileId: number): Promise<{ ok: boolean; error?: string }> => {
    const token = vault.tokens[profileId];
    if (!token) {
      return { ok: false, error: 'You must be signed into a profile to remove it.' };
    }
    setProfileSwitching(true);
    try {
      await apiService.deleteProfile(profileId, token);
      await logoutUser(profileId);
      await refreshProfiles();
      return { ok: true };
    } catch (err: any) {
      return { ok: false, error: err?.message || 'Unable to delete profile.' };
    } finally {
      setProfileSwitching(false);
    }
  };

  const switchRole = (role: UserRole) => {
    // If an unlocked or seeded profile matches the requested perspective, switch cleanly to it
    const matching = profiles.find((p) => p.role === role && (vault.tokens[p.id] || p.is_seeded));
    if (matching && matching.id !== user.id) {
      switchProfile(matching.id);
      return;
    }
    setUser((prev) => ({
      ...prev,
      isAuthenticated: true,
      role,
      artisanGuildId: role === 'artisan' ? 1 : prev.artisanGuildId,
    }));
  };

  const unlockedProfileIds = Object.keys(vault.tokens).map(Number);

  return (
    <CartContext.Provider
      value={{
        cart,
        wishlistIds,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        toggleWishlist,
        isWishlisted,
        cartCount,
        cartSubtotal,
        isCartOpen,
        setIsCartOpen,
        orders,
        recordOrder,
        user,
        profiles,
        unlockedProfileIds,
        profileSwitching,
        preferredLanguage,
        setPreferredLanguage,
        switchProfile,
        loginUser,
        registerUser,
        logoutUser,
        deleteProfile,
        switchRole,
        isAuthModalOpen,
        setIsAuthModalOpen,
        refreshProfiles,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
