import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Image,
} from 'react-native';
import { Colors } from '../theme/colors';
import { TiltCard } from '../components/motion/TiltCard';
import { MagneticButton } from '../components/motion/MagneticButton';
import { MarqueeTicker } from '../components/motion/MarqueeTicker';
import { getCategoryHeroImage } from '../data/craftImages';

interface WelcomeScreenProps {
  onContinue: () => void;
  onSkip?: () => void;
  onSelectRole?: (role: 'buyer' | 'artisan' | 'researcher') => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onContinue,
  onSkip,
  onSelectRole,
}) => {
  const [selectedRole, setSelectedRole] = useState<'buyer' | 'artisan' | 'researcher'>('buyer');

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      
      {/* Background Decorative Ambient Mesh Orbs */}
      <View style={styles.ambientGlowTop} />
      <View style={styles.ambientGlowBottom} />

      {/* Main Showcase Hero Card with 3D Tilt */}
      <TiltCard maxTilt={6} scale={1.01} style={styles.heroCard}>
        {/* Top Brand Hallmarks */}
        <View style={styles.brandBadgeRow}>
          <View style={styles.brandBadge}>
            <Text style={styles.brandBadgeSparkle}>✦</Text>
            <Text style={styles.brandBadgeText}>NATIONAL HERITAGE ARCHIVE // INT396</Text>
          </View>
          <View style={styles.liveRegistryPill}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>100% REAL GI DATA</Text>
          </View>
        </View>

        {/* Hero Title & Mission Statement */}
        <Text style={styles.heroTitle}>
          Artisan Market{' '}
          <Text
            style={[
              styles.heroTitleGradient,
              Platform.OS === 'web' ? ({ className: 'gradient-hero-text' } as any) : {},
            ]}
          >
            · KalaSetu
          </Text>
        </Text>

        <Text style={styles.heroSubtitle}>
          An AI-driven market linkage and smart cataloging ecosystem connecting 27 certified Indian artisan guilds directly with global conscious collectors with 100% transparent fair-trade economics.
        </Text>

        {/* Interactive Persona / Role Selection */}
        <View style={styles.roleSelectionContainer}>
          <Text style={styles.rolePromptLabel}>SELECT YOUR EXPERIENCE PERSPECTIVE:</Text>

          <View style={styles.roleCardsGrid}>
            {/* Option 1: Connoisseur Buyer */}
            <TouchableOpacity
              style={[styles.roleCard, selectedRole === 'buyer' && styles.roleCardActive]}
              onPress={() => {
                setSelectedRole('buyer');
                onSelectRole?.('buyer');
              }}
              activeOpacity={0.88}
            >
              <View style={[styles.roleIconCircle, { backgroundColor: '#F3EEFF' }]}>
                <Text style={styles.roleIcon}>🛍️</Text>
              </View>
              <Text style={styles.roleTitle}>Connoisseur & Buyer</Text>
              <Text style={styles.roleDesc}>
                Browse 324 certified GI masterworks across 9 craft sectors with direct cooperative shipping.
              </Text>
              {selectedRole === 'buyer' && (
                <View style={styles.activeCheckPill}>
                  <Text style={styles.activeCheckText}>✓ SELECTED</Text>
                </View>
              )}
            </TouchableOpacity>

            {/* Option 2: Artisan Guild */}
            <TouchableOpacity
              style={[styles.roleCard, selectedRole === 'artisan' && styles.roleCardActive]}
              onPress={() => {
                setSelectedRole('artisan');
                onSelectRole?.('artisan');
              }}
              activeOpacity={0.88}
            >
              <View style={[styles.roleIconCircle, { backgroundColor: '#FFF0F0' }]}>
                <Text style={styles.roleIcon}>🎨</Text>
              </View>
              <Text style={styles.roleTitle}>Master Artisan Guild</Text>
              <Text style={styles.roleDesc}>
                Use Smart Cataloging Studio, Pillow image enhancements, and cost-plus fair price calculators.
              </Text>
              {selectedRole === 'artisan' && (
                <View style={styles.activeCheckPill}>
                  <Text style={styles.activeCheckText}>✓ SELECTED</Text>
                </View>
              )}
            </TouchableOpacity>

            {/* Option 3: ML Researcher */}
            <TouchableOpacity
              style={[styles.roleCard, selectedRole === 'researcher' && styles.roleCardActive]}
              onPress={() => {
                setSelectedRole('researcher');
                onSelectRole?.('researcher');
              }}
              activeOpacity={0.88}
            >
              <View style={[styles.roleIconCircle, { backgroundColor: '#EBF9F7' }]}>
                <Text style={styles.roleIcon}>🧠</Text>
              </View>
              <Text style={styles.roleTitle}>ML & Craft Researcher</Text>
              <Text style={styles.roleDesc}>
                Inspect unsupervised K-Means (k=8) cluster centroids, silhouette diagnostics, and TF-IDF vectors.
              </Text>
              {selectedRole === 'researcher' && (
                <View style={styles.activeCheckPill}>
                  <Text style={styles.activeCheckText}>✓ SELECTED</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Real Metrics Pill Strip */}
        <View style={styles.metricsStrip}>
          <View style={styles.metricItem}>
            <Text style={styles.metricVal}>324</Text>
            <Text style={styles.metricLabel}>Real GI Crafts</Text>
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metricItem}>
            <Text style={styles.metricVal}>27</Text>
            <Text style={styles.metricLabel}>Certified Guilds</Text>
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metricItem}>
            <Text style={styles.metricVal}>100%</Text>
            <Text style={styles.metricLabel}>Direct Surplus</Text>
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metricItem}>
            <Text style={styles.metricVal}>k=8</Text>
            <Text style={styles.metricLabel}>Trained Clusters</Text>
          </View>
        </View>

        {/* Primary Magnetic Launch Button */}
        <View style={styles.ctaGroup}>
          <MagneticButton
            style={[
              styles.primaryBtn,
              Platform.OS === 'web'
                ? ({ backgroundImage: 'linear-gradient(135deg, #5426A8 0%, #8054E8 50%, #FF7468 100%)' } as any)
                : { backgroundColor: Colors.purpleDeep },
            ]}
            onPress={onContinue}
          >
            <Text style={styles.primaryBtnText}>ENTER THE MARKETPLACE →</Text>
          </MagneticButton>

          {onSkip && (
            <TouchableOpacity style={styles.skipBtn} onPress={onSkip}>
              <Text style={styles.skipBtnText}>Skip directly to catalog</Text>
            </TouchableOpacity>
          )}
        </View>
      </TiltCard>

      {/* Technical Academic Footer */}
      <View style={styles.footerNote}>
        <Text style={styles.footerNoteText}>
          KalaSetu Heritage Platform · Academic Project INT396 · FastAPI + Scikit-Learn + React Native Web
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: 24,
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100%',
  },
  ambientGlowTop: {
    position: 'absolute',
    top: -80,
    right: -40,
    width: 380,
    height: 380,
    borderRadius: 190,
    backgroundColor: 'rgba(128, 84, 232, 0.12)',
    pointerEvents: 'none',
  },
  ambientGlowBottom: {
    position: 'absolute',
    bottom: -80,
    left: -40,
    width: 400,
    height: 400,
    borderRadius: 200,
    backgroundColor: 'rgba(255, 116, 104, 0.1)',
    pointerEvents: 'none',
  },
  heroCard: {
    width: '100%',
    maxWidth: 960,
    backgroundColor: Colors.surface,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: '#ECE7F6',
    padding: 36,
    position: 'relative',
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 20px 60px rgba(84, 38, 168, 0.1)',
          backgroundImage: 'linear-gradient(135deg, #FFFFFF 0%, #FAF8FD 100%)',
        }
      : {
          elevation: 4,
        }),
  },
  brandBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    flexWrap: 'wrap',
    gap: 12,
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F3EEFF',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(128, 84, 232, 0.25)',
  },
  brandBadgeSparkle: {
    color: Colors.violetElectric,
    fontSize: 12,
    fontWeight: '800',
  },
  brandBadgeText: {
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.purpleDeep,
    letterSpacing: 1,
  },
  liveRegistryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EBF9F7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.turquoise,
  },
  liveText: {
    fontSize: 9,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: '#0D9488',
    letterSpacing: 0.8,
  },
  heroTitle: {
    fontSize: 42,
    fontWeight: '900',
    color: Colors.navyDark,
    letterSpacing: -1.2,
    lineHeight: 50,
    marginBottom: 14,
  },
  heroTitleGradient: {
    color: Colors.purpleDeep,
  },
  heroSubtitle: {
    fontSize: 15,
    color: Colors.textSecondary,
    lineHeight: 24,
    maxWidth: 760,
    marginBottom: 28,
  },
  roleSelectionContainer: {
    marginBottom: 28,
  },
  rolePromptLabel: {
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.purpleDeep,
    letterSpacing: 1,
    marginBottom: 14,
  },
  roleCardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  roleCard: {
    flex: 1,
    minWidth: 240,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#ECE7F6',
    padding: 18,
    position: 'relative',
    ...(Platform.OS === 'web'
      ? {
          transition: 'all 0.22s ease',
        }
      : {}),
  },
  roleCardActive: {
    borderColor: Colors.violetElectric,
    backgroundColor: '#FAF8FD',
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 8px 24px rgba(128, 84, 232, 0.15)',
        }
      : {}),
  },
  roleIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  roleIcon: {
    fontSize: 20,
  },
  roleTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.navyDark,
    marginBottom: 6,
  },
  roleDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 17,
  },
  activeCheckPill: {
    position: 'absolute',
    top: 14,
    right: 14,
    backgroundColor: Colors.purpleDeep,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  activeCheckText: {
    color: '#ffffff',
    fontSize: 9,
    fontFamily: 'monospace',
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  metricsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FAF8FD',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ECE7F6',
    marginBottom: 28,
    flexWrap: 'wrap',
    gap: 16,
  },
  metricItem: {
    alignItems: 'center',
    flex: 1,
    minWidth: 90,
  },
  metricVal: {
    fontSize: 20,
    fontWeight: '900',
    color: Colors.purpleDeep,
  },
  metricLabel: {
    fontSize: 10,
    fontFamily: 'monospace',
    color: Colors.textSecondary,
    marginTop: 2,
  },
  metricDivider: {
    width: 1,
    height: 28,
    backgroundColor: '#ECE7F6',
  },
  ctaGroup: {
    alignItems: 'center',
    gap: 12,
  },
  primaryBtn: {
    width: '100%',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 8px 28px rgba(84, 38, 168, 0.35)',
        }
      : {}),
  },
  primaryBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontFamily: 'monospace',
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  skipBtn: {
    paddingVertical: 6,
  },
  skipBtnText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  footerNote: {
    marginTop: 24,
    alignItems: 'center',
  },
  footerNoteText: {
    fontSize: 11,
    fontFamily: 'monospace',
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
