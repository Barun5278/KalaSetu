import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Platform } from 'react-native';
import { Colors } from '../../theme/colors';
import { Product } from '../../types';
import { getProductImage } from '../../data/craftImages';

interface HorizontalGalleryProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  title?: string;
  subtitle?: string;
}

export const HorizontalGallery: React.FC<HorizontalGalleryProps> = ({
  products,
  onSelectProduct,
  title = 'CINEMATIC SPECIMEN SHOWCASE',
  subtitle = 'Curated Geographical Indication masterworks with certified generational lineage',
}) => {
  const scrollRef = useRef<ScrollView>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  const handleScroll = (event: any) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    const maxScroll = contentSize.width - layoutMeasurement.width;
    if (maxScroll > 0) {
      setScrollProgress(Math.min(1, Math.max(0, contentOffset.x / maxScroll)));
    }
  };

  const scrollBy = (offset: number) => {
    (scrollRef.current as any)?.scrollTo?.({
      x: offset,
      animated: true,
    });
  };

  const showcaseItems = products.slice(0, 8);

  return (
    <View style={styles.container}>
      {/* Top Header & Navigation */}
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <View style={styles.badgePill}>
            <Text style={styles.badgeDot}>✦</Text>
            <Text style={styles.badgeText}>HORIZONTAL DISCOVERY</Text>
          </View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>

        <View style={styles.arrowsRow}>
          <TouchableOpacity
            style={styles.arrowBtn}
            onPress={() => scrollBy(-360)}
            accessibilityLabel="Scroll Left"
          >
            <Text style={styles.arrowIcon}>←</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.arrowBtn}
            onPress={() => scrollBy(360)}
            accessibilityLabel="Scroll Right"
          >
            <Text style={styles.arrowIcon}>→</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Horizontal Carousel */}
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}
      >
        {showcaseItems.map((product, index) => {
          const imageSource = getProductImage(product);
          return (
            <TouchableOpacity
              key={product.id}
              style={styles.showcaseCard}
              onPress={() => onSelectProduct(product)}
              activeOpacity={0.9}
              {...(Platform.OS === 'web'
                ? ({
                    className: 'hover-lift hover-zoom-container',
                  } as any)
                : {})}
            >
              {/* Image with Scrim */}
              <View style={styles.imageBox}>
                <Image
                  source={imageSource}
                  style={[styles.cardImage, Platform.OS === 'web' ? ({ className: 'hover-zoom-img' } as any) : {}]}
                  resizeMode="cover"
                />
                <View style={styles.scrimGradient} />

                {/* Index Marker */}
                <View style={styles.indexTag}>
                  <Text style={styles.indexText}>#{String(index + 1).padStart(2, '0')}</Text>
                </View>

                {/* Floating Category Pill */}
                <View style={styles.categoryPill}>
                  <Text style={styles.categoryText}>{product.category}</Text>
                </View>
              </View>

              {/* Bottom Card Meta */}
              <View style={styles.cardContent}>
                <Text style={styles.productName} numberOfLines={2}>
                  {product.name}
                </Text>
                <Text style={styles.artisanName}>
                  Provenance: {product.artisan_name || product.location}
                </Text>

                <View style={styles.cardBottomRow}>
                  <View>
                    <Text style={styles.priceLabel}>DIRECT VALUE</Text>
                    <Text style={styles.priceVal}>
                      ₹{product.suggested_price.toLocaleString('en-IN')}
                    </Text>
                  </View>

                  <View style={styles.exploreCircle}>
                    <Text style={styles.exploreArrow}>↗</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Progress Bar Indicator */}
      <View style={styles.progressBarTrack}>
        <View style={[styles.progressBarFill, { width: `${Math.max(15, scrollProgress * 100)}%` }]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 36,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 20,
    gap: 16,
    flexWrap: 'wrap',
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F3EEFF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  badgeDot: {
    color: Colors.violetElectric,
    fontSize: 10,
  },
  badgeText: {
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: '700',
    color: Colors.purpleDeep,
    letterSpacing: 0.8,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.navyDark,
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    maxWidth: 580,
  },
  arrowsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  arrowBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#ECE7F6',
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 4px 12px rgba(84, 38, 168, 0.08)',
          cursor: 'pointer',
        }
      : {}),
  },
  arrowIcon: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.purpleDeep,
  },
  scrollContent: {
    paddingRight: 24,
    gap: 20,
  },
  showcaseCard: {
    width: 320,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#ECE7F6',
    overflow: 'hidden',
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 10px 30px rgba(84, 38, 168, 0.07)',
        }
      : {
          elevation: 3,
        }),
  },
  imageBox: {
    height: 240,
    position: 'relative',
    backgroundColor: '#1E1B2E',
    overflow: 'hidden',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  scrimGradient: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(32, 33, 59, 0.25)',
    ...(Platform.OS === 'web'
      ? {
          backgroundImage:
            'linear-gradient(180deg, rgba(32,33,59,0.1) 0%, rgba(32,33,59,0.7) 100%)',
        }
      : {}),
  },
  indexTag: {
    position: 'absolute',
    top: 14,
    left: 14,
    backgroundColor: 'rgba(32, 33, 59, 0.75)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  indexText: {
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: '#FFE28A',
  },
  categoryPill: {
    position: 'absolute',
    bottom: 14,
    left: 14,
    backgroundColor: Colors.violetElectric,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  categoryText: {
    fontSize: 9,
    fontFamily: 'monospace',
    fontWeight: '700',
    color: '#FFFFFF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  cardContent: {
    padding: 18,
  },
  productName: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.navyDark,
    lineHeight: 20,
    marginBottom: 4,
    height: 40,
  },
  artisanName: {
    fontSize: 11,
    fontFamily: 'monospace',
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  cardBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F3EEFF',
    paddingTop: 10,
  },
  priceLabel: {
    fontSize: 9,
    fontFamily: 'monospace',
    color: Colors.textSecondary,
    letterSpacing: 0.5,
  },
  priceVal: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.purpleDeep,
  },
  exploreCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3EEFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  exploreArrow: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.purpleDeep,
  },
  progressBarTrack: {
    height: 4,
    backgroundColor: '#ECE7F6',
    borderRadius: 2,
    marginTop: 20,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.purpleDeep,
    borderRadius: 2,
    ...(Platform.OS === 'web'
      ? {
          backgroundImage: 'linear-gradient(90deg, #5426A8, #8054E8, #FF7468)',
          transition: 'width 0.15s ease',
        }
      : {}),
  },
});
