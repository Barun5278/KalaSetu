/**
 * Core TypeScript definitions for the Artisan Market Mobile App.
 * Matches backend database entities, ML schemas, and local form state.
 */

export interface Product {
  id: number;
  artisan_id: number;
  artisan_name?: string;
  name: string;
  description: string;
  category: string;
  material: string;
  dimensions: string;
  material_cost: number;
  labour_cost: number;
  packaging_cost: number;
  suggested_price: number;
  quantity: number;
  location: string;
  language: string;
  tags: string[];
  image_path?: string;
  is_synthetic?: boolean;
}

export interface Artisan {
  id: number;
  name: string;
  location: string;
  preferred_language: string;
  craft_specialty: string;
  contact_info?: string;
  is_synthetic?: boolean;
  products_count?: number;
  bio?: string;
}

export interface SimilarProduct {
  id: number;
  name: string;
  category: string;
  material: string;
  suggested_price: number;
  location: string;
  similarity_score: number;
  image_path?: string;
}

export interface CategoryStat {
  category: string;
  count: number;
}

export interface MaterialStat {
  material: string;
  count: number;
}

export interface LocationStat {
  location: string;
  count: number;
}

export interface ClusterSummary {
  cluster_id: number;
  product_count: number;
  top_categories: CategoryStat[];
  top_materials: MaterialStat[];
  top_locations?: LocationStat[];
  top_terms: string[];
  price_statistics: {
    average: number;
    min: number;
    max: number;
  };
  representative_samples: Array<{
    id: number;
    name: string;
    category: string;
    suggested_price: number;
  }>;
}

export interface MLEvaluationMetrics {
  sample_count: number;
  selected_k: number;
  inertia: number;
  silhouette_score: number;
  davies_bouldin_index: number;
  limitations: string;
}

export interface SmartCatalogingFormState {
  name: string;
  description: string;
  category: string;
  material: string;
  dimensions: string;
  material_cost: string;
  labour_cost: string;
  packaging_cost: string;
  quantity: string;
  location: string;
  language: string;
  tags: string;
  image_uri?: string;
  artisan_id?: number;
}

export interface PaginatedProducts {
  items: Product[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface ImageUploadResult {
  filename: string;
  relative_path: string;
  url: string;
  content_type: string;
  file_size_bytes: number;
  width: number;
  height: number;
}

export interface ImageEnhanceResult {
  original_path: string;
  enhanced_path: string;
  original_url: string;
  enhanced_url: string;
  operations_performed: string[];
  original_dimensions: { width: number; height: number };
  enhanced_dimensions: { width: number; height: number };
  message: string;
}

export interface CatalogDraftResult {
  suggested_title: string;
  suggested_description: string;
  suggested_tags: string[];
  suggested_category?: string;
  language: string;
  is_ai_generated: boolean;
  provider_status: string;
  model_used: string;
  disclaimer: string;
}

export interface TranslationResult {
  original_text?: string;
  translated_text: string | null;
  source_language: string;
  detected_source_language?: string;
  target_language: string;
  provider_status: string;
  engine?: string;
  cached?: boolean;
  latency_ms?: number;
  message: string;
}

export interface BatchTranslationResult {
  target_language: string;
  translations: Record<string, string>;
  provider_status: string;
  cached_hits: number;
  message: string;
}

export interface PublicProfileCard {
  id: number;
  name: string;
  role: 'buyer' | 'artisan' | 'archivist';
  city: string;
  preferred_language: string;
  artisan_guild_id?: number | null;
  is_seeded?: boolean;
}

export interface PrivateProfileData extends PublicProfileCard {
  email: string;
  wishlist_ids: number[];
  cart_items: Array<{ product: Product; quantity: number; variant?: string }>;
  orders: any[];
  created_at?: string;
}

export interface AuthSessionResponse {
  token: string;
  expires_at: string;
  profile: PrivateProfileData;
}

export interface PriceSuggestionResult {
  material_cost: number;
  labour_cost: number;
  packaging_cost: number;
  base_cost: number;
  margin_percentage: number;
  margin_amount: number;
  suggested_price: number;
  calculation_explanation: string;
  disclaimer: string;
}
