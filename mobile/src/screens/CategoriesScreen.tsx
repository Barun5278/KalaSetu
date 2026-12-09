import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { Colors, CategoryGradients } from '../theme/colors';
import { getCategoryHeroImage } from '../data/craftImages';
import { RevealOnScroll } from '../components/motion/MotionEngine';
import { TiltCard } from '../components/motion/TiltCard';

interface CategoriesScreenProps {
  onSelectCategory: (category: string) => void;
  onNavigateToGallery: () => void;
}

const SECTOR_DIRECTORY = [
  {
    name: 'Handloom textiles',
    subtitle: 'Banarasi Katan Silk, Kanchipuram Korvai, Pochampally Ikat & Jamdani',
    clusters: 'Varanasi · Kanchipuram · Pochampally · Bhujodi',
    count: 36,
  },
  {
    name: 'Pottery and ceramics',
    subtitle: 'Jaipur Blue Quartz Pottery, Bankura Long-Neck Terracotta & Khurja Glazes',
    clusters: 'Jaipur · Khurja · Panchmura · Nizamabad',
    clustersShort: 'Jaipur · Khurja · Bankura',
    count: 36,
  },
  {
    name: 'Embroidery',
    subtitle: 'Lucknowi Chikankari Shadow Work, Kutch Mirrorwork, Phulkari & Pashmina Sozni',
    clusters: 'Lucknow · Kutch · Srinagar · Amritsar',
    count: 36,
  },
  {
    name: 'Wooden handicrafts',
    subtitle: 'Channapatna Vegetable-Dyed Lacquerware, Kashmiri Walnut & Saharanpur Carving',
    clusters: 'Channapatna · Anantnag · Saharanpur · Jodhpur',
    count: 36,
  },
  {
    name: 'Metal crafts',
    subtitle: 'Bastar Lost-Wax Dhokra Bronze, Bidriware Silver Inlay & Moradabad Brass',
    clusters: 'Bastar · Moradabad · Thanjavur · Bidar',
    count: 36,
  },
  {
    name: 'Handmade jewellery',
    subtitle: 'Jaipur Polki Kundan, Meenakari Enamel & Cuttack Tarakasi Silver Filigree',
    clusters: 'Jaipur · Cuttack · Hyderabad · Bikaner',
    count: 36,
  },
  {
    name: 'Home decor',
    subtitle: 'Mithila Madhubani Pigments, Raghurajpur Pattachitra & Gond Tribal Canvas',
    clusters: 'Madhubani · Raghurajpur · Dindori · Thanjavur',
    count: 36,
  },
  {
    name: 'Bags and accessories',
    subtitle: 'Shantiniketan Embossed Leather, Pipili Temple Applique & Embroidered Clutches',
    clusters: 'Shantiniketan · Pipili · Majuli · Kolhapur',
    count: 36,
  },
  {
    name: 'Bamboo and natural-fibre products',
    subtitle: 'Assam Cane Basketry, Manipur Kauna Reed Mats & Purulia Sabai Grass Weaves',
    clusters: 'Barpeta · Imphal · Purulia · Pattamadai',
    count: 36,
  },
];

export const CategoriesScreen: React.FC<CategoriesScreenProps> = ({
  onSelectCategory,
  onNavigateToGallery,
}) => {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;
  const isTablet = width >= 720 && width < 1024;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {/* Editorial Banner */}
      <View style={styles.banner}>
        <View style={styles.inner}>
          <Text style={styles.eyebrow}>NINE HERITAGE CRAFT TRADITIONS</Text>
          <Text style={styles.title}>Browse by Indian Craft Sector</Text>
          <Text style={styles.subtitle}>
            Every category brings together 36 authentic Geographical Indication masterworks verified across India’s artisan clusters.
          </Text>
        </View>
      </View>

      {/* Large Category Cards Grid */}
      <View style={styles.inner}>
        <View style={styles.grid}>
          {SECTOR_DIRECTORY.map((sec, idx) => {
            const theme = CategoryGradients[sec.name] || { accent: Colors.purpleDeep };
            return (
              <View
                key={sec.name}
                style={[styles.col, isDesktop ? styles.col3 : isTablet ? styles.col2 : styles.col1]}
              >
                <RevealOnScroll delay={(idx % 3) * 0.08}>
                  <TiltCard maxTilt={5} scale={1.015}>
                    <TouchableOpacity
                      style={[
                        styles.card,
                        Platform.OS === 'web' ? ({ className: 'hover-lift hover-zoom-container' } as any) : {},
                      ]}
                      onPress={() => onSelectCategory(sec.name)}
                      activeOpacity={0.92}
                    >
                      <View style={styles.imageFrame}>
                        <Image
                          source={getCategoryHeroImage(sec.name)}
                          style={[styles.image, Platform.OS === 'web' ? ({ className: 'hover-zoom-img' } as any) : {}]}
                          resizeMode="cover"
                        />
                        <View style={styles.scrim} />
                        <View style={styles.topTagRow}>
                          <View style={[styles.countPill, { backgroundColor: theme.accent }]}>
                            <Text style={styles.countText}>{sec.count} CRAFTS</Text>
                          </View>
                        </View>
                        <View style={styles.bottomTitleOverlay}>
                          <Text style={styles.clustersLine}>📍 {sec.clusters}</Text>
                          <Text style={styles.catTitle}>{sec.name}</Text>
                        </View>
                      </View>

                      <View style={styles.cardBody}>
                        <Text style={styles.catDesc} numberOfLines={2}>{sec.subtitle}</Text>
                        <Text style={[styles.exploreLink, { color: theme.accent }]}>
                          Shop {sec.name} →
                        </Text>
                      </View>
                    </TouchableOpacity>
                  </TiltCard>
                </RevealOnScroll>
              </View>
            );
          })}
        </View>

        {/* Exhibition Invite */}
        <TouchableOpacity style={styles.galleryInvite} onPress={onNavigateToGallery} activeOpacity={0.9}>
          <View style={{ flex: 1 }}>
            <Text style={styles.invitePre}>CURATED PHOTOGRAPHIC EXHIBITION</Text>
            <Text style={styles.inviteTitle}>Want to admire workshop photography & details up close?</Text>
          </View>
          <View style={styles.inviteBtn}>
            <Text style={styles.inviteBtnText}>Open Craft Gallery →</Text>
          </View>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.ivory },
  scrollContent: { paddingBottom: 60 },
  banner: {
    backgroundColor: Colors.cream,
    paddingVertical: 44,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    marginBottom: 32,
  },
  inner: {
    maxWidth: 1360,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 24,
  },
  eyebrow: {
    fontSize: 10.5,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.terracotta,
    letterSpacing: 1.4,
    marginBottom: 6,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: Colors.indigoNight,
    marginBottom: 8,
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  subtitle: {
    fontSize: 15,
    color: Colors.textSecondary,
    maxWidth: 680,
    lineHeight: 23,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -10,
  },
  col: { paddingHorizontal: 10, marginBottom: 24 },
  col3: { width: '33.1%' },
  col2: { width: '49.6%' },
  col1: { width: '100%' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...(Platform.OS === 'web' ? ({ boxShadow: '0 10px 28px rgba(30,22,56,0.06)' } as any) : {}),
  },
  imageFrame: {
    height: 240,
    position: 'relative',
    justifyContent: 'space-between',
    backgroundColor: '#1E1638',
    overflow: 'hidden',
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    ...(Platform.OS === 'web'
      ? ({
          backgroundImage:
            'linear-gradient(180deg, rgba(20,14,38,0.12) 0%, rgba(20,14,38,0.88) 100%)',
        } as any)
      : { backgroundColor: 'rgba(20,14,38,0.42)' }),
  },
  topTagRow: {
    padding: 14,
    alignItems: 'flex-start',
    zIndex: 2,
  },
  countPill: {
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: 999,
  },
  countText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: '800',
  },
  bottomTitleOverlay: {
    padding: 18,
    zIndex: 2,
  },
  clustersLine: {
    color: Colors.goldSoft,
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  catTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  cardBody: {
    padding: 18,
  },
  catDesc: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 19,
    marginBottom: 12,
    minHeight: 38,
  },
  exploreLink: {
    fontSize: 13,
    fontWeight: '800',
  },
  galleryInvite: {
    marginTop: 16,
    backgroundColor: Colors.surfaceEmerald,
    borderRadius: 22,
    padding: 28,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    borderWidth: 1,
    borderColor: Colors.goldBrass,
  },
  invitePre: {
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.goldMuted,
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  inviteTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  inviteBtn: {
    backgroundColor: Colors.goldBrass,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 999,
  },
  inviteBtnText: {
    color: Colors.indigoNight,
    fontSize: 13,
    fontWeight: '800',
  },
});
