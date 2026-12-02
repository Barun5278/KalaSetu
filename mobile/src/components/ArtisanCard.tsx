import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform, Image } from 'react-native';
import { Artisan } from '../types';
import { Colors, CategoryGradients } from '../theme/colors';
import { getArtisanAvatar } from '../data/craftImages';
import { TiltCard } from './motion/TiltCard';

interface ArtisanCardProps {
  artisan: Artisan;
  onPress: () => void;
  compact?: boolean;
}

export const ArtisanCard: React.FC<ArtisanCardProps> = ({
  artisan,
  onPress,
  compact = false,
}) => {
  const catTheme = CategoryGradients[artisan.craft_specialty] || {
    bg: 'linear-gradient(135deg, #3E1A78 0%, #6E42D9 100%)',
    accent: Colors.purpleDeep,
    lightBg: '#F4EEFC',
  };

  const count = artisan.products_count ?? 0;
  const craftSummary =
    artisan.bio ||
    `Heritage guild of master craftspeople preserving traditional ${artisan.craft_specialty.toLowerCase()} techniques in ${artisan.location}.`;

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
        activeOpacity={0.92}
        accessibilityRole="button"
        accessibilityLabel={`View guild profile for ${artisan.name}`}
      >
        {/* Rich Portrait & Workshop Photography Banner */}
        <View style={styles.guildVisualBanner}>
          <Image
            source={getArtisanAvatar(artisan.id, artisan.craft_specialty)}
            style={[styles.guildBannerImage, Platform.OS === 'web' ? ({ className: 'hover-zoom-img' } as any) : {}]}
            resizeMode="cover"
          />
          <View style={styles.guildBannerScrim} />

          <View style={styles.bannerMetaTop}>
            <View
              style={[
                styles.specialtyPill,
                Platform.OS === 'web'
                  ? ({ backgroundImage: catTheme.bg } as any)
                  : { backgroundColor: catTheme.accent },
              ]}
            >
              <Text style={styles.specialtyPillText}>{artisan.craft_specialty}</Text>
            </View>
            <View style={styles.statusPill}>
              <View style={styles.activeDot} />
              <Text style={styles.statusText}>GI VERIFIED</Text>
            </View>
          </View>

          <View style={styles.bannerBottom}>
            <View style={styles.locationPill}>
              <Text style={styles.locationText}>📍 {artisan.location}</Text>
            </View>
          </View>
        </View>

        {/* Rich Card Body */}
        <View style={styles.bodyContent}>
          <Text style={styles.traditionEyebrow}>
            TRADITION: {artisan.craft_specialty.toUpperCase()} · {artisan.preferred_language.toUpperCase()}
          </Text>

          <Text style={styles.name} numberOfLines={compact ? 1 : 2}>
            {artisan.name}
          </Text>

          {!compact && (
            <Text style={styles.bio} numberOfLines={3}>
              {craftSummary}
            </Text>
          )}

          {/* Footer Metrics + Details CTA */}
          <View style={styles.footerRow}>
            <View>
              <Text style={styles.catalogMetaLabel}>CATALOGED WORKS</Text>
              <Text style={styles.catalogCount}>
                {count > 0 ? `${count} Authentic Crafts` : 'Verified Master Guild'}
              </Text>
            </View>

            <View
              style={[
                styles.viewProfileBtn,
                Platform.OS === 'web'
                  ? ({ backgroundImage: 'linear-gradient(135deg, #3E1A78 0%, #6E42D9 100%)' } as any)
                  : { backgroundColor: Colors.purpleDeep },
              ]}
            >
              <Text style={styles.viewProfileText}>View Details →</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </TiltCard>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: 20,
    overflow: 'hidden',
    position: 'relative',
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 10px 30px rgba(30, 22, 56, 0.07)',
        }
      : {
          elevation: 3,
        }),
  },
  compactContainer: {
    marginBottom: 12,
  },
  cardInner: {
    padding: 0,
  },
  guildVisualBanner: {
    height: 220,
    backgroundColor: '#231A38',
    position: 'relative',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  guildBannerImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  guildBannerScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(22, 16, 40, 0.25)',
    ...(Platform.OS === 'web'
      ? {
          backgroundImage:
            'linear-gradient(180deg, rgba(22,16,40,0.22) 0%, rgba(22,16,40,0.06) 45%, rgba(22,16,40,0.84) 100%)',
        }
      : {}),
  },
  bannerMetaTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    zIndex: 2,
    gap: 8,
  },
  specialtyPill: {
    backgroundColor: Colors.terracotta,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    maxWidth: '64%',
  },
  specialtyPillText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(19, 78, 58, 0.9)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.goldMuted,
  },
  statusText: {
    color: Colors.goldSoft,
    fontSize: 9,
    fontFamily: 'monospace',
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  bannerBottom: {
    padding: 14,
    zIndex: 2,
    alignItems: 'flex-start',
  },
  locationPill: {
    backgroundColor: 'rgba(20, 14, 38, 0.72)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  locationText: {
    color: Colors.goldSoft,
    fontSize: 11.5,
    fontWeight: '700',
  },
  bodyContent: {
    padding: 18,
    backgroundColor: '#FFFFFF',
  },
  traditionEyebrow: {
    fontSize: 9.5,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.terracotta,
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  name: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 8,
    lineHeight: 24,
    minHeight: 48,
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  bio: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 19,
    marginBottom: 16,
    minHeight: 56,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    paddingTop: 14,
  },
  catalogMetaLabel: {
    fontSize: 9,
    fontFamily: 'monospace',
    color: Colors.textMuted,
    letterSpacing: 0.8,
  },
  catalogCount: {
    fontSize: 12.5,
    fontWeight: '800',
    color: Colors.emeraldDeep,
    marginTop: 2,
  },
  viewProfileBtn: {
    backgroundColor: Colors.purpleDeep,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  viewProfileText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
