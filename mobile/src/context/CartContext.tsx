import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Product } from '../types';

export interface CartItem {
  product: Product;
  quantity: number;
  variant?: string;
}

export type UserRole = 'buyer' | 'artisan' | 'archivist';

export interface UserAccount {
  isAuthenticated: boolean;
  name: string;
  email: string;
  role: UserRole;
  city: string;
  artisanGuildId?: number;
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
  loginUser: (email: string, name?: string, role?: UserRole) => void;
  registerUser: (name: string, email: string, city: string, role: UserRole) => void;
  logoutUser: () => void;
  switchRole: (role: UserRole) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<number[]>([1, 37, 73, 109, 145, 217]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const [user, setUser] = useState<UserAccount>({
    isAuthenticated: true,
    name: 'Ananya Sharma',
    email: 'ananya.sharma@kalasetu.in',
    role: 'buyer',
    city: 'Bengaluru, Karnataka',
    artisanGuildId: 1,
  });

  const [orders, setOrders] = useState<OrderRecord[]>([
    {
      orderId: '#GI-IND-2026-8412',
      timestamp: '18 Nov 2026, 04:15 PM',
      recipientName: 'Ananya Sharma',
      shippingAddress: '42 Heritage Lane, Indiranagar',
      cityPincode: 'Bengaluru — 560038',
      paymentMethod: 'UPI Direct Guild Transfer',
      items: [],
      total: 7950,
      status: 'Delivered · GI Verified',
    },
  ]);

  const addToCart = (product: Product, quantity = 1, variant?: string) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && item.variant === variant
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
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

  const loginUser = (email: string, name?: string, role: UserRole = 'buyer') => {
    setUser({
      isAuthenticated: true,
      name: name || email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      email,
      role,
      city: role === 'artisan' ? 'Varanasi, Uttar Pradesh' : 'New Delhi, India',
      artisanGuildId: role === 'artisan' ? 1 : undefined,
    });
  };

  const registerUser = (name: string, email: string, city: string, role: UserRole) => {
    setUser({
      isAuthenticated: true,
      name,
      email,
      role,
      city,
      artisanGuildId: role === 'artisan' ? 1 : undefined,
    });
  };

  const logoutUser = () => {
    setUser((prev) => ({ ...prev, isAuthenticated: false }));
  };

  const switchRole = (role: UserRole) => {
    setUser((prev) => ({
      ...prev,
      isAuthenticated: true,
      role,
      artisanGuildId: role === 'artisan' ? 1 : prev.artisanGuildId,
    }));
  };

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
        loginUser,
        registerUser,
        logoutUser,
        switchRole,
        isAuthModalOpen,
        setIsAuthModalOpen,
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
