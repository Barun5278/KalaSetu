import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
  Platform,
  Image,
} from 'react-native';
import { Colors } from '../theme/colors';
import { SearchBar } from '../components/SearchBar';
import { CategoryChip } from '../components/CategoryChip';
import { ProductCard } from '../components/ProductCard';
import { EmptyState } from '../components/EmptyState';
import { QuickViewModal } from '../components/QuickViewModal';
import { CRAFT_CATEGORIES } from '../data/demoData';
import { Product } from '../types';
import { apiService } from '../services/api';
import { getProductImage, selectSemanticImages } from '../data/craftImages';
import { CraftImage } from '../components/CraftImage';

interface CatalogScreenProps {
  initialCategory?: string;
  initialSearch?: string;
  onSelectProduct: (product: Product) => void;
}

type SortOption = 'default' | 'price_asc' | 'price_desc' | 'name';

export const CatalogScreen: React.FC<CatalogScreenProps> = ({
  initialCategory = 'All',
  initialSearch = '',
  onSelectProduct,
}) => {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;
  const isTablet = width >= 720 && width < 1024;

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    setSearch(initialSearch);
  }, [initialSearch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadProducts(1, false);
    }, search ? 240 : 0);
    return () => clearTimeout(timer);
  }, [selectedCategory, search]);

  const loadProducts = async (page: number = 1, append: boolean = false) => {
    if (append) setLoadingMore(true);
    else setLoading(true);
    setError(null);

    try {
      // Backend enforces page_size <= 100
      const data = await apiService.getProducts({
        category: selectedCategory === 'All' ? undefined : selectedCategory,
        search: search.trim() || undefined,
        page,
        page_size: 48,
      });
      if (append) {
        setProducts((prev) => {
          const existingIds = new Set(prev.map((x) => x.id));
          return [...prev, ...data.filter((d) => !existingIds.has(d.id))];
        });
      } else {
        setProducts(data);
      }
      setCurrentPage(page);
      setHasMore(data.length === 48);
    } catch (err: any) {
      setError(err.message || 'Failed to load products from server');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const sortedProducts = [...products].sort((a, b) => {
    if (sortBy === 'price_asc') return a.suggested_price - b.suggested_price;
    if (sortBy === 'price_desc') return b.suggested_price - a.suggested_price;
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    return 0;
  });

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={true}>
      {/* Luxury Shop Header Banner */}
      <View style={styles.bannerSection}>
        <View style={styles.inner}>
          <View style={[styles.headerTop, width < 640 && { flexDirection: 'column', alignItems: 'flex-start' }]}>
            <View style={width < 640 ? { width: '100%' } : { flex: 1, minWidth: 240 }}>
              <Text style={styles.eyebrow}>AUTHENTIC INDIAN HANDICRAFTS MARKETPLACE</Text>
              <Text style={[styles.headerTitle, width < 640 && { fontSize: 26 }]}>
                {selectedCategory === 'All' ? 'Shop All GI Masterworks' : selectedCategory}
              </Text>
              <Text style={styles.headerSubtitle}>
                Showing {sortedProducts.length} handcrafted pieces verified directly with regional artisan collectives
              </Text>
            </View>

            <View style={styles.viewToggleGroup}>
              <TouchableOpacity
                style={[styles.viewToggleBtn, viewMode === 'cards' && styles.viewToggleBtnActive]}
                onPress={() => setViewMode('cards')}
              >
                <Text style={[styles.viewToggleText, viewMode === 'cards' && styles.viewToggleTextActive]}>
                  ❖ Grid
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.viewToggleBtn, viewMode === 'table' && styles.viewToggleBtnActive]}
                onPress={() => setViewMode('table')}
              >
                <Text style={[styles.viewToggleText, viewMode === 'table' && styles.viewToggleTextActive]}>
                  ☰ Catalog List
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Search & Sort Controls */}
          <View style={styles.filterControlsRow}>
            <View style={styles.searchWrapper}>
              <SearchBar
                value={search}
                onChangeText={setSearch}
                placeholder="Search Banarasi, Dhokra, Blue Pottery, Madhubani, Channapatna..."
                onClear={() => setSearch('')}
              />
            </View>

            <View style={styles.sortStrip}>
              <Text style={styles.sortLabel}>SORT:</Text>
              {(
                [
                  { id: 'default', label: 'Featured' },
                  { id: 'price_asc', label: 'Price Low ↑' },
                  { id: 'price_desc', label: 'Price High ↓' },
                  { id: 'name', label: 'A–Z' },
                ] as const
              ).map((s) => (
                <TouchableOpacity
                  key={s.id}
                  style={[styles.sortPill, sortBy === s.id && styles.sortPillActive]}
                  onPress={() => setSortBy(s.id)}
                >
                  <Text style={[styles.sortPillText, sortBy === s.id && styles.sortPillTextActive]}>
                    {s.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Wrapped Category Filter Chips — Zero Horizontal Clipping */}
          <View style={styles.categoryChipsWrap}>
            {CRAFT_CATEGORIES.map((cat) => (
              <CategoryChip
                key={cat}
                label={cat}
                isSelected={selectedCategory === cat}
                onPress={() => setSelectedCategory(cat)}
              />
            ))}
          </View>
        </View>
      </View>

      {/* Main Results Container */}
      <View style={styles.inner}>
        {loading ? (
          <View style={styles.cardsGrid}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <View
                key={n}
                style={[
                  styles.productCol,
                  isDesktop ? styles.col4 : isTablet ? styles.col2 : styles.col1,
                ]}
              >
                <View style={styles.skeletonCard}>
                  <View style={styles.skeletonImg} />
                  <View style={styles.skeletonBody}>
                    <View style={[styles.skeletonLine, { width: '50%', height: 10 }]} />
                    <View style={[styles.skeletonLine, { width: '88%', height: 16 }]} />
                    <View style={[styles.skeletonLine, { width: '40%', height: 14 }]} />
                  </View>
                </View>
              </View>
            ))}
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={() => loadProducts(1, false)}>
              <Text style={styles.retryText}>Retry Loading</Text>
            </TouchableOpacity>
          </View>
        ) : sortedProducts.length === 0 ? (
          <EmptyState
            title="No Craft Works Match Query"
            message="Adjust search keywords or select 'All' categories to view all archived products."
            actionLabel="Reset Filters"
            onAction={() => {
              setSelectedCategory('All');
              setSearch('');
            }}
          />
        ) : viewMode === 'cards' ? (
          <>
            <View style={styles.cardsGrid}>
              {sortedProducts.map((p) => (
                <View
                  key={p.id}
                  style={[
                    styles.productCol,
                    isDesktop ? styles.col4 : isTablet ? styles.col2 : styles.col1,
                  ]}
                >
                  <ProductCard
                    product={p}
                    onPress={() => onSelectProduct(p)}
                    onQuickView={(prod) => setQuickViewProduct(prod)}
                  />
                </View>
              ))}
            </View>

            {hasMore && (
              <View style={styles.loadMoreRow}>
                <TouchableOpacity
                  style={styles.loadMoreBtn}
                  onPress={() => loadProducts(currentPage + 1, true)}
                  disabled={loadingMore}
                >
                  {loadingMore ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={styles.loadMoreText}>Load More GI Crafts →</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </>
        ) : (
          <View style={styles.specTableCard}>
            <View style={styles.tableHeader}>
              <Text style={[styles.th, { flex: 0.5 }]}>ID</Text>
              <Text style={[styles.th, { flex: 2.5 }]}>CRAFT PIECE</Text>
              <Text style={[styles.th, { flex: 1.5 }]}>CATEGORY</Text>
              <Text style={[styles.th, { flex: 1.5 }]}>MATERIAL</Text>
              <Text style={[styles.th, { flex: 1.4 }]}>ORIGIN</Text>
              <Text style={[styles.th, { flex: 1, textAlign: 'right' }]}>PRICE</Text>
            </View>
            {sortedProducts.map((p, index) => (
              <TouchableOpacity
                key={p.id}
                style={[styles.tableRow, index % 2 === 1 && styles.tableRowAlt]}
                onPress={() => onSelectProduct(p)}
                activeOpacity={0.75}
              >
                <Text style={[styles.td, { flex: 0.5, fontFamily: 'monospace', color: Colors.purpleDeep, fontWeight: '700' }]}>
                  #{p.id}
                </Text>
                <View style={[styles.productNameCell, { flex: 2.5 }]}>
                  <CraftImage
                    source={getProductImage(p)}
                    fallbackSource={selectSemanticImages(p)[0]}
                    style={styles.tableRowThumb}
                    resizeMode="cover"
                  />
                  <Text style={styles.productNameText} numberOfLines={1}>
                    {p.name}
                  </Text>
                </View>
                <Text style={[styles.td, { flex: 1.5, color: Colors.terracotta, fontWeight: '600' }]} numberOfLines={1}>
                  {p.category}
                </Text>
                <Text style={[styles.td, { flex: 1.5, color: Colors.textSecondary }]} numberOfLines={1}>
                  {p.material}
                </Text>
                <Text style={[styles.td, { flex: 1.4, color: Colors.textSecondary }]} numberOfLines={1}>
                  {p.location}
                </Text>
                <Text style={[styles.td, { flex: 1, textAlign: 'right', fontWeight: '800', color: Colors.purpleDeep }]}>
                  ₹{p.suggested_price.toLocaleString('en-IN')}
                </Text>
              </TouchableOpacity>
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
  bannerSection: {
    backgroundColor: Colors.cream,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingVertical: 32,
    marginBottom: 32,
  },
  inner: {
    maxWidth: 1360,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 24,
  },
  headerTop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: 16,
    marginBottom: 20,
  },
  eyebrow: {
    fontSize: 10.5,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.terracotta,
    letterSpacing: 1.4,
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 34,
    fontWeight: '800',
    color: Colors.indigoNight,
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  viewToggleGroup: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    padding: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  viewToggleBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 9 },
  viewToggleBtnActive: { backgroundColor: Colors.purpleDeep },
  viewToggleText: { fontSize: 12, fontWeight: '700', color: Colors.textSecondary },
  viewToggleTextActive: { color: '#FFFFFF' },
  filterControlsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    alignItems: 'center',
    marginBottom: 16,
  },
  searchWrapper: { flex: 1, minWidth: 260 },
  sortStrip: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  sortLabel: { fontSize: 10, fontFamily: 'monospace', fontWeight: '800', color: Colors.textMuted },
  sortPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sortPillActive: { backgroundColor: Colors.indigoNight, borderColor: Colors.indigoNight },
  sortPillText: { fontSize: 12, fontWeight: '700', color: Colors.textSecondary },
  sortPillTextActive: { color: Colors.goldSoft },
  categoryChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  cardsGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -10 },
  productCol: { paddingHorizontal: 10 },
  col4: { width: '24.8%' },
  col2: { width: '49.6%' },
  col1: { width: '100%' },
  loadMoreRow: { alignItems: 'center', marginTop: 20, marginBottom: 16 },
  loadMoreBtn: {
    backgroundColor: Colors.purpleDeep,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 999,
  },
  loadMoreText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '800' },
  errorContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 36,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  errorText: { fontSize: 14, color: Colors.terracottaDark, marginBottom: 14 },
  retryBtn: {
    backgroundColor: Colors.purpleDeep,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 999,
  },
  retryText: { color: '#FFFFFF', fontWeight: '800', fontSize: 12 },
  specTableCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: Colors.indigoNight,
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  th: { fontSize: 10, fontFamily: 'monospace', fontWeight: '800', color: Colors.goldSoft },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  tableRowAlt: { backgroundColor: Colors.creamWarm },
  td: { fontSize: 12.5, color: Colors.textPrimary, paddingRight: 8 },
  productNameCell: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingRight: 10 },
  tableRowThumb: { width: 42, height: 42, borderRadius: 10 },
  productNameText: { flex: 1, fontSize: 13, fontWeight: '700', color: Colors.indigoNight },
  skeletonCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: 20,
  },
  skeletonImg: { height: 270, backgroundColor: '#EDE6DB' },
  skeletonBody: { padding: 18, gap: 10 },
  skeletonLine: { borderRadius: 6, backgroundColor: '#F0EAE0' },
});
