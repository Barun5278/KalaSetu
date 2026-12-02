import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Colors } from '../theme/colors';

interface PanelAction {
  label: string;
  onPress: () => void;
  icon?: string;
}

interface PanelProps {
  title: string;
  subtitle?: string;
  action?: PanelAction;
  actions?: PanelAction[];
  children: React.ReactNode;
  style?: any;
  noPadding?: boolean;
}

export const Panel: React.FC<PanelProps> = ({
  title,
  subtitle,
  action,
  actions,
  children,
  style,
  noPadding = false,
}) => {
  const allActions = actions || (action ? [action] : []);

  return (
    <View style={[styles.panel, style]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleColumn}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>

        {allActions.length > 0 && (
          <View style={styles.toolbox}>
            {allActions.map((act, index) => (
              <TouchableOpacity
                key={index}
                style={styles.actionBtn}
                onPress={act.onPress}
                activeOpacity={0.75}
              >
                {act.icon ? <Text style={styles.actionIcon}>{act.icon}</Text> : null}
                <Text style={styles.actionText}>{act.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Content */}
      <View style={[styles.content, noPadding && styles.noPadding]}>
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  panel: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 28,
    position: 'relative',
    overflow: 'hidden',
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 8px 28px rgba(84, 38, 168, 0.05)',
        }
      : {
          elevation: 2,
        }),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    backgroundColor: '#FAF8FD',
  },
  titleColumn: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 3,
  },
  toolbox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  actionIcon: {
    fontSize: 11,
    marginRight: 4,
    color: Colors.primary,
  },
  actionText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primary,
  },
  content: {
    padding: 24,
  },
  noPadding: {
    padding: 0,
  },
});
