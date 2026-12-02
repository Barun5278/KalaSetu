import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Platform,
  ScrollView,
} from 'react-native';
import { Colors, Gradients } from '../theme/colors';
import { useCart, UserRole } from '../context/CartContext';
import { MagneticButton } from './motion/MagneticButton';

export const AuthModal: React.FC = () => {
  const {
    user,
    loginUser,
    registerUser,
    logoutUser,
    switchRole,
    isAuthModalOpen,
    setIsAuthModalOpen,
  } = useCart();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>(user.role);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isAuthModalOpen) return null;

  const handleSubmit = () => {
    setErrorMsg(null);
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (mode === 'register' && !name.trim()) {
      setErrorMsg('Please enter your full name or guild name.');
      return;
    }
    if (mode === 'login') {
      loginUser(email.trim(), undefined, selectedRole);
    } else {
      registerUser(name.trim(), email.trim(), city.trim() || 'New Delhi, India', selectedRole);
    }
    setIsAuthModalOpen(false);
  };

  return (
    <Modal
      visible={isAuthModalOpen}
      transparent
      animationType="fade"
      onRequestClose={() => setIsAuthModalOpen(false)}
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={() => setIsAuthModalOpen(false)}
        />
        <View style={styles.modalCard}>
          {/* Decorative Header */}
          <View
            style={[
              styles.headerBanner,
              Platform.OS === 'web'
                ? ({ backgroundImage: Gradients.heroRoyal } as any)
                : { backgroundColor: Colors.indigoNight },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.headerPre}>✦ KALASETU ACCOUNT & ACCESS</Text>
              <Text style={styles.headerTitle}>
                {user.isAuthenticated ? 'Member Profile & Role' : mode === 'login' ? 'Welcome Back' : 'Join KalaSetu'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setIsAuthModalOpen(false)}
            >
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {/* Current Active Session Quick Card */}
            {user.isAuthenticated && (
              <View style={styles.activeSessionCard}>
                <View style={styles.avatarCircle}>
                  <Text style={styles.avatarText}>
                    {user.name.slice(0, 2).toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sessionName}>{user.name}</Text>
                  <Text style={styles.sessionEmail}>{user.email}</Text>
                  <Text style={styles.sessionRoleTag}>
                    ACTIVE WORKSPACE: {user.role.toUpperCase()} · {user.city}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.signOutBtn}
                  onPress={() => {
                    logoutUser();
                  }}
                >
                  <Text style={styles.signOutText}>SIGN OUT</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Quick Role Switcher */}
            <Text style={styles.sectionLabel}>SWITCH ACTIVE PERSPECTIVE</Text>
            <View style={styles.roleRow}>
              {(
                [
                  { id: 'buyer', icon: '🛍️', title: 'Collector / Buyer', sub: 'Orders & Wishlist' },
                  { id: 'artisan', icon: '🎨', title: 'Artisan Seller', sub: 'Catalog Studio' },
                  { id: 'archivist', icon: '🏛️', title: 'Archivist & ML', sub: 'Clusters & QA' },
                ] as const
              ).map((r) => {
                const active = selectedRole === r.id;
                return (
                  <TouchableOpacity
                    key={r.id}
                    style={[styles.roleChip, active && styles.roleChipActive]}
                    onPress={() => {
                      setSelectedRole(r.id);
                      switchRole(r.id);
                    }}
                  >
                    <Text style={styles.roleChipIcon}>{r.icon}</Text>
                    <Text style={[styles.roleChipTitle, active && styles.roleChipTitleActive]}>
                      {r.title}
                    </Text>
                    <Text style={styles.roleChipSub}>{r.sub}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Auth Tabs */}
            <View style={styles.tabsRow}>
              <TouchableOpacity
                style={[styles.tabBtn, mode === 'login' && styles.tabBtnActive]}
                onPress={() => setMode('login')}
              >
                <Text style={[styles.tabText, mode === 'login' && styles.tabTextActive]}>
                  SIGN IN
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tabBtn, mode === 'register' && styles.tabBtnActive]}
                onPress={() => setMode('register')}
              >
                <Text style={[styles.tabText, mode === 'register' && styles.tabTextActive]}>
                  CREATE ACCOUNT
                </Text>
              </TouchableOpacity>
            </View>

            {errorMsg && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            )}

            {mode === 'register' && (
              <>
                <Text style={styles.fieldLabel}>FULL NAME OR ARTISAN GUILD</Text>
                <TextInput
                  style={styles.input}
                  value={name}
                  onChangeText={setName}
                  placeholder="e.g. Meera Krishnan / Craft Guild"
                  placeholderTextColor={Colors.textMuted}
                />
                <Text style={styles.fieldLabel}>CITY / CRAFT CLUSTER</Text>
                <TextInput
                  style={styles.input}
                  value={city}
                  onChangeText={setCity}
                  placeholder="e.g. Jaipur, Rajasthan"
                  placeholderTextColor={Colors.textMuted}
                />
              </>
            )}

            <Text style={styles.fieldLabel}>EMAIL ADDRESS</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="collector@kalasetu.in"
              placeholderTextColor={Colors.textMuted}
              autoCapitalize="none"
              keyboardType="email-address"
            />

            <Text style={styles.fieldLabel}>PASSWORD</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor={Colors.textMuted}
              secureTextEntry
            />

            <MagneticButton
              style={[
                styles.submitBtn,
                Platform.OS === 'web' ? ({ backgroundImage: Gradients.purpleViolet } as any) : {},
              ]}
              onPress={handleSubmit}
            >
              <Text style={styles.submitBtnText}>
                {mode === 'login' ? 'SIGN IN TO MARKETPLACE →' : 'REGISTER ARTISAN / COLLECTOR →'}
              </Text>
            </MagneticButton>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(20, 14, 38, 0.72)',
    padding: 20,
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(8px)' } as any) : {}),
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  modalCard: {
    width: '100%',
    maxWidth: 520,
    maxHeight: '90%',
    backgroundColor: Colors.creamWarm,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    ...(Platform.OS === 'web' ? ({ boxShadow: '0 24px 64px rgba(14, 10, 28, 0.45)' } as any) : {}),
  },
  headerBanner: {
    padding: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.indigoNight,
  },
  headerPre: {
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: '700',
    color: Colors.goldMuted,
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  body: {
    padding: 24,
  },
  activeSessionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.surfaceWarm,
    borderWidth: 1,
    borderColor: Colors.goldSoft,
    borderRadius: 14,
    padding: 14,
    marginBottom: 20,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.purpleDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: Colors.goldSoft,
    fontWeight: '800',
    fontSize: 14,
  },
  sessionName: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.navyDark,
  },
  sessionEmail: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  sessionRoleTag: {
    fontSize: 9,
    fontFamily: 'monospace',
    fontWeight: '700',
    color: Colors.terracotta,
    marginTop: 2,
  },
  signOutBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#FDF0EF',
    borderWidth: 1,
    borderColor: '#F5C6C2',
  },
  signOutText: {
    fontSize: 9,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.terracotta,
  },
  sectionLabel: {
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.textMuted,
    letterSpacing: 1.2,
    marginBottom: 10,
  },
  roleRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  roleChip: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
  },
  roleChipActive: {
    borderColor: Colors.purpleDeep,
    backgroundColor: Colors.surfaceLight,
  },
  roleChipIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  roleChipTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.navyDark,
    textAlign: 'center',
  },
  roleChipTitleActive: {
    color: Colors.purpleDeep,
  },
  roleChipSub: {
    fontSize: 9.5,
    color: Colors.textMuted,
    marginTop: 2,
    textAlign: 'center',
  },
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: Colors.cream,
    borderRadius: 12,
    padding: 4,
    marginBottom: 18,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: '#FFFFFF',
    ...(Platform.OS === 'web' ? ({ boxShadow: '0 2px 8px rgba(0,0,0,0.08)' } as any) : {}),
  },
  tabText: {
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  tabTextActive: {
    color: Colors.purpleDeep,
    fontWeight: '800',
  },
  errorBox: {
    backgroundColor: '#FDF0EF',
    borderWidth: 1,
    borderColor: '#F5C6C2',
    borderRadius: 10,
    padding: 10,
    marginBottom: 14,
  },
  errorText: {
    fontSize: 12,
    color: Colors.terracottaDark,
    fontWeight: '600',
  },
  fieldLabel: {
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 13,
    color: Colors.textPrimary,
    marginBottom: 14,
  },
  submitBtn: {
    backgroundColor: Colors.purpleDeep,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    marginBottom: 12,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: 'monospace',
    fontWeight: '800',
    letterSpacing: 1,
  },
});
