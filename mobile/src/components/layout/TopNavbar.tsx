import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { Colors } from '../../theme/colors';
import { useCart } from '../../context/CartContext';
import { NavTab } from './Sidebar';

interface TopNavbarProps {
  activeTab: NavTab;
  onToggleSidebar: () => void;
  onSelectTab: (tab: NavTab) => void;
  onSearchSubmit?: (query: string) => void;
  isDemoMode?: boolean;
  onToggleDemoMode?: () => void;
  backendHealthy?: boolean;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  activeTab,
  onToggleSidebar,
  onSelectTab,
  onSearchSubmit,
  isDemoMode = false,
  onToggleDemoMode,
  backendHealthy = true,
}) => {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1080;
  const isTabletUp = width >= 768;

  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchText, setSearchText] = useState('');

  const {
    cartCount,
    wishlistIds,
    setIsCartOpen,
    user,
    profiles,
    unlockedProfileIds,
    profileSwitching,
    switchProfile,
    logoutUser,
    setIsAuthModalOpen,
    switchRole,
  } = useCart();

  const navItems: Array<{ tab: NavTab; label: string; highlight?: boolean }> = [
    { tab: 'home', label: 'Home' },
    { tab: 'catalog', label: 'Shop' },
    { tab: 'categories', label: 'Categories' },
    { tab: 'gallery', label: 'Gallery', highlight: true },
    { tab: 'artisans', label: 'Artisans' },
    { tab: 'ml', label: 'ML Lab' },
    { tab: 'cataloging', label: 'Studio' },
  ];

  const handleSearch = () => {
    if (onSearchSubmit) {
      onSearchSubmit(searchText.trim());
    } else {
      onSelectTab('catalog');
    }
  };

  return (
    <View
      style={[
        styles.navbar,
        Platform.OS === 'web' ? ({ className: 'glass-surface' } as any) : {},
      ]}
    >
      <View style={styles.innerRow}>
        {/* Left: Mobile Menu + Brand Mark */}
        <View style={styles.leftCluster}>
          {!isDesktop && (
            <TouchableOpacity
              style={styles.menuToggleBtn}
              onPress={onToggleSidebar}
              activeOpacity={0.7}
              accessibilityLabel="Toggle Navigation Menu"
            >
              <Text style={styles.menuToggleIcon}>☰</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.brandBox}
            onPress={() => onSelectTab('home')}
            activeOpacity={0.85}
          >
            <View style={styles.brandLogoMark}>
              <Text style={styles.brandSparkle}>✦</Text>
            </View>
            <View>
              <Text style={styles.brandTitle}>KALASETU</Text>
              <Text style={styles.brandSub}>ARTISAN MARKET</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Center: Primary Navigation Links */}
        {isDesktop && (
          <View style={styles.navLinksRow}>
            {navItems.map((item) => {
              const isActive = activeTab === item.tab;
              return (
                <TouchableOpacity
                  key={item.tab}
                  style={[styles.navLinkBtn, isActive && styles.navLinkBtnActive]}
                  onPress={() => onSelectTab(item.tab)}
                  activeOpacity={0.75}
                >
                  <Text
                    style={[
                      styles.navLinkText,
                      isActive && styles.navLinkTextActive,
                      item.highlight && !isActive && styles.navLinkGalleryHint,
                    ]}
                    {...(Platform.OS === 'web' ? ({ className: 'nav-link-item' } as any) : {})}
                  >
                    {item.label}
                  </Text>
                  {isActive && <View style={styles.activeUnderline} />}
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Right: Search, Wishlist, Bag, Profile */}
        <View style={styles.rightCluster}>
          {isTabletUp && (
            <View style={styles.searchPill}>
              <Text style={styles.searchIcon}>🔍</Text>
              <TextInput
                style={styles.searchInput}
                value={searchText}
                onChangeText={setSearchText}
                onSubmitEditing={handleSearch}
                placeholder="Search crafts, guilds..."
                placeholderTextColor={Colors.textMuted}
                returnKeyType="search"
              />
              {searchText.length > 0 && (
                <TouchableOpacity onPress={handleSearch} style={styles.searchGoBtn}>
                  <Text style={styles.searchGoText}>Go</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Wishlist Trigger */}
          <TouchableOpacity
            style={[styles.iconCircleBtn, activeTab === 'wishlist' && styles.iconCircleActive]}
            onPress={() => onSelectTab('wishlist')}
            accessibilityLabel="Wishlist"
          >
            <Text style={[styles.heartGlyph, activeTab === 'wishlist' && { color: Colors.coral }]}>
              {wishlistIds.length > 0 ? '♥' : '♡'}
            </Text>
            {wishlistIds.length > 0 && (
              <View style={styles.countDotCoral}>
                <Text style={styles.countDotText}>{wishlistIds.length}</Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Bag Trigger */}
          <TouchableOpacity
            style={styles.bagPillBtn}
            onPress={() => setIsCartOpen(true)}
            accessibilityLabel="Shopping Cart"
          >
            <Text style={styles.bagEmoji}>🛍️</Text>
            <Text style={styles.bagText}>Bag</Text>
            <View style={styles.bagCountPill}>
              <Text style={styles.bagCountText}>{cartCount}</Text>
            </View>
          </TouchableOpacity>

          {/* Account / Role Profile Chip */}
          <TouchableOpacity
            style={styles.profileChip}
            onPress={() => setShowProfileMenu(true)}
            activeOpacity={0.82}
          >
            <View style={styles.avatarDot}>
              <Text style={styles.avatarInitials}>
                {user.isAuthenticated ? user.name.slice(0, 1).toUpperCase() : 'G'}
              </Text>
            </View>
            {isTabletUp && (
              <View style={{ marginRight: 4 }}>
                <Text style={styles.profileName} numberOfLines={1}>
                  {user.isAuthenticated ? user.name.split(' ')[0] : 'Sign In'}
                </Text>
                <Text style={styles.profileRoleSub}>{user.role.toUpperCase()}</Text>
              </View>
            )}
            <Text style={styles.caret}>▾</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Secondary Tablet/Compact Strip if width between 768 and 1079 */}
      {isTabletUp && !isDesktop && (
        <View style={styles.compactNavStrip}>
          {navItems.map((item) => {
            const isActive = activeTab === item.tab;
            return (
              <TouchableOpacity
                key={item.tab}
                style={[styles.compactNavPill, isActive && styles.compactNavPillActive]}
                onPress={() => onSelectTab(item.tab)}
              >
                <Text style={[styles.compactNavText, isActive && styles.compactNavTextActive]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* Account & Role Dropdown Modal */}
      <Modal
        visible={showProfileMenu}
        transparent
        animationType="fade"
        onRequestClose={() => setShowProfileMenu(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowProfileMenu(false)}
        >
          <View style={styles.profileDropdown}>
            <View style={styles.dropdownTop}>
              <View style={styles.statusRow}>
                <View
                  style={[
                    styles.statusBeacon,
                    { backgroundColor: backendHealthy ? Colors.emeraldDeep : Colors.terracotta },
                  ]}
                />
                <Text style={styles.statusLabel}>
                  {backendHealthy ? 'LIVE FASTAPI CONNECTED' : 'OFFLINE SNAPSHOT'}
                </Text>
              </View>
              <Text style={styles.dropdownName}>
                {user.isAuthenticated ? user.name : 'Guest Visitor'}
              </Text>
              <Text style={styles.dropdownEmail}>{user.email}</Text>
            </View>

            <TouchableOpacity
              style={styles.menuRow}
              onPress={() => {
                setShowProfileMenu(false);
                onSelectTab('dashboard');
              }}
            >
              <Text style={styles.menuIcon}>👤</Text>
              <Text style={styles.menuRowText}>My Dashboard & Orders</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuRow}
              onPress={() => {
                setShowProfileMenu(false);
                onSelectTab('wishlist');
              }}
            >
              <Text style={styles.menuIcon}>♥</Text>
              <Text style={styles.menuRowText}>Saved Wishlist ({wishlistIds.length})</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuRow}
              onPress={() => {
                setShowProfileMenu(false);
                switchRole('artisan');
                onSelectTab('cataloging');
              }}
            >
              <Text style={styles.menuIcon}>✨</Text>
              <Text style={styles.menuRowText}>Artisan Seller Studio</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuRow}
              onPress={() => {
                setShowProfileMenu(false);
                switchRole('archivist');
                onSelectTab('ml');
              }}
            >
              <Text style={styles.menuIcon}>🔮</Text>
              <Text style={styles.menuRowText}>ML Intelligence Lab</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuRow}
              onPress={() => {
                setShowProfileMenu(false);
                onSelectTab('settings');
              }}
            >
              <Text style={styles.menuIcon}>⚙️</Text>
              <Text style={styles.menuRowText}>System Diagnostics & QA</Text>
            </TouchableOpacity>

            <View style={styles.menuDivider} />

            {/* Seamless Multi-Profile Quick Switcher */}
            {profiles.length > 0 && (
              <View style={{ paddingHorizontal: 16, paddingVertical: 6 }}>
                <Text style={{ fontSize: 9.5, fontFamily: 'monospace', fontWeight: '800', color: Colors.textMuted, letterSpacing: 1, marginBottom: 6 }}>
                  {profileSwitching ? 'SWITCHING PROFILE...' : 'SWITCH PROFILE'}
                </Text>
                {profiles.slice(0, 5).map((prof) => {
                  const isCurrent = user.isAuthenticated && user.id === prof.id;
                  const isUnlocked = unlockedProfileIds.includes(prof.id) || prof.is_seeded;
                  return (
                    <TouchableOpacity
                      key={prof.id}
                      style={[
                        styles.menuRow,
                        { paddingHorizontal: 8, paddingVertical: 7, borderRadius: 10 },
                        isCurrent && { backgroundColor: Colors.surfaceLight },
                      ]}
                      disabled={profileSwitching}
                      onPress={async () => {
                        if (isCurrent) return;
                        const res = await switchProfile(prof.id);
                        setShowProfileMenu(false);
                        if (!res.ok && res.needsPassword) {
                          setIsAuthModalOpen(true);
                        }
                      }}
                    >
                      <Text style={styles.menuIcon}>{isCurrent ? '✓' : isUnlocked ? '◉' : '🔒'}</Text>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.menuRowText, isCurrent && { color: Colors.purpleDeep, fontWeight: '800' }]} numberOfLines={1}>
                          {prof.name}
                        </Text>
                        <Text style={{ fontSize: 9.5, color: Colors.textMuted }}>
                          {prof.role.toUpperCase()} · {prof.city}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            <View style={styles.menuDivider} />

            <TouchableOpacity
              style={styles.menuRow}
              onPress={() => {
                setShowProfileMenu(false);
                setIsAuthModalOpen(true);
              }}
            >
              <Text style={styles.menuIcon}>🔐</Text>
              <Text style={[styles.menuRowText, { color: Colors.purpleDeep, fontWeight: '800' }]}>
                Manage / Add Profiles
              </Text>
            </TouchableOpacity>

            {user.isAuthenticated && (
              <TouchableOpacity
                style={styles.menuRow}
                onPress={async () => {
                  setShowProfileMenu(false);
                  await logoutUser();
                }}
              >
                <Text style={styles.menuIcon}>🚪</Text>
                <Text style={[styles.menuRowText, { color: Colors.terracotta, fontWeight: '700' }]}>
                  Sign Out Active Profile
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={styles.menuRow}
              onPress={() => {
                setShowProfileMenu(false);
                onToggleDemoMode?.();
              }}
            >
              <Text style={styles.menuIcon}>⚡</Text>
              <Text style={styles.menuRowText}>
                Mode: {isDemoMode ? 'Offline Demo' : 'Live SQLite API'}
              </Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  navbar: {
    backgroundColor: Colors.navbarBg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.navbarBorder,
    zIndex: 100,
    ...(Platform.OS === 'web'
      ? ({
          position: 'sticky',
          top: 0,
          boxShadow: '0 4px 20px rgba(30, 22, 56, 0.05)',
        } as any)
      : {}),
  },
  innerRow: {
    height: 72,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    maxWidth: 1440,
    width: '100%',
    alignSelf: 'center',
    gap: 12,
  },
  leftCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuToggleBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: Colors.cream,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuToggleIcon: {
    fontSize: 17,
    color: Colors.purpleDeep,
    fontWeight: '700',
  },
  brandBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandLogoMark: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Colors.purpleDeep,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.goldBrass,
  },
  brandSparkle: {
    fontSize: 18,
    color: Colors.goldSoft,
  },
  brandTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: Colors.indigoNight,
    letterSpacing: 1.2,
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  brandSub: {
    fontSize: 8.5,
    fontFamily: 'monospace',
    fontWeight: '700',
    color: Colors.terracotta,
    letterSpacing: 1.4,
  },
  navLinksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  navLinkBtn: {
    paddingHorizontal: 13,
    paddingVertical: 10,
    position: 'relative',
    alignItems: 'center',
  },
  navLinkBtnActive: {},
  navLinkText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  navLinkTextActive: {
    color: Colors.purpleDeep,
    fontWeight: '800',
  },
  navLinkGalleryHint: {
    color: Colors.terracotta,
    fontWeight: '700',
  },
  activeUnderline: {
    position: 'absolute',
    bottom: 2,
    width: 24,
    height: 3,
    borderRadius: 2,
    backgroundColor: Colors.goldBrass,
  },
  rightCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.cream,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 999,
    paddingHorizontal: 12,
    height: 38,
    width: 200,
  },
  searchIcon: {
    fontSize: 13,
    marginRight: 6,
    opacity: 0.7,
  },
  searchInput: {
    flex: 1,
    fontSize: 12.5,
    color: Colors.textPrimary,
    paddingVertical: 4,
  },
  searchGoBtn: {
    backgroundColor: Colors.purpleDeep,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  searchGoText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  iconCircleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.cream,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  iconCircleActive: {
    backgroundColor: '#FFF0EE',
    borderColor: Colors.coral,
  },
  heartGlyph: {
    fontSize: 17,
    color: Colors.textPrimary,
  },
  countDotCoral: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.terracotta,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  countDotText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '800',
  },
  bagPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.purpleDeep,
    paddingHorizontal: 14,
    height: 38,
    borderRadius: 999,
  },
  bagEmoji: {
    fontSize: 13,
  },
  bagText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
  },
  bagCountPill: {
    backgroundColor: Colors.goldBrass,
    paddingHorizontal: 7,
    paddingVertical: 1,
    borderRadius: 999,
  },
  bagCountText: {
    color: Colors.indigoNight,
    fontSize: 10.5,
    fontWeight: '900',
  },
  profileChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 999,
    paddingLeft: 4,
    paddingRight: 10,
    paddingVertical: 4,
  },
  avatarDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.emeraldDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    color: Colors.goldSoft,
    fontSize: 12,
    fontWeight: '800',
  },
  profileName: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textPrimary,
    maxWidth: 72,
  },
  profileRoleSub: {
    fontSize: 8,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.terracotta,
  },
  caret: {
    fontSize: 10,
    color: Colors.textMuted,
  },
  compactNavStrip: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    backgroundColor: Colors.creamWarm,
  },
  compactNavPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  compactNavPillActive: {
    backgroundColor: Colors.purpleDeep,
  },
  compactNavText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  compactNavTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(20, 14, 38, 0.35)',
    alignItems: 'flex-end',
    paddingTop: 76,
    paddingRight: 24,
  },
  profileDropdown: {
    width: 280,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    ...(Platform.OS === 'web' ? ({ boxShadow: '0 20px 50px rgba(20, 14, 38, 0.22)' } as any) : {}),
  },
  dropdownTop: {
    padding: 18,
    backgroundColor: Colors.indigoNight,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  statusBeacon: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusLabel: {
    fontSize: 9,
    fontFamily: 'monospace',
    fontWeight: '700',
    color: Colors.goldMuted,
    letterSpacing: 0.8,
  },
  dropdownName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  dropdownEmail: {
    fontSize: 11,
    color: Colors.sidebarTextMuted,
    marginTop: 2,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  menuIcon: {
    fontSize: 14,
  },
  menuRowText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  menuDivider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: 4,
  },
});
