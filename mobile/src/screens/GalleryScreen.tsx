import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { Colors, Gradients } from '../theme/colors';
import {
  EXHIBITION_COLLECTIONS,
  EXHIBITION_GALLERY_ITEMS,
  ExhibitionPiece,
} from '../data/craftImages';
import { LightboxModal } from '../components/motion/LightboxModal';
import { RevealOnScroll } from '../components/motion/MotionEngine';
import { MagneticButton } from '../components/motion/MagneticButton';

interface GalleryScreenProps {
  onSelectProductById: (productId: number) => void;
  onSelectArtisanById: (artisanId: number) => void;
  onNavigateToCatalog: (category?: string) => void;
}

export const GalleryScreen: React.FC<GalleryScreenProps> = ({
  onSelectProductById,
  onSelectArtisanById,
  onNavigateToCatalog,
}) => {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;
  const isTablet = width >= 680 && width < 1024;

  const [selectedCollection, setSelectedCollection] = useState<string>('All Collections');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredItems = useMemo(() => {
    if (selectedCollection === 'All Collections') return EXHIBITION_GALLERY_ITEMS;
    return EXHIBITION_GALLERY_ITEMS.filter((item) => item.collection === selectedCollection);
  }, [selectedCollection]);

  // Split into true masonry columns so cards have varied organic vertical flow
  const numCols = isDesktop ? 3 : isTablet ? 2 : 1;
  const masonryColumns = useMemo(() => {
    const cols: Array<Array<{ item: ExhibitionPiece; globalIndex: number }>> = Array.from(
      { length: numCols },
      () => []
    );
    filteredItems.forEach((item, idx) => {
      cols[idx % numCols].push({ item, globalIndex: idx });
    });
    return cols;
  }, [filteredItems, numCols]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {/* Exhibition Museum Header */}
      <View
        style={[
          styles.heroHeader,
          Platform.OS === 'web'
            ? ({ backgroundImage: Gradients.emeraldBrass } as any)
            : { backgroundColor: Colors.emeraldDeep },
        ]}
      >
        <View style={styles.heroInner}>
          <View style={styles.exhibitionBadge}>
            <Text style={styles.exhibitionBadgeText}>✦ CURATED DIGITAL EXHIBITION</Text>
          </View>
          <Text style={[styles.heroTitle, !isDesktop && styles.heroTitleMobile]}>
            The Living Craft Gallery of India
          </Text>
          <Text style={styles.heroSubtitle}>
            An editorial visual archive celebrating master hands, mineral pigments, handloom weaves, lost-wax bronze, and living workshops across India’s Geographical Indication clusters.
          </Text>

          <View style={styles.heroStatsLine}>
            <Text style={styles.heroStatItem}>{EXHIBITION_GALLERY_ITEMS.length} Curated Exhibition Plates</Text>
            <Text style={styles.heroStatDot}>·</Text>
            <Text style={styles.heroStatItem}>7 Heritage Collections</Text>
            <Text style={styles.heroStatDot}>·</Text>
            <Text style={styles.heroStatItem}>Click Any Plate for Fullscreen Lightbox</Text>
          </View>
        </View>
      </View>

      {/* Collection Filter Bar — Wrapped Cleanly */}
      <View style={styles.filterSection}>
        <View style={styles.filterBar}>
          {EXHIBITION_COLLECTIONS.map((col) => {
            const active = selectedCollection === col;
            return (
              <TouchableOpacity
                key={col}
                style={[styles.filterChip, active && styles.filterChipActive]}
                onPress={() => setSelectedCollection(col)}
                activeOpacity={0.85}
              >
                <Text style={[styles.filterText, active && styles.filterTextActive]}>
                  {col}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Masonry Editorial Image Grid */}
      <View style={styles.galleryContainer} key={selectedCollection}>
        <View style={styles.masonryRow}>
          {masonryColumns.map((column, colIdx) => (
            <View key={colIdx} style={styles.masonryCol}>
              {column.map(({ item, globalIndex }) => (
                <RevealOnScroll key={item.id} delay={(globalIndex % 3) * 0.08}>
                  <TouchableOpacity
                    style={[
                      styles.artCard,
                      { height: numCols === 1 ? 320 : item.aspectHeight },
                      Platform.OS === 'web'
                        ? ({ className: 'gallery-card hover-zoom-container hover-lift' } as any)
                        : {},
                    ]}
                    onPress={() => setLightboxIndex(globalIndex)}
                    activeOpacity={0.94}
                  >
                    <Image
                      source={item.imageSource}
                      style={[
                        styles.artImage,
                        Platform.OS === 'web' ? ({ className: 'hover-zoom-img' } as any) : {},
                      ]}
                      resizeMode="cover"
                    />

                    <View
                      style={[
                        styles.artScrim,
                        Platform.OS === 'web' ? ({ className: 'gallery-card-overlay' } as any) : {},
                      ]}
                    />

                    {/* Top Corner Plinth Badge */}
                    <View style={styles.cardTopBar}>
                      <View style={styles.collectionPill}>
                        <Text style={styles.collectionPillText}>{item.collection}</Text>
                      </View>
                      <View style={styles.zoomHintPill}>
                        <Text style={styles.zoomHintText}>⤢</Text>
                      </View>
                    </View>

                    {/* Bottom Exhibition Caption */}
                    <View
                      style={[
                        styles.cardBottomCaption,
                        Platform.OS === 'web' ? ({ className: 'gallery-card-details' } as any) : {},
                      ]}
                    >
                      <Text style={styles.originBadge}>📍 {item.origin}</Text>
                      <Text style={styles.artTitle}>{item.title}</Text>
                      <Text style={styles.artisanCaption} numberOfLines={1}>
                        {item.artisanName}
                      </Text>

                      <View style={styles.cardQuickLinks}>
                        <TouchableOpacity
                          style={styles.quickPillBtn}
                          onPress={(e) => {
                            e.stopPropagation?.();
                            onSelectProductById(item.productId);
                          }}
                        >
                          <Text style={styles.quickPillText}>Inspect Craft →</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.quickPillSecondary}
                          onPress={(e) => {
                            e.stopPropagation?.();
                            onSelectArtisanById(item.artisanId);
                          }}
                        >
                          <Text style={styles.quickPillSecondaryText}>Guild</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </TouchableOpacity>
                </RevealOnScroll>
              ))}
            </View>
          ))}
        </View>

        {/* Bottom Exhibition Call-to-Action */}
        <View style={styles.galleryBottomBanner}>
          <View style={{ flex: 1 }}>
            <Text style={styles.bottomPre}>OWN THE HERITAGE</Text>
            <Text style={styles.bottomTitle}>Every Exhibition Piece Supports Its Maker Directly</Text>
          </View>
          <MagneticButton
            style={styles.shopArchiveBtn}
            onPress={() => onNavigateToCatalog('All')}
          >
            <Text style={styles.shopArchiveBtnText}>Browse Full Shop (2,147 Crafts) →</Text>
          </MagneticButton>
        </View>
      </View>

      {/* Fullscreen Lightbox Exhibition Viewer */}
      <LightboxModal
        items={filteredItems}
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
  container: {
    flex: 1,
    backgroundColor: '#0E241C',
  },
  scrollContent: {
    paddingBottom: 60,
  },
  heroHeader: {
    paddingVertical: 54,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(226, 188, 107, 0.25)',
  },
  heroInner: {
    maxWidth: 1360,
    width: '100%',
    alignSelf: 'center',
  },
  exhibitionBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(14, 36, 28, 0.65)',
    borderWidth: 1,
    borderColor: Colors.goldMuted,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: 16,
  },
  exhibitionBadgeText: {
    color: Colors.goldSoft,
    fontFamily: 'monospace',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  heroTitle: {
    fontSize: 44,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.6,
    marginBottom: 12,
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  heroTitleMobile: {
    fontSize: 32,
  },
  heroSubtitle: {
    fontSize: 15.5,
    color: 'rgba(255, 253, 248, 0.86)',
    lineHeight: 24,
    maxWidth: 740,
    marginBottom: 18,
  },
  heroStatsLine: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
  },
  heroStatItem: {
    color: Colors.goldSoft,
    fontSize: 12,
    fontFamily: 'monospace',
    fontWeight: '700',
  },
  heroStatDot: {
    color: 'rgba(255,255,255,0.4)',
  },
  filterSection: {
    backgroundColor: '#122E24',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
    paddingVertical: 16,
  },
  filterBar: {
    maxWidth: 1360,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 24,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    alignItems: 'center',
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  filterChipActive: {
    backgroundColor: Colors.goldBrass,
    borderColor: Colors.goldSoft,
  },
  filterText: {
    color: 'rgba(255,255,255,0.84)',
    fontSize: 12.5,
    fontWeight: '700',
  },
  filterTextActive: {
    color: Colors.indigoNight,
    fontWeight: '800',
  },
  galleryContainer: {
    maxWidth: 1360,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  masonryRow: {
    flexDirection: 'row',
    gap: 20,
    alignItems: 'flex-start',
  },
  masonryCol: {
    flex: 1,
    gap: 20,
  },
  artCard: {
    width: '100%',
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'space-between',
    backgroundColor: '#0A1C16',
    borderWidth: 1,
    borderColor: 'rgba(226, 188, 107, 0.28)',
    ...(Platform.OS === 'web' ? ({ boxShadow: '0 14px 36px rgba(0, 0, 0, 0.35)' } as any) : {}),
  },
  artImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  artScrim: {
    ...StyleSheet.absoluteFillObject,
    ...(Platform.OS === 'web'
      ? ({
          backgroundImage:
            'linear-gradient(180deg, rgba(10,28,22,0.28) 0%, rgba(10,28,22,0.06) 42%, rgba(10,28,22,0.92) 100%)',
        } as any)
      : { backgroundColor: 'rgba(10,28,22,0.42)' }),
  },
  cardTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    zIndex: 2,
  },
  collectionPill: {
    backgroundColor: 'rgba(14, 36, 28, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(226, 188, 107, 0.4)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  collectionPillText: {
    color: Colors.goldSoft,
    fontSize: 9.5,
    fontFamily: 'monospace',
    fontWeight: '700',
  },
  zoomHintPill: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomHintText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  cardBottomCaption: {
    padding: 18,
    zIndex: 2,
  },
  originBadge: {
    fontSize: 11,
    color: Colors.turquoise,
    fontWeight: '700',
    marginBottom: 4,
  },
  artTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 24,
    marginBottom: 4,
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  artisanCaption: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.78)',
    marginBottom: 12,
  },
  cardQuickLinks: {
    flexDirection: 'row',
    gap: 8,
  },
  quickPillBtn: {
    backgroundColor: Colors.goldBrass,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  quickPillText: {
    color: Colors.indigoNight,
    fontSize: 11,
    fontWeight: '800',
  },
  quickPillSecondary: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.38)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  quickPillSecondaryText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  galleryBottomBanner: {
    marginTop: 44,
    backgroundColor: '#1E1638',
    borderRadius: 22,
    padding: 28,
    borderWidth: 1,
    borderColor: Colors.goldBrass,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  bottomPre: {
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.goldMuted,
    letterSpacing: 1.4,
    marginBottom: 4,
  },
  bottomTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  shopArchiveBtn: {
    backgroundColor: Colors.goldBrass,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 999,
  },
  shopArchiveBtnText: {
    color: Colors.indigoNight,
    fontSize: 13,
    fontWeight: '800',
  },
});
