import React, { useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import { useReduced } from './Experience.tsx';
import type { XpCopy } from '../copy.ts';

/**
 * Chapter one as a scene. Scrolling raises blood alcohol from 0.00 to the
 * 0.05 limit; the reading and the sentence under it blur, double and drift
 * the way a drunk gaze does. At 0.05 the relay opens: everything snaps sharp,
 * the number turns red and a red line crosses the screen. Scrolling back
 * reverses it. Reduced motion shows the end state with every effect listed.
 */

const CUT = 0.6; // share of the scene's scroll where the limit is reached
const START = 0.04;
const LIMIT = 0.05;

/** 0 before `a`, 1 after `b`, linear in between. */
const ramp = (p: number, a: number, b: number) => Math.max(0, Math.min(1, (p - a) / (b - a)));

export function ImpairmentScene({ copy, title, sep }: { copy: XpCopy['impair']; title: string; sep: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReduced();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  // Function transforms on purpose: they keep these values in JS. Range-array transforms of a
  // scroll value get handed to a native scroll timeline, which mis-times this tall sticky scene.
  const level = useTransform(scrollYProgress, (p) => ramp(p, START, CUT) * LIMIT);
  const k = useTransform(scrollYProgress, (p) => (p >= CUT ? 0 : ramp(p, START, CUT)));
  const blur = useTransform(k, (x) => `blur(${(Math.pow(x, 1.7) * 7).toFixed(2)}px)`);
  const ghostX = useTransform(k, (x) => Math.pow(x, 1.25) * 28);
  const ghostY = useTransform(k, (x) => Math.pow(x, 1.25) * -7);
  const ghostOpacity = useTransform(k, (x) => Math.min(0.5, x * 0.8));
  const hint = useTransform(scrollYProgress, (p) => 1 - ramp(p, 0, 0.12));
  const line = useTransform(scrollYProgress, (p) => ramp(p, CUT, CUT + 0.06));
  const after = useTransform(scrollYProgress, (p) => ramp(p, CUT + 0.05, CUT + 0.17));
  const afterY = useTransform(after, (a) => (1 - a) * 28);

  const [value, setValue] = useState(0);
  const [cut, setCut] = useState(false);
  const [swaying, setSwaying] = useState(false);
  useMotionValueEvent(level, 'change', (v) => setValue(Math.round(v * 1000) / 1000));
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const isCut = p >= CUT;
    setCut((c) => (c === isCut ? c : isCut));
    const sway = !isCut && p > START + 0.02;
    setSwaying((s) => (s === sway ? s : sway));
  });

  const fmt = (v: number, d: number) => v.toFixed(d).replace('.', sep);
  const stage = copy.steps.reduce((acc, s, i) => (value + 1e-9 >= s.at ? i : acc), 0);
  const step = copy.steps[stage];

  if (reduce) {
    return (
      <div className="py-20">
        <div className="text-[15px] text-ink-2">{copy.label}</div>
        <div className="mt-4 flex items-baseline gap-3">
          <span className="font-display font-semibold tabular-nums tracking-[-0.06em] leading-none text-accent text-[clamp(5rem,16vw,13rem)]">{fmt(LIMIT, 3)}</span>
          <span className="font-display text-[clamp(1rem,1.6vw,1.5rem)] font-medium text-ink-2">% BAC</span>
        </div>
        <ol className="mt-12 grid md:grid-cols-3 gap-8 max-w-5xl">
          {copy.steps.map((s) => (
            <li key={s.at}>
              <div className="text-[13px] tabular-nums text-ink-2">{fmt(s.at, 2)}%</div>
              <p className="mt-2 text-[17px] leading-[1.5] text-ink">{s.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-12 h-px bg-accent" />
        <p className="mt-6 text-[17px] font-medium text-accent">{copy.cut}</p>
        <h2 className="mt-6 font-display font-semibold text-[clamp(2.25rem,5vw,4.5rem)] leading-[1.04] tracking-[-0.035em] max-w-[18ch]">{title}</h2>
        <p className="mt-6 text-[12px] text-ink-2">{copy.source}</p>
      </div>
    );
  }

  const block = (ghost: boolean) => (
    <>
      <div className="flex items-baseline gap-3 sm:gap-5">
        <span
          className={`font-display font-semibold tabular-nums tracking-[-0.065em] leading-[0.86] text-[clamp(5.5rem,min(19vw,30svh),17rem)] ${
            cut && !ghost ? 'text-accent' : 'text-ink'
          }`}
        >
          {fmt(cut ? LIMIT : value, 3)}
        </span>
        <span className="font-display text-[clamp(1rem,1.6vw,1.5rem)] font-medium text-ink-2">% BAC</span>
      </div>
      <div className="mt-8 grid sm:grid-cols-12 gap-3 min-h-[7.5rem]">
        <div className="sm:col-span-2 text-[13px] tabular-nums text-ink-2 pt-1.5">{fmt(step.at, 2)}%</div>
        {ghost ? (
          <p className="sm:col-span-8 lg:col-span-7 text-[clamp(1.25rem,2.2vw,1.9rem)] leading-[1.3] tracking-[-0.015em] font-display font-semibold text-ink">{step.text}</p>
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={stage}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="sm:col-span-8 lg:col-span-7 text-[clamp(1.25rem,2.2vw,1.9rem)] leading-[1.3] tracking-[-0.015em] font-display font-semibold text-ink"
            >
              {step.text}
            </motion.p>
          </AnimatePresence>
        )}
      </div>
    </>
  );

  return (
    <div ref={ref} className="relative h-[330svh]">
      <div className="sticky top-[52px] h-[calc(100svh-52px)] overflow-hidden flex flex-col justify-center py-10">
        <div className="flex items-baseline justify-between gap-6 text-[13px] sm:text-[15px] text-ink-2">
          <span>{copy.label}</span>
          <motion.span style={{ opacity: hint }} className="text-right">
            {copy.scroll}
          </motion.span>
        </div>

        <motion.div
          className={`relative mt-6 ${swaying ? 'impair-sway' : ''}`}
          style={{ '--k': k } as unknown as React.CSSProperties}
        >
          <motion.div style={{ filter: blur }}>{block(false)}</motion.div>
          <motion.div
            aria-hidden="true"
            style={{ x: ghostX, y: ghostY, opacity: ghostOpacity, filter: blur }}
            className="absolute inset-0 pointer-events-none"
          >
            {block(true)}
          </motion.div>
        </motion.div>

        <div className="relative mt-4" aria-hidden="true">
          <motion.div style={{ scaleX: line }} className="h-[2px] bg-accent origin-left" />
        </div>

        <motion.div style={{ opacity: after, y: afterY }} className="mt-8 grid lg:grid-cols-12 gap-x-8 gap-y-4 items-end">
          <div className="lg:col-span-8">
            <p className="text-[15px] sm:text-[17px] font-medium text-accent">{copy.cut}</p>
            <h2 className="mt-3 font-display font-semibold text-[clamp(1.9rem,4vw,3.75rem)] leading-[1.04] tracking-[-0.035em] text-ink max-w-[20ch]">{title}</h2>
          </div>
          <p className="lg:col-span-4 lg:justify-self-end text-[12px] text-ink-2">{copy.source}</p>
        </motion.div>
      </div>
    </div>
  );
}
