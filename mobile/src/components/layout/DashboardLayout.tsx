import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  useWindowDimensions,
  Modal,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Colors } from '../../theme/colors';
import { Sidebar, NavTab } from './Sidebar';
import { TopNavbar } from './TopNavbar';
import { CartDrawer } from '../CartDrawer';
import { AuthModal } from '../AuthModal';
import { useLenisSmoothScroll } from '../motion/MotionEngine';

interface DashboardLayoutProps {
  activeTab: NavTab;
  isDetailView?: boolean;
  onSelectTab: (tab: NavTab) => void;
  onSearchSubmit?: (query: string) => void;
  onNavigateToProduct?: (productId: number) => void;
  isDemoMode?: boolean;
  onToggleDemoMode?: () => void;
  onShowWelcome?: () => void;
  backendHealthy?: boolean;
  productCount?: number;
  artisanCount?: number;
  children: React.ReactNode;
}

const WORKSPACE_TABS: NavTab[] = ['ml', 'cataloging', 'dashboard', 'settings'];

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  activeTab,
  isDetailView = false,
  onSelectTab,
  onSearchSubmit,
  onNavigateToProduct,
  isDemoMode,
  onToggleDemoMode,
  onShowWelcome,
  backendHealthy,
  productCount,
  artisanCount,
  children,
}) => {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1080;
  const isTablet = width >= 768 && width < 1080;
  const isMobile = width < 768;

  // Enable Lenis smooth scrolling on Web
  useLenisSmoothScroll(true);

  const [isCollapsed, setIsCollapsed] = useState(isTablet);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Only show the Studio Sidebar inside Workspace/Dashboard views, never on storefront pages
  const showStudioSidebar = !isDetailView && WORKSPACE_TABS.includes(activeTab) && !isMobile && isDesktop;

  const handleTabSelect = (tab: NavTab) => {
    onSelectTab(tab);
    setDrawerOpen(false);
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      // Also reset inner RNW ScrollView containers back to top
      if (typeof document !== 'undefined') {
        document.querySelectorAll<HTMLElement>('.r-overflowY-1rnoaur').forEach((el) => {
          if (el.scrollTop > 0) el.scrollTop = 0;
        });
      }
    }
  };

  const handleToggleSidebar = () => {
    if (showStudioSidebar) {
      setIsCollapsed(!isCollapsed);
    } else {
      setDrawerOpen(!drawerOpen);
    }
  };

  return (
    <View style={styles.container}>
      {/* Sticky Top Storefront Navigation */}
      <TopNavbar
        activeTab={activeTab}
        onToggleSidebar={handleToggleSidebar}
        onSelectTab={handleTabSelect}
        onSearchSubmit={onSearchSubmit}
        isDemoMode={isDemoMode}
        onToggleDemoMode={onToggleDemoMode}
        backendHealthy={backendHealthy}
      />

      {/* Slide-out Mobile / Tablet Navigation Drawer */}
      <Modal
        visible={drawerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setDrawerOpen(false)}
      >
        <View style={styles.mobileOverlay}>
          <TouchableOpacity
            style={styles.mobileBackdrop}
            activeOpacity={1}
            onPress={() => setDrawerOpen(false)}
          />
          <View style={styles.mobileDrawerContainer}>
            <Sidebar
              activeTab={activeTab}
              onSelectTab={handleTabSelect}
              isCollapsed={false}
              onToggleCollapse={() => setDrawerOpen(false)}
              isDemoMode={isDemoMode}
              onToggleDemoMode={onToggleDemoMode}
              onShowWelcome={() => {
                setDrawerOpen(false);
                onShowWelcome?.();
              }}
              productCount={productCount}
              artisanCount={artisanCount}
            />
          </View>
        </View>
      </Modal>

      {/* Main Content Area (Full-width on Storefront, Optional Studio Rail on Workspaces) */}
      <View style={styles.workspaceRow}>
        {showStudioSidebar && (
          <Sidebar
            activeTab={activeTab}
            onSelectTab={handleTabSelect}
            isCollapsed={isCollapsed}
            onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
            isDemoMode={isDemoMode}
            onToggleDemoMode={onToggleDemoMode}
            onShowWelcome={onShowWelcome}
            productCount={productCount}
            artisanCount={artisanCount}
          />
        )}

        <View style={styles.contentBody}>{children}</View>
      </View>

      {/* Global Slide-Out Cart Drawer & Auth Modal */}
      <CartDrawer onNavigateToProduct={onNavigateToProduct} />
      <AuthModal />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'column',
    backgroundColor: Colors.background,
    ...(Platform.OS === 'web'
      ? ({ height: '100%', overflow: 'hidden' } as any)
      : { height: '100%' }),
  },
  workspaceRow: {
    flex: 1,
    minHeight: 0,
    flexDirection: 'row',
    backgroundColor: Colors.background,
  },
  contentBody: {
    flex: 1,
    minHeight: 0,
    backgroundColor: Colors.background,
  },
  mobileOverlay: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(20, 14, 38, 0.6)',
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(4px)' } as any) : {}),
  },
  mobileBackdrop: {
    flex: 1,
  },
  mobileDrawerContainer: {
    width: 265,
    height: '100%',
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: Colors.indigoNight,
  },
});
