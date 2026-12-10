import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { Colors } from '../../theme/colors';

export type NavTab =
  | 'home'
  | 'catalog'
  | 'categories'
  | 'gallery'
  | 'artisans'
  | 'wishlist'
  | 'ml'
  | 'cataloging'
  | 'dashboard'
  | 'settings';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  isDemoMode?: boolean;
  onToggleDemoMode?: () => void;
  onShowWelcome?: () => void;
  productCount?: number;
  artisanCount?: number;
}

/**
 * Refined Deep-Indigo & Brass Studio Sidebar.
 * Rendered in Studio, ML Lab, Dashboard, and Mobile Drawer contexts so the
 * customer-facing marketplace remains clean and unobstructed.
 */
export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  isCollapsed = false,
  onToggleCollapse,
  productCount = 2147,
  artisanCount = 50,
}) => {
  const navItems: Array<{
    tab: NavTab;
    label: string;
    icon: string;
    badge?: string;
    section: 'STOREFRONT' | 'WORKSPACE & STUDIO' | 'SYSTEM';
  }> = [
    { tab: 'home', label: 'Back to Storefront', icon: '🏛️', section: 'STOREFRONT' },
    { tab: 'catalog', label: 'Shop Crafts', icon: '🛍️', badge: `${productCount.toLocaleString()}`, section: 'STOREFRONT' },
    { tab: 'categories', label: 'Categories', icon: '🪷', badge: '9', section: 'STOREFRONT' },
    { tab: 'gallery', label: 'Craft Gallery', icon: '🖼️', badge: 'NEW', section: 'STOREFRONT' },
    { tab: 'artisans', label: 'Artisan Guilds', icon: '🧵', badge: `${artisanCount}`, section: 'STOREFRONT' },

    { tab: 'dashboard', label: 'Role Hub & Orders', icon: '👤', section: 'WORKSPACE & STUDIO' },
    { tab: 'cataloging', label: 'Smart Studio', icon: '✨', badge: 'SELLER', section: 'WORKSPACE & STUDIO' },
    { tab: 'ml', label: 'ML Intelligence Lab', icon: '🔮', badge: 'k=12', section: 'WORKSPACE & STUDIO' },

    { tab: 'settings', label: 'Diagnostics & QA', icon: '⚙️', section: 'SYSTEM' },
  ];

  const sections: Array<'STOREFRONT' | 'WORKSPACE & STUDIO' | 'SYSTEM'> = [
    'STOREFRONT',
    'WORKSPACE & STUDIO',
    'SYSTEM',
  ];

  return (
    <View style={[styles.sidebar, isCollapsed && styles.sidebarCollapsed]}>
      {/* Studio Brand Header */}
      <View style={styles.header}>
        {!isCollapsed ? (
          <View>
            <Text style={styles.brandSubtitle}>CRAFT WORKSPACE</Text>
            <Text style={styles.brandTitle}>✦ KALASETU STUDIO</Text>
          </View>
        ) : (
          <Text style={styles.brandShort}>✦</Text>
        )}

        {onToggleCollapse && (
          <TouchableOpacity
            style={styles.collapseBtn}
            onPress={onToggleCollapse}
            accessibilityLabel={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <Text style={styles.collapseIcon}>{isCollapsed ? '»' : '«'}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Navigation Links */}
      <ScrollView style={styles.navList} showsVerticalScrollIndicator={false}>
        {sections.map((sec) => {
          const items = navItems.filter((i) => i.section === sec);
          return (
            <View key={sec} style={styles.sectionGroup}>
              {!isCollapsed && <Text style={styles.sectionHeader}>{sec}</Text>}

              {items.map((item) => {
                const isActive = activeTab === item.tab;
                return (
                  <TouchableOpacity
                    key={item.tab}
                    style={[
                      styles.navItem,
                      isActive && styles.navItemActive,
                      isCollapsed && styles.navItemCollapsed,
                    ]}
                    onPress={() => onSelectTab(item.tab)}
                    activeOpacity={0.82}
                  >
                    <View style={styles.navLeft}>
                      <Text style={styles.itemIcon}>{item.icon}</Text>
                      {!isCollapsed && (
                        <Text
                          style={[styles.itemLabel, isActive && styles.itemLabelActive]}
                          numberOfLines={1}
                        >
                          {item.label}
                        </Text>
                      )}
                    </View>

                    {!isCollapsed && item.badge ? (
                      <View style={[styles.badge, isActive && styles.badgeActive]}>
                        <Text style={[styles.badgeText, isActive && styles.badgeTextActive]}>
                          {item.badge}
                        </Text>
                      </View>
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </View>
          );
        })}
      </ScrollView>

      {/* Compact Registry Card */}
      {!isCollapsed && (
        <View style={styles.footerBox}>
          <View style={styles.footerLiveRow}>
            <View style={styles.liveDot} />
            <Text style={styles.footerLabel}>DPIIT REAL ARCHIVE</Text>
          </View>
          <Text style={styles.footerCounts}>{productCount} Crafts · {artisanCount} Guilds</Text>
          <Text style={styles.footerSub}>Zero Synthetic Data · Live Fair Trade</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  sidebar: {
    width: 248,
    backgroundColor: Colors.indigoNight,
    borderRightWidth: 1,
    borderRightColor: Colors.sidebarBorder,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    ...(Platform.OS === 'web'
      ? ({ minHeight: 'calc(100vh - 72px)' } as any)
      : {}),
  },
  sidebarCollapsed: {
    width: 72,
  },
  header: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  brandSubtitle: {
    fontSize: 9,
    fontFamily: 'monospace',
    letterSpacing: 1.4,
    color: Colors.goldMuted,
    fontWeight: '700',
  },
  brandTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 2,
  },
  brandShort: {
    fontSize: 18,
    color: Colors.goldMuted,
    paddingLeft: 4,
  },
  collapseBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  collapseIcon: {
    fontSize: 13,
    color: Colors.goldSoft,
    fontWeight: '800',
  },
  navList: {
    flex: 1,
    paddingTop: 16,
    paddingHorizontal: 12,
  },
  sectionGroup: {
    marginBottom: 18,
  },
  sectionHeader: {
    fontSize: 9.5,
    fontFamily: 'monospace',
    fontWeight: '700',
    color: Colors.sidebarTextMuted,
    letterSpacing: 1.4,
    paddingHorizontal: 10,
    marginBottom: 8,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 4,
  },
  navItemCollapsed: {
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  navItemActive: {
    backgroundColor: Colors.goldBrass,
  },
  navLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  itemIcon: {
    fontSize: 15,
  },
  itemLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#EDE7F6',
  },
  itemLabelActive: {
    color: Colors.indigoNight,
    fontWeight: '800',
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  badgeActive: {
    backgroundColor: 'rgba(30,22,56,0.18)',
  },
  badgeText: {
    fontSize: 9.5,
    fontFamily: 'monospace',
    fontWeight: '700',
    color: Colors.goldSoft,
  },
  badgeTextActive: {
    color: Colors.indigoNight,
    fontWeight: '800',
  },
  footerBox: {
    margin: 14,
    padding: 14,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(226, 188, 107, 0.25)',
  },
  footerLiveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 5,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.turquoise,
  },
  footerLabel: {
    fontSize: 9,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.goldMuted,
    letterSpacing: 0.8,
  },
  footerCounts: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  footerSub: {
    fontSize: 10,
    color: Colors.sidebarTextMuted,
  },
});
