import { useEffect, useState } from 'react';

export default function useScrollDirection() {
  const [state, setState] = useState({
    scrollDirection: 'up',
    isScrolled: false,
    isPastThreshold: false,
  });

  useEffect(() => {
    let lastScrollY = window.scrollY;
    let ticking = false;

    const updateDirection = () => {
      const currentScrollY = window.scrollY;
      const nextIsScrolled = currentScrollY > 50;
      const nextIsPastThreshold = currentScrollY > 200;

      let nextDirection;
      if (Math.abs(currentScrollY - lastScrollY) > 5) {
        nextDirection = currentScrollY > lastScrollY ? 'down' : 'up';
        lastScrollY = currentScrollY;
      }

      setState((prev) => {
        const dir = nextDirection ?? prev.scrollDirection;
        if (
          prev.scrollDirection === dir &&
          prev.isScrolled === nextIsScrolled &&
          prev.isPastThreshold === nextIsPastThreshold
        ) {
          return prev;
        }
        return {
          scrollDirection: dir,
          isScrolled: nextIsScrolled,
          isPastThreshold: nextIsPastThreshold,
        };
      });

      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateDirection);
        ticking = true;
      }
    };

    updateDirection();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return state;
}
