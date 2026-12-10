import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { Colors } from '../theme/colors';
import { StatTile } from '../components/StatTile';
import { Panel } from '../components/Panel';
import { Badge } from '../components/Badge';
import { ClusterSummary, MLEvaluationMetrics } from '../types';
import { apiService } from '../services/api';
import { MarqueeTicker } from '../components/motion/MarqueeTicker';
import { TiltCard } from '../components/motion/TiltCard';

const CLUSTER_COLORS = [
  '#5426A8', // Deep Purple
  '#8054E8', // Electric Violet
  '#FF7468', // Coral
  '#FFAD5A', // Warm Orange
  '#39C6B0', // Turquoise
  '#0B846D', // Emerald
  '#20213B', // Dark Navy
  '#E056FD', // Orchid
];

export const MLInsightsScreen: React.FC = () => {
  const { width } = useWindowDimensions();
  const isWide = width >= 900;

  const [clusters, setClusters] = useState<ClusterSummary[]>([]);
  const [metrics, setMetrics] = useState<MLEvaluationMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'clusters' | 'metrics'>('clusters');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [cls, met] = await Promise.all([
        apiService.getClusters(),
        apiService.getEvaluation(),
      ]);
      setClusters(cls);
      setMetrics(met);
    } catch (err: any) {
      console.error('Failed to load ML insights:', err);
      setError(err.message || 'Unable to load ML insights from server');
    } finally {
      setLoading(false);
    }
  };

  // Find max average price for chart scaling
  const maxPrice = clusters.length > 0
    ? Math.max(...clusters.map((c) => c.price_statistics.average), 5000)
    : 5000;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Top Header Banner */}
      <View style={styles.headerBanner}>
        <View style={styles.headerTextCol}>
          <View style={styles.pillBadge}>
            <Text style={styles.pillBadgeDot}>✦</Text>
            <Text style={styles.pillBadgeText}>AI & MACHINE LEARNING ANALYTICS</Text>
          </View>
          <Text style={styles.headerTitle}>Unsupervised Craft Market Intelligence</Text>
          <Text style={styles.headerSubtitle}>
            Clustering {metrics ? metrics.sample_count.toLocaleString() : '2,147'} real handicrafts via TF-IDF semantic embeddings and normalized numeric feature vectors.
          </Text>
        </View>

        {/* Tab Switcher */}
        <View style={styles.tabSwitchGroup}>
          <TouchableOpacity
            style={[styles.tabSwitchBtn, activeTab === 'clusters' && styles.tabSwitchBtnActive]}
            onPress={() => setActiveTab('clusters')}
            activeOpacity={0.8}
          >
            <Text style={[styles.tabSwitchText, activeTab === 'clusters' && styles.tabSwitchTextActive]}>
              ❖ Discovered Clusters ({clusters.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabSwitchBtn, activeTab === 'metrics' && styles.tabSwitchBtnActive]}
            onPress={() => setActiveTab('metrics')}
            activeOpacity={0.8}
          >
            <Text style={[styles.tabSwitchText, activeTab === 'metrics' && styles.tabSwitchTextActive]}>
              📐 Model Metrics & Diagnostics
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Top Score Summary Tiles */}
      <View style={styles.statTilesGrid}>
        <StatTile
          label="Optimal Clusters"
          value={metrics ? `k = ${metrics.selected_k}` : 'k = 12'}
          subValue="Candidate grid range: 3 to 12"
          trend="Grid Optimized"
          trendDirection="up"
          icon="🧠"
          accentColor={Colors.purpleDeep}
        />
        <StatTile
          label="Silhouette Score"
          value={metrics ? metrics.silhouette_score.toFixed(4) : '0.3120'}
          subValue="Real artisan data score"
          trend="Real Dataset"
          trendDirection="up"
          icon="📊"
          accentColor={Colors.violetElectric}
        />
        <StatTile
          label="Davies-Bouldin Index"
          value={metrics ? metrics.davies_bouldin_index.toFixed(4) : '1.6907'}
          subValue="Cluster compactness"
          trend="Cohesive"
          trendDirection="up"
          icon="⚡"
          accentColor={Colors.coral}
        />
        <StatTile
          label="Model Inertia (WCSS)"
          value={metrics ? metrics.inertia.toFixed(1) : '842.6'}
          subValue="Within-cluster sum of squares"
          trend="Euclidean"
          trendDirection="neutral"
          icon="📐"
          accentColor={Colors.turquoise}
        />
      </View>

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>⚠️ {error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={loadData}>
            <Text style={styles.retryBtnText}>Retry Loading Models</Text>
          </TouchableOpacity>
        </View>
      )}

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.violetElectric} />
          <Text style={styles.loadingText}>Loading scikit-learn model artifacts from backend...</Text>
        </View>
      ) : activeTab === 'clusters' ? (
        <View>
          {/* Visual Analytics Chart: Cluster Price Distribution */}
          <Panel
            title="CLUSTER VALUATION & SCALE COMPARISON"
            subtitle="Comparing average price benchmarks and craft volume per cluster centroid"
          >
            <View style={styles.chartLegendRow}>
              <Text style={styles.legendTitle}>CLUSTER CENTROIDS (₹ AVERAGE PRICE):</Text>
            </View>

            <View style={styles.chartBarsContainer}>
              {clusters.map((c, index) => {
                const color = CLUSTER_COLORS[index % CLUSTER_COLORS.length];
                const widthPercent = Math.max(
                  15,
                  Math.min(100, Math.round((c.price_statistics.average / maxPrice) * 100))
                );

                return (
                  <View key={c.cluster_id} style={styles.chartBarRow}>
                    <View style={styles.chartBarLabelRow}>
                      <View style={styles.clusterIdBadge}>
                        <View style={[styles.clusterColorDot, { backgroundColor: color }]} />
                        <Text style={styles.clusterIdTitle}>
                          Cluster #{c.cluster_id} ({c.product_count} crafts)
                        </Text>
                      </View>
                      <Text style={styles.clusterPriceValue}>
                        ₹{c.price_statistics.average.toLocaleString('en-IN')}{' '}
                        <Text style={styles.clusterPriceRange}>
                          (₹{c.price_statistics.min} - ₹{c.price_statistics.max})
                        </Text>
                      </Text>
                    </View>

                    <View style={styles.chartBarTrack}>
                      <View
                        style={[
                          styles.chartBarFill,
                          {
                            width: `${widthPercent}%`,
                            backgroundColor: color,
                          },
                        ]}
                      />
                    </View>
                  </View>
                );
              })}
            </View>
          </Panel>

          {/* Grid of Cluster Breakdown Cards */}
          <View style={[styles.clustersGrid, isWide && styles.clustersGridWide]}>
            {clusters.map((cluster, index) => {
              const clusterColor = CLUSTER_COLORS[index % CLUSTER_COLORS.length];
              return (
                <TiltCard
                  key={cluster.cluster_id}
                  maxTilt={5}
                  scale={1.015}
                  style={[styles.clusterItemWrapper, isWide && styles.clusterItemWide]}
                >
                  <Panel
                    title={`CLUSTER #${cluster.cluster_id}`}
                    subtitle={`${cluster.product_count} Handicrafts Assigned`}
                    action={{
                      label: `₹${cluster.price_statistics.average.toLocaleString('en-IN')} Avg`,
                      onPress: () => {},
                      icon: '💎',
                    }}
                  >
                    {/* Price Range Summary Row */}
                    <View style={styles.cardPriceRow}>
                      <View style={styles.priceStatBox}>
                        <Text style={styles.priceStatLabel}>Min Price</Text>
                        <Text style={styles.priceStatVal}>₹{cluster.price_statistics.min}</Text>
                      </View>
                      <View style={styles.priceStatBox}>
                        <Text style={styles.priceStatLabel}>Centroid Avg</Text>
                        <Text style={[styles.priceStatVal, { color: clusterColor }]}>
                          ₹{cluster.price_statistics.average.toLocaleString('en-IN')}
                        </Text>
                      </View>
                      <View style={styles.priceStatBox}>
                        <Text style={styles.priceStatLabel}>Max Price</Text>
                        <Text style={styles.priceStatVal}>₹{cluster.price_statistics.max}</Text>
                      </View>
                    </View>

                    {/* Dominant Categories */}
                    <Text style={styles.sectionHeaderLabel}>Dominant Craft Traditions:</Text>
                    <View style={styles.tagWrap}>
                      {cluster.top_categories.map((c, i) => (
                        <Badge
                          key={i}
                          label={`${c.category} (${c.count})`}
                          variant="primary"
                          size="small"
                        />
                      ))}
                    </View>

                    {/* Top Materials */}
                    <Text style={styles.sectionHeaderLabel}>Common Raw Materials:</Text>
                    <View style={styles.tagWrap}>
                      {cluster.top_materials.map((m, i) => (
                        <Badge
                          key={i}
                          label={`${m.material} (${m.count})`}
                          variant="warm"
                          size="small"
                        />
                      ))}
                    </View>

                    {/* Semantic Keywords */}
                    {cluster.top_terms && cluster.top_terms.length > 0 && (
                      <View style={styles.semanticKeywordsBox}>
                        <Text style={styles.semanticLabel}>Centroid Semantic Keywords:</Text>
                        <Text style={styles.semanticTerms}>
                          {cluster.top_terms.join('  •  ')}
                        </Text>
                      </View>
                    )}

                    {/* Representative Pieces */}
                    <Text style={styles.sectionHeaderLabel}>Representative Craft Pieces:</Text>
                    <View style={styles.samplesList}>
                      {cluster.representative_samples.map((s, idx) => (
                        <View key={idx} style={styles.sampleRow}>
                          <Text style={[styles.sampleDot, { color: clusterColor }]}>•</Text>
                          <Text style={styles.sampleName} numberOfLines={1}>
                            {s.name} ({s.category})
                          </Text>
                          <Text style={styles.samplePrice}>₹{s.suggested_price}</Text>
                        </View>
                      ))}
                    </View>
                  </Panel>
                </TiltCard>
              );
            })}
          </View>
        </View>
      ) : (
        /* Metrics & Evaluation Diagnostics */
        <View>
          {metrics && (
            <View>
              <Panel
                title="MATHEMATICAL EVALUATION PARAMETERS"
                subtitle="Scikit-Learn cluster diagnostics & validation scores"
              >
                <View style={styles.metricsTable}>
                  <View style={styles.metricsHeaderRow}>
                    <Text style={[styles.mTh, { flex: 2 }]}>METRIC NAME</Text>
                    <Text style={[styles.mTh, { flex: 1.2 }]}>SCORE</Text>
                    <Text style={[styles.mTh, { flex: 3 }]}>ACADEMIC INTERPRETATION</Text>
                  </View>

                  <View style={styles.metricsRow}>
                    <Text style={[styles.mTdTitle, { flex: 2 }]}>Selected Optimal Clusters (k)</Text>
                    <Text style={[styles.mTdValue, { flex: 1.2, color: Colors.purpleDeep }]}>{metrics.selected_k}</Text>
                    <Text style={[styles.mTdDesc, { flex: 3 }]}>
                      Automated grid search candidate comparison across k ∈ [3, 12].
                    </Text>
                  </View>

                  <View style={styles.metricsRow}>
                    <Text style={[styles.mTdTitle, { flex: 2 }]}>Silhouette Coefficient</Text>
                    <Text style={[styles.mTdValue, { flex: 1.2, color: Colors.violetElectric }]}>
                      {metrics.silhouette_score.toFixed(4)}
                    </Text>
                    <Text style={[styles.mTdDesc, { flex: 3 }]}>
                      Measures cluster separation distance relative to neighboring centroids. Positive score denotes dense separation.
                    </Text>
                  </View>

                  <View style={styles.metricsRow}>
                    <Text style={[styles.mTdTitle, { flex: 2 }]}>Davies–Bouldin Index</Text>
                    <Text style={[styles.mTdValue, { flex: 1.2, color: Colors.coral }]}>
                      {metrics.davies_bouldin_index.toFixed(4)}
                    </Text>
                    <Text style={[styles.mTdDesc, { flex: 3 }]}>
                      Ratio of within-cluster dispersion to between-cluster separation. Lower scores indicate tighter groupings.
                    </Text>
                  </View>

                  <View style={styles.metricsRow}>
                    <Text style={[styles.mTdTitle, { flex: 2 }]}>WCSS Inertia</Text>
                    <Text style={[styles.mTdValue, { flex: 1.2, color: Colors.turquoise }]}>
                      {metrics.inertia.toFixed(2)}
                    </Text>
                    <Text style={[styles.mTdDesc, { flex: 3 }]}>
                      Sum of squared Euclidean distances of craft vectors to nearest centroid.
                    </Text>
                  </View>
                </View>
              </Panel>

              {/* Scope & Academic Context */}
              <Panel
                title="METHODOLOGY & ACADEMIC CONTEXT"
                subtitle="Model boundaries, feature representations and limitations"
              >
                <View style={styles.contextBox}>
                  <Text style={styles.contextText}>{metrics.limitations}</Text>
                </View>
              </Panel>
            </View>
          )}
        </View>
      )}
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
    paddingBottom: 60,
  },
  headerBanner: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ECE7F6',
    padding: 24,
    marginBottom: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 16,
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 8px 24px rgba(84, 38, 168, 0.06)',
        }
      : {
          elevation: 2,
        }),
  },
  headerTextCol: {
    flex: 1,
    minWidth: 280,
  },
  pillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F3EEFF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  pillBadgeDot: {
    color: Colors.violetElectric,
    fontSize: 10,
  },
  pillBadgeText: {
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: '700',
    color: Colors.purpleDeep,
    letterSpacing: 0.8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.navyDark,
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  headerSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  tabSwitchGroup: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E8E4F0',
    backgroundColor: '#F8F6FC',
    padding: 4,
    gap: 6,
  },
  tabSwitchBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 9,
  },
  tabSwitchBtnActive: {
    backgroundColor: Colors.purpleDeep,
    ...(Platform.OS === 'web'
      ? {
          backgroundImage: 'linear-gradient(135deg, #5426A8, #8054E8)',
          boxShadow: '0 4px 12px rgba(84, 38, 168, 0.25)',
        }
      : {}),
  },
  tabSwitchText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  tabSwitchTextActive: {
    color: '#FFFFFF',
  },
  statTilesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 20,
  },
  errorBox: {
    backgroundColor: '#FFF0F0',
    borderWidth: 1,
    borderColor: '#FFD4D4',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 12,
    color: Colors.coral,
    flex: 1,
  },
  retryBtn: {
    backgroundColor: Colors.coral,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
  },
  retryBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  loadingContainer: {
    padding: 60,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 12,
    fontWeight: '600',
  },
  chartLegendRow: {
    marginBottom: 14,
  },
  legendTitle: {
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '700',
    color: Colors.textSecondary,
    letterSpacing: 0.5,
  },
  chartBarsContainer: {
    gap: 14,
  },
  chartBarRow: {
    marginBottom: 4,
  },
  chartBarLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  clusterIdBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  clusterColorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  clusterIdTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.navyDark,
  },
  clusterPriceValue: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.purpleDeep,
  },
  clusterPriceRange: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  chartBarTrack: {
    height: 10,
    backgroundColor: '#F3EEFF',
    borderRadius: 5,
    overflow: 'hidden',
  },
  chartBarFill: {
    height: '100%',
    borderRadius: 5,
  },
  clustersGrid: {
    gap: 16,
    marginTop: 12,
  },
  clustersGridWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  clusterItemWrapper: {
    width: '100%',
  },
  clusterItemWide: {
    width: '49%',
  },
  cardPriceRow: {
    flexDirection: 'row',
    backgroundColor: '#FAF8FD',
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#ECE7F6',
  },
  priceStatBox: {
    flex: 1,
    alignItems: 'center',
  },
  priceStatLabel: {
    fontSize: 10,
    fontFamily: 'monospace',
    color: Colors.textSecondary,
    marginBottom: 2,
    fontWeight: '600',
  },
  priceStatVal: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.navyDark,
  },
  sectionHeaderLabel: {
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '700',
    color: Colors.purpleDeep,
    letterSpacing: 0.5,
    marginBottom: 8,
    marginTop: 6,
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  semanticKeywordsBox: {
    backgroundColor: '#F3EEFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E8E4F0',
    marginBottom: 12,
  },
  semanticLabel: {
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: '700',
    color: Colors.purpleDeep,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  semanticTerms: {
    fontSize: 12,
    color: Colors.purpleDeep,
    fontWeight: '600',
    lineHeight: 18,
  },
  samplesList: {
    gap: 6,
  },
  sampleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  sampleDot: {
    fontSize: 16,
    marginRight: 8,
    fontWeight: '800',
  },
  sampleName: {
    flex: 1,
    fontSize: 12,
    color: Colors.navyDark,
    fontWeight: '600',
  },
  samplePrice: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.purpleDeep,
    marginLeft: 6,
  },
  metricsTable: {
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#ECE7F6',
  },
  metricsHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#FAF8FD',
    borderBottomWidth: 1,
    borderBottomColor: '#ECE7F6',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  mTh: {
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: '700',
    color: Colors.purpleDeep,
    letterSpacing: 1,
  },
  metricsRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#F3EEFF',
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  mTdTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.navyDark,
  },
  mTdValue: {
    fontSize: 13,
    fontFamily: 'monospace',
    fontWeight: '800',
  },
  mTdDesc: {
    fontSize: 11,
    color: Colors.textSecondary,
    lineHeight: 16,
  },
  contextBox: {
    backgroundColor: '#FAF8FD',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ECE7F6',
  },
  contextText: {
    fontSize: 13,
    color: Colors.textPrimary,
    lineHeight: 20,
  },
});
