/**
 * Unified API and Data Service.
 * Phase 5: Real Frontend-Backend Integration.
 * 
 * Provides typed HTTP communication with the FastAPI backend,
 * comprehensive network error parsing, and fallback demo data simulation.
 */

import { Platform } from 'react-native';
import { API_CONFIG } from '../config/api';
import {
  Product,
  Artisan,
  ClusterSummary,
  MLEvaluationMetrics,
  SimilarProduct,
  SmartCatalogingFormState,
  PaginatedProducts,
  ImageUploadResult,
  ImageEnhanceResult,
  CatalogDraftResult,
  TranslationResult,
  BatchTranslationResult,
  PriceSuggestionResult,
  PublicProfileCard,
  PrivateProfileData,
  AuthSessionResponse,
} from '../types';
import {
  DEMO_PRODUCTS,
  DEMO_ARTISANS,
  DEMO_CLUSTERS,
  DEMO_EVALUATION,
} from '../data/demoData';

class ApiService {
  private localProducts: Product[] = [...DEMO_PRODUCTS];
  private localArtisans: Artisan[] = [...DEMO_ARTISANS];

  /**
   * Helper to inspect active demo mode
   */
  private get useDemo(): boolean {
    return API_CONFIG.USE_DEMO_DATA;
  }

  /**
   * Helper to simulate artificial network latency in demo mode
   */
  private async delay(ms: number = 80): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Safe fetch wrapper with timeout and standardized error messages
   */
  private async fetchWithTimeout(url: string, options: RequestInit = {}): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT_MS);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      return response;
    } catch (error: any) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        throw new Error(`Request timed out after ${API_CONFIG.TIMEOUT_MS / 1000}s. Server at ${API_CONFIG.BASE_URL} took too long to respond.`);
      }
      throw new Error(`Network connection error: Unable to reach backend at ${API_CONFIG.BASE_URL}. Ensure the FastAPI server is running and accessible.`);
    }
  }

  /**
   * Helper to parse error details from HTTP response
   */
  private async handleHttpError(response: Response): Promise<never> {
    let detail = '';
    try {
      const errorJson = await response.json();
      if (typeof errorJson.detail === 'string') {
        detail = errorJson.detail;
      } else if (Array.isArray(errorJson.detail)) {
        // FastAPI / Pydantic validation error list
        detail = errorJson.detail.map((d: any) => `${d.loc ? d.loc.join('.') : 'field'}: ${d.msg}`).join(', ');
      } else if (errorJson.message) {
        detail = errorJson.message;
      }
    } catch {
      detail = await response.text().catch(() => '');
    }

    if (response.status === 404) {
      throw new Error(`Not Found (404): ${detail || 'The requested resource was not found on the server.'}`);
    } else if (response.status === 422) {
      throw new Error(`Validation Error (422): ${detail || 'The request payload failed backend validation.'}`);
    } else if (response.status >= 500) {
      throw new Error(`Server Error (${response.status}): ${detail || 'Backend encountered an unexpected internal error.'}`);
    }

    throw new Error(`HTTP Error (${response.status}): ${detail || response.statusText}`);
  }

  // =========================================================================
  // Health & Server Status
  // =========================================================================

  async checkBackendHealth(): Promise<{ status: string; message: string; phase?: string }> {
    if (this.useDemo) {
      await this.delay(50);
      return {
        status: 'healthy',
        message: 'Running in Demo Mode (Local Mock Layer Active)',
        phase: 'Demo',
      };
    }

    const response = await this.fetchWithTimeout(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.HEALTH}`);
    if (!response.ok) {
      await this.handleHttpError(response);
    }
    return response.json();
  }

  // =========================================================================
  // Product Operations
  // =========================================================================

  /**
   * Get products list with optional category, search, and location filters
   */
  async getProducts(params?: {
    category?: string;
    search?: string;
    location?: string;
    page?: number;
    page_size?: number;
  }): Promise<Product[]> {
    if (this.useDemo) {
      await this.delay(70);
      let list = [...this.localProducts];

      if (params?.category && params.category !== 'All') {
        const catLower = params.category.toLowerCase();
        list = list.filter(p => p.category.toLowerCase().includes(catLower));
      }

      if (params?.location) {
        const locLower = params.location.toLowerCase();
        list = list.filter(p => p.location.toLowerCase().includes(locLower));
      }

      if (params?.search) {
        const q = params.search.toLowerCase();
        list = list.filter(
          p =>
            p.name.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q) ||
            p.material.toLowerCase().includes(q) ||
            p.tags.some(t => t.toLowerCase().includes(q))
        );
      }

      return list;
    }

    const page = params?.page || 1;
    const pageSize = params?.page_size || 50;
    const queryParts: string[] = [`page=${page}`, `page_size=${pageSize}`];

    if (params?.category && params.category !== 'All') {
      queryParts.push(`category=${encodeURIComponent(params.category)}`);
    }
    if (params?.location) {
      queryParts.push(`location=${encodeURIComponent(params.location)}`);
    }
    if (params?.search && params.search.trim()) {
      queryParts.push(`search=${encodeURIComponent(params.search.trim())}`);
    }

    const url = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PRODUCTS}?${queryParts.join('&')}`;
    const response = await this.fetchWithTimeout(url);

    if (!response.ok) {
      await this.handleHttpError(response);
    }

    const data: PaginatedProducts = await response.json();
    return data.items || [];
  }

  /**
   * Get full paginated product response
   */
  async getPaginatedProducts(params?: {
    category?: string;
    location?: string;
    page?: number;
    page_size?: number;
  }): Promise<PaginatedProducts> {
    if (this.useDemo) {
      await this.delay(60);
      const items = await this.getProducts(params);
      return {
        items,
        total: items.length,
        page: params?.page || 1,
        page_size: params?.page_size || 50,
        total_pages: Math.ceil(items.length / (params?.page_size || 50)) || 1,
      };
    }

    const page = params?.page || 1;
    const pageSize = params?.page_size || 20;
    const queryParts: string[] = [`page=${page}`, `page_size=${pageSize}`];

    if (params?.category && params.category !== 'All') {
      queryParts.push(`category=${encodeURIComponent(params.category)}`);
    }
    if (params?.location) {
      queryParts.push(`location=${encodeURIComponent(params.location)}`);
    }

    const url = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PRODUCTS}?${queryParts.join('&')}`;
    const response = await this.fetchWithTimeout(url);

    if (!response.ok) {
      await this.handleHttpError(response);
    }

    return response.json();
  }

  async getProductById(id: number): Promise<Product | null> {
    if (this.useDemo) {
      await this.delay(50);
      const prod = this.localProducts.find(p => p.id === id);
      return prod ? { ...prod } : null;
    }

    const response = await this.fetchWithTimeout(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PRODUCTS}/${id}`);
    if (response.status === 404) return null;
    if (!response.ok) {
      await this.handleHttpError(response);
    }
    return response.json();
  }

  async createProduct(form: SmartCatalogingFormState): Promise<Product> {
    const matCost = parseFloat(form.material_cost) || 0;
    const labCost = parseFloat(form.labour_cost) || 0;
    const packCost = parseFloat(form.packaging_cost) || 0;
    const suggested = Math.round((matCost + labCost + packCost) * 1.35);

    const tagList = form.tags
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(Boolean);

    const artisanId = form.artisan_id || 1;

    const payload = {
      artisan_id: artisanId,
      name: form.name.trim(),
      description: form.description.trim(),
      category: form.category,
      material: form.material.trim(),
      dimensions: form.dimensions.trim() || 'Standard Handcrafted Size',
      material_cost: matCost,
      labour_cost: labCost,
      packaging_cost: packCost,
      suggested_price: suggested,
      quantity: parseInt(form.quantity, 10) || 1,
      location: form.location.trim() || 'Varanasi',
      language: form.language || 'Hindi',
      tags: tagList.length > 0 ? tagList : ['handmade', 'artisan'],
      image_path: form.image_uri || null,
      is_synthetic: false,
    };

    if (this.useDemo) {
      await this.delay(120);
      const created: Product = {
        ...payload,
        id: this.localProducts.length + 500,
        artisan_name: 'Cataloged Artisan',
        image_path: payload.image_path || undefined,
      };
      this.localProducts.unshift(created);
      return created;
    }

    const response = await this.fetchWithTimeout(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PRODUCTS}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      await this.handleHttpError(response);
    }

    return response.json();
  }

  async deleteProduct(id: number): Promise<{ message: string }> {
    if (this.useDemo) {
      await this.delay(50);
      this.localProducts = this.localProducts.filter(p => p.id !== id);
      return { message: `Product ${id} deleted.` };
    }

    const response = await this.fetchWithTimeout(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PRODUCTS}/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      await this.handleHttpError(response);
    }

    return response.json();
  }

  // =========================================================================
  // Artisan Operations
  // =========================================================================

  async getArtisans(query?: string): Promise<Artisan[]> {
    if (this.useDemo) {
      await this.delay(60);
      if (!query) return [...this.localArtisans];
      const q = query.toLowerCase();
      return this.localArtisans.filter(
        a =>
          a.name.toLowerCase().includes(q) ||
          a.location.toLowerCase().includes(q) ||
          a.craft_specialty.toLowerCase().includes(q)
      );
    }

    const response = await this.fetchWithTimeout(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.ARTISANS}?limit=100`);
    if (!response.ok) {
      await this.handleHttpError(response);
    }

    let list: Artisan[] = await response.json();

    if (query && query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        a =>
          a.name.toLowerCase().includes(q) ||
          a.location.toLowerCase().includes(q) ||
          a.craft_specialty.toLowerCase().includes(q)
      );
    }

    return list;
  }

  async getArtisanById(id: number): Promise<{ artisan: Artisan; products: Product[] } | null> {
    if (this.useDemo) {
      await this.delay(50);
      const artisan = this.localArtisans.find(a => a.id === id);
      if (!artisan) return null;
      const products = this.localProducts.filter(p => p.artisan_id === id);
      return { artisan, products };
    }

    const response = await this.fetchWithTimeout(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.ARTISANS}/${id}`);
    if (response.status === 404) return null;
    if (!response.ok) {
      await this.handleHttpError(response);
    }

    const data = await response.json();
    const enrichedProducts: Product[] = (data.products || []).map((p: any) => ({
      ...p,
      artisan_id: data.id,
      artisan_name: data.name,
      location: data.location || 'Heritage Cluster',
      description: p.description || p.name,
      dimensions: p.dimensions || 'Handcrafted',
      language: data.preferred_language || 'Hindi',
      tags: p.tags || [p.category ? p.category.toLowerCase() : 'artisan'],
      material_cost: p.material_cost || 0,
      labour_cost: p.labour_cost || 0,
      packaging_cost: p.packaging_cost || 0,
      is_synthetic: data.is_synthetic ?? false,
    }));

    return {
      artisan: data,
      products: enrichedProducts,
    };
  }

  // =========================================================================
  // Machine Learning Operations
  // =========================================================================

  async getMLStatus(): Promise<{ status: string; artifacts_available: boolean; sample_count?: number; selected_k?: number }> {
    if (this.useDemo) {
      await this.delay(50);
      return { status: 'trained', artifacts_available: true, sample_count: 2147, selected_k: 12 };
    }

    const response = await this.fetchWithTimeout(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.ML_STATUS}`);
    if (!response.ok) {
      await this.handleHttpError(response);
    }
    return response.json();
  }

  async getClusters(): Promise<ClusterSummary[]> {
    if (this.useDemo) {
      await this.delay(80);
      return [...DEMO_CLUSTERS];
    }

    const response = await this.fetchWithTimeout(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.ML_CLUSTERS}`);
    if (!response.ok) {
      await this.handleHttpError(response);
    }

    const data = await response.json();
    return data.clusters || [];
  }

  async getEvaluation(): Promise<MLEvaluationMetrics> {
    if (this.useDemo) {
      await this.delay(50);
      return { ...DEMO_EVALUATION };
    }

    const response = await this.fetchWithTimeout(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.ML_EVALUATION}`);
    if (!response.ok) {
      await this.handleHttpError(response);
    }

    const data = await response.json();
    return {
      sample_count: data.sample_count,
      selected_k: data.selected_k,
      inertia: data.inertia || 0,
      silhouette_score: data.silhouette_score || 0,
      davies_bouldin_index: data.davies_bouldin_index || 0,
      limitations: data.limitations || 'Local research evaluation metrics.',
    };
  }

  async getSimilarProducts(productId: number, limit: number = 4): Promise<SimilarProduct[]> {
    if (this.useDemo) {
      await this.delay(60);
      const target = this.localProducts.find(p => p.id === productId);
      if (!target) return [];

      const candidates = this.localProducts.filter(p => p.id !== productId);
      const ranked: SimilarProduct[] = candidates.map(p => {
        let score = 0.45;
        if (p.category === target.category) score += 0.35;
        if (p.material.includes(target.material) || target.material.includes(p.material)) score += 0.15;
        score = Math.min(0.98, score + (p.id % 5) * 0.02);
        return {
          id: p.id,
          name: p.name,
          category: p.category,
          material: p.material,
          suggested_price: p.suggested_price,
          location: p.location,
          similarity_score: parseFloat(score.toFixed(4)),
          image_path: p.image_path,
        };
      });

      ranked.sort((a, b) => b.similarity_score - a.similarity_score);
      return ranked.slice(0, limit);
    }

    const response = await this.fetchWithTimeout(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.ML_SIMILAR(productId)}?limit=${limit}`
    );

    if (response.status === 404) return [];
    if (!response.ok) {
      await this.handleHttpError(response);
    }

    const data = await response.json();
    return data.recommendations || [];
  }

  // =========================================================================
  // Phase 6: Smart Cataloging Operations
  // =========================================================================

  /**
   * Upload an artisan craft image via multipart/form-data
   */
  async uploadProductImage(
    uri: string,
    filename?: string,
    mimeType?: string
  ): Promise<ImageUploadResult> {
    if (this.useDemo) {
      await this.delay(100);
      return {
        filename: 'demo_craft_sample.jpg',
        relative_path: 'uploads/products/demo_craft_sample.jpg',
        url: uri,
        content_type: mimeType || 'image/jpeg',
        file_size_bytes: 142000,
        width: 1200,
        height: 900,
      };
    }

    const formData = new FormData();
    const cleanFileName = filename || 'craft_photo.jpg';
    const cleanType = mimeType || 'image/jpeg';

    if (Platform.OS === 'web' && (uri.startsWith('blob:') || uri.startsWith('data:'))) {
      const blobRes = await fetch(uri);
      const blob = await blobRes.blob();
      formData.append('file', blob, cleanFileName);
    } else {
      // React Native standard file descriptor for multipart upload
      // @ts-ignore
      formData.append('file', {
        uri,
        name: cleanFileName,
        type: cleanType,
      });
    }

    const response = await this.fetchWithTimeout(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CATALOGING_UPLOAD_IMAGE}`,
      {
        method: 'POST',
        body: formData,
      }
    );

    if (!response.ok) {
      await this.handleHttpError(response);
    }

    return response.json();
  }

  /**
   * Enhance an uploaded craft photograph using Pillow image pipeline
   */
  async enhanceProductImage(imagePath: string): Promise<ImageEnhanceResult> {
    if (this.useDemo) {
      await this.delay(120);
      return {
        original_path: imagePath,
        enhanced_path: `${imagePath}_enhanced.jpg`,
        original_url: imagePath,
        enhanced_url: imagePath,
        operations_performed: [
          'exif_orientation_correction',
          'conservative_contrast_boost_1.08x',
          'subtle_sharpness_boost_1.20x',
          'conservative_brightness_boost_1.04x',
        ],
        original_dimensions: { width: 1200, height: 900 },
        enhanced_dimensions: { width: 1200, height: 900 },
        message: 'Image processed using Pillow enhancement pipeline. Classical image processing (not generative AI).',
      };
    }

    const response = await this.fetchWithTimeout(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CATALOGING_ENHANCE_IMAGE}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image_path: imagePath }),
      }
    );

    if (!response.ok) {
      await this.handleHttpError(response);
    }

    return response.json();
  }

  /**
   * Propose title, description, and tags based on entered facts
   */
  async generateCatalogDraft(data: {
    name?: string;
    category?: string;
    material?: string;
    dimensions?: string;
    location?: string;
    artisan_notes?: string;
    language?: string;
    image_path?: string;
  }): Promise<CatalogDraftResult> {
    if (this.useDemo) {
      await this.delay(100);
      const cat = data.category || 'Handicraft';
      const mat = data.material || 'Natural Fibres';
      const title = data.name ? `${data.name} - Handcrafted ${cat}` : `Handcrafted ${mat} ${cat}`;
      return {
        suggested_title: title,
        suggested_description: `Authentic handcrafted ${cat.toLowerCase()} created using ${mat.toLowerCase()}. Each piece exhibits traditional craftsmanship rooted in the artisan community. Dimensions: ${data.dimensions || 'Standard'}. Origin: ${data.location || 'Heritage craft cluster'}.`,
        suggested_tags: ['handmade', 'artisan', cat.toLowerCase(), ...mat.toLowerCase().split(' ')].slice(0, 6),
        suggested_category: data.category,
        language: data.language || 'English',
        is_ai_generated: false,
        provider_status: 'deterministic_fallback',
        model_used: 'deterministic-rules-engine-v1',
        disclaimer: 'Draft generated locally based on entered facts. Review and edit before saving.',
      };
    }

    const response = await this.fetchWithTimeout(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CATALOGING_GENERATE_DESCRIPTION}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      await this.handleHttpError(response);
    }

    return response.json();
  }

  /**
   * Translate text offline between supported regional languages (Zero API Keys)
   */
  async translateCatalogText(
    text: string,
    sourceLanguage: string = 'auto',
    targetLanguage: string = 'hi',
    preserveTerms?: string[]
  ): Promise<TranslationResult> {
    if (this.useDemo) {
      await this.delay(80);
      return {
        original_text: text,
        translated_text: null,
        source_language: sourceLanguage,
        target_language: targetLanguage,
        provider_status: 'model_unavailable',
        message: 'Demo snapshot mode active: Switch to Live FastAPI mode to run local MarianMT offline translation.',
      };
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);
    let response: Response;
    try {
      response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CATALOGING_TRANSLATE}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            source_language: sourceLanguage || 'auto',
            target_language: targetLanguage,
            preserve_terms: preserveTerms,
          }),
          signal: controller.signal,
        }
      );
      clearTimeout(timeoutId);
    } catch (error: any) {
      clearTimeout(timeoutId);
      throw new Error(
        error?.name === 'AbortError'
          ? 'Offline translation model initialization timed out; please retry once warm.'
          : `Network connection error: Unable to reach backend at ${API_CONFIG.BASE_URL}.`
      );
    }

    if (!response.ok) {
      await this.handleHttpError(response);
    }

    return response.json();
  }

  async translateBatch(
    items: Array<{ key: string; text: string }>,
    targetLanguage: string,
    sourceLanguage: string = 'en'
  ): Promise<BatchTranslationResult> {
    const response = await this.fetchWithTimeout(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CATALOGING_TRANSLATE_BATCH}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          source_language: sourceLanguage,
          target_language: targetLanguage,
        }),
      }
    );
    if (!response.ok) {
      await this.handleHttpError(response);
    }
    return response.json();
  }

  // =========================================================================
  // Persistent Multi-Profile Authentication & Workspace State
  // =========================================================================

  async getPublicProfiles(): Promise<PublicProfileCard[]> {
    const response = await this.fetchWithTimeout(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PROFILES}`);
    if (!response.ok) {
      await this.handleHttpError(response);
    }
    return response.json();
  }

  async registerProfile(payload: {
    name: string;
    email: string;
    password: string;
    role: 'buyer' | 'artisan' | 'archivist';
    city: string;
    preferred_language?: string;
  }): Promise<AuthSessionResponse> {
    const response = await this.fetchWithTimeout(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PROFILES_REGISTER}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      await this.handleHttpError(response);
    }
    return response.json();
  }

  async loginProfile(email: string, password: string): Promise<AuthSessionResponse> {
    const response = await this.fetchWithTimeout(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PROFILES_LOGIN}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!response.ok) {
      await this.handleHttpError(response);
    }
    return response.json();
  }

  async unlockDemoProfile(profileId: number): Promise<AuthSessionResponse> {
    const response = await this.fetchWithTimeout(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PROFILES_DEMO_UNLOCK(profileId)}`,
      { method: 'POST' }
    );
    if (!response.ok) {
      await this.handleHttpError(response);
    }
    return response.json();
  }

  async getActiveProfile(token: string): Promise<PrivateProfileData> {
    const response = await this.fetchWithTimeout(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PROFILES_ME}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) {
      await this.handleHttpError(response);
    }
    return response.json();
  }

  async updateProfileState(
    token: string,
    payload: {
      name?: string;
      city?: string;
      preferred_language?: string;
      wishlist_ids?: number[];
      cart_items?: any[];
      orders?: any[];
    }
  ): Promise<PrivateProfileData> {
    const response = await this.fetchWithTimeout(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PROFILES_ME_STATE}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      await this.handleHttpError(response);
    }
    return response.json();
  }

  async logoutProfile(token: string): Promise<void> {
    await this.fetchWithTimeout(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PROFILES_LOGOUT}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => {});
  }

  async deleteProfile(profileId: number, token: string): Promise<void> {
    const response = await this.fetchWithTimeout(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PROFILES_DELETE(profileId)}`,
      {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    if (!response.ok) {
      await this.handleHttpError(response);
    }
  }

  /**
   * Calculate transparent fair suggested selling price
   */
  async suggestFairPrice(costs: {
    material_cost: number;
    labour_cost: number;
    packaging_cost?: number;
    margin_percentage?: number;
  }): Promise<PriceSuggestionResult> {
    if (this.useDemo) {
      await this.delay(50);
      const base = costs.material_cost + costs.labour_cost + (costs.packaging_cost || 0);
      const margin = costs.margin_percentage ?? 35.0;
      const surplus = Math.round(base * (margin / 100) * 100) / 100;
      const total = Math.round((base + surplus) * 100) / 100;
      return {
        material_cost: costs.material_cost,
        labour_cost: costs.labour_cost,
        packaging_cost: costs.packaging_cost || 0,
        base_cost: base,
        margin_percentage: margin,
        margin_amount: surplus,
        suggested_price: total,
        calculation_explanation: `Formula: (₹${costs.material_cost} + ₹${costs.labour_cost} + ₹${costs.packaging_cost || 0}) × (1 + ${margin}%) = Base ₹${base} + Artisan Surplus ₹${surplus} = ₹${total}`,
        disclaimer: 'Transparent cost-based economic reference calculated locally in demo mode.',
      };
    }

    const response = await this.fetchWithTimeout(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CATALOGING_SUGGEST_PRICE}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          material_cost: costs.material_cost,
          labour_cost: costs.labour_cost,
          packaging_cost: costs.packaging_cost ?? 0,
          margin_percentage: costs.margin_percentage ?? 35.0,
        }),
      }
    );

    if (!response.ok) {
      await this.handleHttpError(response);
    }

    return response.json();
  }
}

export const apiService = new ApiService();
