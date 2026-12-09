import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions,
  Platform,
  Image,
} from 'react-native';
import { Colors, Gradients } from '../theme/colors';
import { SearchBar } from '../components/SearchBar';
import { ArtisanCard } from '../components/ArtisanCard';
import { EmptyState } from '../components/EmptyState';
import { Artisan } from '../types';
import { apiService } from '../services/api';
import { getActiveBaseUrl } from '../config/api';
import { getArtisanAvatar } from '../data/craftImages';
import { MagneticButton } from '../components/motion/MagneticButton';

interface ArtisansScreenProps {
  onSelectArtisan: (artisan: Artisan) => void;
}

const REGIONS = [
  'All Regions',
  'North India',
  'West India',
  'South India',
  'East & Northeast',
  'Central India',
] as const;

function classifyRegion(location: string): string {
  const loc = location.toLowerCase();
  if (
    loc.includes('uttar pradesh') ||
    loc.includes('kashmir') ||
    loc.includes('srinagar') ||
    loc.includes('anantnag') ||
    loc.includes('lucknow') ||
    loc.includes('varanasi') ||
    loc.includes('khurja') ||
    loc.includes('saharanpur') ||
    loc.includes('moradabad')
  ) {
    return 'North India';
  }
  if (
    loc.includes('gujarat') ||
    loc.includes('rajasthan') ||
    loc.includes('bhuj') ||
    loc.includes('kutch') ||
    loc.includes('jaipur') ||
    loc.includes('jodhpur')
  ) {
    return 'West India';
  }
  if (
    loc.includes('tamil nadu') ||
    loc.includes('telangana') ||
    loc.includes('karnataka') ||
    loc.includes('kanchipuram') ||
    loc.includes('pochampally') ||
    loc.includes('channapatna') ||
    loc.includes('thanjavur')
  ) {
    return 'South India';
  }
  if (
    loc.includes('west bengal') ||
    loc.includes('odisha') ||
    loc.includes('bihar') ||
    loc.includes('assam') ||
    loc.includes('manipur') ||
    loc.includes('bankura') ||
    loc.includes('cuttack') ||
    loc.includes('madhubani') ||
    loc.includes('raghurajpur') ||
    loc.includes('pipili') ||
    loc.includes('majuli') ||
    loc.includes('barpeta') ||
    loc.includes('imphal') ||
    loc.includes('purulia')
  ) {
    return 'East & Northeast';
  }
  return 'Central India';
}

export const ArtisansScreen: React.FC<ArtisansScreenProps> = ({ onSelectArtisan }) => {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;
  const isTablet = width >= 720 && width < 1024;

  const [artisans, setArtisans] = useState<Artisan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('All Specialties');
  const [selectedRegion, setSelectedRegion] = useState<string>('All Regions');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [visibleLimit, setVisibleLimit] = useState<number>(15);

  useEffect(() => {
    loadArtisans();
  }, []);

  const loadArtisans = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.getArtisans();
      setArtisans(data);
    } catch (err: any) {
      setError(err.message || `Unable to reach backend at ${getActiveBaseUrl()}`);
    } finally {
      setLoading(false);
    }
  };

  // Dynamically derive available craft specialties from real loaded records
  const specialties = useMemo(() => {
    const unique = Array.from(new Set(artisans.map((a) => a.craft_specialty))).filter(Boolean);
    return ['All Specialties', ...unique];
  }, [artisans]);

  const filteredArtisans = useMemo(() => {
    return artisans.filter((a) => {
      if (selectedSpecialty !== 'All Specialties' && a.craft_specialty !== selectedSpecialty) {
        return false;
      }
      if (selectedRegion !== 'All Regions' && classifyRegion(a.location) !== selectedRegion) {
        return false;
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hit =
          a.name.toLowerCase().includes(q) ||
          a.location.toLowerCase().includes(q) ||
          a.craft_specialty.toLowerCase().includes(q) ||
          a.preferred_language.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [artisans, selectedSpecialty, selectedRegion, search]);

  const displayedArtisans = filteredArtisans.slice(0, visibleLimit);
  const hasMore = filteredArtisans.length > visibleLimit;

  const resetFilters = () => {
    setSearch('');
    setSelectedSpecialty('All Specialties');
    setSelectedRegion('All Regions');
    setVisibleLimit(27);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {/* Rich Editorial Guild Directory Header */}
      <View style={styles.headerBand}>
        <View style={styles.inner}>
          <View style={[styles.headerTop, width < 640 && styles.headerTopMobile]}>
            <View style={width < 640 ? styles.headerTextMobile : { flex: 1, minWidth: 240 }}>
              <Text style={styles.eyebrow}>MASTER CRAFT COLLECTIVES & SOCIETIES</Text>
              <Text style={[styles.headerTitle, width < 640 && styles.headerTitleMobile]}>
                Artisans & Heritage Guilds ({loading ? '...' : filteredArtisans.length})
              </Text>
              <Text style={styles.headerSubtitle}>
                {error
                  ? `Awaiting connection to live backend (${getActiveBaseUrl()}) to display certified artisan societies.`
                  : `Explore ${artisans.length} certified artisan societies across India’s recognized Geographical Indication craft clusters.`}
              </Text>
            </View>

            <View style={styles.viewToggleGroup}>
              <TouchableOpacity
                style={[styles.viewToggleBtn, viewMode === 'grid' && styles.viewToggleBtnActive]}
                onPress={() => setViewMode('grid')}
              >
                <Text style={[styles.viewToggleText, viewMode === 'grid' && styles.viewToggleTextActive]}>
                  ❖ Guild Cards
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.viewToggleBtn, viewMode === 'table' && styles.viewToggleBtnActive]}
                onPress={() => setViewMode('table')}
              >
                <Text style={[styles.viewToggleText, viewMode === 'table' && styles.viewToggleTextActive]}>
                  ☰ Directory
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Search Bar */}
          <SearchBar
            value={search}
            onChangeText={setSearch}
            placeholder="Search by guild name, city (Varanasi, Jaipur, Bastar, Bankura), or craft specialty..."
            onClear={() => setSearch('')}
          />

          {/* Region Filter Row */}
          <View style={styles.filterBlock}>
            <Text style={styles.filterGroupLabel}>GEOGRAPHICAL REGION:</Text>
            <View style={styles.chipsWrap}>
              {REGIONS.map((region) => {
                const active = selectedRegion === region;
                return (
                  <TouchableOpacity
                    key={region}
                    style={[styles.filterPill, active && styles.regionPillActive]}
                    onPress={() => {
                      setSelectedRegion(region);
                      setVisibleLimit(27);
                    }}
                  >
                    <Text style={[styles.filterPillText, active && styles.filterPillTextActive]}>
                      {region}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Craft Specialty Filter Row */}
          {specialties.length > 1 && (
            <View style={styles.filterBlock}>
              <Text style={styles.filterGroupLabel}>CRAFT SPECIALITY:</Text>
              <View style={styles.chipsWrap}>
                {specialties.map((spec) => {
                  const active = selectedSpecialty === spec;
                  return (
                    <TouchableOpacity
                      key={spec}
                      style={[styles.filterPill, active && styles.specPillActive]}
                      onPress={() => {
                        setSelectedSpecialty(spec);
                        setVisibleLimit(27);
                      }}
                    >
                      <Text style={[styles.filterPillText, active && styles.filterPillTextActive]}>
                        {spec}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}
        </View>
      </View>

      {/* Main Content Area — Always Preserves Layout */}
      <View style={styles.inner}>
        {loading ? (
          /* Attractive Skeleton Cards Grid */
          <View style={styles.grid}>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <View
                key={n}
                style={[styles.col, isDesktop ? styles.col3 : isTablet ? styles.col2 : styles.col1]}
              >
                <View style={styles.skeletonCard}>
                  <View style={styles.skeletonBanner} />
                  <View style={styles.skeletonBody}>
                    <View style={[styles.skeletonLine, { width: '45%', height: 10 }]} />
                    <View style={[styles.skeletonLine, { width: '85%', height: 18 }]} />
                    <View style={[styles.skeletonLine, { width: '92%', height: 12 }]} />
                    <View style={[styles.skeletonLine, { width: '70%', height: 12 }]} />
                  </View>
                </View>
              </View>
            ))}
          </View>
        ) : error ? (
          /* Preserved Error Card with Clear Actionable Connection Info */
          <View style={styles.errorCard}>
            <View style={styles.errorIconCircle}>
              <Text style={styles.errorIconText}>⚡</Text>
            </View>
            <Text style={styles.errorTitle}>Backend Guild Directory Temporarily Unreachable</Text>
            <Text style={styles.errorMessage}>{error}</Text>
            <View style={styles.diagnosticHintBox}>
              <Text style={styles.diagnosticHintTitle}>Quick Resolution Checklist:</Text>
              <Text style={styles.diagnosticHintLine}>
                • Ensure FastAPI server is running: <Text style={{ fontWeight: '800' }}>python run_backend.py</Text>
              </Text>
              <Text style={styles.diagnosticHintLine}>
                • Expected backend endpoint: <Text style={{ fontWeight: '800' }}>{getActiveBaseUrl()}/api/artisans</Text>
              </Text>
            </View>
            <MagneticButton
              style={[
                styles.retryBtn,
                Platform.OS === 'web'
                  ? ({ backgroundImage: Gradients.purpleViolet } as any)
                  : {},
              ]}
              onPress={loadArtisans}
            >
              <Text style={styles.retryBtnText}>Retry Live Connection →</Text>
            </MagneticButton>
          </View>
        ) : filteredArtisans.length === 0 ? (
          <EmptyState
            title="No Artisan Guilds Match Filters"
            message="No guilds matched your selected region, craft specialty, or search keyword."
            actionLabel="Reset Directory Filters"
            onAction={resetFilters}
          />
        ) : viewMode === 'grid' ? (
          <>
            <View style={styles.grid}>
              {displayedArtisans.map((artisan) => (
                <View
                  key={artisan.id}
                  style={[styles.col, isDesktop ? styles.col3 : isTablet ? styles.col2 : styles.col1]}
                >
                  <ArtisanCard artisan={artisan} onPress={() => onSelectArtisan(artisan)} />
                </View>
              ))}
            </View>

            {/* Pagination / Show All Bar */}
            <View style={styles.paginationFooter}>
              <Text style={styles.paginationInfo}>
                Showing {displayedArtisans.length} of {filteredArtisans.length} Certified Guilds
              </Text>
              {hasMore ? (
                <MagneticButton
                  style={styles.showMoreBtn}
                  onPress={() => setVisibleLimit(filteredArtisans.length)}
                >
                  <Text style={styles.showMoreText}>
                    Show All {filteredArtisans.length} Guilds →
                  </Text>
                </MagneticButton>
              ) : filteredArtisans.length > 15 ? (
                <TouchableOpacity
                  style={styles.collapsePageBtn}
                  onPress={() => setVisibleLimit(15)}
                >
                  <Text style={styles.collapsePageText}>Show Top 15 Guilds</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </>
        ) : (
          <View style={styles.specTableCard}>
            <View style={styles.tableHeader}>
              <Text style={[styles.th, { flex: 0.5 }]}>ID</Text>
              <Text style={[styles.th, { flex: 2.3 }]}>GUILD NAME</Text>
              <Text style={[styles.th, { flex: 1.5 }]}>LOCATION</Text>
              <Text style={[styles.th, { flex: 1.5 }]}>TRADITION</Text>
              <Text style={[styles.th, { flex: 1.1 }]}>LANGUAGE</Text>
              <Text style={[styles.th, { flex: 0.8, textAlign: 'right' }]}>WORKS</Text>
              <Text style={[styles.th, { flex: 1, textAlign: 'right' }]}>ACTION</Text>
            </View>
            {filteredArtisans.map((a, idx) => (
              <TouchableOpacity
                key={a.id}
                style={[styles.tableRow, idx % 2 === 1 && styles.tableRowAlt]}
                onPress={() => onSelectArtisan(a)}
                activeOpacity={0.75}
              >
                <Text style={[styles.td, { flex: 0.5, fontFamily: 'monospace', color: Colors.purpleDeep, fontWeight: '700' }]}>
                  #{a.id}
                </Text>
                <View style={[styles.guildNameCell, { flex: 2.3 }]}>
                  <Image
                    source={getArtisanAvatar(a.id, a.craft_specialty)}
                    style={styles.tableAvatarThumb}
                    resizeMode="cover"
                  />
                  <Text style={styles.guildNameText} numberOfLines={1}>{a.name}</Text>
                </View>
                <Text style={[styles.td, { flex: 1.5 }]} numberOfLines={1}>{a.location}</Text>
                <Text style={[styles.td, { flex: 1.5, color: Colors.terracotta, fontWeight: '600' }]} numberOfLines={1}>
                  {a.craft_specialty}
                </Text>
                <Text style={[styles.td, { flex: 1.1, color: Colors.textSecondary }]} numberOfLines={1}>
                  {a.preferred_language}
                </Text>
                <Text style={[styles.td, { flex: 0.8, textAlign: 'right', fontWeight: '800', color: Colors.emeraldDeep }]}>
                  {a.products_count ?? 0}
                </Text>
                <View style={{ flex: 1, alignItems: 'flex-end' }}>
                  <Text style={styles.tableActionLink}>Profile →</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.surfaceTerracotta },
  scrollContent: { paddingBottom: 60 },
  headerBand: {
    backgroundColor: Colors.cream,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingVertical: 36,
    marginBottom: 32,
  },
  inner: {
    maxWidth: 1360,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 24,
  },
  headerTop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: 16,
    marginBottom: 20,
  },
  headerTopMobile: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  headerTextMobile: {
    width: '100%',
  },
  headerTitleMobile: {
    fontSize: 26,
  },
  eyebrow: {
    fontSize: 10.5,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.terracotta,
    letterSpacing: 1.4,
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 34,
    fontWeight: '800',
    color: Colors.indigoNight,
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  headerSubtitle: { fontSize: 14.5, color: Colors.textSecondary, marginTop: 4, maxWidth: 680 },
  viewToggleGroup: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    padding: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  viewToggleBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 9 },
  viewToggleBtnActive: { backgroundColor: Colors.purpleDeep },
  viewToggleText: { fontSize: 12, fontWeight: '700', color: Colors.textSecondary },
  viewToggleTextActive: { color: '#FFFFFF' },
  filterBlock: { marginTop: 16 },
  filterGroupLabel: {
    fontSize: 9.5,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.textMuted,
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filterPill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  regionPillActive: { backgroundColor: Colors.emeraldDeep, borderColor: Colors.emeraldDeep },
  specPillActive: { backgroundColor: Colors.purpleDeep, borderColor: Colors.purpleDeep },
  filterPillText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  filterPillTextActive: { color: '#FFFFFF', fontWeight: '800' },

  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -10 },
  col: { paddingHorizontal: 10 },
  col3: { width: '33.1%' },
  col2: { width: '49.6%' },
  col1: { width: '100%' },

  /* Skeleton Loading */
  skeletonCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: 20,
  },
  skeletonBanner: { height: 220, backgroundColor: '#EDE6DB' },
  skeletonBody: { padding: 18, gap: 10 },
  skeletonLine: { borderRadius: 6, backgroundColor: '#F0EAE0' },

  /* Error Card */
  errorCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 40,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#F2C9C4',
    ...(Platform.OS === 'web' ? ({ boxShadow: '0 12px 32px rgba(198, 75, 50, 0.08)' } as any) : {}),
  },
  errorIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FDF0EF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  errorIconText: { fontSize: 26 },
  errorTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.indigoNight,
    marginBottom: 8,
    textAlign: 'center',
    ...(Platform.OS === 'web' ? ({ fontFamily: "'Playfair Display', Georgia, serif" } as any) : {}),
  },
  errorMessage: {
    fontSize: 14,
    color: Colors.terracottaDark,
    textAlign: 'center',
    maxWidth: 540,
    marginBottom: 20,
    lineHeight: 20,
  },
  diagnosticHintBox: {
    backgroundColor: Colors.creamWarm,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    padding: 16,
    width: '100%',
    maxWidth: 520,
    marginBottom: 24,
    gap: 4,
  },
  diagnosticHintTitle: {
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.purpleDeep,
    marginBottom: 4,
  },
  diagnosticHintLine: { fontSize: 12.5, color: Colors.textPrimary, lineHeight: 19 },
  retryBtn: {
    backgroundColor: Colors.purpleDeep,
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: 999,
  },
  retryBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },

  /* Pagination */
  paginationFooter: {
    marginTop: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  paginationInfo: { fontSize: 13, fontWeight: '700', color: Colors.textSecondary },
  showMoreBtn: {
    backgroundColor: Colors.purpleDeep,
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 999,
  },
  showMoreText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '800' },
  collapsePageBtn: {
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 999,
  },
  collapsePageText: { color: Colors.purpleDeep, fontSize: 12, fontWeight: '700' },

  /* Directory Table */
  specTableCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tableHeader: { flexDirection: 'row', backgroundColor: Colors.indigoNight, paddingHorizontal: 18, paddingVertical: 14 },
  th: { fontSize: 10, fontFamily: 'monospace', fontWeight: '800', color: Colors.goldSoft },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  tableRowAlt: { backgroundColor: Colors.creamWarm },
  td: { fontSize: 12.5, color: Colors.textPrimary, paddingRight: 8 },
  guildNameCell: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingRight: 10 },
  tableAvatarThumb: { width: 40, height: 40, borderRadius: 20 },
  guildNameText: { flex: 1, fontSize: 13, fontWeight: '700', color: Colors.indigoNight },
  tableActionLink: { fontSize: 12, fontWeight: '800', color: Colors.purpleDeep },
});
