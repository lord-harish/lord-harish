import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown } from 'lucide-react';
import Hero from '../Hero/Hero.jsx';
import WhiteStageField from './WhiteStageField.jsx';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const DEVICE_CONFIGS = {
  desktop: {
    image: 'assets/laptop/tuf-front-frame.png',
    alt: 'ASUS TUF F15 Gaming Laptop',
    aspectClass: 'aspect-square',
    widthStyle: 'min(92vw, 72vh, 760px)',
    // 1024×1024 TUF F15 screen: left 187, right 836, top 215, bottom 579
    mask: {
      top: 21.0,
      right: 81.64,
      bottom: 56.54,
      left: 18.26,
    },
  },
  mobile: {
    image: 'assets/mobile/poco-x8-pro-frame.png',
    alt: 'POCO X8 Pro Mobile',
    aspectClass: 'aspect-[601/1024]',
    widthStyle: 'min(76vw, 46vh, 360px)',
    // 601×1024 POCO X8 Pro front screen: left 89, right 508, top 57, bottom 968, corner radius 56px
    mask: {
      top: 5.57,
      right: 84.53,
      bottom: 94.53,
      left: 14.81,
      cornerRadiusPx: 56,
      imgWidth: 601,
    },
  },
};

const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

/**
 * Generates an evenodd CSS polygon string for a white backdrop with a rounded-corner
 * rectangular hole, keeping curved phone corners 100% sealed.
 */
function buildRoundedHolePolygon(l, t, r, b, rx, ry) {
  const outer = '0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%';
  if (rx <= 0.05 || ry <= 0.05) {
    return `polygon(evenodd, ${outer}, ${l}% ${t}%, ${l}% ${b}%, ${r}% ${b}%, ${r}% ${t}%, ${l}% ${t}%)`;
  }

  const crx = Math.min(rx, (r - l) / 2);
  const cry = Math.min(ry, (b - t) / 2);
  const pts = [];
  const steps = 5;

  // Counter-clockwise inner hole: top-left -> bottom-left -> bottom-right -> top-right
  // Top-left corner arc (from top to left)
  for (let i = 0; i <= steps; i++) {
    const a = -Math.PI / 2 - (Math.PI / 2) * (i / steps);
    pts.push(`${(l + crx + crx * Math.cos(a)).toFixed(2)}% ${(t + cry + cry * Math.sin(a)).toFixed(2)}%`);
  }
  // Bottom-left corner arc (from left to bottom)
  for (let i = 0; i <= steps; i++) {
    const a = Math.PI - (Math.PI / 2) * (i / steps);
    pts.push(`${(l + crx + crx * Math.cos(a)).toFixed(2)}% ${(b - cry + cry * Math.sin(a)).toFixed(2)}%`);
  }
  // Bottom-right corner arc (from bottom to right)
  for (let i = 0; i <= steps; i++) {
    const a = Math.PI / 2 - (Math.PI / 2) * (i / steps);
    pts.push(`${(r - crx + crx * Math.cos(a)).toFixed(2)}% ${(b - cry + cry * Math.sin(a)).toFixed(2)}%`);
  }
  // Top-right corner arc (from right to top)
  for (let i = 0; i <= steps; i++) {
    const a = 0 - (Math.PI / 2) * (i / steps);
    pts.push(`${(r - crx + crx * Math.cos(a)).toFixed(2)}% ${(t + cry + cry * Math.sin(a)).toFixed(2)}%`);
  }
  pts.push(pts[0]);

  return `polygon(evenodd, ${outer}, ${pts.join(', ')})`;
}

export default function LaptopReveal() {
  const containerRef = useRef(null);
  const stageRef = useRef(null);
  const whiteBackdropRef = useRef(null);
  const deviceGroupRef = useRef(null);
  const deviceImgRef = useRef(null);
  const revealRef = useRef(null);
  const contentRef = useRef(null);
  const scrollIndicatorRef = useRef(null);

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = (e) => setReducedMotion(e.matches);
    mqMotion.addEventListener('change', onMotionChange);

    const mqMobile = window.matchMedia('(max-width: 767px)');
    const onMobileChange = (e) => setIsMobile(e.matches);
    mqMobile.addEventListener('change', onMobileChange);

    return () => {
      mqMotion.removeEventListener('change', onMotionChange);
      mqMobile.removeEventListener('change', onMobileChange);
    };
  }, []);

  const device = isMobile ? DEVICE_CONFIGS.mobile : DEVICE_CONFIGS.desktop;
  const originX = (device.mask.left + device.mask.right) / 2;
  const originY = (device.mask.top + device.mask.bottom) / 2;

  useLayoutEffect(() => {
    if (reducedMotion) return;

    const container = containerRef.current;
    const stage = stageRef.current;
    const whiteBackdrop = whiteBackdropRef.current;
    const deviceGroup = deviceGroupRef.current;
    const deviceImg = deviceImgRef.current;
    const reveal = revealRef.current;
    const content = contentRef.current;
    const scrollIndicator = scrollIndicatorRef.current;

    if (!container || !stage || !whiteBackdrop || !deviceGroup || !deviceImg || !reveal || !content) {
      return;
    }

    let ctx;
    let resizeTimer;

    const computeMetrics = () => {
      const stageRect = stage.getBoundingClientRect();
      const imgRect = deviceImg.getBoundingClientRect();
      const { mask } = device;

      const screenLeftPx = imgRect.left - stageRect.left + (imgRect.width * mask.left) / 100;
      const screenRightPx = imgRect.left - stageRect.left + (imgRect.width * mask.right) / 100;
      const screenTopPx = imgRect.top - stageRect.top + (imgRect.height * mask.top) / 100;
      const screenBottomPx = imgRect.top - stageRect.top + (imgRect.height * mask.bottom) / 100;

      const l = (screenLeftPx / stageRect.width) * 100;
      const r = (screenRightPx / stageRect.width) * 100;
      const t = (screenTopPx / stageRect.height) * 100;
      const b = (screenBottomPx / stageRect.height) * 100;

      const cx = (l + r) / 2;
      const cy = (t + b) / 2;

      const screenW = screenRightPx - screenLeftPx;
      const screenH = screenBottomPx - screenTopPx;

      // Scale original Hero so it fits completely inside the device screen
      const contentW = content.offsetWidth || stageRect.width;
      const contentH = content.offsetHeight || stageRect.height;
      const fitScale = Math.min((screenW * 0.92) / contentW, (screenH * 0.9) / contentH);

      // Offset in px from stage center to screen center
      const offsetX = (cx - 50) * (stageRect.width / 100);
      const offsetY = (cy - 50) * (stageRect.height / 100);

      // Scale factor needed for the device screen (including rounded corners) to completely clear the viewport
      const zoomScale = Math.max(stageRect.width / screenW, stageRect.height / screenH) * 1.45;

      // Base corner radius in stage % (for rounded mobile screen)
      const baseCornerPx = mask.cornerRadiusPx
        ? (imgRect.width * mask.cornerRadiusPx) / mask.imgWidth
        : 0;
      const baseRxPct = (baseCornerPx / stageRect.width) * 100;
      const baseRyPct = (baseCornerPx / stageRect.height) * 100;

      return { l, r, t, b, cx, cy, fitScale, offsetX, offsetY, zoomScale, baseCornerPx, baseRxPct, baseRyPct };
    };

    const buildTimeline = () => {
      if (ctx) ctx.revert();

      gsap.set([deviceGroup, content], { clearProps: 'transform,opacity' });
      const { l, r, t, b, cx, cy, fitScale, offsetX, offsetY, zoomScale, baseCornerPx, baseRxPct, baseRyPct } = computeMetrics();

      const setScreenWindow = (scaleFactor) => {
        const rawL = cx + (l - cx) * scaleFactor;
        const rawR = cx + (r - cx) * scaleFactor;
        const rawT = cy + (t - cy) * scaleFactor;
        const rawB = cy + (b - cy) * scaleFactor;

        if (baseCornerPx > 0) {
          // Tiny 0.15% bleed stays inside the 6px black bezel while scaling naturally with the phone
          const bleedX = 0.15 * scaleFactor;
          const bleedY = 0.08 * scaleFactor;
          const bL = rawL - bleedX;
          const bR = rawR + bleedX;
          const bT = rawT - bleedY;
          const bB = rawB + bleedY;

          const curRadiusPx = baseCornerPx * 0.94 * scaleFactor;
          reveal.style.clipPath = `inset(${bT}% ${100 - bR}% ${100 - bB}% ${bL}% round ${curRadiusPx}px)`;
          whiteBackdrop.style.clipPath = buildRoundedHolePolygon(
            bL,
            bT,
            bR,
            bB,
            baseRxPct * 0.94 * scaleFactor,
            baseRyPct * 0.94 * scaleFactor
          );
        } else {
          const curL = clamp(rawL, 0, 100);
          const curR = clamp(rawR, 0, 100);
          const curT = clamp(rawT, 0, 100);
          const curB = clamp(rawB, 0, 100);
          reveal.style.clipPath = `polygon(${curL}% ${curT}%, ${curR}% ${curT}%, ${curR}% ${curB}%, ${curL}% ${curB}%)`;
          whiteBackdrop.style.clipPath = `polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, ${curL}% ${curT}%, ${curL}% ${curB}%, ${curR}% ${curB}%, ${curR}% ${curT}%, ${curL}% ${curT}%)`;
        }
      };

      ctx = gsap.context(() => {
        // STAGE 1: Rest — Hero + live ParticleBackground visible inside the device screen
        const state = { zoom: 1 };
        setScreenWindow(1);
        gsap.set(reveal, { visibility: 'visible' });
        gsap.set(whiteBackdrop, { opacity: 1 });
        gsap.set(content, {
          x: offsetX,
          y: offsetY,
          scale: fitScale,
          opacity: 1,
        });
        gsap.set(deviceGroup, {
          scale: 1,
          opacity: 1,
          transformOrigin: `${originX}% ${originY}%`,
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: container,
            start: 'top top',
            end: '+=280%',
            scrub: 0.65,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        // 0% -> 12%: Scroll indicator fades out
        tl.to(
          scrollIndicator,
          {
            opacity: 0,
            y: -14,
            duration: 0.12,
            ease: 'power2.in',
          },
          0
        );

        // 8% -> 88%: Zoom into the device screen until the Hero & site become 100% full screen
        tl.to(
          state,
          {
            zoom: zoomScale,
            duration: 0.8,
            ease: 'power2.inOut',
            onUpdate: () => {
              gsap.set(deviceGroup, { scale: state.zoom });
              setScreenWindow(state.zoom);
            },
          },
          0.08
        );

        tl.to(
          content,
          {
            x: 0,
            y: 0,
            scale: 1,
            duration: 0.8,
            ease: 'power2.inOut',
          },
          0.08
        );

        // Fade out device bezels and white backdrop once the window fills the viewport
        tl.to(
          [deviceGroup, whiteBackdrop],
          {
            opacity: 0,
            duration: 0.2,
            ease: 'power1.out',
          },
          0.72
        );
      }, container);
    };

    const init = () => {
      requestAnimationFrame(() => {
        requestAnimationFrame(buildTimeline);
      });
    };

    if (deviceImg.complete && deviceImg.naturalWidth > 0) {
      init();
    } else {
      deviceImg.addEventListener('load', init, { once: true });
    }

    let lastWidth = window.innerWidth;
    const handleResize = () => {
      // Ignore height-only resizes caused by mobile browser address bar showing/hiding
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;

      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        buildTimeline();
        ScrollTrigger.refresh();
      }, 150);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
      deviceImg.removeEventListener('load', init);
      if (ctx) ctx.revert();
    };
  }, [reducedMotion, isMobile, device, originX, originY]);

  if (reducedMotion) {
    return <Hero />;
  }

  return (
    <section
      ref={containerRef}
      id="home"
      className="laptop-reveal-container relative z-10"
    >
      <div
        ref={stageRef}
        className="laptop-stage relative flex h-screen w-full items-center justify-center overflow-hidden"
      >
        {/* White backdrop with an inverse cutout at the device screen so the global
            z-0 ParticleBackground shines through seamlessly */}
        <div
          ref={whiteBackdropRef}
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background: '#fafafa',
            willChange: 'clip-path, opacity',
          }}
        >
          <WhiteStageField active={!reducedMotion} />
        </div>

        {/* Reveal layer — original Hero sitting transparently on the global ParticleBackground */}
        <div
          ref={revealRef}
          className="absolute inset-0 z-10 flex items-center justify-center"
          style={{
            clipPath: 'polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)',
            visibility: 'hidden',
            willChange: 'clip-path',
          }}
        >
          <div
            ref={contentRef}
            className="w-full"
            style={{ willChange: 'transform, opacity' }}
          >
            <Hero sectionId={undefined} />
          </div>
        </div>

        {/* Device foreground group — ASUS TUF F15 on desktop, POCO X8 Pro on mobile */}
        <div
          ref={deviceGroupRef}
          className={`pointer-events-none relative z-20 ${device.aspectClass} select-none`}
          style={{
            width: device.widthStyle,
            willChange: 'transform, opacity',
          }}
        >
          <img
            ref={deviceImgRef}
            key={device.image}
            src={`${import.meta.env.BASE_URL}${device.image}`}
            alt={device.alt}
            className="relative z-10 h-full w-full object-contain"
            draggable={false}
          />
        </div>

        {/* Minimal scroll indicator */}
        <div
          ref={scrollIndicatorRef}
          className="pointer-events-none absolute bottom-8 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-2.5"
        >
          <span
            className="text-[10px] font-semibold uppercase tracking-[0.35em]"
            style={{ color: '#777777' }}
          >
            Scroll to explore
          </span>
          <div className="flex flex-col items-center gap-1">
            <div
              className="h-6 w-[1.5px] rounded-full"
              style={{
                background: 'linear-gradient(to bottom, transparent, #999999)',
              }}
            />
            <ArrowDown size={14} style={{ color: '#777777' }} className="animate-bounce" />
          </div>
        </div>
      </div>
    </section>
  );
}
