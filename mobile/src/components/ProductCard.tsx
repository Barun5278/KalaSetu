import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Image,
} from 'react-native';
import { Product } from '../types';
import { Colors, CategoryGradients } from '../theme/colors';
import { useCart } from '../context/CartContext';
import { getProductImage, selectSemanticImages } from '../data/craftImages';
import { CraftImage } from './CraftImage';
import { TiltCard } from './motion/TiltCard';

interface ProductCardProps {
  product: Product;
  onPress: () => void;
  onQuickView?: (product: Product) => void;
  compact?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onPress,
  onQuickView,
  compact = false,
}) => {
  const { toggleWishlist, isWishlisted, addToCart } = useCart();
  const wishlisted = isWishlisted(product.id);
  const catTheme = CategoryGradients[product.category] || {
    bg: 'linear-gradient(135deg, #3E1A78, #6E42D9)',
    accent: Colors.purpleDeep,
    lightBg: '#F4EEFC',
  };

  // Deterministic authentic craft rating between 4.7 and 5.0
  const rating = (4.7 + ((product.id * 7) % 4) * 0.1).toFixed(1);

  return (
    <TiltCard
      maxTilt={6}
      scale={1.015}
      style={[
        styles.cardContainer,
        compact && styles.compactContainer,
        Platform.OS === 'web' ? ({ className: 'hover-lift hover-zoom-container' } as any) : {},
      ]}
    >
      <TouchableOpacity
        style={styles.cardInner}
        onPress={onPress}
        activeOpacity={0.94}
        accessibilityRole="button"
        accessibilityLabel={`View details for ${product.name}`}
      >
        {/* Large Editorial Image Frame */}
        <View style={[styles.imageFrame, compact && styles.imageFrameCompact]}>
          <CraftImage
            source={getProductImage(product)}
            fallbackSource={selectSemanticImages(product)[0]}
            style={[styles.cardImage, Platform.OS === 'web' ? ({ className: 'hover-zoom-img' } as any) : {}]}
            resizeMode="cover"
          />

          <View style={styles.scrimOverlay} />

          {/* Top Floating Row: Category Pill + Wishlist Button */}
          <View style={styles.topMetaRow}>
            <View
              style={[
                styles.categoryBadge,
                Platform.OS === 'web' ? ({ backgroundImage: catTheme.bg } as any) : { backgroundColor: catTheme.accent },
              ]}
            >
              <Text style={styles.categoryBadgeText} numberOfLines={1}>
                {product.category}
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.wishlistBtn, wishlisted && styles.wishlistBtnActive]}
              onPress={(e) => {
                e.stopPropagation?.();
                toggleWishlist(product.id);
              }}
              accessibilityLabel="Save to wishlist"
            >
              <Text style={[styles.wishlistIcon, wishlisted && styles.wishlistIconActive]}>
                {wishlisted ? '♥' : '♡'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Bottom Floating Strip: Origin + Rating */}
          <View style={styles.bottomMetaRow}>
            <View style={styles.originPill}>
              <Text style={styles.originText} numberOfLines={1}>
                📍 {product.location}
              </Text>
            </View>
            <View style={styles.ratingPill}>
              <Text style={styles.ratingStar}>★</Text>
              <Text style={styles.ratingVal}>{rating}</Text>
            </View>
          </View>
        </View>

        {/* Rich Card Content */}
        <View style={styles.content}>
          <Text style={styles.artisanName} numberOfLines={1}>
            {product.artisan_name || `${product.location} Collective`}
          </Text>

          <Text style={styles.title} numberOfLines={compact ? 1 : 2}>
            {product.name}
          </Text>

          <View style={styles.footerRow}>
            <View style={styles.priceContainer}>
              <Text style={styles.priceValue}>
                ₹{product.suggested_price.toLocaleString('en-IN')}
              </Text>
              <Text style={styles.materialSub} numberOfLines={1}>
                {product.material}
              </Text>
            </View>

            <View style={styles.actionsGroup}>
              {onQuickView && (
                <TouchableOpacity
                  style={styles.quickViewBtn}
                  onPress={(e) => {
                    e.stopPropagation?.();
                    onQuickView(product);
                  }}
                  accessibilityLabel="Quick View"
                >
                  <Text style={styles.quickViewText}>View</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[
                  styles.addBtn,
                  Platform.OS === 'web'
                    ? ({ backgroundImage: 'linear-gradient(135deg, #3E1A78 0%, #6E42D9 100%)' } as any)
                    : {},
                ]}
                onPress={(e) => {
                  e.stopPropagation?.();
                  addToCart(product, 1);
                }}
                accessibilityLabel="Add to Cart"
              >
                <Text style={styles.addBtnText}>+ Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </TiltCard>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: 20,
    overflow: 'hidden',
    position: 'relative',
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 8px 28px rgba(30, 22, 56, 0.06)',
        }
      : {
          elevation: 3,
        }),
  },
  compactContainer: {
    marginBottom: 14,
  },
  cardInner: {
    padding: 0,
  },
  imageFrame: {
    backgroundColor: '#221C35',
    height: 270,
    justifyContent: 'space-between',
    position: 'relative',
    overflow: 'hidden',
  },
  imageFrameCompact: {
    height: 210,
  },
  cardImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  scrimOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(20, 15, 36, 0.14)',
    ...(Platform.OS === 'web'
      ? {
          backgroundImage:
            'linear-gradient(180deg, rgba(20,15,36,0.18) 0%, rgba(20,15,36,0.04) 45%, rgba(20,15,36,0.72) 100%)',
        }
      : {}),
  },
  topMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    zIndex: 2,
  },
  categoryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    maxWidth: '75%',
  },
  categoryBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 0.3,
  },
  wishlistBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? ({ boxShadow: '0 4px 12px rgba(0,0,0,0.16)' } as any) : {}),
  },
  wishlistBtnActive: {
    backgroundColor: '#FFE8E6',
    borderWidth: 1,
    borderColor: Colors.coral,
  },
  wishlistIcon: {
    fontSize: 17,
    color: Colors.textSecondary,
    marginTop: -1,
  },
  wishlistIconActive: {
    color: Colors.coral,
  },
  bottomMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    zIndex: 2,
    gap: 8,
  },
  originPill: {
    backgroundColor: 'rgba(20, 15, 36, 0.72)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    maxWidth: '72%',
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(6px)' } as any) : {}),
  },
  originText: {
    fontSize: 10.5,
    color: '#FFFDF8',
    fontWeight: '600',
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 253, 248, 0.94)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  ratingStar: {
    fontSize: 11,
    color: Colors.goldBrass,
  },
  ratingVal: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.navyDark,
  },
  content: {
    padding: 18,
    backgroundColor: '#FFFFFF',
  },
  artisanName: {
    fontSize: 11.5,
    color: Colors.terracotta,
    fontWeight: '700',
    marginBottom: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.textPrimary,
    lineHeight: 22,
    minHeight: 44,
    marginBottom: 12,
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    paddingTop: 12,
    gap: 8,
  },
  priceContainer: {
    flex: 1,
  },
  priceValue: {
    fontSize: 19,
    fontWeight: '900',
    color: Colors.purpleDeep,
    letterSpacing: -0.3,
  },
  materialSub: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 1,
  },
  actionsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  quickViewBtn: {
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: Colors.cream,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  quickViewText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  addBtn: {
    backgroundColor: Colors.purpleDeep,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '800',
  },
});
