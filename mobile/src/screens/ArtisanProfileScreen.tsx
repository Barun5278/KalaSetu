import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Platform,
  Image,
  useWindowDimensions,
} from 'react-native';
import { Colors } from '../theme/colors';
import { ProductCard } from '../components/ProductCard';
import { QuickViewModal } from '../components/QuickViewModal';
import { Artisan, Product } from '../types';
import { apiService } from '../services/api';
import { getArtisanAvatar } from '../data/craftImages';
import { MagneticButton } from '../components/motion/MagneticButton';
import { TiltCard } from '../components/motion/TiltCard';

interface ArtisanProfileScreenProps {
  artisanId: number;
  onBack: () => void;
  onSelectProduct: (product: Product) => void;
}

export const ArtisanProfileScreen: React.FC<ArtisanProfileScreenProps> = ({
  artisanId,
  onBack,
  onSelectProduct,
}) => {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;
  const isTablet = width >= 720 && width < 1024;

  const [artisan, setArtisan] = useState<Artisan | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    loadProfile();
  }, [artisanId]);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const data = await apiService.getArtisanById(artisanId);
      if (data) {
        setArtisan(data.artisan);
        setProducts(data.products);
      }
    } catch {
      // Handled smoothly
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.purpleDeep} />
        <Text style={styles.loadingText}>Loading artisan dossier...</Text>
      </View>
    );
  }

  if (!artisan) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Artisan guild dossier not found.</Text>
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <Text style={styles.backButtonText}>← Return to Guilds</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <View style={styles.navTopBar}>
        <MagneticButton style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backBtnText}>← Back to Artisans</Text>
        </MagneticButton>
        <Text style={styles.topBarCode}>📍 {artisan.location} · {artisan.craft_specialty}</Text>
      </View>

      {/* Editorial Artisan Hero Banner */}
      <TiltCard maxTilt={4} scale={1.01} style={styles.heroCard}>
        <Image
          source={getArtisanAvatar(artisan.id, artisan.craft_specialty)}
          style={styles.heroImage}
          resizeMode="cover"
        />
        <View style={styles.heroScrim} />
        <View style={styles.heroContent}>
          <View style={styles.badgesRow}>
            <View style={styles.verifiedPill}>
              <Text style={styles.verifiedText}>✓ GI CERTIFIED COLLECTIVE</Text>
            </View>
            <View style={styles.locPill}>
              <Text style={styles.locPillText}>📍 {artisan.location}</Text>
            </View>
          </View>
          <Text style={styles.artisanName}>{artisan.name}</Text>
          <Text style={styles.specialtyLine}>
            Tradition: {artisan.craft_specialty} · Language: {artisan.preferred_language}
          </Text>
        </View>
      </TiltCard>

      {/* Story & Metadata Card */}
      <View style={styles.storyCard}>
        <View style={styles.storyCol}>
          <Text style={styles.storyEyebrow}>HERITAGE & STUDIO STORY</Text>
          <Text style={styles.storyBody}>
            {artisan.bio ||
              `Preserving authentic generational ${artisan.craft_specialty} mastery in ${artisan.location}. Working directly with conscious collectors to sustain regional craft techniques and fair artisan wages.`}
          </Text>
        </View>

        <View style={styles.metaGrid}>
          <View style={styles.metaBox}>
            <Text style={styles.metaLabel}>CRAFT SECTOR</Text>
            <Text style={styles.metaValue}>{artisan.craft_specialty}</Text>
          </View>
          <View style={styles.metaBox}>
            <Text style={styles.metaLabel}>CLUSTER REGION</Text>
            <Text style={styles.metaValue}>{artisan.location}</Text>
          </View>
          <View style={styles.metaBox}>
            <Text style={styles.metaLabel}>DIALECT / SCRIPT</Text>
            <Text style={styles.metaValue}>{artisan.preferred_language}</Text>
          </View>
          <View style={styles.metaBox}>
            <Text style={styles.metaLabel}>GUILD LIAISON</Text>
            <Text style={styles.metaValue}>{artisan.contact_info || 'guild@kalasetu.org'}</Text>
          </View>
        </View>
      </View>

      {/* Products by This Guild */}
      <View style={styles.catalogHeader}>
        <Text style={styles.catalogEyebrow}>CURATED STUDIO WORKS</Text>
        <Text style={styles.catalogTitle}>Craft Works by This Guild ({products.length})</Text>
      </View>

      <View style={styles.productsGrid}>
        {products.map((p) => (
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
  scrollContent: { maxWidth: 1360, width: '100%', alignSelf: 'center', padding: 24, paddingBottom: 60 },
  centerContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 48 },
  loadingText: { marginTop: 12, fontSize: 13, color: Colors.textSecondary },
  errorText: { fontSize: 16, color: Colors.terracottaDark, marginBottom: 16 },
  backButton: { backgroundColor: Colors.purpleDeep, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 999 },
  backButtonText: { color: '#FFFFFF', fontWeight: '700' },
  navTopBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  backBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
  },
  backBtnText: { fontSize: 12.5, fontWeight: '800', color: Colors.purpleDeep },
  topBarCode: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  heroCard: {
    height: 360,
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'flex-end',
    marginBottom: 28,
    backgroundColor: '#1E1638',
    borderWidth: 1.5,
    borderColor: Colors.goldSoft,
  },
  heroImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  heroScrim: {
    ...StyleSheet.absoluteFillObject,
    ...(Platform.OS === 'web'
      ? ({
          backgroundImage:
            'linear-gradient(180deg, rgba(20,14,38,0.15) 0%, rgba(20,14,38,0.88) 100%)',
        } as any)
      : { backgroundColor: 'rgba(20,14,38,0.45)' }),
  },
  heroContent: { padding: 32, zIndex: 2 },
  badgesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 12 },
  verifiedPill: { backgroundColor: Colors.emeraldDeep, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 },
  verifiedText: { color: Colors.goldSoft, fontSize: 10, fontFamily: 'monospace', fontWeight: '800' },
  locPill: { backgroundColor: 'rgba(255,255,255,0.18)', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 },
  locPillText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  artisanName: {
    fontSize: 34,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 6,
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  specialtyLine: { fontSize: 14, color: Colors.goldSoft, fontWeight: '600' },
  storyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 28,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 36,
    gap: 24,
  },
  storyCol: {},
  storyEyebrow: { fontSize: 10, fontFamily: 'monospace', fontWeight: '800', color: Colors.terracotta, letterSpacing: 1.2, marginBottom: 8 },
  storyBody: { fontSize: 15.5, color: Colors.textPrimary, lineHeight: 25 },
  metaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  metaBox: {
    flex: 1,
    minWidth: 200,
    backgroundColor: Colors.creamWarm,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  metaLabel: { fontSize: 9.5, fontFamily: 'monospace', fontWeight: '700', color: Colors.textMuted, marginBottom: 4 },
  metaValue: { fontSize: 14, fontWeight: '800', color: Colors.indigoNight },
  catalogHeader: { marginBottom: 20 },
  catalogEyebrow: { fontSize: 10, fontFamily: 'monospace', fontWeight: '800', color: Colors.purpleDeep, letterSpacing: 1.2 },
  catalogTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.indigoNight,
    marginTop: 4,
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  productsGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -10 },
  productCol: { paddingHorizontal: 10 },
  col4: { width: '25%' },
  col2: { width: '50%' },
  col1: { width: '100%' },
});
