import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { Colors } from '../theme/colors';
import { useCart } from '../context/CartContext';
import { Product } from '../types';
import { apiService } from '../services/api';
import { ProductCard } from '../components/ProductCard';
import { QuickViewModal } from '../components/QuickViewModal';
import { MagneticButton } from '../components/motion/MagneticButton';

interface WishlistScreenProps {
  onSelectProduct: (product: Product) => void;
  onNavigateToCatalog: () => void;
}

export const WishlistScreen: React.FC<WishlistScreenProps> = ({
  onSelectProduct,
  onNavigateToCatalog,
}) => {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;
  const isTablet = width >= 720 && width < 1024;

  const { wishlistIds, addToCart } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    loadSaved();
  }, [wishlistIds.join(',')]);

  const loadSaved = async () => {
    if (wishlistIds.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const results = await Promise.all(
        wishlistIds.map((id) => apiService.getProductById(id).catch(() => null))
      );
      setProducts(results.filter((p): p is Product => Boolean(p)));
    } finally {
      setLoading(false);
    }
  };

  const handleMoveAllToBag = () => {
    products.forEach((p) => addToCart(p, 1));
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <View style={styles.headerBanner}>
        <View style={styles.inner}>
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.eyebrow}>SAVED HERITAGE COLLECTION</Text>
              <Text style={styles.title}>Your Curated Wishlist ({products.length})</Text>
              <Text style={styles.subtitle}>
                Masterworks you have bookmarked for your home, wardrobe, or private collection.
              </Text>
            </View>
            {products.length > 0 && (
              <MagneticButton style={styles.moveAllBtn} onPress={handleMoveAllToBag}>
                <Text style={styles.moveAllText}>Add All to Shopping Bag →</Text>
              </MagneticButton>
            )}
          </View>
        </View>
      </View>

      <View style={styles.inner}>
        {loading ? (
          <ActivityIndicator size="large" color={Colors.purpleDeep} style={{ marginVertical: 48 }} />
        ) : products.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyHeart}>♡</Text>
            <Text style={styles.emptyTitle}>Your Wishlist is Empty</Text>
            <Text style={styles.emptySub}>
              Tap the heart icon on any handcrafted product card to save authentic GI pieces here.
            </Text>
            <MagneticButton style={styles.discoverBtn} onPress={onNavigateToCatalog}>
              <Text style={styles.discoverBtnText}>Explore 2,147 Crafts →</Text>
            </MagneticButton>
          </View>
        ) : (
          <View style={styles.grid}>
            {products.map((p) => (
              <View
                key={p.id}
                style={[styles.col, isDesktop ? styles.col4 : isTablet ? styles.col2 : styles.col1]}
              >
                <ProductCard
                  product={p}
                  onPress={() => onSelectProduct(p)}
                  onQuickView={(prod) => setQuickViewProduct(prod)}
                />
              </View>
            ))}
          </View>
        )}
      </View>

      <QuickViewModal
        product={quickViewProduct}
        visible={Boolean(quickViewProduct)}
        onClose={() => setQuickViewProduct(null)}
        onViewFullDetail={(p) => {
          setQuickViewProduct(null);
          onSelectProduct(p);
        }}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.ivory },
  scrollContent: { paddingBottom: 60 },
  headerBanner: {
    backgroundColor: Colors.surfaceTerracotta,
    paddingVertical: 40,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    marginBottom: 32,
  },
  inner: {
    maxWidth: 1360,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 24,
  },
  headerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: 16,
  },
  eyebrow: {
    fontSize: 10.5,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.terracotta,
    letterSpacing: 1.4,
    marginBottom: 6,
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    color: Colors.indigoNight,
    marginBottom: 6,
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  subtitle: {
    fontSize: 14.5,
    color: Colors.textSecondary,
    maxWidth: 600,
  },
  moveAllBtn: {
    backgroundColor: Colors.purpleDeep,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 999,
  },
  moveAllText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -10,
  },
  col: { paddingHorizontal: 10 },
  col4: { width: '24.8%' },
  col2: { width: '49.6%' },
  col1: { width: '100%' },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 48,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyHeart: { fontSize: 44, color: Colors.terracotta, marginBottom: 12 },
  emptyTitle: { fontSize: 22, fontWeight: '800', color: Colors.indigoNight, marginBottom: 8 },
  emptySub: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    maxWidth: 420,
    marginBottom: 24,
    lineHeight: 20,
  },
  discoverBtn: {
    backgroundColor: Colors.purpleDeep,
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: 999,
  },
  discoverBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
});
