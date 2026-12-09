import React, { useEffect, useRef, useState } from 'react';
import { View, Platform, StyleProp, ViewStyle } from 'react-native';

let gsapInstance: any = null;
let ScrollTriggerInstance: any = null;
let LenisClass: any = null;

if (Platform.OS === 'web') {
  try {
    const gsapMod = require('gsap/dist/gsap');
    gsapInstance =
      (typeof gsapMod?.fromTo === 'function' ? gsapMod : null) ||
      (typeof gsapMod?.gsap?.fromTo === 'function' ? gsapMod.gsap : null) ||
      (typeof gsapMod?.default?.fromTo === 'function' ? gsapMod.default : null) ||
      (typeof window !== 'undefined' && typeof (window as any).gsap?.fromTo === 'function'
        ? (window as any).gsap
        : null);

    const stMod = require('gsap/dist/ScrollTrigger');
    ScrollTriggerInstance =
      stMod?.ScrollTrigger ||
      stMod?.default ||
      (typeof window !== 'undefined' ? (window as any).ScrollTrigger : null);
    if (gsapInstance && typeof gsapInstance.registerPlugin === 'function' && ScrollTriggerInstance) {
      gsapInstance.registerPlugin(ScrollTriggerInstance);
    }

    const lenisMod = require('lenis');
    LenisClass = lenisMod?.default || lenisMod?.Lenis || lenisMod;
  } catch {
    // Graceful fallback
  }
}

/**
 * Initializes Lenis smooth scrolling on Web with reduced-motion awareness.
 */
export const useLenisSmoothScroll = (enabled: boolean = true) => {
  useEffect(() => {
    if (
      Platform.OS !== 'web' ||
      !enabled ||
      typeof LenisClass !== 'function' ||
      typeof window === 'undefined'
    ) {
      return;
    }

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let lenis: any = null;
    let rafId = 0;

    try {
      lenis = new LenisClass({
        duration: 1.0,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 0.95,
      });

      const raf = (time: number) => {
        lenis.raf(time);
        if (ScrollTriggerInstance && typeof ScrollTriggerInstance.update === 'function') {
          ScrollTriggerInstance.update();
        }
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    } catch {
      return;
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (lenis && typeof lenis.destroy === 'function') lenis.destroy();
    };
  }, [enabled]);
};

interface RevealOnScrollProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  delay?: number;
  yOffset?: number;
  duration?: number;
}

/**
 * Smooth section/card reveal using GSAP motion without hiding un-scrolled content at opacity 0.
 * Content remains accessible and visible immediately, while gently sliding up into place when entering viewport.
 */
export const RevealOnScroll: React.FC<RevealOnScrollProps> = ({
  children,
  style,
  delay = 0,
  yOffset = 18,
  duration = 0.55,
}) => {
  const viewRef = useRef<any>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const el = viewRef.current;
    if (!el || !(el instanceof HTMLElement)) return;

    const animateIn = () => {
      if (hasAnimated.current) return;
      hasAnimated.current = true;
      if (gsapInstance && typeof gsapInstance.fromTo === 'function') {
        try {
          gsapInstance.fromTo(
            el,
            { opacity: 0.72, y: yOffset },
            {
              opacity: 1,
              y: 0,
              duration,
              delay,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            }
          );
          return;
        } catch {
          // ignore
        }
      }
    };

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      animateIn();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateIn();
            observer.disconnect();
          }
        });
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [delay, yOffset, duration]);

  return (
    <View ref={viewRef} style={style}>
      {children}
    </View>
  );
};

export const useAnimatedCount = (
  target: number,
  durationMs: number = 1200
): number => {
  const [val, setVal] = useState(target);

  useEffect(() => {
    if (Platform.OS !== 'web') {
      setVal(target);
      return;
    }
    let start: number | null = null;
    let raf = 0;
    const step = (ts: number) => {
      if (!start) start = ts;
      const progress = Math.min(1, (ts - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(eased * target));
      if (progress < 1) {
        raf = requestAnimationFrame(step);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs]);

  return val;
};
