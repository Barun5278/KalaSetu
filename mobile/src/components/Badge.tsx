import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';

interface BadgeProps {
  label: string;
  variant?: 'primary' | 'accent' | 'warm' | 'success' | 'outline' | 'demo' | 'danger' | 'dark';
  size?: 'small' | 'medium';
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'primary',
  size = 'small',
}) => {
  const getContainerStyle = () => {
    switch (variant) {
      case 'accent':
        return { backgroundColor: Colors.surfaceLight, borderColor: Colors.border };
      case 'warm':
        return { backgroundColor: Colors.warningLight, borderColor: Colors.accentAmber };
      case 'success':
        return { backgroundColor: Colors.successLight, borderColor: Colors.accentEmerald };
      case 'danger':
        return { backgroundColor: Colors.errorLight, borderColor: Colors.error };
      case 'dark':
        return { backgroundColor: Colors.primary, borderColor: Colors.primary };
      case 'demo':
      case 'outline':
      case 'primary':
      default:
        return { backgroundColor: Colors.surfaceLight, borderColor: Colors.border };
    }
  };

  const getTextStyle = () => {
    switch (variant) {
      case 'warm':
        return { color: Colors.accentAmber };
      case 'success':
        return { color: Colors.accentEmerald };
      case 'danger':
        return { color: Colors.error };
      case 'dark':
        return { color: Colors.textLight };
      case 'accent':
      case 'demo':
      case 'outline':
      case 'primary':
      default:
        return { color: Colors.textPrimary };
    }
  };

  return (
    <View
      style={[
        styles.badge,
        getContainerStyle(),
        size === 'medium' && styles.mediumBadge,
      ]}
    >
      <Text
        style={[
          styles.text,
          getTextStyle(),
          size === 'medium' && styles.mediumText,
        ]}
      >
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  mediumBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  text: {
    fontSize: 9,
    fontFamily: 'monospace',
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  mediumText: {
    fontSize: 10,
  },
});
