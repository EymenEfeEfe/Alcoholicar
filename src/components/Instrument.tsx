import React, { useEffect, useRef } from 'react';
import { motion, type MotionValue } from 'motion/react';
import { useReduced } from './Experience.tsx';

/**
 * The hero instrument: rolling digits for the reading, the breath signal
 * line behind the glass, and the press-and-hold control that stands in for
 * the two seconds of breath the real sensor asks for.
 */

/* ------------------------------------------------------------------ */
/* Rolling digits                                                       */
/* ------------------------------------------------------------------ */

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

function Digit({ d, reduced }: { d: number; reduced: boolean }) {
  return (
    <span className="relative inline-block">
      {/* Invisible copy keeps the width and the text baseline of a normal digit */}
      <span className="invisible">{d}</span>
      <span className="absolute inset-0 overflow-hidden">
        <motion.span
          className="absolute left-0 top-0 flex w-full flex-col"
          initial={false}
          animate={{ y: `${-d * 10}%` }}
          transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 170, damping: 22, mass: 0.7 }}
        >
          {DIGITS.map((n) => (
            <span key={n} className="block">
              {n}
            </span>
          ))}
        </motion.span>
      </span>
    </span>
  );
}

export function Odometer({ value, decimals = 2, sep = '.', className = '' }: { value: number; decimals?: number; sep?: string; className?: string }) {
  const reduced = useReduced();
  const text = value.toFixed(decimals);
  return (
    <span className={`inline-flex ${className}`}>
      <span className="sr-only">{text.replace('.', sep)}</span>
      <span aria-hidden="true" className="inline-flex">
        {text.split('').map((ch, i) =>
          /\d/.test(ch) ? <Digit key={i} d={Number(ch)} reduced={reduced} /> : <span key={i}>{ch === '.' ? sep : ch}</span>
        )}
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Breath signal                                                        */
/* ------------------------------------------------------------------ */

export type TraceStatus = 'idle' | 'testing' | 'passed' | 'locked' | 'cheat_blocked';

/**
 * One line across the hero, drawn on a canvas behind the glass readout.
 * With no sample it is flat; the pointer can bend and pluck it like a wire.
 * While someone blows it carries a noisy airflow signal whose size follows
 * `level` (0–1). When the starter is locked the signal is cut: the line
 * snaps flat and turns red. Reduced motion draws a still line.
 */
export function BreathTrace({
  level,
  status,
  anchorRef,
}: {
  level: MotionValue<number>;
  status: TraceStatus;
  anchorRef: React.RefObject<HTMLElement | null>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReduced();
  const statusRef = useRef<TraceStatus>(status);
  const cutRef = useRef(false);
  const wakeRef = useRef<() => void>(() => {});

  useEffect(() => {
    const was = statusRef.current;
    statusRef.current = status;
    const locked = status === 'locked' || status === 'cheat_blocked';
    if (locked && was !== status) cutRef.current = true;
    wakeRef.current();
  }, [status]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const host = canvas?.parentElement;
    if (!canvas || !ctx || !host) return;

    const SPACING = 9;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let baseline = 0;
    let n = 0;
    let u = new Float32Array(0);
    let v = new Float32Array(0);
    let lv = 0; // smoothed breath level
    let alpha = 0.3;
    let t = 0;
    let raf = 0;
    let running = false;
    let visible = true;
    let px = -1e4;
    let py = -1e4;
    let pointerNear = false;

    const isLocked = () => statusRef.current === 'locked' || statusRef.current === 'cheat_blocked';

    const measure = () => {
      const r = host.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width;
      h = r.height;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      const count = Math.max(16, Math.ceil(w / SPACING) + 1);
      if (count !== n) {
        n = count;
        u = new Float32Array(n);
        v = new Float32Array(n);
      }
      const a = anchorRef.current?.getBoundingClientRect();
      baseline = a ? a.top - r.top + a.height * 0.46 : h * 0.62;
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const locked = isLocked();
      const amp = lv * Math.min(34, h * 0.06);
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const x = (i / (n - 1)) * w;
        const env = 0.3 + 0.7 * Math.sin((Math.PI * x) / w);
        const breath =
          amp *
          env *
          (0.55 * Math.sin(x * 0.012 + t * 3.1) + 0.3 * Math.sin(x * 0.033 - t * 5.7) + 0.15 * Math.sin(x * 0.081 + t * 11.3));
        const y = baseline + u[i] + breath;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineWidth = locked ? 1.6 : 1.25;
      ctx.strokeStyle = locked ? `rgba(214, 58, 51, ${Math.min(1, alpha + 0.2)})` : `rgba(245, 245, 247, ${alpha})`;
      ctx.stroke();
    };

    const step = () => {
      const s = statusRef.current;
      const target = s === 'testing' ? Math.max(0, Math.min(1, level.get())) : 0;
      if (cutRef.current) {
        // The relay opened: the signal stops dead.
        cutRef.current = false;
        lv = 0;
        u.fill(0);
        v.fill(0);
      }
      lv += (target - lv) * (target > lv ? 0.14 : 0.06);
      const aTarget = s === 'testing' ? 0.9 : s === 'passed' ? 0.62 : isLocked() ? 0.78 : 0.34;
      alpha += (aTarget - alpha) * 0.08;
      t += 1 / 60;

      // Wire physics: neighbours pull each other straight, a weak spring pulls home.
      for (let i = 1; i < n - 1; i++) {
        const lap = u[i - 1] + u[i + 1] - 2 * u[i];
        v[i] = (v[i] + lap * 0.32 - u[i] * 0.012) * 0.972;
      }
      // The pointer grabs the wire while it is close, and lets go when it moves away.
      pointerNear = false;
      if (px > -1e3) {
        const radius = 110;
        const start = Math.max(1, Math.floor(((px - radius) / w) * (n - 1)));
        const end = Math.min(n - 2, Math.ceil(((px + radius) / w) * (n - 1)));
        const want = Math.max(-90, Math.min(90, py - baseline));
        for (let i = start; i <= end; i++) {
          const x = (i / (n - 1)) * w;
          const dx = (x - px) / radius;
          const fall = 1 - dx * dx;
          if (fall <= 0) continue;
          const gap = want - u[i];
          if (Math.abs(gap) < 64) {
            pointerNear = true;
            v[i] += gap * 0.06 * fall;
            v[i] *= 0.86;
          }
        }
      }
      let energy = 0;
      for (let i = 1; i < n - 1; i++) {
        u[i] += v[i];
        energy += Math.abs(u[i]) + Math.abs(v[i]);
      }
      return energy > 0.4 || lv > 0.003 || target > 0 || pointerNear || Math.abs(alpha - aTarget) > 0.004;
    };

    const loop = () => {
      raf = 0;
      if (!visible) {
        running = false;
        return;
      }
      const busy = step();
      draw();
      if (busy) raf = requestAnimationFrame(loop);
      else running = false;
    };

    const wake = () => {
      if (reduced) {
        alpha = isLocked() ? 0.78 : 0.34;
        draw();
        return;
      }
      if (running || !visible) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    wakeRef.current = wake;

    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) {
        px = -1e4;
        return;
      }
      px = e.clientX - r.left;
      py = e.clientY - r.top;
      wake();
    };
    const onLeave = () => {
      px = -1e4;
    };

    measure();
    draw();

    const ro = new ResizeObserver(() => {
      measure();
      draw();
      wake();
    });
    ro.observe(host);
    if (anchorRef.current) ro.observe(anchorRef.current);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });
    io.observe(host);

    const unsubscribe = level.on('change', () => wake());
    if (!reduced) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
    }
    wake();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      unsubscribe();
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      wakeRef.current = () => {};
    };
  }, [reduced, level, anchorRef]);

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 pointer-events-none" />;
}

/* ------------------------------------------------------------------ */
/* Press and hold                                                       */
/* ------------------------------------------------------------------ */

/**
 * Pressing empties the pill; holding fills it back up over the two seconds
 * of breath. Works with mouse, touch and the keyboard (Space or Enter).
 */
export function HoldButton({
  progress,
  active,
  label,
  activeLabel,
  describedBy,
  onStart,
  onEnd,
}: {
  progress: number;
  active: boolean;
  label: string;
  activeLabel: string;
  describedBy?: string;
  onStart: () => void;
  onEnd: () => void;
}) {
  const fill = active || progress > 0 ? progress : 100;
  return (
    <button
      type="button"
      aria-describedby={describedBy}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        onStart();
      }}
      onPointerUp={onEnd}
      onPointerCancel={onEnd}
      onLostPointerCapture={onEnd}
      onKeyDown={(e) => {
        if (e.key !== ' ' && e.key !== 'Enter') return;
        e.preventDefault();
        if (!e.repeat) onStart();
      }}
      onKeyUp={(e) => {
        if (e.key !== ' ' && e.key !== 'Enter') return;
        e.preventDefault();
        onEnd();
      }}
      onBlur={onEnd}
      onContextMenu={(e) => e.preventDefault()}
      className="hold-btn isolate relative overflow-hidden rounded-full bg-[#1c1c1e] px-6 py-3 text-[15px] font-medium whitespace-nowrap"
    >
      <span aria-hidden="true" className="absolute inset-y-0 left-0 bg-ink" style={{ width: `${fill}%` }} />
      <span className="relative text-white mix-blend-difference">{active ? activeLabel : label}</span>
    </button>
  );
}
