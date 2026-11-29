import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const SmoothScrollContext = createContext({
  lenis: null,
  scrollTo: () => {},
});

const DEFAULT_SCROLL_EASING = (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t));

export function SmoothScrollProvider({ children }) {
  const [lenis, setLenis] = useState(null);
  const lenisRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const instance = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 1,
      syncTouch: false,
      autoRaf: false,       // We'll drive raf ourselves to sync with GSAP
      autoResize: true,
      overscroll: true,
      respectReducedMotion: true,
    });

    // Sync Lenis scroll with GSAP ScrollTrigger
    instance.on('scroll', ScrollTrigger.update);

    // Use GSAP ticker to drive Lenis raf loop — keeps both in sync
    const onTick = (time) => {
      instance.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    lenisRef.current = instance;
    setLenis(instance);

    return () => {
      gsap.ticker.remove(onTick);
      instance.destroy();
      lenisRef.current = null;
      setLenis(null);
    };
  }, []);

  useEffect(() => {
    const instance = lenisRef.current;
    if (!instance) return;

    const rafId = requestAnimationFrame(() => {
      instance.resize();
      ScrollTrigger.refresh();
    });

    return () => cancelAnimationFrame(rafId);
  }, [pathname]);

  const scrollTo = useCallback((target, options = {}) => {
    const instance = lenisRef.current;

    if (instance) {
      instance.scrollTo(target, {
        duration: 1.05,
        easing: DEFAULT_SCROLL_EASING,
        ...options,
      });
      return;
    }

    if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: options.immediate ? 'auto' : 'smooth' });
      return;
    }

    if (typeof target === 'string') {
      const el = target.startsWith('#')
        ? document.getElementById(target.slice(1))
        : document.querySelector(target);
      el?.scrollIntoView({ behavior: options.immediate ? 'auto' : 'smooth' });
    } else if (target instanceof HTMLElement) {
      target.scrollIntoView({ behavior: options.immediate ? 'auto' : 'smooth' });
    }
  }, []);

  const value = useMemo(() => ({ lenis, scrollTo }), [lenis, scrollTo]);

  return <SmoothScrollContext.Provider value={value}>{children}</SmoothScrollContext.Provider>;
}

export function useLenis() {
  return useContext(SmoothScrollContext);
}
