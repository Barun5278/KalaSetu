import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  useWindowDimensions,
} from 'react-native';
import { Colors } from './src/theme/colors';
import { injectWebStyles } from './src/theme/webStyles';

injectWebStyles();

import { CartProvider } from './src/context/CartContext';
import { WelcomeScreen } from './src/screens/WelcomeScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { CatalogScreen } from './src/screens/CatalogScreen';
import { CategoriesScreen } from './src/screens/CategoriesScreen';
import { GalleryScreen } from './src/screens/GalleryScreen';
import { WishlistScreen } from './src/screens/WishlistScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { ProductDetailScreen } from './src/screens/ProductDetailScreen';
import { ArtisansScreen } from './src/screens/ArtisansScreen';
import { ArtisanProfileScreen } from './src/screens/ArtisanProfileScreen';
import { SmartCatalogingScreen } from './src/screens/SmartCatalogingScreen';
import { MLInsightsScreen } from './src/screens/MLInsightsScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { DashboardLayout } from './src/components/layout/DashboardLayout';
import { NavTab } from './src/components/layout/Sidebar';
import { Product, SimilarProduct } from './src/types';
import { apiService } from './src/services/api';
import {
  isDemoModeActive,
  setDemoModeActive,
} from './src/config/api';

function MainAppContent() {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const [showWelcome, setShowWelcome] = useState(false);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedArtisanId, setSelectedArtisanId] = useState<number | null>(null);
  const [catalogInitialCategory, setCatalogInitialCategory] = useState<string>('All');
  const [catalogInitialSearch, setCatalogInitialSearch] = useState<string>('');
  const [isDemo, setIsDemo] = useState(isDemoModeActive());
  const [backendHealthy, setBackendHealthy] = useState(true);
  const [productCount, setProductCount] = useState<number>(2147);
  const [artisanCount, setArtisanCount] = useState<number>(50);

  useEffect(() => {
    injectWebStyles();
    checkHealthAndStats();
  }, []);

  const checkHealthAndStats = async () => {
    try {
      const [health, arts, paged] = await Promise.all([
        apiService.checkBackendHealth().catch(() => null),
        apiService.getArtisans().catch(() => []),
        apiService.getPaginatedProducts({ page: 1, page_size: 1 }).catch(() => null),
      ]);
      setBackendHealthy(Boolean(health && (health.status === 'ok' || health.status === 'healthy')));
      if (arts && arts.length > 0) setArtisanCount(arts.length);
      if (paged && typeof paged.total === 'number' && paged.total > 0) setProductCount(paged.total);
    } catch {
      setBackendHealthy(false);
    }
  };

  const handleToggleDemoMode = () => {
    const nextState = !isDemo;
    setIsDemo(nextState);
    setDemoModeActive(nextState);
  };

  const handleNavigateToCatalogWithCategory = (category: string = 'All') => {
    setCatalogInitialCategory(category);
    setCatalogInitialSearch('');
    setActiveTab('catalog');
    setSelectedProduct(null);
    setSelectedArtisanId(null);
  };

  const handleSearchSubmit = (query: string) => {
    setCatalogInitialCategory('All');
    setCatalogInitialSearch(query);
    setActiveTab('catalog');
    setSelectedProduct(null);
    setSelectedArtisanId(null);
  };

  const handleSelectSimilarProduct = async (similar: SimilarProduct) => {
    const fullProduct = await apiService.getProductById(similar.id);
    if (fullProduct) {
      setSelectedProduct(fullProduct);
    }
  };

  const handleNavigateToProductById = async (productId: number) => {
    const p = await apiService.getProductById(productId);
    if (p) {
      setSelectedProduct(p);
      setSelectedArtisanId(null);
    }
  };

  const handleNavigateToArtisanById = (artisanId: number) => {
    setSelectedArtisanId(artisanId);
    setSelectedProduct(null);
    setActiveTab('artisans');
  };

  if (showWelcome) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor={Colors.navbarBg} />
        <WelcomeScreen
          onContinue={() => setShowWelcome(false)}
          onSkip={() => setShowWelcome(false)}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.navbarBg} />

      <DashboardLayout
        activeTab={activeTab}
        isDetailView={Boolean(selectedProduct) || selectedArtisanId !== null}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setSelectedProduct(null);
          setSelectedArtisanId(null);
          if (tab === 'catalog') {
            setCatalogInitialCategory('All');
          }
        }}
        onSearchSubmit={handleSearchSubmit}
        onNavigateToProduct={handleNavigateToProductById}
        isDemoMode={isDemo}
        onToggleDemoMode={handleToggleDemoMode}
        onShowWelcome={() => setShowWelcome(true)}
        backendHealthy={backendHealthy}
        productCount={productCount}
        artisanCount={artisanCount}
      >
        {selectedProduct ? (
          <ProductDetailScreen
            product={selectedProduct}
            onBack={() => setSelectedProduct(null)}
            onSelectSimilarProduct={handleSelectSimilarProduct}
            onViewArtisan={handleNavigateToArtisanById}
          />
        ) : selectedArtisanId !== null ? (
          <ArtisanProfileScreen
            artisanId={selectedArtisanId}
            onBack={() => setSelectedArtisanId(null)}
            onSelectProduct={async (p) => {
              const full = await apiService.getProductById(p.id);
              setSelectedProduct(full || p);
            }}
          />
        ) : (
          <View style={styles.screenContainer}>
            {activeTab === 'home' && (
              <HomeScreen
                onNavigateToCatalog={handleNavigateToCatalogWithCategory}
                onNavigateToCategories={() => setActiveTab('categories')}
                onNavigateToGallery={() => setActiveTab('gallery')}
                onSelectProduct={(p) => setSelectedProduct(p)}
                onSelectProductById={handleNavigateToProductById}
                onSelectArtisan={(a) => setSelectedArtisanId(a.id)}
                onSelectArtisanById={handleNavigateToArtisanById}
                onNavigateToArtisans={() => setActiveTab('artisans')}
                onNavigateToML={() => setActiveTab('ml')}
                onNavigateToCataloging={() => setActiveTab('cataloging')}
              />
            )}

            {activeTab === 'catalog' && (
              <CatalogScreen
                initialCategory={catalogInitialCategory}
                initialSearch={catalogInitialSearch}
                onSelectProduct={(p) => setSelectedProduct(p)}
              />
            )}

            {activeTab === 'categories' && (
              <CategoriesScreen
                onSelectCategory={handleNavigateToCatalogWithCategory}
                onNavigateToGallery={() => setActiveTab('gallery')}
              />
            )}

            {activeTab === 'gallery' && (
              <GalleryScreen
                onSelectProductById={handleNavigateToProductById}
                onSelectArtisanById={handleNavigateToArtisanById}
                onNavigateToCatalog={handleNavigateToCatalogWithCategory}
              />
            )}

            {activeTab === 'wishlist' && (
              <WishlistScreen
                onSelectProduct={(p) => setSelectedProduct(p)}
                onNavigateToCatalog={() => handleNavigateToCatalogWithCategory('All')}
              />
            )}

            {activeTab === 'dashboard' && (
              <DashboardScreen onNavigate={(t) => setActiveTab(t)} />
            )}

            {activeTab === 'cataloging' && (
              <SmartCatalogingScreen
                onSuccess={() => {
                  setActiveTab('catalog');
                }}
              />
            )}

            {activeTab === 'artisans' && (
              <ArtisansScreen
                onSelectArtisan={(a) => setSelectedArtisanId(a.id)}
              />
            )}

            {activeTab === 'ml' && <MLInsightsScreen />}

            {activeTab === 'settings' && <SettingsScreen />}
          </View>
        )}

        {/* Mobile Bottom Navigation Bar */}
        {isMobile && !selectedProduct && selectedArtisanId === null && (
          <View style={styles.bottomNav}>
            <TouchableOpacity
              style={styles.navItem}
              onPress={() => setActiveTab('home')}
              activeOpacity={0.75}
            >
              <Text style={styles.navIcon}>🏛️</Text>
              <Text style={[styles.navLabel, activeTab === 'home' && styles.navLabelActive]}>Home</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.navItem}
              onPress={() => handleNavigateToCatalogWithCategory('All')}
              activeOpacity={0.75}
            >
              <Text style={styles.navIcon}>🛍️</Text>
              <Text style={[styles.navLabel, activeTab === 'catalog' && styles.navLabelActive]}>Shop</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.navItemSpecial}
              onPress={() => setActiveTab('gallery')}
              activeOpacity={0.85}
            >
              <View style={styles.specialButtonIcon}>
                <Text style={styles.specialIconText}>🖼️</Text>
              </View>
              <Text style={styles.navLabelSpecial}>Gallery</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.navItem}
              onPress={() => setActiveTab('artisans')}
              activeOpacity={0.75}
            >
              <Text style={styles.navIcon}>🧵</Text>
              <Text style={[styles.navLabel, activeTab === 'artisans' && styles.navLabelActive]}>Guilds</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.navItem}
              onPress={() => setActiveTab('dashboard')}
              activeOpacity={0.75}
            >
              <Text style={styles.navIcon}>👤</Text>
              <Text style={[styles.navLabel, activeTab === 'dashboard' && styles.navLabelActive]}>Account</Text>
            </TouchableOpacity>
          </View>
        )}
      </DashboardLayout>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <CartProvider>
      <MainAppContent />
    </CartProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  screenContainer: {
    flex: 1,
    minHeight: 0,
    backgroundColor: Colors.background,
  },
  bottomNav: {
    flexDirection: 'row',
    height: 64,
    backgroundColor: Colors.navbarBg,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  navIcon: {
    fontSize: 16,
    marginBottom: 2,
  },
  navLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  navLabelActive: {
    color: Colors.purpleDeep,
    fontWeight: '800',
  },
  navItemSpecial: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  specialButtonIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.purpleDeep,
    borderWidth: 1.5,
    borderColor: Colors.goldBrass,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  specialIconText: {
    fontSize: 15,
  },
  navLabelSpecial: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.purpleDeep,
  },
});
