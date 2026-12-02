import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Colors } from '../../theme/colors';

interface HotspotProps {
  x: number; // percentage from left (0 - 100)
  y: number; // percentage from top (0 - 100)
  title: string;
  description: string;
}

export const InteractiveHotspot: React.FC<HotspotProps> = ({
  x,
  y,
  title,
  description,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <View
      style={[
        styles.hotspotAnchor,
        {
          left: `${x}%`,
          top: `${y}%`,
        },
      ]}
    >
      <TouchableOpacity
        style={styles.pinButton}
        onPress={() => setIsOpen(!isOpen)}
        activeOpacity={0.8}
        {...(Platform.OS === 'web'
          ? ({
              onMouseEnter: () => setIsOpen(true),
              onMouseLeave: () => setIsOpen(false),
              className: 'animate-hotspot',
            } as any)
          : {})}
      >
        <Text style={styles.pinPlus}>{isOpen ? '✕' : '✦'}</Text>
      </TouchableOpacity>

      {isOpen && (
        <View
          style={[
            styles.popoverCard,
            x > 60 ? styles.popoverLeft : styles.popoverRight,
            y > 60 ? styles.popoverTop : styles.popoverBottom,
          ]}
        >
          <View style={styles.popoverBadge}>
            <Text style={styles.popoverBadgeText}>CRAFT DETAIL</Text>
          </View>
          <Text style={styles.popoverTitle}>{title}</Text>
          <Text style={styles.popoverDesc}>{description}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  hotspotAnchor: {
    position: 'absolute',
    zIndex: 20,
    transform: [{ translateX: -16 }, { translateY: -16 }],
  },
  pinButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.violetElectric,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 4px 14px rgba(128, 84, 232, 0.6)',
          cursor: 'pointer',
        }
      : {}),
  },
  pinPlus: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  popoverCard: {
    position: 'absolute',
    width: 220,
    backgroundColor: 'rgba(32, 33, 59, 0.94)',
    borderRadius: 14,
    padding: 14,
    zIndex: 30,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    ...(Platform.OS === 'web'
      ? {
          backdropFilter: 'blur(16px)',
          boxShadow: '0 16px 36px rgba(0, 0, 0, 0.4)',
        }
      : {}),
  },
  popoverRight: {
    left: 40,
  },
  popoverLeft: {
    right: 40,
  },
  popoverBottom: {
    top: 0,
  },
  popoverTop: {
    bottom: 0,
  },
  popoverBadge: {
    backgroundColor: 'rgba(255, 116, 104, 0.25)',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  popoverBadgeText: {
    color: Colors.coral,
    fontSize: 9,
    fontFamily: 'monospace',
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  popoverTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 4,
  },
  popoverDesc: {
    color: '#E0E7FF',
    fontSize: 11,
    lineHeight: 15,
  },
});
