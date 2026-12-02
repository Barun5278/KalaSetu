/**
 * Luxury Indian Artisan Marketplace Color System.
 * Rich, warm, high-contrast palette balancing heritage textiles, terracotta kilns,
 * forest brass workshops, and royal indigo dyes:
 * - Deep Royal Purple & Indigo (#3B197A, #5426A8, #221B42)
 * - Rich Terracotta & Burnt Orange (#C64B32, #DF6B41, #9E3320)
 * - Warm Ivory & Cream (#FBF8F3, #F5EFE6, #FFFDF8)
 * - Deep Emerald & Forest Green (#134E3A, #1B6B50, #0C3628)
 * - Muted Gold & Brass Accents (#C89B3C, #E2BC6B, #F7E8C4)
 * - Vibrant Coral & Turquoise Accents (#FF6B61, #26A69A)
 */

export const Colors = {
  // Core Luxury Palette
  purpleDeep: '#3E1A78',
  violetElectric: '#6E42D9',
  indigoNight: '#1E1638',
  terracotta: '#C64B32',
  burntOrange: '#DE6B41',
  terracottaDark: '#99321E',
  ivory: '#FBF8F3',
  cream: '#F5EFE6',
  creamWarm: '#FFFDF8',
  emeraldDeep: '#134E3A',
  forestGreen: '#0D3829',
  emeraldLight: '#E8F3EE',
  goldBrass: '#C89B3C',
  goldMuted: '#E0BA68',
  goldSoft: '#F8ECCE',
  coral: '#FF6B61',
  orangeWarm: '#DE6B41',
  turquoise: '#26A69A',
  yellowSoft: '#F8ECCE',
  navyDark: '#1E1A2D',

  // Canvas & Section Surfaces
  background: '#FBF8F3',        // Warm artisanal ivory
  backgroundAlt: '#F5EFE6',     // Soft parchment cream
  surface: '#FFFFFF',           // Crisp card surface
  surfaceElevated: '#FFFFFF',
  surfaceLight: '#F6F1FC',      // Soft violet-ivory tint
  surfaceSubtle: '#FAF7F2',     // Subtle warm background
  surfaceDark: '#1E1638',       // Deep royal indigo night
  surfaceEmerald: '#113F30',    // Deep gallery emerald wall
  surfaceTerracotta: '#FAF0EC', // Warm terracotta blush section
  surfaceWarm: '#FFF9F0',       // Sunlit ivory surface
  surfaceTurquoise: '#EAF7F5',  // Soft turquoise tint
  surfaceCoral: '#FFF0EE',      // Soft coral blush tint
  surfaceYellow: '#FDF8EB',     // Soft brass-cream tint

  // Typography
  textPrimary: '#1E1A2D',       // Deep ink-indigo
  textSecondary: '#5A536E',     // Muted plum-slate secondary text
  textMuted: '#8B839E',         // Subtle metadata text
  textLight: '#FFFFFF',         // Pure white on dark/vibrant surfaces
  textInverse: '#FFFFFF',
  textGold: '#E2BC6B',          // Warm brass text on dark sections

  // Primary & Accents
  primary: '#3E1A78',           // Deep royal purple
  primaryDark: '#2A1054',
  primaryLight: '#F3EEFC',
  primaryHover: '#5426A8',
  secondary: '#C64B32',         // Rich terracotta secondary
  accent: '#C89B3C',            // Brass gold accent
  accentCoral: '#FF6B61',
  accentOrange: '#DE6B41',
  accentTurquoise: '#26A69A',
  accentYellow: '#E2BC6B',
  accentNavy: '#1E1638',

  // Compatibility Tokens
  accentRed: '#D9433B',
  accentAmber: '#C89B3C',
  accentWarm: '#DE6B41',
  accentWarmLight: '#FDF2EC',
  accentPurple: '#6E42D9',
  accentPurpleLight: '#F3EEFC',
  accentEmerald: '#1B6B50',
  accentBlue: '#3B66D9',

  // Borders & Hairlines
  border: '#E8E0D5',            // Warm sandstone border
  borderLight: '#F1EAE0',       // Ultra light cream divider
  borderDark: '#D2C6B8',        // Stronger border
  borderAccent: '#C89B3C',      // Brass highlight border
  connectorLine: '#C89B3C',

  // Navigation & Studio Sidebar
  sidebarBg: '#1E1638',
  sidebarBorder: '#322659',
  sidebarActive: '#C89B3C',
  sidebarActiveText: '#1E1638',
  sidebarText: '#FBF8F3',
  sidebarTextMuted: '#AEA4C9',
  sidebarHover: '#2C2150',

  // Top Navbar
  navbarBg: '#FFFDF9',
  navbarBorder: '#EAE2D6',
  navbarText: '#1E1A2D',

  // Badges & Status Indicators
  badgeBg: '#F5EFE6',
  badgeBorder: '#E5DACB',
  tagBg: '#F3EEFC',
  tagText: '#3E1A78',

  // Functional Statuses
  success: '#1B6B50',
  successLight: '#E8F3EE',
  warning: '#C89B3C',
  warningLight: '#FDF8EB',
  error: '#D9433B',
  errorLight: '#FDF0EF',
  info: '#3B66D9',
  infoLight: '#EEF3FC',
};

export const Gradients = {
  purpleViolet: 'linear-gradient(135deg, #3E1A78 0%, #6E42D9 100%)',
  terracottaGold: 'linear-gradient(135deg, #C64B32 0%, #C89B3C 100%)',
  violetCoral: 'linear-gradient(135deg, #5426A8 0%, #FF6B61 100%)',
  coralOrange: 'linear-gradient(135deg, #C64B32 0%, #DE6B41 100%)',
  emeraldBrass: 'linear-gradient(135deg, #134E3A 0%, #1E6B50 65%, #C89B3C 100%)',
  heroRoyal: 'linear-gradient(135deg, #1E1638 0%, #3E1A78 55%, #6B2A46 100%)',
  sunWarmth: 'linear-gradient(135deg, #DE6B41 0%, #E2BC6B 100%)',
  heroMesh: 'linear-gradient(135deg, #FBF8F3 0%, #F4ECFA 50%, #F9EFE9 100%)',
  darkNavy: 'linear-gradient(135deg, #1E1638 0%, #134E3A 100%)',
  cardGlow: '0 14px 36px rgba(30, 22, 56, 0.08)',
};

export const CategoryGradients: Record<string, { bg: string; accent: string; lightBg: string }> = {
  'Handloom textiles': {
    bg: 'linear-gradient(135deg, #3E1A78 0%, #6E42D9 100%)',
    accent: '#5426A8',
    lightBg: '#F4EEFC',
  },
  'Embroidery': {
    bg: 'linear-gradient(135deg, #99321E 0%, #FF6B61 100%)',
    accent: '#C64B32',
    lightBg: '#FDF1EF',
  },
  'Pottery and ceramics': {
    bg: 'linear-gradient(135deg, #134E3A 0%, #26A69A 100%)',
    accent: '#1B6B50',
    lightBg: '#EAF5F1',
  },
  'Wooden handicrafts': {
    bg: 'linear-gradient(135deg, #8A4B16 0%, #DE6B41 100%)',
    accent: '#B45309',
    lightBg: '#FDF5EB',
  },
  'Metal crafts': {
    bg: 'linear-gradient(135deg, #7C5814 0%, #C89B3C 100%)',
    accent: '#C89B3C',
    lightBg: '#FDF8EC',
  },
  'Handmade jewellery': {
    bg: 'linear-gradient(135deg, #7D1B4D 0%, #C64B32 100%)',
    accent: '#A6235D',
    lightBg: '#FCF0F5',
  },
  'Home decor': {
    bg: 'linear-gradient(135deg, #0D3829 0%, #1B6B50 100%)',
    accent: '#134E3A',
    lightBg: '#EBF5F1',
  },
  'Bags and accessories': {
    bg: 'linear-gradient(135deg, #9A3412 0%, #DE6B41 100%)',
    accent: '#C64B32',
    lightBg: '#FCF2ED',
  },
  'Bamboo and natural-fibre products': {
    bg: 'linear-gradient(135deg, #1E5631 0%, #4C9A2A 100%)',
    accent: '#2D6A4F',
    lightBg: '#EFF7F1',
  },
};

export const Typography = {
  mono: 'monospace',
  sans: 'sans-serif',
  serif: 'serif',
};

export const CornerNotch = {
  cardRounded: 18,
  cardPill: 24,
  buttonRounded: 12,
  badgePill: 999,
};
