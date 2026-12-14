import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';

/**
 * Pieces of the chaptered "edition" page: an intro counter, a kinetic
 * headline, a ticker, a giant number that shrinks into a statement, a
 * horizontal rail driven by vertical scroll, a chapter rail and a giant
 * wordmark. All of them fall back to static layouts with reduced motion.
 */

const EASE = [0.22, 1, 0.36, 1] as const;
const CURTAIN = [0.76, 0, 0.24, 1] as const;

/** Time the intro takes before the page underneath starts moving. */
export const INTRO_DELAY = 1.35;

/* ------------------------------------------------------------------ */
/* Intro: counts 0.00 → 0.05, then lifts like a curtain                 */
/* ------------------------------------------------------------------ */

export function Preloader({ label }: { label: string }) {
  const reduce = useReducedMotion();
  const [done, setDone] = useState<boolean>(!!reduce);
  const [v, setV] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    const c = animate(0, 0.05, {
      duration: 1.05,
      ease: [0.33, 1, 0.68, 1],
      onUpdate: setV,
      onComplete: () => setTimeout(() => setDone(true), 220),
    });
    return () => {
      c.stop();
      root.style.overflow = '';
    };
  }, [reduce]);

  useEffect(() => {
    if (done) document.documentElement.style.overflow = '';
  }, [done]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          key="intro"
          aria-hidden="true"
          initial={{ clipPath: 'inset(0 0 0% 0)' }}
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.8, ease: CURTAIN }}
          className="fixed inset-0 z-[100] bg-black flex flex-col justify-between px-6 sm:px-10 lg:px-16 py-8"
        >
          <div className="font-display text-[17px] font-semibold tracking-[-0.02em] text-ink">
            Alcoholi<span className="text-accent">Car</span>
          </div>
          <div>
            <div className="text-[13px] text-ink-2">{label}</div>
            <div
              className={`font-display font-semibold tabular-nums leading-[0.85] tracking-[-0.06em] text-[clamp(6rem,24vw,22rem)] ${
                v >= 0.0499 ? 'text-accent' : 'text-ink'
              }`}
            >
              {v.toFixed(2)}
              <span className="text-[0.22em] tracking-normal font-medium text-ink-2 ml-3">%</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/* Kinetic headline: each word rises out of a mask                      */
/* ------------------------------------------------------------------ */

export function KineticTitle({
  text,
  className = '',
  delay = 0,
  as: Tag = 'h1',
}: {
  text: string;
  className?: string;
  delay?: number;
  as?: 'h1' | 'h2';
}) {
  const reduce = useReducedMotion();
  const words = text.split(' ');
  return (
    <Tag className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true" className="inline-block overflow-hidden align-bottom pb-[0.1em] -mb-[0.1em]">
          <motion.span
            className="inline-block"
            initial={reduce ? false : { y: '110%' }}
            animate={{ y: '0%' }}
            transition={{ duration: 0.8, delay: delay + i * 0.06, ease: EASE }}
          >
            {w}
          </motion.span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  );
}

/* ------------------------------------------------------------------ */
/* Ticker of the test scenarios                                          */
/* ------------------------------------------------------------------ */

export function Marquee({ items }: { items: { label: string; alarm?: boolean }[] }) {
  const row = (
    <div className="flex shrink-0 items-center gap-12 pr-12">
      {items.map((it, i) => (
        <span key={i} className={`whitespace-nowrap font-display text-[clamp(1.5rem,3vw,2.5rem)] font-semibold tracking-[-0.02em] tabular-nums ${it.alarm ? 'text-accent' : 'text-ink'}`}>
          {it.label}
        </span>
      ))}
    </div>
  );
  return (
    <div className="relative overflow-hidden border-y border-white/[0.08] py-6 group" aria-hidden="true">
      <div className="marquee-track flex w-max group-hover:[animation-play-state:paused]">
        {row}
        {row}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The limit: a screen-filling 0.05% that shrinks into a statement       */
/* ------------------------------------------------------------------ */

export function LimitScene({ value, caption, title, children }: { value: string; caption: string; title: string; children?: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const scale = useTransform(scrollYProgress, [0, 0.55], [1, 0.3]);
  const y = useTransform(scrollYProgress, [0, 0.55], ['0%', '-28%']);
  const color = useTransform(scrollYProgress, [0.35, 0.55], ['#f5f5f7', '#d63a33']);
  const textOpacity = useTransform(scrollYProgress, [0.45, 0.7], [0, 1]);
  const textY = useTransform(scrollYProgress, [0.45, 0.7], [40, 0]);

  if (reduce) {
    return (
      <div className="py-24">
        <div className="font-display font-semibold tabular-nums tracking-[-0.06em] text-accent text-[clamp(5rem,18vw,14rem)] leading-none">{value}</div>
        <div className="mt-3 text-[15px] text-ink-2">{caption}</div>
        <h2 className="mt-10 font-display font-semibold text-[clamp(2.25rem,5vw,4.5rem)] leading-[1.04] tracking-[-0.035em] max-w-[18ch]">{title}</h2>
        {children}
      </div>
    );
  }

  return (
    <div ref={ref} className="relative h-[240svh]">
      <div className="sticky top-[52px] h-[calc(100svh-52px)] flex flex-col items-center justify-center overflow-hidden">
        <motion.div
          style={{ scale, y, color }}
          className="font-display font-semibold tabular-nums tracking-[-0.065em] leading-none text-[clamp(5rem,20vw,22rem)] will-change-transform"
        >
          {value}
        </motion.div>
        <motion.div style={{ opacity: textOpacity, y: textY }} className="absolute inset-x-0 bottom-[12%] px-6 text-center">
          <div className="text-[15px] text-ink-2">{caption}</div>
          <h2 className="mt-4 mx-auto font-display font-semibold text-[clamp(2rem,4.6vw,4.25rem)] leading-[1.04] tracking-[-0.035em] max-w-[18ch]">{title}</h2>
        </motion.div>
      </div>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Horizontal rail: vertical scroll moves the panels sideways            */
/* ------------------------------------------------------------------ */

export function HorizontalRail({ intro, items }: { intro: React.ReactNode; items: { title: string; desc: string; tag: string }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [distance, setDistance] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0.05, 0.95], [0, -distance]);

  useLayoutEffect(() => {
    const measure = () => {
      const el = trackRef.current;
      if (!el) return;
      setDistance(Math.max(0, el.scrollWidth - window.innerWidth + 48));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [items.length]);

  const panels = items.map((it, i) => (
    <article
      key={i}
      className="shrink-0 w-[80vw] sm:w-[46vw] lg:w-[30vw] min-h-[46svh] rounded-[28px] bg-[#111113] border border-white/[0.06] p-7 sm:p-9 flex flex-col"
    >
      <h3 className="font-display font-semibold text-[clamp(1.5rem,2.2vw,2.1rem)] leading-[1.1] tracking-[-0.025em] text-ink">{it.title}</h3>
      <p className="mt-5 text-[16px] leading-relaxed text-ink-2 flex-1">{it.desc}</p>
      <p className="mt-8 text-[13px] text-ink-2">{it.tag}</p>
    </article>
  ));

  if (reduce) {
    return (
      <div>
        {intro}
        <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{panels}</div>
      </div>
    );
  }

  return (
    <div ref={ref} style={{ height: `${Math.max(200, items.length * 55)}svh` }} className="relative">
      <div className="sticky top-[52px] h-[calc(100svh-52px)] flex flex-col justify-center overflow-hidden">
        {intro}
        <motion.div ref={trackRef} style={{ x }} className="mt-10 flex gap-5 pl-6 sm:pl-10 lg:pl-16 w-max will-change-transform">
          {panels}
        </motion.div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chapter rail on the left edge of wide screens                          */
/* ------------------------------------------------------------------ */

export function ChapterRail({ chapters, active }: { chapters: { id: string; label: string }[]; active: string }) {
  return (
    <nav
      aria-label="Chapters"
      className={`hidden xl:flex fixed left-5 top-1/2 -translate-y-1/2 z-40 flex-col gap-3 transition-opacity duration-500 ${
        active === 'features' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {chapters.map((c, i) => {
        const on = c.id === active;
        return (
          <a key={c.id} href={`#${c.id}`} className="group flex items-center gap-2.5" aria-current={on ? 'true' : undefined} title={c.label}>
            <span className={`font-display text-[11px] tabular-nums transition-colors duration-300 ${on ? 'text-ink' : 'text-ink-2 group-hover:text-ink'}`}>
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className={`h-px transition-all duration-500 ${on ? 'w-8 bg-accent' : 'w-3 bg-white/25 group-hover:w-5'}`} />
          </a>
        );
      })}
    </nav>
  );
}

/** Chapter number above a section title. */
export function ChapterMark({ n }: { n: number }) {
  return <div className="font-display text-[15px] font-medium text-ink-2 tabular-nums">{String(n).padStart(2, '0')}</div>;
}

/* ------------------------------------------------------------------ */
/* Giant wordmark at the end of the page                                  */
/* ------------------------------------------------------------------ */

export function GiantWordmark() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const letters = 'AlcoholiCar'.split('');
  return (
    <div ref={ref} aria-label="AlcoholiCar" className="font-display font-semibold tracking-[-0.06em] leading-[0.8] text-[min(17.5vw,20rem)] select-none whitespace-nowrap">
      {letters.map((ch, i) => (
        <span key={i} aria-hidden="true" className="inline-block overflow-hidden align-bottom">
          <motion.span
            className={`inline-block ${i >= 8 ? 'text-accent' : 'text-ink'}`}
            initial={reduce ? false : { y: '100%' }}
            animate={reduce || inView ? { y: '0%' } : undefined}
            transition={{ duration: 0.8, delay: i * 0.045, ease: EASE }}
          >
            {ch}
          </motion.span>
        </span>
      ))}
    </div>
  );
}
