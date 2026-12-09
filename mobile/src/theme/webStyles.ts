import { Platform } from 'react-native';

export const injectWebStyles = () => {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;

  const styleId = 'artisan-luxury-editorial-theme';
  const existing = document.getElementById(styleId);
  if (existing) existing.remove();

  const fontId = 'artisan-google-fonts';
  if (!document.getElementById(fontId)) {
    const fontLink = document.createElement('link');
    fontLink.id = fontId;
    fontLink.rel = 'stylesheet';
    fontLink.href =
      'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;0,800;1,400;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';
    document.head.appendChild(fontLink);
  }

  const style = document.createElement('style');
  style.id = styleId;
  style.innerHTML = `
    * {
      box-sizing: border-box;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }

    html {
      scroll-behavior: smooth;
    }

    body {
      background-color: #FBF8F3 !important;
      color: #1E1A2D;
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      overflow-x: hidden;
      margin: 0;
    }

    .font-serif {
      font-family: 'Playfair Display', Georgia, serif !important;
    }

    .font-mono {
      font-family: 'IBM Plex Mono', monospace !important;
    }

    .font-sans {
      font-family: 'Plus Jakarta Sans', sans-serif !important;
    }

    /* ==========================================================================
       Keyframes & Motion Primitives
       ========================================================================== */
    @keyframes floatSlow {
      0%, 100% {
        transform: translate3d(0, 0px, 0) rotate(0deg);
      }
      50% {
        transform: translate3d(0, -10px, 0) rotate(1deg);
      }
    }

    @keyframes floatReverse {
      0%, 100% {
        transform: translate3d(0, 0px, 0) rotate(0deg);
      }
      50% {
        transform: translate3d(0, 10px, 0) rotate(-1deg);
      }
    }

    @keyframes shimmerGlow {
      0%, 100% {
        opacity: 0.45;
        transform: scale(1);
      }
      50% {
        opacity: 0.85;
        transform: scale(1.06);
      }
    }

    @keyframes gradientShift {
      0% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }

    @keyframes marqueeScroll {
      0% { transform: translate3d(0, 0, 0); }
      100% { transform: translate3d(-50%, 0, 0); }
    }

    @keyframes hotspotPulse {
      0% {
        box-shadow: 0 0 0 0 rgba(200, 155, 60, 0.75);
        transform: scale(1);
      }
      50% {
        transform: scale(1.08);
      }
      70% {
        box-shadow: 0 0 0 12px rgba(200, 155, 60, 0);
      }
      100% {
        box-shadow: 0 0 0 0 rgba(200, 155, 60, 0);
        transform: scale(1);
      }
    }

    @keyframes fadeSlideUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .animate-float {
      animation: floatSlow 6s ease-in-out infinite;
      will-change: transform;
    }

    .animate-float-reverse {
      animation: floatReverse 7s ease-in-out infinite;
      will-change: transform;
    }

    .animate-hotspot {
      animation: hotspotPulse 2.4s infinite;
    }

    .page-enter {
      animation: fadeSlideUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    /* Interactive Card Hover Transitions */
    .hover-lift {
      transition: transform 0.38s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.38s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.25s ease !important;
    }
    .hover-lift:hover {
      transform: translateY(-6px) !important;
      box-shadow: 0 22px 48px rgba(30, 22, 56, 0.14) !important;
    }

    .hover-zoom-container {
      overflow: hidden;
    }
    .hover-zoom-img {
      transition: transform 0.7s cubic-bezier(0.16, 1, 0.3, 1) !important;
      will-change: transform;
    }
    .hover-zoom-container:hover .hover-zoom-img {
      transform: scale(1.07) !important;
    }

    /* Gallery Overlay Reveal on Hover */
    .gallery-card-overlay {
      opacity: 0.78;
      transition: opacity 0.35s ease, transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .gallery-card:hover .gallery-card-overlay {
      opacity: 1;
    }
    .gallery-card-details {
      transform: translateY(6px);
      transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.35s ease;
    }
    .gallery-card:hover .gallery-card-details {
      transform: translateY(0);
    }

    /* Nav Underline Hover */
    .nav-link-item {
      position: relative;
      transition: color 0.2s ease !important;
    }
    .nav-link-item:hover {
      color: #3E1A78 !important;
    }

    /* Editorial Gold Gradient Typography */
    .gradient-hero-text {
      background: linear-gradient(135deg, #F8ECCE 0%, #E2BC6B 40%, #FF8E72 80%, #FFE28A 100%);
      background-size: 200% auto;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      animation: gradientShift 7s ease infinite;
    }

    .gradient-royal-text {
      background: linear-gradient(135deg, #3E1A78 0%, #C64B32 55%, #C89B3C 100%);
      background-size: 200% auto;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      animation: gradientShift 7s ease infinite;
    }

    /* Marquee */
    .marquee-wrapper {
      display: flex;
      overflow: hidden;
      user-select: none;
      width: 100%;
    }
    .marquee-track {
      display: flex;
      flex-shrink: 0;
      white-space: nowrap;
      animation: marqueeScroll 32s linear infinite;
      will-change: transform;
    }
    .marquee-track:hover {
      animation-play-state: paused;
    }

    /* Custom Scrollbar */
    ::-webkit-scrollbar {
      width: 9px;
      height: 9px;
    }
    ::-webkit-scrollbar-track {
      background: #F5EFE6;
    }
    ::-webkit-scrollbar-thumb {
      background: linear-gradient(180deg, #3E1A78 0%, #C64B32 100%);
      border-radius: 999px;
      border: 2px solid #F5EFE6;
    }

    /* Glass Surfaces */
    .glass-surface {
      background: rgba(255, 253, 249, 0.9) !important;
      backdrop-filter: blur(18px) saturate(160%);
      -webkit-backdrop-filter: blur(18px) saturate(160%);
    }

    .glass-dark {
      background: rgba(30, 22, 56, 0.78) !important;
      backdrop-filter: blur(16px) saturate(160%);
      -webkit-backdrop-filter: blur(16px) saturate(160%);
    }

    /* Reduced Motion */
    @media (prefers-reduced-motion: reduce) {
      html { scroll-behavior: auto; }
      .animate-float,
      .animate-float-reverse,
      .animate-hotspot,
      .marquee-track,
      .page-enter {
        animation: none !important;
      }
      .hover-lift:hover { transform: none !important; }
      .hover-zoom-container:hover .hover-zoom-img { transform: none !important; }
    }
  `;
  document.head.appendChild(style);
};
