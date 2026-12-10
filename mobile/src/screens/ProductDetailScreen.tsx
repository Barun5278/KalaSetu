import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  useWindowDimensions,
  Platform,
  Image,
} from 'react-native';
import { Colors, Gradients } from '../theme/colors';
import { Product, SimilarProduct } from '../types';
import { apiService } from '../services/api';
import { useCart } from '../context/CartContext';
import { getProductGalleryAngles, getArtisanAvatar, getProductImage, selectSemanticImages } from '../data/craftImages';
import { CraftImage } from '../components/CraftImage';
import { TiltCard } from '../components/motion/TiltCard';
import { MagneticButton } from '../components/motion/MagneticButton';
import { InteractiveHotspot } from '../components/motion/InteractiveHotspot';
import { LightboxModal, GalleryLightboxItem } from '../components/motion/LightboxModal';

interface ProductDetailScreenProps {
  product: Product;
  onBack: () => void;
  onSelectSimilarProduct: (similar: SimilarProduct) => void;
  onViewArtisan: (artisanId: number) => void;
}

export const ProductDetailScreen: React.FC<ProductDetailScreenProps> = ({
  product,
  onBack,
  onSelectSimilarProduct,
  onViewArtisan,
}) => {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;
  const isTablet = width >= 720 && width < 1024;

  const { addToCart, toggleWishlist, isWishlisted } = useCart();
  const wishlisted = isWishlisted(product.id);

  const [activeAngleIdx, setActiveAngleIdx] = useState<number>(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'story' | 'materials' | 'pricing' | 'shipping'>('story');
  const [selectedVariant, setSelectedVariant] = useState<string>('Heritage Masterwork');
  const [quantity, setQuantity] = useState<number>(1);
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false);

  const [similarProducts, setSimilarProducts] = useState<SimilarProduct[]>([]);
  const [loadingSimilar, setLoadingSimilar] = useState<boolean>(true);
  const [storyLang, setStoryLang] = useState<string>('original');
  const [translatedStoryMap, setTranslatedStoryMap] = useState<Record<string, string>>({});
  const [translatingStory, setTranslatingStory] = useState<boolean>(false);
  const [translateHint, setTranslateHint] = useState<string | null>(null);

  useEffect(() => {
    setActiveAngleIdx(0);
    setQuantity(1);
    setStoryLang('original');
    setTranslatedStoryMap({});
    setTranslateHint(null);
    loadSimilar();
  }, [product.id]);

  const handleTranslateStory = async (langCode: string) => {
    setTranslateHint(null);
    if (langCode === 'original') {
      setStoryLang('original');
      return;
    }
    if (translatedStoryMap[langCode]) {
      setStoryLang(langCode);
      return;
    }
    setTranslatingStory(true);
    try {
      const res = await apiService.translateCatalogText(
        product.description,
        'auto',
        langCode,
        [product.name, product.location]
      );
      if (res.translated_text) {
        setTranslatedStoryMap((prev) => ({ ...prev, [langCode]: res.translated_text! }));
        setStoryLang(langCode);
        setTranslateHint(
          `${res.cached ? 'Cached' : 'Offline NMT'} · ${res.engine || 'marianmt'}`
        );
      } else {
        setTranslateHint(res.message);
      }
    } catch (err: any) {
      setTranslateHint(err?.message || 'Offline translation unavailable.');
    } finally {
      setTranslatingStory(false);
    }
  };

  const loadSimilar = async () => {
    setLoadingSimilar(true);
    try {
      const recs = await apiService.getSimilarProducts(product.id, 4);
      setSimilarProducts(recs);
    } catch {
      setSimilarProducts([]);
    } finally {
      setLoadingSimilar(false);
    }
  };

  const galleryAngles = getProductGalleryAngles(product);
  const activeAngle = galleryAngles[activeAngleIdx] || galleryAngles[0];

  const lightboxItems: GalleryLightboxItem[] = galleryAngles.map((ang, idx) => ({
    id: `${product.id}-ang-${idx}`,
    imageSource: ang.source,
    title: `${product.name} — ${ang.title}`,
    collection: product.category,
    origin: product.location,
    artisanName: product.artisan_name || `${product.location} Guild`,
    description: ang.caption,
  }));

  const handleAddToCart = () => {
    addToCart(product, quantity, selectedVariant);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2000);
  };

  const artisanSurplus = Math.max(
    0,
    product.suggested_price - product.material_cost - product.labour_cost - product.packaging_cost
  );

  const variants = ['Heritage Masterwork', 'Gift Boxed Edition', 'Custom Artisan Finish'];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {/* Breadcrumb & Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backBtnText}>← Back to Shop</Text>
        </TouchableOpacity>
        <Text style={styles.breadcrumbText}>
          {product.category} · 📍 {product.location}
        </Text>
      </View>

      {/* Main 2-Column Luxury Product Stage */}
      <View style={[styles.mainRow, isDesktop ? styles.mainRowDesktop : styles.mainRowStacked]}>
        {/* LEFT COLUMN: IMMERSIVE MULTI-ANGLE PHOTOGRAPHY GALLERY */}
        <View style={isDesktop ? styles.galleryCol : styles.fullCol}>
          <TiltCard maxTilt={5} scale={1.01} style={styles.mainPhotoCard}>
            <TouchableOpacity
              style={styles.mainPhotoTouch}
              activeOpacity={0.95}
              onPress={() => setLightboxIdx(activeAngleIdx)}
            >
              <CraftImage
                source={activeAngle.source}
                fallbackSource={selectSemanticImages(product)[activeAngleIdx % 4]}
                style={styles.mainImage}
                resizeMode="cover"
              />
              <View style={styles.mainScrim} />

              {/* Craft Story Hotspots */}
              <InteractiveHotspot
                x={32}
                y={38}
                title={`${product.material} Texture`}
                description={`Hand-verified ${product.material} crafted in ${product.location}.`}
              />
              <InteractiveHotspot
                x={72}
                y={64}
                title={activeAngle.title}
                description={activeAngle.caption}
              />

              {/* Top Overlay Pill & Expand Button */}
              <View style={styles.photoTopRow}>
                <View style={styles.angleBadge}>
                  <Text style={styles.angleBadgeText}>{activeAngle.label}</Text>
                </View>
                <TouchableOpacity
                  style={styles.zoomBtn}
                  onPress={() => setLightboxIdx(activeAngleIdx)}
                >
                  <Text style={styles.zoomBtnText}>⤢ Zoom</Text>
                </TouchableOpacity>
              </View>

              {/* Bottom Caption Strip */}
              <View style={styles.photoBottomStrip}>
                <Text style={styles.photoTitle}>{activeAngle.title}</Text>
                <Text style={styles.photoCaption}>{activeAngle.caption}</Text>
              </View>
            </TouchableOpacity>
          </TiltCard>

          {/* 4-Photo Angle Switcher Thumbnails */}
          <View style={styles.thumbsGrid}>
            {galleryAngles.map((ang, idx) => {
              const selected = idx === activeAngleIdx;
              return (
                <TouchableOpacity
                  key={ang.label}
                  style={[styles.thumbCard, selected && styles.thumbCardSelected]}
                  onPress={() => setActiveAngleIdx(idx)}
                  activeOpacity={0.85}
                >
                  <Image source={ang.source} style={styles.thumbImg} resizeMode="cover" />
                  <View style={styles.thumbScrim} />
                  <Text style={styles.thumbLabel} numberOfLines={1}>
                    {ang.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* RIGHT COLUMN: STORY, ARTISAN LINK, PRICING & PURCHASE */}
        <View style={isDesktop ? styles.infoCol : styles.fullCol}>
          <View style={styles.infoCard}>
            <View style={styles.metaHeaderRow}>
              <View style={styles.catBadge}>
                <Text style={styles.catBadgeText}>{product.category.toUpperCase()}</Text>
              </View>
              <Text style={styles.ratingBadge}>★ 4.9 · GI Authenticated</Text>
            </View>

            <Text style={styles.productTitle}>{product.name}</Text>

            {/* Artisan Guild Mini-Card */}
            <TouchableOpacity
              style={styles.artisanLinkCard}
              onPress={() => onViewArtisan(product.artisan_id)}
              activeOpacity={0.85}
            >
              <Image
                source={getArtisanAvatar(product.artisan_id)}
                style={styles.artisanAvatar}
                resizeMode="cover"
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.artisanByLabel}>CRAFTED BY</Text>
                <Text style={styles.artisanNameText}>
                  {product.artisan_name || `${product.location} Master Collective`}
                </Text>
                <Text style={styles.artisanLocText}>📍 {product.location}</Text>
              </View>
              <Text style={styles.artisanVisitText}>View Guild →</Text>
            </TouchableOpacity>

            {/* Price & Availability */}
            <View style={styles.priceBox}>
              <View>
                <Text style={styles.priceLabel}>DIRECT FAIR-TRADE PRICE</Text>
                <Text style={styles.priceValue}>
                  ₹{product.suggested_price.toLocaleString('en-IN')}
                </Text>
              </View>
              <View style={styles.stockPill}>
                <View style={styles.stockDot} />
                <Text style={styles.stockText}>{product.quantity} Available in Studio</Text>
              </View>
            </View>

            {/* Edition Variants */}
            <Text style={styles.controlLabel}>SELECT EDITION</Text>
            <View style={styles.variantsRow}>
              {variants.map((v) => {
                const active = selectedVariant === v;
                return (
                  <TouchableOpacity
                    key={v}
                    style={[styles.variantChip, active && styles.variantChipActive]}
                    onPress={() => setSelectedVariant(v)}
                  >
                    <Text style={[styles.variantChipText, active && styles.variantChipTextActive]}>
                      {v}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Quantity + Actions */}
            <View style={styles.purchaseBar}>
              <View style={styles.stepper}>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <Text style={styles.stepBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.stepValue}>{quantity}</Text>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => setQuantity(Math.min(Math.max(1, product.quantity), quantity + 1))}
                >
                  <Text style={styles.stepBtnText}>+</Text>
                </TouchableOpacity>
              </View>

              <MagneticButton
                style={[
                  styles.addToBagBtn,
                  Platform.OS === 'web'
                    ? ({ backgroundImage: addedFeedback ? Gradients.emeraldBrass : Gradients.purpleViolet } as any)
                    : {},
                ]}
                onPress={handleAddToCart}
              >
                <Text style={styles.addToBagText}>
                  {addedFeedback
                    ? '✓ Added to Bag'
                    : `Add to Bag · ₹${(product.suggested_price * quantity).toLocaleString('en-IN')}`}
                </Text>
              </MagneticButton>

              <TouchableOpacity
                style={[styles.wishBtn, wishlisted && styles.wishBtnActive]}
                onPress={() => toggleWishlist(product.id)}
                accessibilityLabel="Toggle Wishlist"
              >
                <Text style={[styles.wishIcon, wishlisted && styles.wishIconActive]}>
                  {wishlisted ? '♥' : '♡'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Tabbed Story / Materials / Economics / Dispatch */}
            <View style={styles.tabsHeader}>
              {(
                [
                  { id: 'story', label: 'Story' },
                  { id: 'materials', label: 'Materials' },
                  { id: 'pricing', label: 'Fair Economics' },
                  { id: 'shipping', label: 'Dispatch' },
                ] as const
              ).map((t) => {
                const active = activeTab === t.id;
                return (
                  <TouchableOpacity
                    key={t.id}
                    style={[styles.tabPill, active && styles.tabPillActive]}
                    onPress={() => setActiveTab(t.id)}
                  >
                    <Text style={[styles.tabPillText, active && styles.tabPillTextActive]}>
                      {t.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.tabBody}>
              {activeTab === 'story' && (
                <View>
                  <Text style={styles.storyCopy}>
                    {storyLang === 'original'
                      ? product.description
                      : translatedStoryMap[storyLang] || product.description}
                  </Text>

                  {/* Offline Neural Translation Bar (Zero API Keys) */}
                  <View style={{ marginTop: 14, marginBottom: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: Colors.border }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                      <Text style={{ fontSize: 10, fontFamily: 'monospace', fontWeight: '800', color: Colors.textMuted, letterSpacing: 1 }}>
                        READ IN REGIONAL LANGUAGE (OFFLINE NMT)
                      </Text>
                      {translatingStory && <ActivityIndicator size="small" color={Colors.purpleDeep} />}
                    </View>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                      {[
                        { code: 'original', label: 'Original' },
                        { code: 'hi', label: 'हिन्दी' },
                        { code: 'bn', label: 'বাংলা' },
                        { code: 'ta', label: 'தமிழ்' },
                        { code: 'te', label: 'తెలుగు' },
                        { code: 'gu', label: 'ગુજરાતી' },
                        { code: 'or', label: 'ଓଡ଼ିଆ' },
                        { code: 'kn', label: 'ಕನ್ನಡ' },
                        { code: 'ur', label: 'اردو' },
                      ].map((opt) => {
                        const active = storyLang === opt.code;
                        return (
                          <TouchableOpacity
                            key={opt.code}
                            disabled={translatingStory}
                            onPress={() => handleTranslateStory(opt.code)}
                            style={{
                              paddingHorizontal: 10,
                              paddingVertical: 5,
                              borderRadius: 999,
                              borderWidth: 1,
                              borderColor: active ? Colors.purpleDeep : Colors.border,
                              backgroundColor: active ? Colors.surfaceLight : '#FFFFFF',
                            }}
                          >
                            <Text style={{ fontSize: 11, fontWeight: active ? '800' : '600', color: active ? Colors.purpleDeep : Colors.textSecondary }}>
                              {opt.label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                    {translateHint && (
                      <Text style={{ fontSize: 10, fontFamily: 'monospace', color: Colors.emeraldDeep, marginTop: 6 }}>
                        {translateHint}
                      </Text>
                    )}
                  </View>

                  <View style={styles.kvGrid}>
                    <View style={styles.kvBox}>
                      <Text style={styles.kvLabel}>CLUSTER ORIGIN</Text>
                      <Text style={styles.kvVal}>{product.location}</Text>
                    </View>
                    <View style={styles.kvBox}>
                      <Text style={styles.kvLabel}>ARTISAN LANGUAGE</Text>
                      <Text style={styles.kvVal}>{product.language}</Text>
                    </View>
                  </View>
                </View>
              )}

              {activeTab === 'materials' && (
                <View style={styles.kvList}>
                  <View style={styles.kvRow}>
                    <Text style={styles.kvKey}>Raw Materials</Text>
                    <Text style={styles.kvData}>{product.material}</Text>
                  </View>
                  <View style={styles.kvRow}>
                    <Text style={styles.kvKey}>Dimensions</Text>
                    <Text style={styles.kvData}>{product.dimensions}</Text>
                  </View>
                  <View style={styles.kvRow}>
                    <Text style={styles.kvKey}>Craft Method</Text>
                    <Text style={styles.kvData}>100% Handmade Traditional Process</Text>
                  </View>
                </View>
              )}

              {activeTab === 'pricing' && (
                <View style={styles.econCard}>
                  <View style={styles.kvRow}>
                    <Text style={styles.kvKey}>Raw Material Cost</Text>
                    <Text style={styles.kvData}>₹{product.material_cost.toLocaleString('en-IN')}</Text>
                  </View>
                  <View style={styles.kvRow}>
                    <Text style={styles.kvKey}>Artisan Labor Wage</Text>
                    <Text style={styles.kvData}>₹{product.labour_cost.toLocaleString('en-IN')}</Text>
                  </View>
                  <View style={styles.kvRow}>
                    <Text style={styles.kvKey}>Protective Packaging</Text>
                    <Text style={styles.kvData}>₹{product.packaging_cost.toLocaleString('en-IN')}</Text>
                  </View>
                  <View style={[styles.kvRow, { borderBottomWidth: 0, paddingTop: 10 }]}>
                    <Text style={styles.surplusKey}>Direct Guild Margin</Text>
                    <Text style={styles.surplusVal}>₹{artisanSurplus.toFixed(0)}</Text>
                  </View>
                </View>
              )}

              {activeTab === 'shipping' && (
                <View style={{ gap: 6 }}>
                  <Text style={styles.shipLine}>• Dispatched directly from {product.location} within 48 hours.</Text>
                  <Text style={styles.shipLine}>• Includes official DPIIT Geographical Indication Provenance Certificate.</Text>
                  <Text style={styles.shipLine}>• 14-day collector authenticity & inspection guarantee.</Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </View>

      {/* AI TF-IDF Semantically Similar Handcrafts */}
      <View style={styles.similarSection}>
        <View style={styles.similarHeader}>
          <View>
            <Text style={styles.similarPre}>POWERED BY TF-IDF COSINE SIMILARITY</Text>
            <Text style={styles.similarTitle}>Related Heritage Masterworks</Text>
          </View>
        </View>

        {loadingSimilar ? (
          <ActivityIndicator size="small" color={Colors.purpleDeep} style={{ marginVertical: 24 }} />
        ) : (
          <View style={styles.similarGrid}>
            {similarProducts.map((sim) => {
              const simAsProduct: Product = {
                id: sim.id,
                artisan_id: product.artisan_id,
                name: sim.name,
                category: sim.category,
                material: sim.material,
                dimensions: '',
                material_cost: 0,
                labour_cost: 0,
                packaging_cost: 0,
                suggested_price: sim.suggested_price,
                quantity: 1,
                location: sim.location,
                language: 'Hindi',
                tags: [],
                description: '',
                is_synthetic: false,
                image_path: sim.image_path,
              };
              return (
                <View
                  key={sim.id}
                  style={[styles.simCol, isDesktop ? styles.col4 : isTablet ? styles.col2 : styles.col1]}
                >
                  <TouchableOpacity
                    style={[
                      styles.simCard,
                      Platform.OS === 'web' ? ({ className: 'hover-lift hover-zoom-container' } as any) : {},
                    ]}
                    onPress={() => onSelectSimilarProduct(sim)}
                    activeOpacity={0.9}
                  >
                    <View style={styles.simImageFrame}>
                      <Image
                        source={getProductImage(simAsProduct)}
                        style={[styles.simImage, Platform.OS === 'web' ? ({ className: 'hover-zoom-img' } as any) : {}]}
                        resizeMode="cover"
                      />
                      <View style={styles.simScorePill}>
                        <Text style={styles.simScoreText}>
                          {(sim.similarity_score * 100).toFixed(0)}% Match
                        </Text>
                      </View>
                    </View>
                    <View style={styles.simBody}>
                      <Text style={styles.simCat}>{sim.category}</Text>
                      <Text style={styles.simName} numberOfLines={2}>{sim.name}</Text>
                      <View style={styles.simFooter}>
                        <Text style={styles.simPrice}>₹{sim.suggested_price.toLocaleString('en-IN')}</Text>
                        <Text style={styles.simOrigin}>📍 {sim.location}</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}
      </View>

      {/* Fullscreen Multi-Angle Lightbox */}
      <LightboxModal
        items={lightboxItems}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
        onViewArtisan={() => onViewArtisan(product.artisan_id)}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.ivory },
  scrollContent: {
    maxWidth: 1360,
    width: '100%',
    alignSelf: 'center',
    padding: 24,
    paddingBottom: 60,
  },
  topBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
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
  breadcrumbText: { fontSize: 12, color: Colors.textSecondary, fontWeight: '600' },
  mainRow: { gap: 32, marginBottom: 48 },
  mainRowDesktop: { flexDirection: 'row', alignItems: 'flex-start' },
  mainRowStacked: { flexDirection: 'column' },
  galleryCol: { flex: 1.15 },
  infoCol: { flex: 0.95 },
  fullCol: { width: '100%' },
  mainPhotoCard: {
    height: 490,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#1E1638',
    borderWidth: 1.5,
    borderColor: Colors.goldSoft,
    marginBottom: 14,
  },
  mainPhotoTouch: { flex: 1, position: 'relative', justifyContent: 'space-between' },
  mainImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  mainScrim: {
    ...StyleSheet.absoluteFillObject,
    ...(Platform.OS === 'web'
      ? ({
          backgroundImage:
            'linear-gradient(180deg, rgba(20,14,38,0.22) 0%, rgba(20,14,38,0.04) 45%, rgba(20,14,38,0.84) 100%)',
        } as any)
      : { backgroundColor: 'rgba(20,14,38,0.32)' }),
  },
  photoTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 18,
    zIndex: 2,
  },
  angleBadge: {
    backgroundColor: 'rgba(30, 22, 56, 0.8)',
    borderWidth: 1,
    borderColor: Colors.goldMuted,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  angleBadgeText: { color: Colors.goldSoft, fontSize: 10, fontFamily: 'monospace', fontWeight: '800' },
  zoomBtn: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
  zoomBtnText: { color: Colors.indigoNight, fontSize: 11.5, fontWeight: '800' },
  photoBottomStrip: { padding: 20, zIndex: 2 },
  photoTitle: { fontSize: 17, fontWeight: '800', color: '#FFFFFF' },
  photoCaption: { fontSize: 12.5, color: 'rgba(255,255,255,0.82)', marginTop: 2 },
  thumbsGrid: { flexDirection: 'row', gap: 10 },
  thumbCard: {
    flex: 1,
    height: 92,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'flex-end',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  thumbCardSelected: {
    borderColor: Colors.purpleDeep,
    ...(Platform.OS === 'web' ? ({ boxShadow: '0 6px 16px rgba(62, 26, 120, 0.25)' } as any) : {}),
  },
  thumbImg: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  thumbScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(20, 14, 38, 0.35)',
  },
  thumbLabel: {
    padding: 6,
    fontSize: 9,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: '#FFFFFF',
    zIndex: 2,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 28,
    borderWidth: 1,
    borderColor: Colors.border,
    ...(Platform.OS === 'web' ? ({ boxShadow: '0 12px 36px rgba(30,22,56,0.06)' } as any) : {}),
  },
  metaHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  catBadge: {
    backgroundColor: Colors.surfaceLight,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  catBadgeText: { fontSize: 10, fontFamily: 'monospace', fontWeight: '800', color: Colors.purpleDeep },
  ratingBadge: { fontSize: 12.5, fontWeight: '700', color: Colors.emeraldDeep },
  productTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.indigoNight,
    lineHeight: 34,
    marginBottom: 18,
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  artisanLinkCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.surfaceWarm,
    borderWidth: 1,
    borderColor: Colors.goldSoft,
    borderRadius: 16,
    padding: 12,
    marginBottom: 20,
  },
  artisanAvatar: { width: 48, height: 48, borderRadius: 24 },
  artisanByLabel: { fontSize: 9, fontFamily: 'monospace', fontWeight: '800', color: Colors.terracotta },
  artisanNameText: { fontSize: 14, fontWeight: '800', color: Colors.indigoNight },
  artisanLocText: { fontSize: 11.5, color: Colors.textSecondary },
  artisanVisitText: { fontSize: 12, fontWeight: '800', color: Colors.purpleDeep },
  priceBox: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    marginBottom: 18,
  },
  priceLabel: { fontSize: 9.5, fontFamily: 'monospace', fontWeight: '700', color: Colors.textMuted },
  priceValue: { fontSize: 32, fontWeight: '900', color: Colors.purpleDeep },
  stockPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.emeraldLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  stockDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: Colors.emeraldDeep },
  stockText: { fontSize: 11.5, fontWeight: '700', color: Colors.emeraldDeep },
  controlLabel: {
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.textMuted,
    letterSpacing: 1,
    marginBottom: 8,
  },
  variantsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  variantChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: '#FFFFFF',
  },
  variantChipActive: { borderColor: Colors.purpleDeep, backgroundColor: Colors.surfaceLight },
  variantChipText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  variantChipTextActive: { color: Colors.purpleDeep, fontWeight: '800' },
  purchaseBar: { flexDirection: 'row', gap: 10, alignItems: 'center', marginBottom: 24 },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.cream,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  stepBtn: { width: 36, height: 46, alignItems: 'center', justifyContent: 'center' },
  stepBtnText: { fontSize: 18, fontWeight: '700', color: Colors.indigoNight },
  stepValue: { paddingHorizontal: 10, fontSize: 14, fontWeight: '800', color: Colors.indigoNight },
  addToBagBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: Colors.purpleDeep,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  addToBagText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '800' },
  wishBtn: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: Colors.cream,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wishBtnActive: { backgroundColor: '#FFF0EE', borderColor: Colors.coral },
  wishIcon: { fontSize: 20, color: Colors.textSecondary },
  wishIconActive: { color: Colors.coral },
  tabsHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    paddingBottom: 12,
    marginBottom: 16,
  },
  tabPill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: Colors.cream },
  tabPillActive: { backgroundColor: Colors.indigoNight },
  tabPillText: { fontSize: 12, fontWeight: '700', color: Colors.textSecondary },
  tabPillTextActive: { color: Colors.goldSoft },
  tabBody: { minHeight: 110 },
  storyCopy: { fontSize: 14, color: Colors.textPrimary, lineHeight: 22, marginBottom: 16 },
  kvGrid: { flexDirection: 'row', gap: 12 },
  kvBox: { flex: 1, backgroundColor: Colors.creamWarm, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: Colors.borderLight },
  kvLabel: { fontSize: 9, fontFamily: 'monospace', fontWeight: '700', color: Colors.textMuted },
  kvVal: { fontSize: 13, fontWeight: '700', color: Colors.indigoNight, marginTop: 2 },
  kvList: { gap: 8 },
  econCard: { backgroundColor: Colors.creamWarm, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: Colors.border },
  kvRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  kvKey: { fontSize: 13, color: Colors.textSecondary },
  kvData: { fontSize: 13, fontWeight: '700', color: Colors.indigoNight },
  surplusKey: { fontSize: 13.5, fontWeight: '800', color: Colors.emeraldDeep },
  surplusVal: { fontSize: 15, fontWeight: '900', color: Colors.emeraldDeep },
  shipLine: { fontSize: 13, color: Colors.textPrimary, lineHeight: 20 },

  /* SIMILAR RECOMMENDATIONS */
  similarSection: { marginTop: 12 },
  similarHeader: { marginBottom: 20 },
  similarPre: { fontSize: 10, fontFamily: 'monospace', fontWeight: '800', color: Colors.terracotta, letterSpacing: 1.2 },
  similarTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.indigoNight,
    marginTop: 4,
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  similarGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -10 },
  simCol: { paddingHorizontal: 10, marginBottom: 20 },
  col4: { width: '25%' },
  col2: { width: '50%' },
  col1: { width: '100%' },
  simCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...(Platform.OS === 'web' ? ({ boxShadow: '0 8px 24px rgba(30,22,56,0.06)' } as any) : {}),
  },
  simImageFrame: { height: 200, position: 'relative', overflow: 'hidden', backgroundColor: '#1E1638' },
  simImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  simScorePill: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: Colors.emeraldDeep,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  simScoreText: { color: Colors.goldSoft, fontSize: 10, fontWeight: '800' },
  simBody: { padding: 16 },
  simCat: { fontSize: 10, fontWeight: '700', color: Colors.terracotta, marginBottom: 4 },
  simName: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.indigoNight,
    lineHeight: 20,
    minHeight: 40,
    marginBottom: 10,
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  simFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  simPrice: { fontSize: 16, fontWeight: '900', color: Colors.purpleDeep },
  simOrigin: { fontSize: 11, color: Colors.textSecondary },
});
