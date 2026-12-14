import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from 'motion/react';
import { scrollLock, useReduced } from './Experience.tsx';

/**
 * Pieces of the chaptered "edition" page: an intro counter, a kinetic
 * headline, a ticker that answers the scroll, a horizontal rail driven by
 * vertical scroll, a chapter rail and a giant wordmark. All of them fall back
 * to static layouts with reduced motion.
 */

export const EASE = [0.22, 1, 0.36, 1] as const;
export const CURTAIN = [0.76, 0, 0.24, 1] as const;

/** Time the intro takes before the page underneath starts moving. */
export const INTRO_DELAY = 1.35;

/* ------------------------------------------------------------------ */
/* Intro: counts 0.00 → 0.05 along the scale, then lifts like a curtain  */
/* ------------------------------------------------------------------ */

export function Preloader({ label }: { label: string }) {
  const reduce = useReduced();
  const [done, setDone] = useState<boolean>(reduce);
  const [v, setV] = useState(0);

  useEffect(() => {
    if (reduce) {
      setDone(true);
      return;
    }
    scrollLock.add('intro');
    const c = animate(0, 0.05, {
      duration: 1.05,
      ease: [0.33, 1, 0.68, 1],
      onUpdate: setV,
      onComplete: () => setTimeout(() => setDone(true), 220),
    });
    return () => {
      c.stop();
      scrollLock.remove('intro');
    };
  }, [reduce]);

  useEffect(() => {
    if (done) scrollLock.remove('intro');
  }, [done]);

  const atLimit = v >= 0.0499;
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
                atLimit ? 'text-accent' : 'text-ink'
              }`}
            >
              {v.toFixed(2)}
              <span className="text-[0.22em] tracking-normal font-medium text-ink-2 ml-3">%</span>
            </div>
            <div className="mt-6 h-px bg-white/[0.12]">
              <div className={`h-full ${atLimit ? 'bg-accent' : 'bg-ink'}`} style={{ width: `${(v / 0.05) * 100}%` }} />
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
  trigger = 'mount',
}: {
  text: string;
  className?: string;
  delay?: number;
  as?: 'h1' | 'h2' | 'h3';
  /** 'mount' plays on load; 'view' waits until the heading scrolls into view. */
  trigger?: 'mount' | 'view';
}) {
  const reduce = useReduced();
  const ref = useRef<HTMLHeadingElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -12% 0px' });
  const play = reduce || trigger === 'mount' || inView;
  const words = text.split(' ');
  // The entry delay belongs to the first appearance; a new text (another language) rises at once.
  const initialText = useRef(text);
  const textChanged = useRef(false);
  if (text !== initialText.current) textChanged.current = true;
  const firstText = !textChanged.current;
  const lead = firstText ? delay : 0;
  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {words.map((w, i) => (
        <React.Fragment key={`${text}-${i}`}>
          <span aria-hidden="true" className="inline-block overflow-hidden align-bottom pb-[0.1em] -mb-[0.1em]">
            <motion.span
              className="inline-block"
              initial={reduce ? false : { y: '110%' }}
              animate={play ? { y: '0%' } : undefined}
              transition={{ duration: 0.8, delay: lead + i * (trigger === 'view' || !firstText ? 0.035 : 0.06), ease: EASE }}
            >
              {w}
            </motion.span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </Tag>
  );
}

/* ------------------------------------------------------------------ */
/* Ticker of the test scenarios: drifts on its own, follows the scroll  */
/* ------------------------------------------------------------------ */

const wrap = (min: number, max: number, v: number) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};

export function Marquee({ items }: { items: { label: string; alarm?: boolean }[] }) {
  const reduce = useReduced();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smooth = useSpring(velocity, { damping: 50, stiffness: 400 });
  const factor = useTransform(smooth, [0, 1000], [0, 4], { clamp: false });
  const skewX = useTransform(smooth, [-3000, 0, 3000], [3, 0, -3]);
  const x = useTransform(baseX, (v) => `${wrap(-25, 0, v)}%`);
  const direction = useRef(-1);
  const hovering = useRef(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const visible = useInView(boxRef);

  useAnimationFrame((_, delta) => {
    if (reduce || !visible) return;
    const f = factor.get();
    if (f > 0.02) direction.current = -1;
    else if (f < -0.02) direction.current = 1;
    const base = 0.6 * (delta / 1000) * (hovering.current ? 0.2 : 1);
    baseX.set(baseX.get() + direction.current * base * (1 + Math.abs(f)));
  });

  const row = (key: number) => (
    <div key={key} className="flex shrink-0 items-center gap-12 pr-12">
      {items.map((it, i) => (
        <span
          key={i}
          className={`whitespace-nowrap font-display text-[clamp(1.5rem,3vw,2.5rem)] font-semibold tracking-[-0.02em] tabular-nums ${it.alarm ? 'text-accent' : 'text-ink'}`}
        >
          {it.label}
        </span>
      ))}
    </div>
  );

  return (
    <div
      ref={boxRef}
      className="relative overflow-hidden border-y border-hair/[0.08] py-6"
      aria-hidden="true"
      onPointerEnter={() => (hovering.current = true)}
      onPointerLeave={() => (hovering.current = false)}
    >
      <motion.div style={reduce ? undefined : { x, skewX }} className="flex w-max will-change-transform">
        {[0, 1, 2, 3].map(row)}
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Horizontal rail: vertical scroll moves the panels sideways            */
/* ------------------------------------------------------------------ */

/** Left padding that lines the rail up with the page's centred 80rem column. */
const EDGE = 'pl-6 sm:pl-10 lg:pl-[calc(max(0px,(100vw-80rem)/2)+4rem)]';

export function HorizontalRail({ intro, items }: { intro: React.ReactNode; items: { title: string; desc: string; tag: string }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reduce = useReduced();
  const [distance, setDistance] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  // Function transforms keep this in JS; range arrays would move it onto a native scroll
  // timeline, which mis-times tall sticky scenes.
  const progress = useTransform(scrollYProgress, (p) => Math.max(0, Math.min(1, (p - 0.05) / 0.9)));
  const x = useTransform(progress, (p) => -p * distance);

  useLayoutEffect(() => {
    const measure = () => {
      const el = trackRef.current;
      if (!el) return;
      setDistance(Math.max(0, el.scrollWidth - window.innerWidth + 48));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [items.length, reduce]);

  const panels = items.map((it, i) => (
    <article
      key={i}
      className="shrink-0 w-[80vw] sm:w-[46vw] lg:w-[30vw] min-h-[46svh] rounded-[28px] bg-card border border-hair/[0.06] p-7 sm:p-9 flex flex-col"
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
        <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-5 px-6 sm:px-10 lg:px-16 max-w-[80rem] mx-auto">{panels}</div>
      </div>
    );
  }

  return (
    <div ref={ref} style={{ height: `${Math.max(200, items.length * 55)}svh` }} className="relative">
      <div className="sticky top-[52px] h-[calc(100svh-52px)] flex flex-col justify-center overflow-hidden">
        {intro}
        <motion.div ref={trackRef} style={{ x }} className={`mt-10 flex gap-5 w-max will-change-transform ${EDGE}`}>
          {panels}
        </motion.div>
        <div className="mt-8 max-w-[80rem] w-full mx-auto px-6 sm:px-10 lg:px-16" aria-hidden="true">
          <div className="h-px bg-hair/[0.1]">
            <motion.div style={{ scaleX: progress }} className="h-full bg-ink origin-left" />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chapter rail on the left edge of wide screens                          */
/* ------------------------------------------------------------------ */

export function ChapterRail({ chapters, active, theme }: { chapters: { id: string; label: string }[]; active: string; theme: 'night' | 'day' }) {
  return (
    <nav
      aria-label="Chapters"
      data-theme={theme}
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
            <span className={`h-px transition-all duration-500 ${on ? 'w-8 bg-accent' : 'w-3 bg-hair/25 group-hover:w-5'}`} />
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
/* Giant wordmark: letters rise once, then lean toward the pointer        */
/* ------------------------------------------------------------------ */

function WordmarkLetter({
  ch,
  index,
  play,
  pointerX,
  near,
  reduce,
}: {
  ch: string;
  index: number;
  play: boolean;
  pointerX: MotionValue<number>;
  near: MotionValue<number>;
  reduce: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const center = useRef(0);
  useLayoutEffect(() => {
    const measure = () => {
      const r = ref.current?.getBoundingClientRect();
      if (r) center.current = r.left + r.width / 2;
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  const lift = useTransform(() => {
    const d = Math.abs(pointerX.get() - center.current);
    return -Math.max(0, 1 - d / 260) * 14 * near.get();
  });
  const spring = useSpring(lift, { stiffness: 260, damping: 18, mass: 0.5 });
  const y = useTransform(spring, (v) => `${v}%`);

  return (
    <motion.span ref={ref} aria-hidden="true" style={reduce ? undefined : { y }} className="inline-block overflow-hidden align-bottom">
      <motion.span
        className={`inline-block ${index >= 8 ? 'text-accent' : 'text-ink'}`}
        initial={reduce ? false : { y: '100%' }}
        animate={reduce || play ? { y: '0%' } : undefined}
        transition={{ duration: 0.8, delay: index * 0.045, ease: EASE }}
      >
        {ch}
      </motion.span>
    </motion.span>
  );
}

export function GiantWordmark({ play }: { play: boolean }) {
  const reduce = useReduced();
  const pointerX = useMotionValue(-1e4);
  const near = useMotionValue(0);
  const letters = 'AlcoholiCar'.split('');
  return (
    <div
      aria-label="AlcoholiCar"
      role="img"
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return;
        pointerX.set(e.clientX);
        near.set(1);
      }}
      onPointerLeave={() => near.set(0)}
      className="font-display font-semibold tracking-[-0.06em] leading-[0.8] text-[min(17.5vw,20rem)] select-none whitespace-nowrap pt-[0.14em]"
    >
      {letters.map((ch, i) => (
        <WordmarkLetter key={i} ch={ch} index={i} play={play} pointerX={pointerX} near={near} reduce={reduce} />
      ))}
    </div>
  );
}
