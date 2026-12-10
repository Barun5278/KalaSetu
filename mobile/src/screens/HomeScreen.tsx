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
  TextInput,
} from 'react-native';
import { Colors, Gradients } from '../theme/colors';
import { ProductCard } from '../components/ProductCard';
import { ArtisanCard } from '../components/ArtisanCard';
import { QuickViewModal } from '../components/QuickViewModal';
import { Product, Artisan } from '../types';
import { apiService } from '../services/api';
import {
  getProductImage,
  getCategoryHeroImage,
  EXHIBITION_GALLERY_ITEMS,
  CRAFT_ASSETS,
} from '../data/craftImages';
import { TiltCard } from '../components/motion/TiltCard';
import { MagneticButton } from '../components/motion/MagneticButton';
import { InteractiveHotspot } from '../components/motion/InteractiveHotspot';
import { RevealOnScroll } from '../components/motion/MotionEngine';
import { LightboxModal } from '../components/motion/LightboxModal';

interface HomeScreenProps {
  onNavigateToCatalog: (category?: string) => void;
  onNavigateToCategories: () => void;
  onNavigateToGallery: () => void;
  onSelectProduct: (product: Product) => void;
  onSelectProductById: (productId: number) => void;
  onSelectArtisan: (artisan: Artisan) => void;
  onSelectArtisanById: (artisanId: number) => void;
  onNavigateToArtisans: () => void;
  onNavigateToML: () => void;
  onNavigateToCataloging: () => void;
}

const FEATURED_CATEGORIES = [
  { name: 'Handloom textiles', display: 'Textiles & Handloom', origin: 'Varanasi · Kanchipuram', accent: '#3E1A78' },
  { name: 'Pottery and ceramics', display: 'Pottery & Ceramics', origin: 'Jaipur · Bankura · Khurja', accent: '#134E3A' },
  { name: 'Wooden handicrafts', display: 'Wooden Handicrafts', origin: 'Channapatna · Kashmir', accent: '#9A441A' },
  { name: 'Metal crafts', display: 'Brass & Metal Crafts', origin: 'Bastar · Bidar · Moradabad', accent: '#9B6F18' },
  { name: 'Handmade jewellery', display: 'Handmade Jewellery', origin: 'Cuttack · Jaipur', accent: '#831843' },
  { name: 'Home decor', display: 'Paintings & Art', origin: 'Madhubani · Raghurajpur', accent: '#0D3829' },
  { name: 'Embroidery', display: 'Embroidery & Shawls', origin: 'Lucknow · Kutch · Kashmir', accent: '#C64B32' },
  { name: 'Bags and accessories', display: 'Traditional Accessories', origin: 'Shantiniketan · Pipili', accent: '#B45309' },
];

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigateToCatalog,
  onNavigateToCategories,
  onNavigateToGallery,
  onSelectProduct,
  onSelectProductById,
  onSelectArtisan,
  onSelectArtisanById,
  onNavigateToArtisans,
  onNavigateToML,
  onNavigateToCataloging,
}) => {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;
  const isTablet = width >= 720 && width < 1024;

  const [trendingProducts, setTrendingProducts] = useState<Product[]>([]);
  const [featuredArtisans, setFeaturedArtisans] = useState<Artisan[]>([]);
  const [totalProducts, setTotalProducts] = useState<number>(2147);
  const [totalArtisans, setTotalArtisans] = useState<number>(50);
  const [selectedK, setSelectedK] = useState<number>(12);
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [emailInput, setEmailInput] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [heroMouse, setHeroMouse] = useState({ x: 0, y: 0 });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [paged, arts, mlStatus] = await Promise.all([
        apiService.getPaginatedProducts({ page: 1, page_size: 40 }),
        apiService.getArtisans(),
        apiService.getMLStatus().catch(() => null),
      ]);
      const prods = paged.items || [];
      if (typeof paged.total === 'number' && paged.total > 0) setTotalProducts(paged.total);
      if (arts && arts.length > 0) setTotalArtisans(arts.length);
      if (mlStatus && typeof mlStatus.selected_k === 'number') setSelectedK(mlStatus.selected_k);
      // Curate a diverse showcase across distinct categories rather than 8 items from row 1-8
      const seenCats = new Set<string>();
      const diverse: Product[] = [];
      for (const p of prods) {
        if (!seenCats.has(p.category)) {
          seenCats.add(p.category);
          diverse.push(p);
        }
        if (diverse.length >= 8) break;
      }
      if (diverse.length < 8) {
        for (const p of prods) {
          if (!diverse.find((d) => d.id === p.id)) {
            diverse.push(p);
          }
          if (diverse.length >= 8) break;
        }
      }
      setTrendingProducts(diverse);
      // Showcase 4 diverse guild specialties (zero orphan slots)
      setFeaturedArtisans([arts[0], arts[8], arts[15], arts[19]].filter(Boolean));
    } catch {
      // Handled gracefully by api fallback
    } finally {
      setLoading(false);
    }
  };

  const handleHeroMouseMove = (e: any) => {
    if (Platform.OS !== 'web') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const y = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    setHeroMouse({ x, y });
  };

  const handleSubscribe = () => {
    if (emailInput.trim()) {
      setSubscribed(true);
      setTimeout(() => {
        setEmailInput('');
        setSubscribed(false);
      }, 3500);
    }
  };

  const heroFeature = trendingProducts[0];
  const exhibitionPreview = EXHIBITION_GALLERY_ITEMS.slice(0, 4);

  return (
    <ScrollView style={styles.pageRoot} contentContainerStyle={styles.pageContent} showsVerticalScrollIndicator={true}>
      {/* ================================================================== */}
      {/* 1. ROYAL INDIGO & BRASS LUXURY HERO SECTION                        */}
      {/* ================================================================== */}
      <View
        style={[
          styles.heroBand,
          Platform.OS === 'web'
            ? ({ backgroundImage: Gradients.heroRoyal } as any)
            : { backgroundColor: Colors.indigoNight },
        ]}
        {...(Platform.OS === 'web' ? ({ onMouseMove: handleHeroMouseMove } as any) : {})}
      >
        {/* Subtle Animated Ambient Glows */}
        <View
          style={[
            styles.heroOrbGold,
            Platform.OS === 'web'
              ? ({
                  transform: `translate3d(${(heroMouse.x * -28).toFixed(1)}px, ${(heroMouse.y * -24).toFixed(1)}px, 0)`,
                  transition: 'transform 0.3s ease-out',
                } as any)
              : {},
          ]}
        />
        <View
          style={[
            styles.heroOrbTerracotta,
            Platform.OS === 'web'
              ? ({
                  transform: `translate3d(${(heroMouse.x * 26).toFixed(1)}px, ${(heroMouse.y * 26).toFixed(1)}px, 0)`,
                  transition: 'transform 0.3s ease-out',
                } as any)
              : {},
          ]}
        />

        <View style={[styles.heroInner, isDesktop ? styles.heroRowDesktop : styles.heroRowStacked]}>
          {/* Left Story & CTA Column */}
          <View style={styles.heroLeftCol}>
            <View style={styles.heroEyebrowPill}>
              <Text style={styles.heroEyebrowText}>✦ GEOGRAPHICAL INDICATION MARKETPLACE OF INDIA</Text>
            </View>

            <Text style={[styles.heroHeadline, !isDesktop && styles.heroHeadlineMobile]}>
              Discover the Living Soul of{' '}
              <Text
                style={[
                  styles.heroHeadlineGold,
                  Platform.OS === 'web' ? ({ className: 'gradient-hero-text' } as any) : {},
                ]}
              >
                Indian Handcraft.
              </Text>
            </Text>

            <Text style={styles.heroSubcopy}>
              Step inside India’s workshops, looms, and pottery kilns. Collect {totalProducts.toLocaleString()} authentic Indian crafts shaped by {totalArtisans} regional guilds & cooperatives with transparent fair-trade returns.
            </Text>

            <View style={styles.heroCtaRow}>
              <MagneticButton
                style={styles.heroBtnPrimary}
                onPress={() => onNavigateToCatalog('All')}
              >
                <Text style={styles.heroBtnPrimaryText}>Shop Now →</Text>
              </MagneticButton>

              <MagneticButton
                style={styles.heroBtnSecondary}
                onPress={onNavigateToGallery}
              >
                <Text style={styles.heroBtnSecondaryText}>Explore Craft Gallery</Text>
              </MagneticButton>
            </View>

            {/* Tasteful Mini Editorial Highlights (not boxy admin pills) */}
            <View style={styles.heroFootnoteRow}>
              <Text style={styles.heroFootnote}>✓ {totalProducts.toLocaleString()} Real Craft Records</Text>
              <Text style={styles.heroFootnoteDot}>·</Text>
              <Text style={styles.heroFootnote}>✓ 493 GI-Verified Works</Text>
              <Text style={styles.heroFootnoteDot}>·</Text>
              <Text style={styles.heroFootnote}>✓ {totalArtisans} Producer Guilds</Text>
            </View>
          </View>

          {/* Right Layered Photographic Composition */}
          <View style={styles.heroRightCol}>
            <View style={styles.heroPhotoStage}>
              <TiltCard maxTilt={7} scale={1.015} style={styles.heroMainFrame}>
                <Image
                  source={heroFeature ? getProductImage(heroFeature) : CRAFT_ASSETS.banarasiSaree}
                  style={styles.heroMainImage}
                  resizeMode="cover"
                />
                <View style={styles.heroMainScrim} />

                <InteractiveHotspot
                  x={28}
                  y={36}
                  title="Handloom Zari & Pure Mulberry Silk"
                  description="Woven thread-by-thread on traditional pit looms using real metallic zari."
                />
                <InteractiveHotspot
                  x={72}
                  y={64}
                  title="Direct Guild Provenance"
                  description="Authenticated origin with zero intermediary deductions."
                />

                <View style={styles.heroFeatureOverlay}>
                  <View style={styles.featureSeal}>
                    <Text style={styles.featureSealText}>FEATURED MASTERWORK</Text>
                  </View>
                  <Text style={styles.featureTitle} numberOfLines={2}>
                    {heroFeature?.name || 'Varanasi Kadwa Katan Silk Brocade Saree'}
                  </Text>
                  <View style={styles.featureMetaRow}>
                    <Text style={styles.featureOrigin}>
                      {heroFeature?.location || 'Varanasi, Uttar Pradesh'}
                    </Text>
                    <TouchableOpacity
                      style={styles.featureInspectPill}
                      onPress={() => (heroFeature ? onSelectProduct(heroFeature) : onNavigateToCatalog('All'))}
                    >
                      <Text style={styles.featureInspectText}>
                        ₹{(heroFeature?.suggested_price || 7950).toLocaleString('en-IN')} · Inspect →
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </TiltCard>

              {/* Floating Craft Inset Card 1 (Jaipur Pottery) */}
              {isDesktop && (
                <TouchableOpacity
                  style={[
                    styles.floatingInsetTop,
                    Platform.OS === 'web' ? ({ className: 'animate-float' } as any) : {},
                  ]}
                  onPress={() => onNavigateToCatalog('Pottery and ceramics')}
                  activeOpacity={0.9}
                >
                  <Image
                    source={CRAFT_ASSETS.jaipurBluePottery}
                    style={styles.floatingInsetImg}
                    resizeMode="cover"
                  />
                  <View style={styles.floatingInsetCaption}>
                    <Text style={styles.floatingTag}>JAIPUR KILNS</Text>
                    <Text style={styles.floatingTitle}>Blue Pottery</Text>
                  </View>
                </TouchableOpacity>
              )}

              {/* Floating Craft Inset Card 2 (Artisan Workshop) */}
              {isDesktop && (
                <TouchableOpacity
                  style={[
                    styles.floatingInsetBottom,
                    Platform.OS === 'web' ? ({ className: 'animate-float-reverse' } as any) : {},
                  ]}
                  onPress={onNavigateToGallery}
                  activeOpacity={0.9}
                >
                  <Image
                    source={CRAFT_ASSETS.kanchipuramWeaver}
                    style={styles.floatingInsetImg}
                    resizeMode="cover"
                  />
                  <View style={styles.floatingInsetCaption}>
                    <Text style={[styles.floatingTag, { color: Colors.emeraldDeep }]}>AT THE LOOM</Text>
                    <Text style={styles.floatingTitle}>Guild Workshop</Text>
                  </View>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </View>

      {/* ================================================================== */}
      {/* 2. FEATURED CATEGORIES — WARM IVORY SECTION WITH RICH PHOTOS       */}
      {/* ================================================================== */}
      <RevealOnScroll style={styles.ivorySection}>
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeaderRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.sectionEyebrow}>EXPLORE BY CRAFT TRADITION</Text>
              <Text style={styles.sectionTitle}>Handcrafted Across Eight Heritage Disciplines</Text>
            </View>
            <TouchableOpacity style={styles.textLinkBtn} onPress={onNavigateToCategories}>
              <Text style={styles.textLinkBtnLabel}>All Categories →</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.categoriesGrid}>
            {FEATURED_CATEGORIES.map((cat) => (
              <View
                key={cat.name}
                style={[
                  styles.catCol,
                  isDesktop ? styles.col4 : isTablet ? styles.col2 : styles.col1,
                ]}
              >
                <TouchableOpacity
                  style={[
                    styles.categoryCard,
                    Platform.OS === 'web' ? ({ className: 'hover-lift hover-zoom-container' } as any) : {},
                  ]}
                  onPress={() => onNavigateToCatalog(cat.name)}
                  activeOpacity={0.9}
                >
                  <Image
                    source={getCategoryHeroImage(cat.name)}
                    style={[styles.categoryImage, Platform.OS === 'web' ? ({ className: 'hover-zoom-img' } as any) : {}]}
                    resizeMode="cover"
                  />
                  <View style={styles.categoryScrim} />
                  <View style={[styles.categoryAccentDot, { backgroundColor: cat.accent }]} />

                  <View style={styles.categoryTextOverlay}>
                    <Text style={styles.categoryOrigin}>{cat.origin}</Text>
                    <Text style={styles.categoryName}>{cat.display}</Text>
                    <Text style={styles.categoryExplore}>Discover Collection →</Text>
                  </View>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>
      </RevealOnScroll>

      {/* ================================================================== */}
      {/* 3. TRENDING PRODUCTS — CREAM SECTION WITH LARGE PRODUCT CARDS      */}
      {/* ================================================================== */}
      <RevealOnScroll style={styles.creamSection}>
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeaderRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.sectionEyebrow, { color: Colors.terracotta }]}>CURATED FOR COLLECTORS</Text>
              <Text style={styles.sectionTitle}>Trending Masterworks</Text>
              <Text style={styles.sectionSubtitle}>
                Each creation is individually authenticated with its Geographical Indication origin, raw materials, and artisan collective.
              </Text>
            </View>
            <TouchableOpacity
              style={styles.pillOutlineBtn}
              onPress={() => onNavigateToCatalog('All')}
            >
              <Text style={styles.pillOutlineBtnText}>Shop All {totalProducts.toLocaleString()} Crafts →</Text>
            </TouchableOpacity>
          </View>

          {loading ? (
            <View style={styles.productsGrid}>
              {[1, 2, 3, 4].map((n) => (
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
                      <View style={[styles.skeletonLine, { width: '52%', height: 10 }]} />
                      <View style={[styles.skeletonLine, { width: '88%', height: 16 }]} />
                    </View>
                  </View>
                </View>
              ))}
            </View>
          ) : trendingProducts.length === 0 ? (
            <View style={styles.inlineErrorBox}>
              <Text style={styles.inlineErrorTitle}>Unable to reach backend for live Trending Masterworks</Text>
              <TouchableOpacity style={styles.inlineRetryBtn} onPress={loadData}>
                <Text style={styles.inlineRetryText}>Retry Connection</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.productsGrid}>
              {trendingProducts.map((p) => (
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
          )}
        </View>
      </RevealOnScroll>

      {/* ================================================================== */}
      {/* 4. DIGITAL EXHIBITION GALLERY PREVIEW — DEEP FOREST EMERALD WALL   */}
      {/* ================================================================== */}
      <RevealOnScroll style={styles.emeraldGalleryBand}>
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeaderRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.sectionEyebrow, { color: Colors.goldMuted }]}>DIGITAL CRAFT EXHIBITION</Text>
              <Text style={[styles.sectionTitle, { color: '#FFFFFF' }]}>
                The Craft Gallery: Hands, Looms & Kilns
              </Text>
              <Text style={[styles.sectionSubtitle, { color: 'rgba(255,253,248,0.78)' }]}>
                Step closer to the textures, mineral pigments, and master artisans preserving centuries-old Indian techniques.
              </Text>
            </View>
            <MagneticButton style={styles.goldCtaBtn} onPress={onNavigateToGallery}>
              <Text style={styles.goldCtaBtnText}>Enter Full Gallery →</Text>
            </MagneticButton>
          </View>

          <View style={styles.galleryPreviewGrid}>
            {exhibitionPreview.map((piece, idx) => (
              <TouchableOpacity
                key={piece.id}
                style={[
                  styles.galleryPreviewCard,
                  isDesktop ? (idx === 0 || idx === 3 ? styles.gallerySpanWide : styles.gallerySpanNarrow) : styles.col1,
                  Platform.OS === 'web' ? ({ className: 'gallery-card hover-zoom-container' } as any) : {},
                ]}
                onPress={() => setLightboxIndex(idx)}
                activeOpacity={0.92}
              >
                <Image
                  source={piece.imageSource}
                  style={[styles.galleryPreviewImg, Platform.OS === 'web' ? ({ className: 'hover-zoom-img' } as any) : {}]}
                  resizeMode="cover"
                />
                <View
                  style={[
                    styles.galleryScrim,
                    Platform.OS === 'web' ? ({ className: 'gallery-card-overlay' } as any) : {},
                  ]}
                />
                <View
                  style={[
                    styles.galleryOverlayContent,
                    Platform.OS === 'web' ? ({ className: 'gallery-card-details' } as any) : {},
                  ]}
                >
                  <Text style={styles.galleryCollectionTag}>{piece.collection.toUpperCase()}</Text>
                  <Text style={styles.galleryPieceTitle}>{piece.title}</Text>
                  <Text style={styles.galleryPieceOrigin}>📍 {piece.origin}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </RevealOnScroll>

      {/* ================================================================== */}
      {/* 5. FEATURED ARTISANS — WARM TERRACOTTA SILK SECTION                */}
      {/* ================================================================== */}
      <RevealOnScroll style={styles.terracottaSection}>
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeaderRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.sectionEyebrow, { color: Colors.terracottaDark }]}>MEET THE MAKERS</Text>
              <Text style={styles.sectionTitle}>Master Indian Artisans & Guilds</Text>
              <Text style={styles.sectionSubtitle}>
                Every purchase establishes direct economic linkage with recognized weaving cooperatives, family kilns, and craft collectives.
              </Text>
            </View>
            <TouchableOpacity style={styles.pillOutlineBtn} onPress={onNavigateToArtisans}>
              <Text style={styles.pillOutlineBtnText}>Explore All {totalArtisans} Guilds →</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.artisansGrid}>
            {featuredArtisans.map((artisan) => (
              <View
                key={artisan.id}
                style={[styles.artisanCol, isDesktop ? styles.col4 : isTablet ? styles.col2 : styles.col1]}
              >
                <ArtisanCard artisan={artisan} onPress={() => onSelectArtisan(artisan)} />
              </View>
            ))}
          </View>
        </View>
      </RevealOnScroll>

      {/* ================================================================== */}
      {/* 6. HERITAGE IMPACT & STUDIO TOOLS STRIP                            */}
      {/* ================================================================== */}
      <RevealOnScroll style={styles.impactSection}>
        <View style={styles.sectionContainer}>
          <View style={[styles.impactCard, isDesktop && styles.impactCardRow]}>
            <View style={styles.impactLeft}>
              <Text style={styles.impactEyebrow}>ETHICAL MARKET LINKAGE & AI INTELLIGENCE</Text>
              <Text style={styles.impactTitle}>Built for Transparency. Powered by Heritage.</Text>
              <Text style={styles.impactDesc}>
                KalaSetu pairs unsupervised K-Means craft valuation and TF-IDF similarity discovery with direct cooperative pricing — empowering regional guilds without middlemen.
              </Text>
              <View style={styles.impactActions}>
                <TouchableOpacity style={styles.impactBtnLight} onPress={onNavigateToML}>
                  <Text style={styles.impactBtnLightText}>Explore ML Lab (k={selectedK}) →</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.impactBtnOutline} onPress={onNavigateToCataloging}>
                  <Text style={styles.impactBtnOutlineText}>Open Artisan Studio</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.impactNumbersGrid}>
              <View style={styles.impactStatBox}>
                <Text style={styles.impactStatNum}>{totalProducts.toLocaleString()}</Text>
                <Text style={styles.impactStatLabel}>Verified & Heritage Crafts</Text>
              </View>
              <View style={styles.impactStatBox}>
                <Text style={styles.impactStatNum}>{totalArtisans}</Text>
                <Text style={styles.impactStatLabel}>Artisan & Guild Groups</Text>
              </View>
              <View style={styles.impactStatBox}>
                <Text style={styles.impactStatNum}>493</Text>
                <Text style={styles.impactStatLabel}>GI-Verified Works</Text>
              </View>
              <View style={styles.impactStatBox}>
                <Text style={styles.impactStatNum}>9</Text>
                <Text style={styles.impactStatLabel}>Craft Categories</Text>
              </View>
            </View>
          </View>
        </View>
      </RevealOnScroll>

      {/* ================================================================== */}
      {/* 7. DISPATCH NEWSLETTER & LUXURY FOOTER                             */}
      {/* ================================================================== */}
      <View style={styles.footerWrap}>
        <View style={styles.sectionContainer}>
          {/* Newsletter Strip */}
          <View
            style={[
              styles.newsletterCard,
              Platform.OS === 'web'
                ? ({ backgroundImage: Gradients.terracottaGold } as any)
                : { backgroundColor: Colors.terracotta },
            ]}
          >
            <View style={{ flex: 1, minWidth: 260 }}>
              <Text style={styles.newsPre}>GUILD DISPATCH</Text>
              <Text style={styles.newsTitle}>New Kiln Batches & Loom Stories, Direct to You</Text>
            </View>
            {subscribed ? (
              <View style={styles.newsSuccess}>
                <Text style={styles.newsSuccessText}>✓ Welcome to the KalaSetu Collector Circle!</Text>
              </View>
            ) : (
              <View style={styles.newsInputRow}>
                <TextInput
                  style={styles.newsInput}
                  value={emailInput}
                  onChangeText={setEmailInput}
                  placeholder="Enter your email address..."
                  placeholderTextColor={Colors.textMuted}
                />
                <MagneticButton style={styles.newsBtn} onPress={handleSubscribe}>
                  <Text style={styles.newsBtnText}>Subscribe</Text>
                </MagneticButton>
              </View>
            )}
          </View>

          {/* Footer Columns */}
          <View style={styles.footerGrid}>
            <View style={styles.footerBrandCol}>
              <Text style={styles.footerBrandTitle}>✦ KALASETU ARTISAN MARKET</Text>
              <Text style={styles.footerBrandCopy}>
                A premium marketplace and smart cataloging initiative connecting India’s Geographical Indication craft clusters with conscious collectors worldwide.
              </Text>
            </View>

            <View style={styles.footerLinksCol}>
              <Text style={styles.footerColHeading}>MARKETPLACE</Text>
              <TouchableOpacity onPress={() => onNavigateToCatalog('All')}><Text style={styles.footerLink}>Shop {totalProducts.toLocaleString()} Crafts</Text></TouchableOpacity>
              <TouchableOpacity onPress={onNavigateToCategories}><Text style={styles.footerLink}>Browse Categories</Text></TouchableOpacity>
              <TouchableOpacity onPress={onNavigateToGallery}><Text style={styles.footerLink}>Craft Exhibition Gallery</Text></TouchableOpacity>
              <TouchableOpacity onPress={onNavigateToArtisans}><Text style={styles.footerLink}>Master Artisan Guilds</Text></TouchableOpacity>
            </View>

            <View style={styles.footerLinksCol}>
              <Text style={styles.footerColHeading}>STUDIO & INTELLIGENCE</Text>
              <TouchableOpacity onPress={onNavigateToCataloging}><Text style={styles.footerLink}>Smart Cataloging Studio</Text></TouchableOpacity>
              <TouchableOpacity onPress={onNavigateToML}><Text style={styles.footerLink}>K-Means & TF-IDF ML Lab</Text></TouchableOpacity>
            </View>
          </View>

          <View style={styles.footerBottom}>
            <Text style={styles.footerCopy}>
              © 2026 KALASETU ARTISAN MARKET · HERITAGE CRAFTSMANSHIP PLATFORM
            </Text>
            <Text style={styles.footerCopyRight}>100% VERIFIED REAL DATASET</Text>
          </View>
        </View>
      </View>

      {/* Modals */}
      <QuickViewModal
        product={quickViewProduct}
        visible={Boolean(quickViewProduct)}
        onClose={() => setQuickViewProduct(null)}
        onViewFullDetail={(p) => {
          setQuickViewProduct(null);
          onSelectProduct(p);
        }}
      />

      <LightboxModal
        items={exhibitionPreview}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
        onViewProduct={(id) => onSelectProductById(id)}
        onViewArtisan={(id) => onSelectArtisanById(id)}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  pageRoot: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  pageContent: {
    paddingBottom: 0,
  },
  sectionContainer: {
    maxWidth: 1360,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 24,
  },
  /* 1. HERO */
  heroBand: {
    paddingVertical: 56,
    paddingHorizontal: 24,
    position: 'relative',
    overflow: 'hidden',
  },
  heroOrbGold: {
    position: 'absolute',
    top: -120,
    right: -60,
    width: 420,
    height: 420,
    borderRadius: 210,
    backgroundColor: 'rgba(200, 155, 60, 0.16)',
    pointerEvents: 'none',
  },
  heroOrbTerracotta: {
    position: 'absolute',
    bottom: -140,
    left: -80,
    width: 380,
    height: 380,
    borderRadius: 190,
    backgroundColor: 'rgba(198, 75, 50, 0.2)',
    pointerEvents: 'none',
  },
  heroInner: {
    maxWidth: 1360,
    width: '100%',
    alignSelf: 'center',
    gap: 44,
    alignItems: 'center',
  },
  heroRowDesktop: {
    flexDirection: 'row',
  },
  heroRowStacked: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  heroLeftCol: {
    flex: 1.1,
    zIndex: 2,
  },
  heroEyebrowPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(226, 188, 107, 0.45)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: 20,
  },
  heroEyebrowText: {
    color: Colors.goldSoft,
    fontFamily: 'monospace',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.4,
  },
  heroHeadline: {
    fontSize: 50,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 58,
    letterSpacing: -0.8,
    marginBottom: 20,
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  heroHeadlineMobile: {
    fontSize: 36,
    lineHeight: 43,
  },
  heroHeadlineGold: {
    color: Colors.goldMuted,
  },
  heroSubcopy: {
    fontSize: 16,
    lineHeight: 26,
    color: 'rgba(251, 248, 243, 0.85)',
    maxWidth: 540,
    marginBottom: 28,
  },
  heroCtaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    marginBottom: 28,
  },
  heroBtnPrimary: {
    backgroundColor: Colors.goldBrass,
    paddingHorizontal: 28,
    paddingVertical: 15,
    borderRadius: 999,
    ...(Platform.OS === 'web' ? ({ boxShadow: '0 10px 28px rgba(200, 155, 60, 0.35)' } as any) : {}),
  },
  heroBtnPrimaryText: {
    color: Colors.indigoNight,
    fontSize: 14,
    fontWeight: '800',
  },
  heroBtnSecondary: {
    borderWidth: 1.5,
    borderColor: 'rgba(255,253,248,0.45)',
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 999,
  },
  heroBtnSecondaryText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  heroFootnoteRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
  },
  heroFootnote: {
    color: Colors.goldSoft,
    fontSize: 12,
    fontWeight: '600',
  },
  heroFootnoteDot: {
    color: 'rgba(255,255,255,0.4)',
  },
  heroRightCol: {
    flex: 1,
    zIndex: 2,
  },
  heroPhotoStage: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    paddingHorizontal: 18,
  },
  heroMainFrame: {
    width: '100%',
    height: 450,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(226, 188, 107, 0.45)',
    backgroundColor: '#161028',
    ...(Platform.OS === 'web' ? ({ boxShadow: '0 28px 60px rgba(8, 5, 18, 0.5)' } as any) : {}),
  },
  heroMainImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  heroMainScrim: {
    ...StyleSheet.absoluteFillObject,
    ...(Platform.OS === 'web'
      ? ({
          backgroundImage:
            'linear-gradient(180deg, rgba(20,14,38,0.1) 0%, rgba(20,14,38,0.15) 45%, rgba(20,14,38,0.88) 100%)',
        } as any)
      : { backgroundColor: 'rgba(20,14,38,0.35)' }),
  },
  heroFeatureOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 24,
  },
  featureSeal: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.terracotta,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 8,
  },
  featureSealText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontFamily: 'monospace',
    fontWeight: '800',
    letterSpacing: 1,
  },
  featureTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  featureMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  featureOrigin: {
    color: Colors.goldSoft,
    fontSize: 12.5,
    fontWeight: '600',
  },
  featureInspectPill: {
    backgroundColor: 'rgba(255, 253, 248, 0.94)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
  },
  featureInspectText: {
    color: Colors.indigoNight,
    fontSize: 12,
    fontWeight: '800',
  },
  floatingInsetTop: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 152,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: Colors.goldSoft,
    ...(Platform.OS === 'web' ? ({ boxShadow: '0 16px 36px rgba(10, 8, 22, 0.35)' } as any) : {}),
  },
  floatingInsetBottom: {
    position: 'absolute',
    bottom: 138,
    left: -14,
    width: 156,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: Colors.goldSoft,
    ...(Platform.OS === 'web' ? ({ boxShadow: '0 16px 36px rgba(10, 8, 22, 0.35)' } as any) : {}),
  },
  floatingInsetImg: {
    width: '100%',
    height: 96,
  },
  floatingInsetCaption: {
    padding: 10,
  },
  floatingTag: {
    fontSize: 8.5,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.terracotta,
    letterSpacing: 0.8,
  },
  floatingTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.indigoNight,
    marginTop: 1,
  },

  /* SHARED SECTION HEADERS */
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 32,
  },
  sectionEyebrow: {
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.purpleDeep,
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.5,
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  sectionSubtitle: {
    fontSize: 14.5,
    color: Colors.textSecondary,
    lineHeight: 22,
    maxWidth: 640,
    marginTop: 6,
  },
  textLinkBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  textLinkBtnLabel: {
    fontSize: 13.5,
    fontWeight: '800',
    color: Colors.purpleDeep,
  },
  pillOutlineBtn: {
    borderWidth: 1.5,
    borderColor: Colors.purpleDeep,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
  pillOutlineBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: Colors.purpleDeep,
  },

  /* 2. CATEGORIES SECTION */
  ivorySection: {
    backgroundColor: Colors.ivory,
    paddingVertical: 64,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -10,
  },
  catCol: {
    paddingHorizontal: 10,
    marginBottom: 20,
  },
  col4: { width: '24.8%' },
  col3: { width: '33.1%' },
  col2: { width: '49.6%' },
  col1: { width: '100%' },
  categoryCard: {
    height: 270,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'flex-end',
    backgroundColor: '#1E1638',
    ...(Platform.OS === 'web' ? ({ boxShadow: '0 10px 28px rgba(30, 22, 56, 0.1)' } as any) : {}),
  },
  categoryImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  categoryScrim: {
    ...StyleSheet.absoluteFillObject,
    ...(Platform.OS === 'web'
      ? ({
          backgroundImage:
            'linear-gradient(180deg, rgba(20,14,38,0.08) 0%, rgba(20,14,38,0.28) 45%, rgba(20,14,38,0.9) 100%)',
        } as any)
      : { backgroundColor: 'rgba(20,14,38,0.4)' }),
  },
  categoryAccentDot: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  categoryTextOverlay: {
    padding: 20,
    zIndex: 2,
  },
  categoryOrigin: {
    fontSize: 10.5,
    fontFamily: 'monospace',
    fontWeight: '700',
    color: Colors.goldSoft,
    marginBottom: 4,
  },
  categoryName: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 6,
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  categoryExplore: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.goldMuted,
  },

  /* 3. TRENDING PRODUCTS */
  creamSection: {
    backgroundColor: Colors.cream,
    paddingVertical: 64,
  },
  loadingState: {
    paddingVertical: 60,
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -10,
  },
  productCol: {
    paddingHorizontal: 10,
  },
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
  inlineErrorBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  inlineErrorTitle: { fontSize: 14, fontWeight: '700', color: Colors.terracottaDark, marginBottom: 12 },
  inlineRetryBtn: {
    backgroundColor: Colors.purpleDeep,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
  },
  inlineRetryText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '800' },

  /* 4. EMERALD GALLERY PREVIEW */
  emeraldGalleryBand: {
    backgroundColor: Colors.surfaceEmerald,
    paddingVertical: 72,
  },
  goldCtaBtn: {
    backgroundColor: Colors.goldBrass,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 999,
  },
  goldCtaBtnText: {
    color: Colors.indigoNight,
    fontSize: 13,
    fontWeight: '800',
  },
  galleryPreviewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -10,
  },
  gallerySpanWide: {
    width: '58%',
    paddingHorizontal: 10,
    marginBottom: 20,
  },
  gallerySpanNarrow: {
    width: '42%',
    paddingHorizontal: 10,
    marginBottom: 20,
  },
  galleryPreviewCard: {
    height: 330,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'flex-end',
    borderWidth: 1,
    borderColor: 'rgba(226, 188, 107, 0.35)',
    backgroundColor: '#0A241B',
  },
  galleryPreviewImg: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  galleryScrim: {
    ...StyleSheet.absoluteFillObject,
    ...(Platform.OS === 'web'
      ? ({
          backgroundImage:
            'linear-gradient(180deg, rgba(10,36,27,0.08) 0%, rgba(10,36,27,0.88) 100%)',
        } as any)
      : { backgroundColor: 'rgba(10,36,27,0.45)' }),
  },
  galleryOverlayContent: {
    padding: 24,
    zIndex: 2,
  },
  galleryCollectionTag: {
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.goldMuted,
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  galleryPieceTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  galleryPieceOrigin: {
    fontSize: 12,
    color: 'rgba(255,253,248,0.85)',
    fontWeight: '600',
  },

  /* 5. FEATURED ARTISANS */
  terracottaSection: {
    backgroundColor: Colors.surfaceTerracotta,
    paddingVertical: 64,
  },
  artisansGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -10,
  },
  artisanCol: {
    paddingHorizontal: 10,
  },

  /* 6. HERITAGE IMPACT BANNER */
  impactSection: {
    backgroundColor: Colors.ivory,
    paddingVertical: 64,
  },
  impactCard: {
    backgroundColor: Colors.indigoNight,
    borderRadius: 28,
    padding: 40,
    gap: 32,
    borderWidth: 1,
    borderColor: Colors.goldBrass,
    ...(Platform.OS === 'web' ? ({ boxShadow: '0 20px 50px rgba(30, 22, 56, 0.18)' } as any) : {}),
  },
  impactCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  impactLeft: {
    flex: 1.3,
  },
  impactEyebrow: {
    fontSize: 10.5,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.goldMuted,
    letterSpacing: 1.4,
    marginBottom: 8,
  },
  impactTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 12,
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  impactDesc: {
    fontSize: 14,
    color: 'rgba(251, 248, 243, 0.82)',
    lineHeight: 22,
    marginBottom: 22,
  },
  impactActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  impactBtnLight: {
    backgroundColor: Colors.goldBrass,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 999,
  },
  impactBtnLightText: {
    color: Colors.indigoNight,
    fontSize: 12.5,
    fontWeight: '800',
  },
  impactBtnOutline: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.38)',
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 999,
  },
  impactBtnOutlineText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
  },
  impactNumbersGrid: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  impactStatBox: {
    width: '47%',
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(226, 188, 107, 0.25)',
  },
  impactStatNum: {
    fontSize: 30,
    fontWeight: '900',
    color: Colors.goldSoft,
  },
  impactStatLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.78)',
    marginTop: 4,
    fontWeight: '600',
  },

  /* 7. NEWSLETTER & FOOTER */
  footerWrap: {
    backgroundColor: '#161129',
    paddingTop: 48,
    paddingBottom: 36,
  },
  newsletterCard: {
    borderRadius: 22,
    padding: 28,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 20,
    marginBottom: 48,
  },
  newsPre: {
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.goldSoft,
    letterSpacing: 1.4,
    marginBottom: 4,
  },
  newsTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  newsInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minWidth: 300,
    flex: 0.9,
  },
  newsInput: {
    flex: 1,
    height: 46,
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 18,
    fontSize: 13,
    color: Colors.textPrimary,
  },
  newsBtn: {
    backgroundColor: Colors.indigoNight,
    paddingHorizontal: 22,
    height: 46,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newsBtnText: {
    color: Colors.goldSoft,
    fontSize: 12.5,
    fontWeight: '800',
  },
  newsSuccess: {
    backgroundColor: 'rgba(19, 78, 58, 0.92)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 999,
  },
  newsSuccessText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  footerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 36,
    paddingBottom: 36,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  footerBrandCol: {
    flex: 2,
    minWidth: 260,
  },
  footerBrandTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: Colors.goldSoft,
    letterSpacing: 1,
    marginBottom: 10,
  },
  footerBrandCopy: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.72)',
    lineHeight: 21,
    maxWidth: 420,
  },
  footerLinksCol: {
    flex: 1,
    minWidth: 160,
    gap: 8,
  },
  footerColHeading: {
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.goldMuted,
    letterSpacing: 1.4,
    marginBottom: 6,
  },
  footerLink: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.82)',
  },
  footerBottom: {
    paddingTop: 22,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  footerCopy: {
    fontSize: 11,
    fontFamily: 'monospace',
    color: 'rgba(255,255,255,0.55)',
  },
  footerCopyRight: {
    fontSize: 11,
    fontFamily: 'monospace',
    color: Colors.goldMuted,
    fontWeight: '700',
  },
});
