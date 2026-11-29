import { useLayoutEffect, useRef, useCallback } from 'react';
import Lenis from 'lenis';
import { useLenis } from '../../context/SmoothScrollContext.jsx';
import './ScrollStack.css';

export const ScrollStackItem = ({ children, itemClassName = '' }) => (
  <div className={`scroll-stack-card ${itemClassName}`.trim()}>{children}</div>
);

const ScrollStack = ({
  children,
  className = '',
  itemDistance = 100,
  itemScale = 0.03,
  itemStackDistance = 30,
  stackPosition = '20%',
  scaleEndPosition = '10%',
  baseScale = 0.85,
  scaleDuration = 0.5,
  rotationAmount = 0,
  blurAmount = 0,
  useWindowScroll = false,
  onStackComplete
}) => {
  const scrollerRef = useRef(null);
  const stackCompletedRef = useRef(false);
  const animationFrameRef = useRef(null);
  const localLenisRef = useRef(null);
  const cardsRef = useRef([]);
  const lastTransformsRef = useRef(new Map());
  const metricsRef = useRef({
    cardTops: [],
    endElementTop: 0,
    containerHeight: 0,
  });

  const { lenis: globalLenis } = useLenis();

  const calculateProgress = useCallback((scrollTop, start, end) => {
    if (scrollTop < start) return 0;
    if (scrollTop > end) return 1;
    if (end === start) return 1;
    return (scrollTop - start) / (end - start);
  }, []);

  const parsePercentage = useCallback((value, containerHeight) => {
    if (typeof value === 'string' && value.includes('%')) {
      return (parseFloat(value) / 100) * containerHeight;
    }
    return parseFloat(value);
  }, []);

  const getElementOffset = useCallback(
    (element) => {
      if (!element) return 0;
      if (useWindowScroll) {
        let top = 0;
        let el = element;
        while (el) {
          top += el.offsetTop;
          el = el.offsetParent;
        }
        return top;
      }
      return element.offsetTop;
    },
    [useWindowScroll],
  );

  const measureLayout = useCallback(() => {
    const scroller = scrollerRef.current;
    const cards = cardsRef.current;
    if (!cards.length) return;

    const endElement =
      scroller?.querySelector('.scroll-stack-end') ||
      (useWindowScroll ? document.querySelector('.scroll-stack-end') : null);

    metricsRef.current = {
      cardTops: cards.map((card) => getElementOffset(card)),
      endElementTop: endElement ? getElementOffset(endElement) : 0,
      containerHeight: useWindowScroll
        ? window.innerHeight
        : scroller?.clientHeight || window.innerHeight,
    };
  }, [getElementOffset, useWindowScroll]);

  const updateCardTransforms = useCallback(
    (explicitScrollTop) => {
      const cards = cardsRef.current;
      if (!cards.length) return;

      const { cardTops, endElementTop, containerHeight } = metricsRef.current;
      if (!cardTops.length || !containerHeight) return;

      const scrollTop =
        typeof explicitScrollTop === 'number'
          ? explicitScrollTop
          : useWindowScroll
            ? window.scrollY || document.documentElement.scrollTop
            : scrollerRef.current?.scrollTop || 0;

      const stackPositionPx = parsePercentage(stackPosition, containerHeight);
      const scaleEndPositionPx = parsePercentage(scaleEndPosition, containerHeight);
      const pinEnd = endElementTop - containerHeight / 2;

      let topCardIndex = 0;
      if (blurAmount > 0) {
        for (let j = 0; j < cardTops.length; j++) {
          const jTriggerStart = cardTops[j] - stackPositionPx - itemStackDistance * j;
          if (scrollTop >= jTriggerStart) {
            topCardIndex = j;
          }
        }
      }

      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        if (!card) continue;

        const cardTop = cardTops[i];
        const triggerStart = cardTop - stackPositionPx - itemStackDistance * i;
        const triggerEnd = cardTop - scaleEndPositionPx;
        const pinStart = triggerStart;

        const scaleProgress = calculateProgress(scrollTop, triggerStart, triggerEnd);
        const targetScale = baseScale + i * itemScale;
        const scale = 1 - scaleProgress * (1 - targetScale);
        const rotation = rotationAmount ? i * rotationAmount * scaleProgress : 0;

        let blur = 0;
        if (blurAmount > 0 && i < topCardIndex) {
          blur = Math.max(0, (topCardIndex - i) * blurAmount);
        }

        let translateY = 0;
        if (scrollTop >= pinStart && scrollTop <= pinEnd) {
          translateY = scrollTop - cardTop + stackPositionPx + itemStackDistance * i;
        } else if (scrollTop > pinEnd) {
          translateY = pinEnd - cardTop + stackPositionPx + itemStackDistance * i;
        }

        const newTransform = {
          translateY: Math.round(translateY * 100) / 100,
          scale: Math.round(scale * 1000) / 1000,
          rotation: Math.round(rotation * 100) / 100,
          blur: Math.round(blur * 100) / 100,
        };

        const lastTransform = lastTransformsRef.current.get(i);
        const hasChanged =
          !lastTransform ||
          Math.abs(lastTransform.translateY - newTransform.translateY) > 0.1 ||
          Math.abs(lastTransform.scale - newTransform.scale) > 0.001 ||
          Math.abs(lastTransform.rotation - newTransform.rotation) > 0.1 ||
          Math.abs(lastTransform.blur - newTransform.blur) > 0.1;

        if (hasChanged) {
          const transform =
            newTransform.rotation !== 0
              ? `translate3d(0, ${newTransform.translateY}px, 0) scale(${newTransform.scale}) rotate(${newTransform.rotation}deg)`
              : `translate3d(0, ${newTransform.translateY}px, 0) scale(${newTransform.scale})`;

          card.style.transform = transform;
          if (blurAmount > 0) {
            card.style.filter = newTransform.blur > 0 ? `blur(${newTransform.blur}px)` : '';
          }

          lastTransformsRef.current.set(i, newTransform);
        }

        if (i === cards.length - 1) {
          const isInView = scrollTop >= pinStart && scrollTop <= pinEnd;
          if (isInView && !stackCompletedRef.current) {
            stackCompletedRef.current = true;
            onStackComplete?.();
          } else if (!isInView && stackCompletedRef.current) {
            stackCompletedRef.current = false;
          }
        }
      }
    },
    [
      itemScale,
      itemStackDistance,
      stackPosition,
      scaleEndPosition,
      baseScale,
      rotationAmount,
      blurAmount,
      useWindowScroll,
      onStackComplete,
      calculateProgress,
      parsePercentage,
    ],
  );

  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    const cards = Array.from(
      scroller
        ? scroller.querySelectorAll('.scroll-stack-card')
        : useWindowScroll
          ? document.querySelectorAll('.scroll-stack-card')
          : [],
    );

    cardsRef.current = cards;
    const transformsCache = lastTransformsRef.current;

    cards.forEach((card, i) => {
      if (i < cards.length - 1) {
        card.style.marginBottom = `${itemDistance}px`;
      } else {
        card.style.marginBottom = '0px';
      }
      card.style.willChange = blurAmount > 0 ? 'transform, filter' : 'transform';
      card.style.transformOrigin = 'top center';
      card.style.backfaceVisibility = 'hidden';
      card.style.transform = 'translate3d(0, 0, 0)';
    });

    measureLayout();

    const handleResize = () => {
      measureLayout();
      updateCardTransforms();
    };

    let resizeObserver;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(handleResize);
      if (scroller) resizeObserver.observe(scroller);
      if (useWindowScroll) resizeObserver.observe(document.documentElement);
    }
    window.addEventListener('resize', handleResize, { passive: true });

    let unsubscribeLenis = null;
    let scrollTarget = null;
    const onNativeScroll = () => updateCardTransforms();

    if (useWindowScroll) {
      if (globalLenis) {
        globalLenis.resize();
        unsubscribeLenis = globalLenis.on('scroll', (instance) => {
          updateCardTransforms(instance.scroll);
        });
        updateCardTransforms(globalLenis.scroll);
      } else {
        scrollTarget = window;
        scrollTarget.addEventListener('scroll', onNativeScroll, { passive: true });
        updateCardTransforms();
      }
    } else if (scroller) {
      const lenis = new Lenis({
        wrapper: scroller,
        content: scroller.querySelector('.scroll-stack-inner'),
        lerp: 0.085,
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 1,
        overscroll: false,
      });

      unsubscribeLenis = lenis.on('scroll', (instance) => {
        updateCardTransforms(instance.scroll);
      });

      const raf = (time) => {
        lenis.raf(time);
        animationFrameRef.current = requestAnimationFrame(raf);
      };
      animationFrameRef.current = requestAnimationFrame(raf);
      localLenisRef.current = lenis;
      updateCardTransforms(0);
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (unsubscribeLenis) {
        unsubscribeLenis();
      }
      if (localLenisRef.current) {
        localLenisRef.current.destroy();
        localLenisRef.current = null;
      }
      if (scrollTarget) {
        scrollTarget.removeEventListener('scroll', onNativeScroll);
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      window.removeEventListener('resize', handleResize);
      stackCompletedRef.current = false;
      cardsRef.current = [];
      transformsCache.clear();
    };
  }, [
    itemDistance,
    itemScale,
    itemStackDistance,
    stackPosition,
    scaleEndPosition,
    baseScale,
    scaleDuration,
    rotationAmount,
    blurAmount,
    useWindowScroll,
    onStackComplete,
    globalLenis,
    measureLayout,
    updateCardTransforms,
  ]);

  return (
    <div
      className={`scroll-stack-scroller ${useWindowScroll ? 'window-scroll' : 'internal-scroll'} ${className}`.trim()}
      ref={scrollerRef}
    >
      <div className="scroll-stack-inner">
        {children}
        {/* Spacer so the last pin can release cleanly */}
        <div className="scroll-stack-end" />
      </div>
    </div>
  );
};

export default ScrollStack;
