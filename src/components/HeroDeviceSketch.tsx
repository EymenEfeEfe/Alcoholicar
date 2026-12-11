import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import type { Language } from '../locales.ts';

/**
 * Line drawing of the AlcoholiCar breath module.
 * When it scrolls into view the parts settle into place one by one, then the
 * technical callouts draw in with thin leader lines, in a fixed order.
 * With prefers-reduced-motion the finished drawing is shown immediately.
 *
 * variant="full"    callout labels beside the device (wide screens)
 * variant="compact" numbered markers only; the labels are listed below it
 */

const INK = '#f5f5f7';
const MUTED = '#6e6e73';
const LEADER = '#58585c';
const ACCENT = '#f26b1d';
const EASE = [0.25, 0.1, 0.25, 1] as const;

export type Callout = { id: string; label: string; sub: Record<Language, string> };

export const CALLOUTS: Callout[] = [
  { id: 'esp', label: 'ESP32-S3', sub: { en: 'Local decision', tr: 'Yerel karar', de: 'Lokale Entscheidung' } },
  { id: 'ssr', label: '40A SSR', sub: { en: 'Terminal 50', tr: 'Terminal 50', de: 'Klemme 50' } },
  { id: 'cell', label: 'Pt-Cell', sub: { en: 'Ethanol sensor', tr: 'Etanol sensörü', de: 'Ethanolsensor' } },
  { id: 'ntc', label: 'NTC + ΔP', sub: { en: 'Anti-cheat gate', tr: 'Hile önleyici kapı', de: 'Anti-Cheat-Gate' } },
  { id: 'lte', label: 'LTE Cat-M1', sub: { en: 'Emergency SMS', tr: 'Acil SMS', de: 'Notfall-SMS' } },
];

// Anchor points on the drawing (viewBox units) and where each label sits.
type Layout = { anchor: [number, number]; path: string; text: [number, number]; align: 'start' | 'end' | 'middle' };

const FULL: Record<string, Layout> = {
  esp: { anchor: [604, 230], path: 'M604,230 L676,110 L770,110', text: [782, 110], align: 'start' },
  ssr: { anchor: [700, 206], path: 'M700,206 L770,206', text: [782, 206], align: 'start' },
  cell: { anchor: [338, 255], path: 'M338,255 L300,200 L250,200', text: [238, 200], align: 'end' },
  ntc: { anchor: [338, 325], path: 'M338,325 L300,400 L250,400', text: [238, 400], align: 'end' },
  lte: { anchor: [786, 362], path: 'M786,362 L770,452', text: [782, 452], align: 'start' },
};

const COMPACT: Record<string, Layout> = {
  esp: { anchor: [604, 230], path: 'M604,230 L604,104', text: [604, 92], align: 'middle' },
  ssr: { anchor: [700, 206], path: 'M700,206 L758,206', text: [776, 214], align: 'middle' },
  cell: { anchor: [338, 255], path: 'M338,255 L268,255', text: [252, 263], align: 'middle' },
  ntc: { anchor: [338, 325], path: 'M338,325 L268,325', text: [252, 333], align: 'middle' },
  lte: { anchor: [786, 362], path: 'M786,362 L786,420', text: [786, 446], align: 'middle' },
};

export default function HeroDeviceSketch({
  className = '',
  lang,
  variant = 'full',
}: {
  className?: string;
  lang: Language;
  variant?: 'full' | 'compact';
}) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.45 });
  const reduce = useReducedMotion();
  const show = reduce || inView;

  // A part slides a few pixels up into its place.
  const part = (delay: number, from = 14) => ({
    initial: reduce ? false : { opacity: 0, y: from },
    animate: show ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 0.7, delay, ease: EASE },
  });
  const draw = (delay: number, duration = 0.6) => ({
    initial: reduce ? false : { pathLength: 0, opacity: 0 },
    animate: show ? { pathLength: 1, opacity: 1 } : undefined,
    transition: { duration, delay, ease: EASE },
  });
  const fade = (delay: number, duration = 0.5) => ({
    initial: reduce ? false : { opacity: 0 },
    animate: show ? { opacity: 1 } : undefined,
    transition: { duration, delay, ease: EASE },
  });

  const layout = variant === 'full' ? FULL : COMPACT;
  const viewBox = variant === 'full' ? '60 50 900 470' : '220 60 680 400';

  // Old drawing coordinates scaled 1.2x and shifted into the new canvas.
  const front = 'M192,170 H448 Q470,170 470,192 V348 Q470,370 448,370 H192 Q170,370 170,348 V192 Q170,170 192,170 Z';
  const top = 'M192,170 L252,130 H508 Q526,130 530,146 L470,186';
  const side = 'M530,146 V306 Q530,322 514,334 L470,362';
  const sw = 1.4 / 1.2;
  const calloutStart = 1.1;

  return (
    <svg
      ref={ref}
      viewBox={viewBox}
      className={className}
      role="img"
      aria-label="AlcoholiCar breath module: ESP32-S3, 40A SSR, Pt-Cell, NTC + ΔP, LTE Cat-M1"
    >
      <defs>
        <pattern id={`grill-${variant}`} width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r="1.5" fill={MUTED} />
        </pattern>
      </defs>

      <g transform="translate(80 -34) scale(1.2)">
        {/* 1. Shell: top and side faces */}
        <motion.g {...part(0)}>
          <path d={`${top} Z`} fill="#161618" />
          <path d="M470,186 L530,146 V306 Q530,322 514,334 L470,362 Z" fill="#0f0f10" />
          <path d={top} fill="none" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
          <path d={side} fill="none" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
        </motion.g>

        {/* 2. Front face */}
        <motion.g {...part(0.12)}>
          <path d={front} fill="#121214" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
          <path d="M182,178 H458" stroke={MUTED} strokeWidth={0.8} fill="none" />
        </motion.g>

        {/* 3. Breath intake: sensor ring and grill */}
        <motion.g {...part(0.3, 10)}>
          <circle cx="265" cy="270" r="47" fill={`url(#grill-${variant})`} />
          <circle cx="265" cy="270" r="58" fill="none" stroke={INK} strokeWidth={4.5} />
          <circle cx="265" cy="270" r="47" fill="none" stroke={INK} strokeWidth={0.9} />
        </motion.g>

        {/* 4. Display, the only accent on the device */}
        <motion.g {...part(0.45, 10)}>
          <rect x="345" y="212" width="100" height="52" rx="4" fill="#050505" stroke={INK} strokeWidth={sw} />
          <text
            x="395" y="246" textAnchor="middle" fill={ACCENT} fontSize="24" fontWeight="500"
            style={{ fontFamily: 'var(--font-display)', fontVariantNumeric: 'tabular-nums' }}
          >
            0.00
          </text>
        </motion.g>

        {/* 5. Status LEDs: one active */}
        <motion.g {...part(0.55, 8)}>
          <circle cx="356" cy="300" r="4" fill={ACCENT} />
          <circle cx="374" cy="300" r="4" fill="none" stroke={MUTED} />
          <circle cx="392" cy="300" r="4" fill="none" stroke={MUTED} />
        </motion.g>

        {/* 6. USB-C port and cable */}
        <motion.path d="M494,300 l12,-8 v14 l-12,8 Z" fill="none" stroke={INK} strokeWidth={sw} {...fade(0.62)} />
        <motion.path
          d="M506,302 C560,300 580,340 640,342"
          fill="none" stroke={INK} strokeWidth={sw} strokeLinecap="round"
          {...draw(0.62, 0.8)}
        />
      </g>

      {/* Callouts, one after another */}
      {CALLOUTS.map((c, i) => {
        const l = layout[c.id];
        const t0 = calloutStart + i * 0.3;
        return (
          <g key={c.id}>
            <motion.circle cx={l.anchor[0]} cy={l.anchor[1]} r={variant === 'full' ? 2.6 : 4} fill={INK} {...fade(t0, 0.4)} />
            <motion.path d={l.path} fill="none" stroke={LEADER} strokeWidth={1} {...draw(t0 + 0.05)} />
            {variant === 'full' ? (
              <motion.g {...fade(t0 + 0.4)}>
                <text
                  x={l.text[0]} y={l.text[1] + 5} textAnchor={l.align} fill={INK} fontSize="15" fontWeight="500"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {c.label}
                </text>
                <text
                  x={l.text[0]} y={l.text[1] + 24} textAnchor={l.align} fill={MUTED} fontSize="12"
                  style={{ fontFamily: 'var(--font-sans)' }}
                >
                  {c.sub[lang]}
                </text>
              </motion.g>
            ) : (
              <motion.text
                x={l.text[0]} y={l.text[1]} textAnchor="middle" fill={INK} fontSize="22" fontWeight="500"
                style={{ fontFamily: 'var(--font-display)', fontVariantNumeric: 'tabular-nums' }}
                {...fade(t0 + 0.4)}
              >
                {i + 1}
              </motion.text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
