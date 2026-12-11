import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react';
import HeroDeviceSketch, { type CalloutId, type PartId } from './HeroDeviceSketch.tsx';
import type { Language } from '../locales.ts';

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
  const reduce = useReducedMotion();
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
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  const scale = useTransform(scrollYProgress, [0, 1], [1.12, 1]);
  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        style={reduce ? undefined : { scale }}
        className={`w-full h-full object-cover grayscale ${imgClassName}`}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* How it works: the drawing stays pinned while the three steps pass.  */
/* ------------------------------------------------------------------ */

export type Step = { title: string; desc: string; note: string };

const FOCUS: { parts: PartId[]; callouts: CalloutId[] }[] = [
  { parts: ['body', 'mouth'], callouts: ['ntc'] },
  { parts: ['body', 'cell', 'display'], callouts: ['cell'] },
  { parts: ['cord', 'box', 'esp', 'lte', 'ssr'], callouts: ['esp', 'ssr', 'lte'] },
];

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

export function AnatomyScene({ steps, lang }: { steps: Step[]; lang: Language }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const next = Math.min(steps.length - 1, Math.max(0, Math.floor(v * steps.length)));
    if (next !== active) setActive(next);
  });

  // Reduced motion: the finished drawing and the steps as a plain list.
  if (reduce) {
    return (
      <div>
        <HeroDeviceSketch lang={lang} variant="full" mode="focus" className="hidden lg:block w-full max-w-[1100px] mx-auto h-auto" />
        <HeroDeviceSketch lang={lang} variant="compact" mode="focus" callouts={[]} className="lg:hidden w-full h-auto" />
        <ol className="mt-16 grid md:grid-cols-3 gap-12">
          {steps.map((s, i) => (
            <li key={i}><StepText step={s} index={i} total={steps.length} /></li>
          ))}
        </ol>
      </div>
    );
  }

  const f = FOCUS[active];
  return (
    <div ref={ref} style={{ height: `${steps.length * 100}svh` }} className="relative">
      <div className="sticky top-[52px] h-[calc(100svh-52px)] flex flex-col lg:grid lg:grid-cols-12 lg:items-center gap-6 lg:gap-8 py-8">
        <div className="lg:col-span-8 flex-1 min-h-0 lg:h-full flex items-center">
          <HeroDeviceSketch
            lang={lang}
            variant="full"
            mode="focus"
            focus={f.parts}
            callouts={f.callouts}
            stepKey={active}
            className="hidden lg:block w-full h-full max-h-[620px]"
          />
          <HeroDeviceSketch
            lang={lang}
            variant="compact"
            mode="focus"
            focus={f.parts}
            callouts={[]}
            stepKey={active}
            className="lg:hidden w-full h-full"
          />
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
