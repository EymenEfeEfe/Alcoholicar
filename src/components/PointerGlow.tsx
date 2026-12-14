import { useEffect, useRef } from 'react';
import { useReduced } from './Experience.tsx';

/**
 * A faint light that follows the mouse across the whole page, and a short,
 * brighter gathering of light around a control when it is used (see glowAt).
 * Off on touch screens and with reduced motion. Pointer updates go
 * straight to CSS variables once per frame, so React never re-renders on them.
 */

const EVENT = 'alcoholicar:glow';

/** Gather the light around a control for a moment, e.g. a chosen scenario or a started test. */
export function glowAt(el: Element | null) {
  if (!el || typeof window === 'undefined') return;
  const r = el.getBoundingClientRect();
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { x: r.left + r.width / 2, y: r.top + r.height / 2 } }));
}

export default function PointerGlow() {
  const ref = useRef<HTMLDivElement>(null);
  const focusRef = useRef<HTMLDivElement>(null);
  const reduced = useReduced();

  useEffect(() => {
    const el = ref.current;
    const focus = focusRef.current;
    if (!el || !focus) return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!fine.matches || reduced) {
      el.style.opacity = '0';
      return;
    }

    let frame = 0;
    let x = 0;
    let y = 0;
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        el.style.setProperty('--glow-x', `${x}px`);
        el.style.setProperty('--glow-y', `${y}px`);
        el.style.opacity = '1';
      });
    };
    const onLeave = () => {
      el.style.opacity = '0';
    };
    const onFocusGlow = (e: Event) => {
      const { x: fx, y: fy } = (e as CustomEvent<{ x: number; y: number }>).detail;
      focus.style.setProperty('--focus-x', `${fx}px`);
      focus.style.setProperty('--focus-y', `${fy}px`);
      focus.getAnimations().forEach((a) => a.cancel());
      focus.animate(
        [
          { opacity: 0, transform: 'scale(0.8)' },
          { opacity: 1, transform: 'scale(1)', offset: 0.35 },
          { opacity: 0, transform: 'scale(1.06)' }
        ],
        { duration: 700, easing: 'cubic-bezier(0.25, 0.1, 0.25, 1)' }
      );
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('blur', onLeave);
    window.addEventListener(EVENT, onFocusGlow);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
      window.removeEventListener(EVENT, onFocusGlow);
    };
  }, [reduced]);

  return (
    <>
      <div ref={ref} aria-hidden="true" className="pointer-glow" />
      <div ref={focusRef} aria-hidden="true" className="pointer-glow-focus" />
    </>
  );
}
