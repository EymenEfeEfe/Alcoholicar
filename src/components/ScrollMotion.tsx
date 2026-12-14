import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { useReduced } from './Experience.tsx';

const EASE = [0.25, 0.1, 0.25, 1] as const;

/* ------------------------------------------------------------------ */
/* Text that lights up word by word as it scrolls through the screen.  */
/* ------------------------------------------------------------------ */

function Word({ progress, range, children }: { progress: MotionValue<number>; range: [number, number]; children: string }) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return <motion.span style={{ opacity }}>{children}</motion.span>;
}

export function ScrollText({ text, className = '' }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReduced();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.5'] });
  if (reduce) return <p className={className}>{text}</p>;
  const words = text.split(' ');
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <span key={i}>
          <Word progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>{w}</Word>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Black and white photograph that eases from 1.12x to 1x on scroll.   */
/* ------------------------------------------------------------------ */

export function ZoomImage({ src, alt, className = '', imgClassName = '' }: { src: string; alt: string; className?: string; imgClassName?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReduced();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  const scale = useTransform(scrollYProgress, [0, 1], [1.12, 1]);
  // The frame opens from a narrower window to its full size as it arrives.
  const clipPath = useTransform(scrollYProgress, (p) => {
    const k = 1 - Math.max(0, Math.min(1, p / 0.85));
    return `inset(${(9 * k).toFixed(2)}% ${(7 * k).toFixed(2)}% ${(9 * k).toFixed(2)}% ${(7 * k).toFixed(2)}% round 24px)`;
  });
  return (
    <motion.div ref={ref} style={reduce ? undefined : { clipPath }} className={`overflow-hidden ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        style={reduce ? undefined : { scale }}
        className={`w-full h-full object-cover grayscale ${imgClassName}`}
      />
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* How it works: one readout stays pinned while the three steps pass.  */
/* Each step moves the readout through a real transition:              */
/* breath warms the sensor, the fuel cell reads BAC, the starter line  */
/* drops from 12.6 V to 0.0 V.                                         */
/* ------------------------------------------------------------------ */

export type ReadoutSpec = { value: number; from?: number; decimals: number; unit: string; sep: string; alarm?: boolean; caption?: string };
export type Step = { title: string; desc: string; note: string; readout: ReadoutSpec };

function Readout({ r }: { r: ReadoutSpec }) {
  const reduce = useReduced();
  const start = r.from ?? 0;
  const [v, setV] = useState(reduce ? r.value : start);
  useEffect(() => {
    if (reduce) {
      setV(r.value);
      return;
    }
    const c = animate(start, r.value, { duration: 0.8, ease: EASE, onUpdate: setV });
    return () => c.stop();
  }, [r.value, start, reduce]);
  const done = Math.abs(v - r.value) < 1e-6;
  return (
    <div>
      <div
        className={`font-display font-semibold tabular-nums leading-[0.86] tracking-[-0.055em] text-[clamp(4.5rem,min(11vw,22svh),10rem)] transition-colors duration-500 ${
          r.alarm && done ? 'text-accent' : 'text-ink'
        }`}
      >
        {v.toFixed(r.decimals).replace('.', r.sep)}
        <span className="ml-3 align-baseline font-medium tracking-normal text-[clamp(1rem,1.6vw,1.5rem)] text-ink-2">{r.unit}</span>
      </div>
      {r.caption && (
        <div className={`mt-5 text-[15px] transition-colors duration-500 ${r.alarm && done ? 'text-accent' : 'text-ink-2'}`}>{r.caption}</div>
      )}
    </div>
  );
}

function StepText({ step, index, total }: { step: Step; index: number; total: number }) {
  return (
    <div>
      <div className="font-display text-[15px] font-medium text-ink-2 tabular-nums">
        {index + 1} / {total}
      </div>
      <h3 className="mt-4 font-display font-semibold text-[clamp(1.75rem,2.6vw,2.5rem)] leading-[1.08] tracking-[-0.025em] text-ink">
        {step.title}
      </h3>
      <p className="mt-5 text-[17px] leading-[1.55] text-ink-2">{step.desc}</p>
      <p className="mt-4 text-[13px] text-ink-2">{step.note}</p>
    </div>
  );
}

export function AnatomyScene({ steps }: { steps: Step[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReduced();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const next = Math.min(steps.length - 1, Math.max(0, Math.floor(v * steps.length)));
    if (next !== active) setActive(next);
  });

  // Reduced motion: no pinning, every step with its final reading.
  if (reduce) {
    return (
      <ol className="mt-20 grid md:grid-cols-3 gap-16 md:gap-10">
        {steps.map((s, i) => (
          <li key={i}>
            <Readout r={{ ...s.readout, value: s.readout.value }} />
            <div className="mt-10"><StepText step={s} index={i} total={steps.length} /></div>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <div ref={ref} style={{ height: `${steps.length * 100}svh` }} className="relative">
      <div className="sticky top-[52px] h-[calc(100svh-52px)] flex flex-col justify-center lg:grid lg:grid-cols-12 lg:items-center gap-12 lg:gap-8 py-8">
        <div className="lg:col-span-7">
          <Readout key={active} r={steps[active].readout} />
        </div>

        <div className="lg:col-start-9 lg:col-span-4">
          <div className="flex gap-2 mb-8" aria-hidden="true">
            {steps.map((_, i) => (
              <span
                key={i}
                className={`h-[2px] flex-1 max-w-12 transition-colors duration-500 ${i === active ? 'bg-ink' : 'bg-[#333336]'}`}
              />
            ))}
          </div>
          <div className="relative min-h-[16rem]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                <StepText step={steps[active]} index={active} total={steps.length} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
