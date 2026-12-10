/**
 * Central API configuration for the Artisan Market App.
 * Reads EXPO_PUBLIC_API_URL / EXPO_PUBLIC_USE_DEMO_DATA when provided,
 * defaulting to the local FastAPI backend at http://127.0.0.1:8000.
 */

import { Platform } from 'react-native';

const envApiUrl =
  typeof process !== 'undefined' && process.env && process.env.EXPO_PUBLIC_API_URL
    ? process.env.EXPO_PUBLIC_API_URL.trim()
    : '';

const envDemoFlag =
  typeof process !== 'undefined' && process.env && process.env.EXPO_PUBLIC_USE_DEMO_DATA
    ? process.env.EXPO_PUBLIC_USE_DEMO_DATA.trim().toLowerCase() === 'true'
    : false;

const getDefaultBaseUrl = (): string => {
  if (envApiUrl) {
    return envApiUrl.replace(/\/+$/, '');
  }
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:8000';
  }
  return 'http://127.0.0.1:8000';
};

let currentBaseUrl: string = getDefaultBaseUrl();
let currentDemoMode: boolean = envDemoFlag;

export const API_CONFIG = {
  TIMEOUT_MS: 12000,

  get BASE_URL(): string {
    return currentBaseUrl;
  },

  get USE_DEMO_DATA(): boolean {
    return currentDemoMode;
  },

  ENDPOINTS: {
    ROOT: '/',
    HEALTH: '/api/health',
    ARTISANS: '/api/artisans',
    PRODUCTS: '/api/products',
    ML_STATUS: '/api/ml/status',
    ML_TRAIN: '/api/ml/train',
    ML_CLUSTERS: '/api/ml/clusters',
    ML_EVALUATION: '/api/ml/evaluation',
    ML_SIMILAR: (productId: number) => `/api/ml/similar/${productId}`,
    CATALOGING_UPLOAD_IMAGE: '/api/cataloging/upload-image',
    CATALOGING_ENHANCE_IMAGE: '/api/cataloging/enhance-image',
    CATALOGING_GENERATE_DESCRIPTION: '/api/cataloging/generate-description',
    CATALOGING_TRANSLATE: '/api/cataloging/translate',
    CATALOGING_TRANSLATE_BATCH: '/api/cataloging/translate-batch',
    CATALOGING_LANGUAGES: '/api/cataloging/languages',
    CATALOGING_SUGGEST_PRICE: '/api/cataloging/suggest-price',
    PROFILES: '/api/profiles',
    PROFILES_REGISTER: '/api/profiles/register',
    PROFILES_LOGIN: '/api/profiles/login',
    PROFILES_DEMO_UNLOCK: (id: number) => `/api/profiles/demo-unlock/${id}`,
    PROFILES_ME: '/api/profiles/me',
    PROFILES_ME_STATE: '/api/profiles/me/state',
    PROFILES_LOGOUT: '/api/profiles/logout',
    PROFILES_DELETE: (id: number) => `/api/profiles/${id}`,
  },
};

export const getActiveBaseUrl = (): string => currentBaseUrl;

export const setActiveBaseUrl = (newUrl: string): string => {
  let cleaned = newUrl.trim();
  if (!cleaned.startsWith('http://') && !cleaned.startsWith('https://')) {
    cleaned = `http://${cleaned}`;
  }
  cleaned = cleaned.replace(/\/+$/, '');
  currentBaseUrl = cleaned;
  return currentBaseUrl;
};

export const isDemoModeActive = (): boolean => currentDemoMode;

export const setDemoModeActive = (enabled: boolean): void => {
  currentDemoMode = enabled;
};

export const resetBaseUrl = (): string => {
  currentBaseUrl = getDefaultBaseUrl();
  return currentBaseUrl;
};
