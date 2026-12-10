import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Colors, Gradients } from '../theme/colors';
import { useCart, UserRole } from '../context/CartContext';
import { MagneticButton } from '../components/motion/MagneticButton';
import { NavTab } from '../components/layout/Sidebar';

interface DashboardScreenProps {
  onNavigate: (tab: NavTab) => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({ onNavigate }) => {
  const { user, switchRole, setIsAuthModalOpen, orders, wishlistIds, cartCount, setIsCartOpen } = useCart();

  const roleCards: Array<{ id: UserRole; icon: string; title: string; desc: string }> = [
    {
      id: 'buyer',
      icon: '🛍️',
      title: 'Collector / Buyer View',
      desc: 'Track verified GI orders, provenance certificates, and saved craft collections.',
    },
    {
      id: 'artisan',
      icon: '🎨',
      title: 'Artisan / Seller Studio',
      desc: 'Upload craft photography, apply AI descriptions, and calculate fair cost-plus pricing.',
    },
    {
      id: 'archivist',
      icon: '🔮',
      title: 'Archivist / ML Researcher',
      desc: 'Audit 2,147 real craft records, K-Means k=12 clustering diagnostics, and FastAPI endpoints.',
    },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {/* Luxury User Profile Header */}
      <View
        style={[
          styles.heroCard,
          Platform.OS === 'web'
            ? ({ backgroundImage: Gradients.heroRoyal } as any)
            : { backgroundColor: Colors.indigoNight },
        ]}
      >
        <View style={styles.heroTopRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user.name.slice(0, 2).toUpperCase()}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.roleEyebrow}>
              {user.role.toUpperCase()} WORKSPACE · {user.city.toUpperCase()}
            </Text>
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userEmail}>{user.email}</Text>
          </View>
          <MagneticButton
            style={styles.accountBtn}
            onPress={() => setIsAuthModalOpen(true)}
          >
            <Text style={styles.accountBtnText}>Account & Sign In</Text>
          </MagneticButton>
        </View>

        {/* Quick Workspace Metrics */}
        <View style={styles.metricsRow}>
          <TouchableOpacity style={styles.metricTile} onPress={() => onNavigate('wishlist')}>
            <Text style={styles.metricVal}>{wishlistIds.length}</Text>
            <Text style={styles.metricLbl}>Saved Crafts</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.metricTile} onPress={() => setIsCartOpen(true)}>
            <Text style={styles.metricVal}>{cartCount}</Text>
            <Text style={styles.metricLbl}>Items in Bag</Text>
          </TouchableOpacity>
          <View style={styles.metricTile}>
            <Text style={styles.metricVal}>{orders.length}</Text>
            <Text style={styles.metricLbl}>GI Orders</Text>
          </View>
          <TouchableOpacity style={styles.metricTile} onPress={() => onNavigate('gallery')}>
            <Text style={styles.metricVal}>18</Text>
            <Text style={styles.metricLbl}>Exhibition Plates</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Role Perspective Switcher */}
      <Text style={styles.sectionTitle}>Active Perspective & Quick Access</Text>
      <View style={styles.rolesGrid}>
        {roleCards.map((r) => {
          const active = user.role === r.id;
          return (
            <TouchableOpacity
              key={r.id}
              style={[styles.roleCard, active && styles.roleCardActive]}
              onPress={() => switchRole(r.id)}
              activeOpacity={0.88}
            >
              <Text style={styles.roleIcon}>{r.icon}</Text>
              <Text style={styles.roleTitle}>{r.title}</Text>
              <Text style={styles.roleDesc}>{r.desc}</Text>
              <View style={styles.roleFooter}>
                <Text style={[styles.roleStatus, active && styles.roleStatusActive]}>
                  {active ? '✓ CURRENTLY ACTIVE' : 'SWITCH VIEW →'}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Workspace Shortcut Cards */}
      <View style={styles.shortcutsRow}>
        <TouchableOpacity style={[styles.shortcutCard, { borderLeftColor: Colors.terracotta }]} onPress={() => onNavigate('cataloging')}>
          <Text style={styles.shortcutTag}>SELLER STUDIO</Text>
          <Text style={styles.shortcutTitle}>Smart Cataloging & Pricing</Text>
          <Text style={styles.shortcutSub}>Upload craft images, enhance quality & compute cost-plus fair value →</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.shortcutCard, { borderLeftColor: Colors.emeraldDeep }]} onPress={() => onNavigate('ml')}>
          <Text style={[styles.shortcutTag, { color: Colors.emeraldDeep }]}>ML INTELLIGENCE LAB</Text>
          <Text style={styles.shortcutTitle}>K-Means & Similarity Analytics</Text>
          <Text style={styles.shortcutSub}>Inspect 12 unsupervised market clusters & TF-IDF cosine engine →</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.shortcutCard, { borderLeftColor: Colors.purpleDeep }]} onPress={() => onNavigate('settings')}>
          <Text style={[styles.shortcutTag, { color: Colors.purpleDeep }]}>ARCHIVIST QA</Text>
          <Text style={styles.shortcutTitle}>Backend Diagnostics & Governance</Text>
          <Text style={styles.shortcutSub}>Ping live FastAPI endpoints & verify 2,147 real craft records →</Text>
        </TouchableOpacity>
      </View>

      {/* Verified GI Order History */}
      <Text style={styles.sectionTitle}>Provenance Order History ({orders.length})</Text>
      <View style={styles.ordersList}>
        {orders.map((ord) => (
          <View key={ord.orderId} style={styles.orderCard}>
            <View style={styles.orderTop}>
              <View>
                <Text style={styles.orderId}>{ord.orderId}</Text>
                <Text style={styles.orderDate}>{ord.timestamp} · {ord.paymentMethod}</Text>
              </View>
              <View style={styles.orderStatusBadge}>
                <Text style={styles.orderStatusText}>{ord.status}</Text>
              </View>
            </View>
            <View style={styles.orderBottom}>
              <Text style={styles.orderAddr}>
                📍 {ord.recipientName} — {ord.shippingAddress}, {ord.cityPincode}
              </Text>
              <Text style={styles.orderTotal}>₹{ord.total.toLocaleString('en-IN')}</Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.ivory },
  scrollContent: { padding: 24, paddingBottom: 60, maxWidth: 1200, width: '100%', alignSelf: 'center' },
  heroCard: {
    borderRadius: 24,
    padding: 28,
    marginBottom: 28,
    borderWidth: 1,
    borderColor: Colors.goldBrass,
  },
  heroTopRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 18,
    marginBottom: 24,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.goldBrass,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 22, fontWeight: '900', color: Colors.indigoNight },
  roleEyebrow: {
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.goldMuted,
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  userName: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  userEmail: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  accountBtn: {
    backgroundColor: Colors.goldBrass,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 999,
  },
  accountBtnText: { color: Colors.indigoNight, fontSize: 12.5, fontWeight: '800' },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metricTile: {
    flex: 1,
    minWidth: 120,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(226, 188, 107, 0.25)',
  },
  metricVal: { fontSize: 26, fontWeight: '900', color: Colors.goldSoft },
  metricLbl: { fontSize: 12, color: 'rgba(255,255,255,0.78)', marginTop: 2, fontWeight: '600' },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.indigoNight,
    marginBottom: 16,
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  rolesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 24,
  },
  roleCard: {
    flex: 1,
    minWidth: 240,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  roleCardActive: {
    borderColor: Colors.purpleDeep,
    backgroundColor: Colors.surfaceLight,
  },
  roleIcon: { fontSize: 28, marginBottom: 10 },
  roleTitle: { fontSize: 16, fontWeight: '800', color: Colors.indigoNight, marginBottom: 6 },
  roleDesc: { fontSize: 13, color: Colors.textSecondary, lineHeight: 19, marginBottom: 14 },
  roleFooter: { borderTopWidth: 1, borderTopColor: Colors.borderLight, paddingTop: 10 },
  roleStatus: { fontSize: 10.5, fontFamily: 'monospace', fontWeight: '800', color: Colors.textMuted },
  roleStatusActive: { color: Colors.purpleDeep },
  shortcutsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 32,
  },
  shortcutCard: {
    flex: 1,
    minWidth: 250,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    borderLeftWidth: 5,
  },
  shortcutTag: { fontSize: 9.5, fontFamily: 'monospace', fontWeight: '800', color: Colors.terracotta, letterSpacing: 1, marginBottom: 4 },
  shortcutTitle: { fontSize: 16, fontWeight: '800', color: Colors.indigoNight, marginBottom: 6 },
  shortcutSub: { fontSize: 12.5, color: Colors.textSecondary, lineHeight: 18 },
  ordersList: { gap: 12 },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  orderTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 10,
  },
  orderId: { fontSize: 15, fontFamily: 'monospace', fontWeight: '800', color: Colors.purpleDeep },
  orderDate: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  orderStatusBadge: {
    backgroundColor: Colors.emeraldLight,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  orderStatusText: { fontSize: 11, fontWeight: '800', color: Colors.emeraldDeep },
  orderBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    paddingTop: 10,
  },
  orderAddr: { fontSize: 12.5, color: Colors.textPrimary, flex: 1 },
  orderTotal: { fontSize: 17, fontWeight: '900', color: Colors.indigoNight },
});
