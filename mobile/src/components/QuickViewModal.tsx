import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Platform,
  ScrollView,
  Image,
} from 'react-native';
import { Colors } from '../theme/colors';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { getProductImage, selectSemanticImages } from '../data/craftImages';
import { CraftImage } from './CraftImage';
import { MagneticButton } from './motion/MagneticButton';
import { InteractiveHotspot } from './motion/InteractiveHotspot';

interface QuickViewModalProps {
  product: Product | null;
  visible: boolean;
  onClose: () => void;
  onViewFullDetail: (product: Product) => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  product,
  visible,
  onClose,
  onViewFullDetail,
}) => {
  const { addToCart, toggleWishlist, isWishlisted } = useCart();

  if (!product || !visible) return null;

  const wishlisted = isWishlisted(product.id);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />

        <View style={styles.modalCard}>
          {/* Top Bar */}
          <View style={styles.topBar}>
            <View style={styles.topTag}>
              <Text style={styles.specCode}>✦ QUICK DISCOVERY // {product.category.toUpperCase()}</Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Visual Header Box with Genuine Photography */}
            <View style={styles.visualBox}>
              <CraftImage
                source={getProductImage(product)}
                fallbackSource={selectSemanticImages(product)[0]}
                style={styles.modalHeroImage}
                resizeMode="cover"
              />
              <View style={styles.modalHeroScrim} />

              <InteractiveHotspot
                x={75}
                y={30}
                title="Verified GI Provenance"
                description={`Cluster: ${product.location}. 100% direct artisan fair trade.`}
              />

              <View style={styles.visualTextContainer}>
                <View style={styles.modalCategoryBadge}>
                  <Text style={styles.visualCategory}>{product.category}</Text>
                </View>
                <Text style={styles.visualName}>{product.name}</Text>
                <Text style={styles.visualOrigin}>Provenance: {product.location}</Text>
                <View style={styles.giBadge}>
                  <Text style={styles.giBadgeText}>✓ CERTIFIED GEOGRAPHICAL INDICATION</Text>
                </View>
              </View>
            </View>

            {/* Content Details */}
            <View style={styles.contentSection}>
              <View style={styles.priceRow}>
                <View>
                  <Text style={styles.priceLabel}>FAIR ARTISAN VALUE</Text>
                  <Text style={styles.priceValue}>
                    ₹{product.suggested_price.toLocaleString('en-IN')}
                  </Text>
                </View>

                <TouchableOpacity
                  style={[styles.wishlistBtn, wishlisted && styles.wishlistBtnActive]}
                  onPress={() => toggleWishlist(product.id)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.wishlistText, wishlisted && styles.wishlistTextActive]}>
                    {wishlisted ? '♥ SAVED' : '♡ WISHLIST'}
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.descriptionText}>{product.description}</Text>

              {/* Technical Specifications Matrix */}
              <View style={styles.specGrid}>
                <View style={styles.specCol}>
                  <Text style={styles.specColLabel}>RAW MATERIAL</Text>
                  <Text style={styles.specColValue}>{product.material}</Text>
                </View>
                <View style={styles.specCol}>
                  <Text style={styles.specColLabel}>DIMENSIONS</Text>
                  <Text style={styles.specColValue}>{product.dimensions}</Text>
                </View>
              </View>

              <View style={styles.specGrid}>
                <View style={styles.specCol}>
                  <Text style={styles.specColLabel}>ARTISAN GUILD</Text>
                  <Text style={styles.specColValue}>
                    {product.artisan_name || product.location}
                  </Text>
                </View>
                <View style={styles.specCol}>
                  <Text style={styles.specColLabel}>BATCH QUANTITY</Text>
                  <Text style={styles.specColValue}>{product.quantity} in guild stock</Text>
                </View>
              </View>

              {/* Economic Cost-Plus Table */}
              <View style={styles.costTable}>
                <Text style={styles.costTableTitle}>TRANSPARENT VALUE BREAKDOWN</Text>
                <View style={styles.costTableRow}>
                  <Text style={styles.costTableKey}>Material Investment</Text>
                  <Text style={styles.costTableVal}>₹{product.material_cost}</Text>
                </View>
                <View style={styles.costTableRow}>
                  <Text style={styles.costTableKey}>Direct Craft Labor</Text>
                  <Text style={styles.costTableVal}>₹{product.labour_cost}</Text>
                </View>
                <View style={styles.costTableRow}>
                  <Text style={styles.costTableKey}>Eco Packaging & Transit</Text>
                  <Text style={styles.costTableVal}>₹{product.packaging_cost}</Text>
                </View>
                <View style={[styles.costTableRow, styles.costTableRowTotal]}>
                  <Text style={styles.costTableTotalKey}>Artisan Guild Direct Margin</Text>
                  <Text style={styles.costTableTotalVal}>
                    ₹{(product.suggested_price - product.material_cost - product.labour_cost - product.packaging_cost).toFixed(1)}
                  </Text>
                </View>
              </View>

              {/* Action Buttons */}
              <View style={styles.actionRow}>
                <MagneticButton
                  style={styles.addToBagBtn}
                  onPress={() => {
                    addToCart(product, 1);
                    onClose();
                  }}
                >
                  <Text style={styles.addToBagText}>+ ADD TO SHOPPING BAG</Text>
                </MagneticButton>

                <MagneticButton
                  style={styles.viewDetailBtn}
                  onPress={() => {
                    onClose();
                    onViewFullDetail(product);
                  }}
                >
                  <Text style={styles.viewDetailText}>VIEW STORY & CRAFT →</Text>
                </MagneticButton>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(32, 33, 59, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    ...(Platform.OS === 'web' ? { backdropFilter: 'blur(8px)' } : {}),
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },
  modalCard: {
    width: '100%',
    maxWidth: 640,
    maxHeight: '90%',
    backgroundColor: Colors.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#ECE7F6',
    overflow: 'hidden',
    position: 'relative',
    ...(Platform.OS === 'web'
      ? ({ boxShadow: '0 24px 60px rgba(84, 38, 168, 0.2)' } as any)
      : { elevation: 8 }),
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F3EEFF',
    backgroundColor: '#FAF8FD',
  },
  topTag: {
    backgroundColor: '#F3EEFF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  specCode: {
    fontSize: 10,
    fontFamily: 'monospace',
    letterSpacing: 1,
    color: Colors.purpleDeep,
    fontWeight: '700',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E4F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 13,
    color: Colors.navyDark,
    fontWeight: '700',
  },
  visualBox: {
    height: 240,
    backgroundColor: '#1E1B2E',
    position: 'relative',
    overflow: 'hidden',
    justifyContent: 'flex-end',
    padding: 24,
  },
  modalHeroImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  modalHeroScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(32, 33, 59, 0.45)',
    ...(Platform.OS === 'web'
      ? {
          backgroundImage:
            'linear-gradient(180deg, rgba(32,33,59,0.2) 0%, rgba(32,33,59,0.85) 100%)',
        }
      : {}),
  },
  visualTextContainer: {
    zIndex: 2,
  },
  modalCategoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.violetElectric,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 6,
  },
  visualCategory: {
    fontSize: 10,
    fontFamily: 'monospace',
    letterSpacing: 1,
    color: '#ffffff',
    textTransform: 'uppercase',
    fontWeight: '700',
  },
  visualName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#ffffff',
    lineHeight: 28,
    letterSpacing: -0.4,
    marginBottom: 4,
  },
  visualOrigin: {
    fontSize: 12,
    color: '#FFE28A',
    marginBottom: 8,
    fontWeight: '600',
  },
  giBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  giBadgeText: {
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  contentSection: {
    padding: 24,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F3EEFF',
  },
  priceLabel: {
    fontSize: 10,
    fontFamily: 'monospace',
    letterSpacing: 1,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  priceValue: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.purpleDeep,
  },
  wishlistBtn: {
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#FFD4D4',
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: '#FFF5F5',
  },
  wishlistBtnActive: {
    backgroundColor: Colors.coral,
    borderColor: Colors.coral,
  },
  wishlistText: {
    fontSize: 11,
    fontFamily: 'monospace',
    color: Colors.coral,
    letterSpacing: 0.5,
    fontWeight: '700',
  },
  wishlistTextActive: {
    color: '#FFFFFF',
  },
  descriptionText: {
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textSecondary,
    marginBottom: 20,
  },
  specGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  specCol: {
    flex: 1,
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#FAF8FD',
    borderWidth: 1,
    borderColor: '#ECE7F6',
  },
  specColLabel: {
    fontSize: 9,
    fontFamily: 'monospace',
    letterSpacing: 1,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  specColValue: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.navyDark,
  },
  costTable: {
    marginTop: 8,
    marginBottom: 20,
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#F7FBF9',
    borderWidth: 1,
    borderColor: '#D4EFE4',
  },
  costTableTitle: {
    fontSize: 10,
    fontFamily: 'monospace',
    letterSpacing: 1,
    color: Colors.turquoise,
    marginBottom: 10,
    fontWeight: '800',
  },
  costTableRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  costTableKey: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  costTableVal: {
    fontSize: 12,
    fontFamily: 'monospace',
    color: Colors.navyDark,
    fontWeight: '600',
  },
  costTableRowTotal: {
    borderTopWidth: 1,
    borderTopColor: '#C4E8D9',
    marginTop: 6,
    paddingTop: 8,
  },
  costTableTotalKey: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0B846D',
  },
  costTableTotalVal: {
    fontSize: 12,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: '#0B846D',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  addToBagBtn: {
    flex: 1.2,
    backgroundColor: Colors.purpleDeep,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web'
      ? {
          backgroundImage: 'linear-gradient(135deg, #5426A8, #8054E8)',
          boxShadow: '0 6px 18px rgba(84, 38, 168, 0.3)',
        }
      : {}),
  },
  addToBagText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontFamily: 'monospace',
    letterSpacing: 1,
    fontWeight: '700',
  },
  viewDetailBtn: {
    flex: 1,
    backgroundColor: '#FAF8FD',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#ECE7F6',
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewDetailText: {
    color: Colors.purpleDeep,
    fontSize: 11,
    fontFamily: 'monospace',
    letterSpacing: 0.8,
    fontWeight: '700',
  },
});
