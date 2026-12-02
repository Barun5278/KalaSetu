import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  Image,
  StyleSheet,
  Platform,
  ImageSourcePropType,
} from 'react-native';
import { Colors } from '../../theme/colors';
import { MagneticButton } from './MagneticButton';

export interface GalleryLightboxItem {
  id: string;
  imageSource: ImageSourcePropType;
  title: string;
  collection: string;
  origin: string;
  artisanName?: string;
  description: string;
  productId?: number;
  artisanId?: number;
}

interface LightboxModalProps {
  items: GalleryLightboxItem[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
  onViewProduct?: (productId: number) => void;
  onViewArtisan?: (artisanId: number) => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  items,
  activeIndex,
  onClose,
  onChangeIndex,
  onViewProduct,
  onViewArtisan,
}) => {
  if (activeIndex === null || !items[activeIndex]) return null;

  const item = items[activeIndex];
  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex < items.length - 1;

  return (
    <Modal
      visible={activeIndex !== null}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        {/* Top Controls */}
        <View style={styles.topBar}>
          <View style={styles.counterPill}>
            <Text style={styles.counterText}>
              EXHIBITION PIECE {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
            </Text>
          </View>

          <TouchableOpacity style={styles.closeBtn} onPress={onClose} accessibilityLabel="Close Lightbox">
            <Text style={styles.closeText}>✕ CLOSE EXHIBITION</Text>
          </TouchableOpacity>
        </View>

        {/* Main Content Frame */}
        <View style={styles.stageRow}>
          <TouchableOpacity
            style={[styles.navArrowBtn, !hasPrev && styles.navArrowDisabled]}
            onPress={() => hasPrev && onChangeIndex(activeIndex - 1)}
            disabled={!hasPrev}
          >
            <Text style={styles.navArrowText}>←</Text>
          </TouchableOpacity>

          <View style={styles.centerContent}>
            <View style={styles.imageFrame}>
              <Image
                source={item.imageSource}
                style={styles.fullImage}
                resizeMode="contain"
              />
            </View>

            {/* Curatorial Plinth Caption */}
            <View style={styles.captionCard}>
              <View style={styles.captionLeft}>
                <View style={styles.collectionRow}>
                  <Text style={styles.collectionTag}>{item.collection.toUpperCase()}</Text>
                  <Text style={styles.originTag}>📍 {item.origin}</Text>
                </View>
                <Text style={styles.title}>{item.title}</Text>
                {item.artisanName ? (
                  <Text style={styles.artisanLine}>Crafted by {item.artisanName}</Text>
                ) : null}
                <Text style={styles.description} numberOfLines={3}>
                  {item.description}
                </Text>
              </View>

              <View style={styles.captionActions}>
                {item.productId && onViewProduct ? (
                  <MagneticButton
                    style={styles.primaryCta}
                    onPress={() => {
                      onClose();
                      onViewProduct(item.productId!);
                    }}
                  >
                    <Text style={styles.primaryCtaText}>INSPECT CRAFT →</Text>
                  </MagneticButton>
                ) : null}

                {item.artisanId && onViewArtisan ? (
                  <TouchableOpacity
                    style={styles.secondaryCta}
                    onPress={() => {
                      onClose();
                      onViewArtisan(item.artisanId!);
                    }}
                  >
                    <Text style={styles.secondaryCtaText}>MEET ARTISAN</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.navArrowBtn, !hasNext && styles.navArrowDisabled]}
            onPress={() => hasNext && onChangeIndex(activeIndex + 1)}
            disabled={!hasNext}
          >
            <Text style={styles.navArrowText}>→</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(16, 12, 28, 0.94)',
    padding: 20,
    justifyContent: 'space-between',
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(12px)' } as any) : {}),
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 10,
  },
  counterPill: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(226, 188, 107, 0.4)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
  counterText: {
    color: Colors.goldMuted,
    fontFamily: 'monospace',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  closeBtn: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  closeText: {
    color: '#FFFFFF',
    fontFamily: 'monospace',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  stageRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    marginVertical: 12,
  },
  navArrowBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navArrowDisabled: {
    opacity: 0.25,
  },
  navArrowText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  centerContent: {
    flex: 1,
    maxWidth: 980,
    height: '100%',
    justifyContent: 'center',
  },
  imageFrame: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(226, 188, 107, 0.25)',
    marginBottom: 16,
  },
  fullImage: {
    width: '100%',
    height: '100%',
  },
  captionCard: {
    backgroundColor: 'rgba(30, 22, 56, 0.88)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(226, 188, 107, 0.3)',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 16,
  },
  captionLeft: {
    flex: 1,
    minWidth: 260,
  },
  collectionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    alignItems: 'center',
    marginBottom: 6,
  },
  collectionTag: {
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.goldMuted,
    letterSpacing: 1.2,
  },
  originTag: {
    fontSize: 11,
    color: Colors.turquoise,
    fontWeight: '700',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  artisanLine: {
    fontSize: 12,
    color: Colors.goldSoft,
    fontWeight: '600',
    marginBottom: 6,
  },
  description: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.78)',
    lineHeight: 19,
  },
  captionActions: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  primaryCta: {
    backgroundColor: Colors.goldBrass,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
  },
  primaryCtaText: {
    color: Colors.indigoNight,
    fontFamily: 'monospace',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  secondaryCta: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 12,
  },
  secondaryCtaText: {
    color: '#FFFFFF',
    fontFamily: 'monospace',
    fontSize: 11,
    fontWeight: '700',
  },
});
