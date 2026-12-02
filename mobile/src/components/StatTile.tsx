import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Colors } from '../theme/colors';

interface StatTileProps {
  label: string;
  value: string | number;
  subValue?: string;
  trend?: string;
  trendDirection?: 'up' | 'down' | 'neutral';
  icon: string;
  accentColor?: string;
  onPress?: () => void;
}

export const StatTile: React.FC<StatTileProps> = ({
  label,
  value,
  subValue,
  trend,
  trendDirection = 'neutral',
  icon,
  accentColor = Colors.primary,
  onPress,
}) => {
  const cardBody = (
    <>
      {/* Top Colorful Accent Line */}
      <View style={[styles.topAccentBar, { backgroundColor: accentColor }]} />

      <View style={styles.topRow}>
        <Text style={styles.label} numberOfLines={1}>
          {label.toUpperCase()}
        </Text>
        <View style={[styles.iconPill, { backgroundColor: `${accentColor}18` }]}>
          <Text style={[styles.codeText, { color: accentColor }]}>{icon}</Text>
        </View>
      </View>

      <View style={styles.midRow}>
        <Text style={styles.value} numberOfLines={1}>
          {value}
        </Text>
      </View>

      <View style={styles.bottomRow}>
        {subValue ? (
          <Text style={styles.subValue} numberOfLines={1}>
            {subValue}
          </Text>
        ) : <View />}

        {trend ? (
          <View
            style={[
              styles.trendBadge,
              trendDirection === 'up' && styles.trendUp,
              trendDirection === 'down' && styles.trendDown,
              trendDirection === 'neutral' && styles.trendNeutral,
            ]}
          >
            <Text
              style={[
                styles.trendText,
                trendDirection === 'up' && styles.trendTextUp,
                trendDirection === 'down' && styles.trendTextDown,
                trendDirection === 'neutral' && styles.trendTextNeutral,
              ]}
            >
              {trendDirection === 'up' ? '▲ ' : trendDirection === 'down' ? '▼ ' : ''}
              {trend}
            </Text>
          </View>
        ) : null}
      </View>
    </>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        style={[
          styles.card,
          Platform.OS === 'web' ? ({ className: 'hover-lift' } as any) : {},
        ]}
        onPress={onPress}
        activeOpacity={0.88}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value}`}
      >
        {cardBody}
      </TouchableOpacity>
    );
  }

  return (
    <View
      style={[
        styles.card,
        Platform.OS === 'web' ? ({ className: 'hover-lift' } as any) : {},
      ]}
    >
      {cardBody}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 20,
    position: 'relative',
    overflow: 'hidden',
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 8px 24px rgba(84, 38, 168, 0.06)',
          transition: 'all 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
        }
      : {
          elevation: 2,
        }),
  },
  topAccentBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  label: {
    fontSize: 10,
    fontFamily: 'monospace',
    letterSpacing: 1,
    color: Colors.textSecondary,
    fontWeight: '700',
    flex: 1,
  },
  iconPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  codeText: {
    fontSize: 9,
    fontFamily: 'monospace',
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  midRow: {
    marginBottom: 12,
  },
  value: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.8,
    lineHeight: 34,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    paddingTop: 10,
  },
  subValue: {
    fontSize: 11,
    color: Colors.textSecondary,
    flex: 1,
  },
  trendBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  trendUp: {
    backgroundColor: '#ECFDF5',
  },
  trendDown: {
    backgroundColor: '#FEF2F2',
  },
  trendNeutral: {
    backgroundColor: Colors.surfaceLight,
  },
  trendText: {
    fontSize: 9,
    fontFamily: 'monospace',
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  trendTextUp: {
    color: '#059669',
  },
  trendTextDown: {
    color: '#DC2626',
  },
  trendTextNeutral: {
    color: Colors.primary,
  },
});
