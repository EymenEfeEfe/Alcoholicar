import { motion } from 'motion/react';

/**
 * Hand-drafted technical sketch of the AlcoholiCar breath module.
 * Lines draw themselves in on load.
 */
const INK = '#f2f1ec';
const MUTED = '#74736f';
const ACCENT = '#e8e4da';

const ease = [0.16, 1, 0.3, 1] as const;

function Line({ d, delay = 0, width = 1.4, color = INK, dash }: { d: string; delay?: number; width?: number; color?: string; dash?: string }) {
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={dash}
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{ duration: 1.4, delay, ease }}
    />
  );
}

export default function HeroDeviceSketch({ className = '' }: { className?: string }) {
  // Oblique projection: front face + depth offset (60, -40)
  const front = 'M192,170 H448 Q470,170 470,192 V348 Q470,370 448,370 H192 Q170,370 170,348 V192 Q170,170 192,170 Z';
  const top = 'M192,170 L252,130 H508 Q526,130 530,146 L470,186';
  const side = 'M530,146 V306 Q530,322 514,334 L470,362';

  return (
    <svg viewBox="120 100 540 300" className={className} role="img" aria-label="AlcoholiCar breath module technical sketch">
      <defs>
        <pattern id="grill" width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r="1.6" fill={MUTED} />
        </pattern>
      </defs>

      {/* Body fills (appear under the drawn lines) */}
      <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.9 }}>
        <path d={`${top} Z`} fill="#1a1a1d" />
        <path d="M470,186 L530,146 V306 Q530,322 514,334 L470,362 Z" fill="#111113" />
        <path d={front} fill="#141416" />
        <circle cx="265" cy="270" r="47" fill="url(#grill)" />
        <rect x="345" y="212" width="100" height="52" rx="4" fill="#060607" />
      </motion.g>
      {/* Body outline */}
      <Line d={front} delay={0.25} />
      <Line d={top} delay={0.45} />
      <Line d={side} delay={0.6} />
      <Line d="M182,178 H458" color={MUTED} width={0.8} delay={0.7} />
      {/* Sensor ring */}
      <Line d="M265,212 a58,58 0 1,1 -0.1,0" color={ACCENT} width={7} delay={0.8} />
      <Line d="M265,223 a47,47 0 1,1 -0.1,0" width={1} delay={0.9} />

      {/* Display + LEDs */}
      <Line d="M349,212 H441 Q445,212 445,216 V260 Q445,264 441,264 H349 Q345,264 345,260 V216 Q345,212 349,212 Z" delay={1} />
      <motion.text x="358" y="246" fill={ACCENT} fontSize="24" fontFamily="IBM Plex Mono, monospace" fontWeight="500"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }}>0.00</motion.text>
      <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }}>
        <circle cx="356" cy="300" r="4" fill="#22c55e" />
        <circle cx="374" cy="300" r="4" fill={ACCENT} />
        <circle cx="392" cy="300" r="4" fill="none" stroke={MUTED} />
      </motion.g>

      {/* USB-C port + cable */}
      <Line d="M494,300 l12,-8 v14 l-12,8 Z" delay={1.1} width={1.2} />
      <Line d="M506,302 C560,300 580,340 640,342" delay={1.2} width={4} color="#2a2a2e" />
      <Line d="M506,302 C560,300 580,340 640,342" delay={1.2} width={1} />
    </svg>
  );
}
