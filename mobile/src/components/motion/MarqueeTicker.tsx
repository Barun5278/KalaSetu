import React from 'react';
import { View, Text, StyleSheet, Platform, ViewStyle, StyleProp } from 'react-native';
import { Colors } from '../../theme/colors';

interface MarqueeTickerProps {
  items?: string[];
  reverse?: boolean;
  style?: StyleProp<ViewStyle>;
  speedSeconds?: number;
}

const DEFAULT_MARQUEE_ITEMS = [
  '✦ CERTIFIED GEOGRAPHICAL INDICATION (GI) CRAFTS',
  '✦ 100% DIRECT FAIR VALUE TO GUILDS',
  '✦ 27 MASTER ARTISAN COOPERATIVES',
  '✦ KADWA WEAVE BROCADES OF VARANASI',
  '✦ LOST-WAX BRONZE FOUNDRIES OF BASTAR',
  '✦ HAND-CARVED WALNUT WOOD OF KASHMIR',
  '✦ UNCOMPROMISED ARTISAN SURPLUS LINKAGE',
  '✦ NATURAL CLAY & QUARTZ BLUE POTTERY',
];

export const MarqueeTicker: React.FC<MarqueeTickerProps> = ({
  items = DEFAULT_MARQUEE_ITEMS,
  reverse = false,
  style,
  speedSeconds = 24,
}) => {
  if (Platform.OS !== 'web') {
    return (
      <View style={[styles.container, style]}>
        <Text style={styles.itemText}>{items.join('   •   ')}</Text>
      </View>
    );
  }

  // Duplicate items array to make infinite seamless loop
  const repeatedItems = [...items, ...items];

  return (
    <View style={[styles.container, style]}>
      <View
        style={styles.trackWrapper}
        {...({
          className: reverse ? 'marquee-track-reverse' : 'marquee-track',
          style: {
            animationDuration: `${speedSeconds}s`,
          },
        } as any)}
      >
        {repeatedItems.map((item, index) => (
          <View key={index} style={styles.itemBadge}>
            <Text style={styles.itemText}>{item}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    paddingVertical: 14,
    backgroundColor: '#FAF8FD',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#ECE7F6',
    flexDirection: 'row',
  },
  trackWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
  },
  itemBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E4F0',
    marginRight: 12,
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 2px 8px rgba(84, 38, 168, 0.05)',
        }
      : {}),
  },
  itemText: {
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '700',
    color: Colors.purpleDeep,
    letterSpacing: 1,
  },
});
