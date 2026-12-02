import React from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity, Text, Platform } from 'react-native';
import { Colors } from '../theme/colors';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onClear?: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  placeholder = 'Search materials, crafts, guilds, motifs...',
  onClear,
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.searchIcon}>🔍</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.textMuted}
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
      />
      {value.length > 0 && (
        <TouchableOpacity
          onPress={() => {
            onChangeText('');
            if (onClear) onClear();
          }}
          style={styles.clearButton}
          accessibilityRole="button"
          accessibilityLabel="Clear search text"
        >
          <Text style={styles.clearIcon}>✕</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#ECE7F6',
    paddingHorizontal: 16,
    height: 48,
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 3px 12px rgba(84, 38, 168, 0.05)',
          transition: 'all 0.2s ease',
        }
      : {
          elevation: 2,
        }),
  },
  searchIcon: {
    fontSize: 14,
    marginRight: 10,
    opacity: 0.7,
  },
  input: {
    flex: 1,
    fontSize: 13,
    color: Colors.textPrimary,
    paddingVertical: 10,
  },
  clearButton: {
    padding: 6,
    backgroundColor: '#F3EEFF',
    borderRadius: 12,
  },
  clearIcon: {
    fontSize: 11,
    color: Colors.purpleDeep,
    fontWeight: '700',
  },
});
