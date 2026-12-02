import React from 'react';
import { TouchableOpacity, Text, StyleSheet, Platform } from 'react-native';
import { Colors } from '../theme/colors';

interface CategoryChipProps {
  label: string;
  isSelected: boolean;
  onPress: () => void;
  count?: number;
}

export const CategoryChip: React.FC<CategoryChipProps> = ({
  label,
  isSelected,
  onPress,
  count,
}) => {
  return (
    <TouchableOpacity
      style={[
        styles.chip,
        isSelected && styles.chipSelected,
      ]}
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      {...(Platform.OS === 'web' ? ({ className: 'hover-lift' } as any) : {})}
    >
      <Text style={[styles.label, isSelected && styles.labelSelected]}>
        {label}
      </Text>
      {count !== undefined ? (
        <Text style={[styles.count, isSelected && styles.countSelected]}>
          {count}
        </Text>
      ) : null}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: Colors.surface,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: '#E8E4F0',
    marginRight: 8,
    marginBottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 2px 8px rgba(84, 38, 168, 0.04)',
          transition: 'all 0.2s ease',
        }
      : {
          elevation: 1,
        }),
  },
  chipSelected: {
    backgroundColor: Colors.primary,
    borderColor: 'transparent',
    ...(Platform.OS === 'web'
      ? {
          backgroundImage: 'linear-gradient(135deg, #5426A8 0%, #8054E8 100%)',
          boxShadow: '0 4px 14px rgba(84, 38, 168, 0.35)',
        }
      : {}),
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
    letterSpacing: 0.2,
  },
  labelSelected: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  count: {
    fontSize: 11,
    fontFamily: 'monospace',
    color: Colors.violetElectric,
    backgroundColor: '#F3EEFF',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 10,
    marginLeft: 6,
  },
  countSelected: {
    color: '#5426A8',
    backgroundColor: '#FFFFFF',
    fontWeight: '700',
  },
});
