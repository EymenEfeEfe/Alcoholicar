import React, { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'motion/react';
import { useReduced } from './Experience.tsx';
import { glowAt } from './PointerGlow.tsx';

/**
 * Segmented control with a "liquid glass" thumb.
 *
 * The thumb's two edges travel on different springs: the leading edge is
 * quick, the trailing edge follows, so the glass stretches toward the new
 * option and settles back into shape, with a small vertical squash while it
 * moves. With prefers-reduced-motion the thumb jumps without animation.
 */

export type SegmentOption<T extends string> = { value: T; label: React.ReactNode; title?: string; activeClassName?: string };

const FAST = { type: 'spring', stiffness: 520, damping: 38, mass: 0.8 } as const;
const SLOW = { type: 'spring', stiffness: 230, damping: 30, mass: 0.9 } as const;

export default function Segmented<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = 'md',
  fill = false,
  shape = 'pill',
  className = '',
  activeClassName = 'text-ink',
  glow = false,
}: {
  options: SegmentOption<T>[];
  /** May be a value outside `options`; then no option is shown as selected. */
  value: string;
  onChange: (value: T) => void;
  ariaLabel?: string;
  size?: 'sm' | 'md';
  fill?: boolean;
  shape?: 'pill' | 'rounded';
  className?: string;
  activeClassName?: string;
  /** Gather the pointer light around the chosen option. */
  glow?: boolean;
}) {
  const reduce = useReduced();
  const trackRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const left = useMotionValue(0);
  const right = useMotionValue(0);
  const squash = useMotionValue(1);
  const width = useTransform(() => Math.max(0, right.get() - left.get()));
  const placed = useRef(false);
  const lastIndex = useRef(-1);

  const found = options.findIndex((o) => o.value === value);
  const index = Math.max(0, found);

  const place = useCallback(
    (animated: boolean) => {
      const el = itemRefs.current[index];
      if (!el) return;
      const l = el.offsetLeft;
      const r = el.offsetLeft + el.offsetWidth;
      if (!animated || reduce || !placed.current) {
        left.set(l);
        right.set(r);
        placed.current = true;
        lastIndex.current = index;
        return;
      }
      const movingRight = index > lastIndex.current;
      lastIndex.current = index;
      animate(left, l, movingRight ? SLOW : FAST);
      animate(right, r, movingRight ? FAST : SLOW);
      animate(squash, [1, 0.88, 1], { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] });
    },
    [index, reduce, left, right, squash]
  );

  // First paint: put the thumb in place without animating.
  useLayoutEffect(() => {
    place(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    place(true);
  }, [place]);

  // Labels change with the language and the layout changes with the screen.
  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => place(false));
    ro.observe(track);
    return () => ro.disconnect();
  }, [place]);

  const pad = size === 'sm' ? 'px-2.5 py-1 text-[12px]' : 'px-4 py-2 text-[13px]';
  const round = shape === 'pill' ? 'rounded-full' : 'rounded-[14px]';
  const thumbRound = shape === 'pill' ? 'rounded-full' : 'rounded-[10px]';

  return (
    <div
      ref={trackRef}
      role="group"
      aria-label={ariaLabel}
      className={`relative ${fill ? 'flex w-full' : 'inline-flex'} p-1 ${round} bg-white/[0.05] border border-white/[0.06] ${className}`}
    >
      <motion.span
        aria-hidden="true"
        className={`liquid-glass absolute top-1 bottom-1 ${thumbRound}`}
        style={{ left, width, scaleY: squash, opacity: found < 0 ? 0 : 1 }}
      />
      {options.map((o, i) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            type="button"
            title={o.title}
            aria-pressed={active}
            onClick={(e) => {
              if (glow) glowAt(e.currentTarget);
              onChange(o.value);
            }}
            className={`relative z-10 ${fill ? 'flex-1' : ''} ${pad} ${thumbRound} font-medium tabular-nums transition-colors duration-300 ${
              active ? o.activeClassName ?? activeClassName : 'text-ink-2 hover:text-ink'
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
