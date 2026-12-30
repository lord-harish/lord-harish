import { Children, cloneElement, isValidElement, useLayoutEffect, useRef } from 'react';
import { useLenis } from '../../context/SmoothScrollContext.jsx';
import './ScrollStack.css';

export const ScrollStackItem = ({ children, itemClassName = '', style }) => (
  <div className={`scroll-stack-card ${itemClassName}`.trim()} style={style}>
    {children}
  </div>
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
  useWindowScroll = false,
}) => {
  const scrollerRef = useRef(null);
  const cardsRef = useRef([]);
  const { lenis: globalLenis } = useLenis();

  const childArray = Children.toArray(children);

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

    if (!cards.length) return;

    // On touch/mobile devices, pure CSS position: sticky runs on the compositor thread
    // at 60/120fps with zero jitter. On desktop, apply subtle scale on scroll via rAF.
    const isTouchOrMobile =
      window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches;

    if (isTouchOrMobile) {
      cards.forEach((card) => {
        card.style.transform = '';
      });
      return;
    }

    const parsePct = (val, h) =>
      typeof val === 'string' && val.includes('%') ? (parseFloat(val) / 100) * h : parseFloat(val);

    let cardTops = [];
    let rafId = 0;

    const measure = () => {
      cardTops = cards.map((card) => {
        let top = 0;
        let el = card;
        while (el) {
          top += el.offsetTop;
          el = el.offsetParent;
        }
        return top;
      });
    };

    const updateScales = (scrollTop) => {
      const h = window.innerHeight;
      const stackPx = parsePct(stackPosition, h);
      const endPx = parsePct(scaleEndPosition, h);

      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        const cardTop = cardTops[i];
        if (cardTop === undefined) continue;

        const start = cardTop - stackPx - itemStackDistance * i;
        const end = cardTop - endPx;
        const denom = end - start || 1;
        const progress = Math.min(Math.max((scrollTop - start) / denom, 0), 1);
        const targetScale = baseScale + i * itemScale;
        const scale = 1 - progress * (1 - targetScale);

        card.style.transform = `scale(${scale.toFixed(4)})`;
      }
    };

    measure();
    updateScales(window.scrollY || 0);

    let lastWidth = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      measure();
      updateScales(window.scrollY || 0);
    };
    window.addEventListener('resize', onResize, { passive: true });

    let unsubscribeLenis = null;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => updateScales(window.scrollY || 0));
    };

    if (globalLenis && useWindowScroll) {
      unsubscribeLenis = globalLenis.on('scroll', (instance) => {
        updateScales(instance.scroll);
      });
    } else {
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      if (unsubscribeLenis) unsubscribeLenis();
      cards.forEach((card) => {
        card.style.transform = '';
      });
    };
  }, [
    childArray.length,
    itemDistance,
    itemScale,
    itemStackDistance,
    stackPosition,
    scaleEndPosition,
    baseScale,
    useWindowScroll,
    globalLenis,
  ]);

  return (
    <div
      className={`scroll-stack-scroller ${useWindowScroll ? 'window-scroll' : 'internal-scroll'} ${className}`.trim()}
      ref={scrollerRef}
    >
      <div className="scroll-stack-inner">
        {childArray.map((child, i) => {
          const stickyTop = `calc(${stackPosition} + ${i * Math.min(itemStackDistance, 20)}px)`;
          const marginBottom = i < childArray.length - 1 ? `${Math.min(itemDistance, 48)}px` : '0px';

          if (isValidElement(child)) {
            return cloneElement(child, {
              style: {
                ...child.props.style,
                position: 'sticky',
                top: stickyTop,
                marginBottom,
                zIndex: i + 1,
              },
            });
          }
          return child;
        })}
        <div className="scroll-stack-end" />
      </div>
    </div>
  );
};

export default ScrollStack;
