import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import type { Language } from '../locales.ts';

/**
 * Patent-style drawing of the AlcoholiCar interlock: a handheld breath unit
 * with mouthpiece, joined by a coiled cord to the relay box under the dash.
 * Orthographic front views, a heavy outline / light detail line hierarchy and
 * dashed hidden lines for the parts inside. No fills, shading or glow.
 *
 * When it scrolls into view the parts settle one by one, the cord draws, then
 * the callouts appear in order. prefers-reduced-motion shows the finished drawing.
 *
 * variant="full"    callout labels beside the drawing (wide screens)
 * variant="compact" numbered markers only; the labels are listed below it
 */

const INK = '#f5f5f7';
const DETAIL = '#8e8e93';
const HIDDEN = '#6e6e73';
const LEADER = '#58585c';
const ACCENT = '#f26b1d';
const EASE = [0.25, 0.1, 0.25, 1] as const;

const OUTLINE = 1.6;
const THIN = 1;
const DASH = '4 4';

export type Callout = { id: string; label: string; sub: Record<Language, string> };

export const CALLOUTS: Callout[] = [
  { id: 'esp', label: 'ESP32-S3', sub: { en: 'Local decision', tr: 'Yerel karar', de: 'Lokale Entscheidung' } },
  { id: 'ssr', label: '40A SSR', sub: { en: 'Terminal 50', tr: 'Terminal 50', de: 'Klemme 50' } },
  { id: 'cell', label: 'Pt-Cell', sub: { en: 'Ethanol sensor', tr: 'Etanol sensörü', de: 'Ethanolsensor' } },
  { id: 'ntc', label: 'NTC + ΔP', sub: { en: 'Anti-cheat gate', tr: 'Hile önleyici kapı', de: 'Anti-Cheat-Gate' } },
  { id: 'lte', label: 'LTE Cat-M1', sub: { en: 'Emergency SMS', tr: 'Acil SMS', de: 'Notfall-SMS' } },
];

type Layout = { anchor: [number, number]; path: string; text: [number, number]; align: 'start' | 'end' | 'middle' };

const FULL: Record<string, Layout> = {
  esp: { anchor: [699, 412], path: 'M699,412 L699,170 L890,170', text: [902, 170], align: 'start' },
  ssr: { anchor: [776, 410], path: 'M776,410 L860,330 L890,330', text: [902, 330], align: 'start' },
  cell: { anchor: [368, 360], path: 'M368,360 L300,360', text: [288, 360], align: 'end' },
  ntc: { anchor: [385, 110], path: 'M385,110 L300,110', text: [288, 110], align: 'end' },
  lte: { anchor: [800, 318], path: 'M800,318 L840,250 L890,250', text: [902, 250], align: 'start' },
};

const COMPACT: Record<string, Layout> = {
  esp: { anchor: [699, 412], path: 'M699,412 L699,344', text: [699, 330], align: 'middle' },
  ssr: { anchor: [776, 410], path: 'M776,410 L776,500', text: [776, 526], align: 'middle' },
  cell: { anchor: [368, 360], path: 'M368,360 L338,360', text: [320, 368], align: 'middle' },
  ntc: { anchor: [385, 110], path: 'M385,110 L348,110', text: [332, 118], align: 'middle' },
  lte: { anchor: [800, 318], path: 'M800,318 L800,288', text: [800, 274], align: 'middle' },
};

/** Coiled cord as a prolate trochoid: loops along a straight run, like a telephone cord. */
function coilPath(x0: number, x1: number, y0: number, loops: number) {
  const steps = loops * 24;
  const span = x1 - x0;
  const d = 9;
  const b = 14;
  let p = '';
  for (let i = 0; i <= steps; i++) {
    const th = (i / steps) * loops * Math.PI * 2;
    const s = x0 + span * (i / steps);
    const x = s - d * Math.sin(th);
    const y = y0 - b * Math.cos(th);
    p += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)} `;
  }
  return p.trim();
}

const COIL = coilPath(400, 600, 505, 9);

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
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduce = useReducedMotion();
  const show = reduce || inView;

  const part = (delay: number, from = 12) => ({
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
  const viewBox = variant === 'full' ? '120 40 920 520' : '300 50 640 500';
  const calloutStart = 1.3;

  return (
    <svg
      ref={ref}
      viewBox={viewBox}
      className={className}
      role="img"
      aria-label="AlcoholiCar interlock: handheld breath unit with mouthpiece, coiled cord and relay box. Parts: ESP32-S3, 40A SSR, Pt-Cell, NTC + ΔP, LTE Cat-M1"
    >
      {/* ── Handheld breath unit ─────────────────────────────── */}
      <motion.g {...part(0)}>
        <rect x="330" y="150" width="140" height="290" rx="26" fill="#000" stroke={INK} strokeWidth={OUTLINE} />
        {/* two-shell housing seam */}
        <path d="M330,262 H470" stroke={DETAIL} strokeWidth={THIN} />
        {/* push button */}
        <circle cx="440" cy="296" r="11" fill="none" stroke={INK} strokeWidth={THIN} />
        {/* strain relief */}
        <rect x="390" y="440" width="20" height="22" rx="3" fill="#000" stroke={INK} strokeWidth={THIN} />
      </motion.g>

      {/* mouthpiece with flared rim and collar */}
      <motion.g {...part(0.12, 10)}>
        <rect x="372" y="140" width="56" height="12" rx="4" fill="#000" stroke={INK} strokeWidth={THIN} />
        <rect x="385" y="70" width="30" height="72" fill="#000" stroke={INK} strokeWidth={OUTLINE} />
        <rect x="380" y="62" width="40" height="10" rx="3" fill="#000" stroke={INK} strokeWidth={OUTLINE} />
      </motion.g>

      {/* display: the only accent in the drawing */}
      <motion.g {...part(0.25, 8)}>
        <rect x="352" y="186" width="96" height="52" rx="6" fill="#000" stroke={INK} strokeWidth={THIN} />
        <text
          x="400" y="221" textAnchor="middle" fill={ACCENT} fontSize="26" fontWeight="500"
          style={{ fontFamily: 'var(--font-display)', fontVariantNumeric: 'tabular-nums' }}
        >
          0.00
        </text>
      </motion.g>

      {/* hidden lines: breath channel and fuel-cell sensor inside the housing */}
      <motion.g {...fade(0.4, 0.6)} fill="none" stroke={HIDDEN} strokeWidth={THIN} strokeDasharray={DASH}>
        <path d="M393,74 V180 M407,74 V180" />
        <path d="M393,244 V328 M407,244 V328" />
        <circle cx="400" cy="360" r="32" />
        <circle cx="400" cy="360" r="20" />
      </motion.g>

      {/* ── Coiled cord ──────────────────────────────────────── */}
      <motion.path d="M400,462 V491" fill="none" stroke={INK} strokeWidth={THIN} {...draw(0.45, 0.4)} />
      <motion.path d={COIL} fill="none" stroke={INK} strokeWidth={THIN} strokeLinejoin="round" {...draw(0.55, 0.8)} />
      <motion.path d="M600,491 C640,491 660,515 660,492" fill="none" stroke={INK} strokeWidth={THIN} {...draw(1.0, 0.4)} />

      {/* ── Relay box under the dash ─────────────────────────── */}
      <motion.g {...part(0.6)}>
        <rect x="626" y="405" width="14" height="40" rx="2" fill="#000" stroke={INK} strokeWidth={THIN} />
        <rect x="830" y="405" width="14" height="40" rx="2" fill="#000" stroke={INK} strokeWidth={THIN} />
        <circle cx="633" cy="425" r="3.5" fill="none" stroke={INK} strokeWidth={THIN} />
        <circle cx="837" cy="425" r="3.5" fill="none" stroke={INK} strokeWidth={THIN} />
        <rect x="640" y="370" width="190" height="110" rx="8" fill="#000" stroke={INK} strokeWidth={OUTLINE} />
        {/* cable gland */}
        <rect x="652" y="478" width="16" height="12" rx="2" fill="#000" stroke={INK} strokeWidth={THIN} />
        {/* LTE antenna stub */}
        <path d="M800,370 V324" stroke={INK} strokeWidth={OUTLINE} />
        <rect x="795" y="314" width="10" height="10" rx="2" fill="#000" stroke={INK} strokeWidth={THIN} />
      </motion.g>

      {/* hidden lines: board, ESP32-S3 + LTE modules, solid-state relay */}
      <motion.g {...fade(0.8, 0.6)} fill="none" stroke={HIDDEN} strokeWidth={THIN} strokeDasharray={DASH}>
        <rect x="654" y="384" width="162" height="82" rx="3" />
        <rect x="668" y="396" width="62" height="32" />
        <rect x="668" y="436" width="62" height="22" />
        <rect x="748" y="394" width="56" height="64" />
        <path d="M756,394 V458 M766,394 V458 M776,394 V458 M786,394 V458 M796,394 V458" />
      </motion.g>

      {/* harness to the starter line, ending in a ring terminal */}
      <motion.path d="M812,480 V520 H904" fill="none" stroke={INK} strokeWidth={THIN} {...draw(0.95, 0.5)} />
      <motion.g {...fade(1.2, 0.4)} fill="none" stroke={INK} strokeWidth={THIN}>
        <circle cx="912" cy="520" r="8" />
        <circle cx="912" cy="520" r="3" />
      </motion.g>

      {/* ── Callouts, one after another ──────────────────────── */}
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
                  x={l.text[0]} y={l.text[1] + 24} textAnchor={l.align} fill={HIDDEN} fontSize="12"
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
