import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import { MotionConfig, motion, useMotionValue, useSpring } from 'motion/react';

/**
 * Page-wide feel: the visitor's motion preference, smooth scrolling, the
 * custom cursor and magnetic controls. Everything here switches itself off
 * when motion is reduced, and the visitor can override their system setting
 * from the page (footer, menu or the notice that appears when it applies).
 */

/* ------------------------------------------------------------------ */
/* Motion preference                                                    */
/* ------------------------------------------------------------------ */

export type MotionPref = 'system' | 'full' | 'reduced';
const STORE_KEY = 'alcoholicar:motion';

function readStoredPref(): MotionPref {
  try {
    const v = window.localStorage.getItem(STORE_KEY);
    return v === 'full' || v === 'reduced' ? v : 'system';
  } catch {
    return 'system';
  }
}

function osPrefersReduced() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const resolveReduced = (pref: MotionPref, os: boolean) => pref === 'reduced' || (pref === 'system' && os);

/** Sets html[data-motion] before the first render, so CSS and React agree from the first frame. */
export function initMotionAttribute() {
  document.documentElement.dataset.motion = resolveReduced(readStoredPref(), osPrefersReduced()) ? 'reduce' : 'full';
}

type MotionCtx = { reduced: boolean; pref: MotionPref; osReduced: boolean; setPref: (p: MotionPref) => void };
const Ctx = createContext<MotionCtx>({ reduced: false, pref: 'system', osReduced: false, setPref: () => {} });

export function MotionPreferenceProvider({ children }: { children: React.ReactNode }) {
  const [osReduced, setOsReduced] = useState(osPrefersReduced);
  const [pref, setPrefState] = useState<MotionPref>(readStoredPref);
  const reduced = resolveReduced(pref, osReduced);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setOsReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.motion = reduced ? 'reduce' : 'full';
  }, [reduced]);

  const setPref = useCallback((p: MotionPref) => {
    setPrefState(p);
    try {
      if (p === 'system') window.localStorage.removeItem(STORE_KEY);
      else window.localStorage.setItem(STORE_KEY, p);
    } catch {
      /* storage can be blocked; the choice then lasts for this visit */
    }
  }, []);

  const value = useMemo(() => ({ reduced, pref, osReduced, setPref }), [reduced, pref, osReduced, setPref]);
  return (
    <Ctx.Provider value={value}>
      <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>{children}</MotionConfig>
    </Ctx.Provider>
  );
}

export const useMotionPref = () => useContext(Ctx);
/** True when animation should be skipped: the visitor's own choice, or else their system setting. */
export const useReduced = () => useContext(Ctx).reduced;

/* ------------------------------------------------------------------ */
/* Smooth scroll                                                        */
/* ------------------------------------------------------------------ */

let lenis: Lenis | null = null;
const locks = new Set<string>();

function applyLocks() {
  const locked = locks.size > 0;
  if (lenis) {
    if (locked) lenis.stop();
    else lenis.start();
  }
  document.documentElement.style.overflow = locked ? 'hidden' : '';
}

/** Freeze page scrolling while an intro, menu or modal is open. Each caller names its own lock. */
export const scrollLock = {
  add(reason: string) {
    locks.add(reason);
    applyLocks();
  },
  remove(reason: string) {
    locks.delete(reason);
    applyLocks();
  },
};

/** Scroll to '#id', an element or the top: eased with smooth scrolling on, instant with it off. */
export function scrollToTarget(target: string | HTMLElement) {
  const top = target === '#' || target === '#top' || target === 'top';
  if (lenis) {
    lenis.scrollTo(top ? 0 : target, { duration: 1.5, force: true });
    return;
  }
  if (top) {
    window.scrollTo({ top: 0 });
    return;
  }
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  el?.scrollIntoView();
}

export function SmoothScroll() {
  const reduced = useReduced();

  useEffect(() => {
    if (reduced) return;
    const instance = new Lenis({ autoRaf: true, lerp: 0.095, allowNestedScroll: true, respectReducedMotion: false });
    lenis = instance;
    applyLocks();
    return () => {
      instance.destroy();
      if (lenis === instance) lenis = null;
    };
  }, [reduced]);

  // In-page links: one eased scroll instead of a jump.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute('href') || '#';
      if (href !== '#' && !document.querySelector(href)) return;
      e.preventDefault();
      scrollToTarget(href);
      // Move keyboard focus with the view, so the next Tab continues from the new section.
      const target = href === '#' ? null : document.querySelector<HTMLElement>(href);
      if (target) {
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return null;
}

/* ------------------------------------------------------------------ */
/* Cursor                                                               */
/* ------------------------------------------------------------------ */

type CursorMode = 'default' | 'hover' | 'hidden';

const INTERACTIVE = 'a, button, [role="button"], select, summary, label, input[type="range"]';
const TEXT_FIELD = 'input:not([type="range"]):not([type="button"]):not([type="submit"]), textarea, [contenteditable="true"]';

/**
 * A dot that sits exactly on the pointer and a ring that follows it on a
 * spring. Over controls the ring opens and the dot steps aside; a press
 * tightens it. Text fields get the system cursor back. Mouse only; off with
 * reduced motion.
 */
export function Cursor() {
  const reduced = useReduced();
  const [fine, setFine] = useState(false);
  const [mode, setMode] = useState<CursorMode>('hidden');
  const [down, setDown] = useState(false);
  const modeRef = useRef<CursorMode>('hidden');
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 420, damping: 34, mass: 0.55 });
  const ry = useSpring(y, { stiffness: 420, damping: 34, mass: 0.55 });

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setFine(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const enabled = fine && !reduced;

  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    root.classList.add('has-cursor');

    const set = (m: CursorMode) => {
      if (m !== modeRef.current) {
        modeRef.current = m;
        setMode(m);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      x.set(e.clientX);
      y.set(e.clientY);
      const t = e.target as Element | null;
      if (!t || !t.closest) return;
      if (t.closest(TEXT_FIELD)) return set('hidden');
      const disabled = (t.closest('button') as HTMLButtonElement | null)?.disabled;
      set(t.closest(INTERACTIVE) && !disabled ? 'hover' : 'default');
    };
    const onLeave = () => set('hidden');
    const onDown = () => setDown(true);
    const onUp = () => setDown(false);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    root.addEventListener('pointerleave', onLeave);
    window.addEventListener('blur', onLeave);
    return () => {
      root.classList.remove('has-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      root.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  const size = mode === 'hover' ? 54 : 34;
  return (
    <>
      <motion.div aria-hidden="true" className="cursor-layer cursor-blend" style={{ x, y }}>
        <motion.div
          className="cursor-dot"
          animate={{ opacity: mode === 'default' ? 1 : 0, scale: down ? 0.6 : 1 }}
          transition={{ duration: 0.15 }}
        />
      </motion.div>
      <motion.div aria-hidden="true" className="cursor-layer cursor-blend" style={{ x: rx, y: ry }}>
        <motion.div
          className="cursor-ring"
          animate={{ width: size, height: size, opacity: mode === 'hidden' ? 0 : 1, scale: down ? 0.8 : 1 }}
          transition={{ type: 'spring', stiffness: 380, damping: 30, mass: 0.6 }}
        />
      </motion.div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Magnetic: a control leans toward the pointer and springs back        */
/* ------------------------------------------------------------------ */

export function Magnetic({
  children,
  strength = 0.32,
  className = '',
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const reduced = useReduced();
  const ref = useRef<HTMLSpanElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 240, damping: 15, mass: 0.45 });
  const sy = useSpring(y, { stiffness: 240, damping: 15, mass: 0.45 });

  const onMove = (e: React.PointerEvent) => {
    if (reduced || e.pointerType !== 'mouse' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.span
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={reset}
      style={reduced ? undefined : { x: sx, y: sy }}
      className={`inline-flex ${className}`}
    >
      {children}
    </motion.span>
  );
}

/* ------------------------------------------------------------------ */
/* Notice when the system setting has switched animation off            */
/* ------------------------------------------------------------------ */

const NOTICE_KEY = 'alcoholicar:motion-notice';

export function MotionNotice({ text, turnOn, keepOff }: { text: string; turnOn: string; keepOff: string }) {
  const { osReduced, pref, setPref } = useMotionPref();
  const [dismissed, setDismissed] = useState(() => {
    try {
      return window.sessionStorage.getItem(NOTICE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const show = osReduced && pref === 'system' && !dismissed;

  const dismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(NOTICE_KEY, '1');
    } catch {
      /* ignore */
    }
  };

  if (!show) return null;
  return (
    <div role="status" data-theme="night" className="fixed z-[90] bottom-4 inset-x-4 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 glass-surface rounded-[22px] sm:rounded-full px-5 py-3 flex flex-col sm:flex-row sm:items-center gap-x-5 gap-y-2 text-[13px] text-ink">
      <span className="text-ink-2">{text}</span>
      <span className="flex items-center gap-4 shrink-0">
        <button type="button" onClick={() => setPref('full')} className="px-3.5 py-1 rounded-full bg-ink text-paper font-medium hover:bg-ink-hover">
          {turnOn}
        </button>
        <button type="button" onClick={dismiss} className="text-ink-2 hover:text-ink">
          {keepOff}
        </button>
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Local time where the team works                                      */
/* ------------------------------------------------------------------ */

export function useTurkeyTime(locale: string) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(id);
  }, []);
  return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Europe/Istanbul' }).format(now);
}

/* ------------------------------------------------------------------ */
/* Night and day bands                                                  */
/* ------------------------------------------------------------------ */

export type Band = 'night' | 'day';

/**
 * Which band ([data-band] chapter) lies under a horizontal line across the
 * screen, `lineY(viewportHeight)` pixels from the top. Fixed chrome (header,
 * chapter rail) uses it to take on the colours of the chapter beneath it.
 * An IntersectionObserver with a one-pixel root keeps this off the scroll path.
 */
export function useBandAt(lineY: (vh: number) => number): Band {
  const [band, setBand] = useState<Band>('night');
  const lineRef = useRef(lineY);
  lineRef.current = lineY;

  useEffect(() => {
    let io: IntersectionObserver | null = null;
    const state = new Map<Element, boolean>();
    const setup = () => {
      io?.disconnect();
      const vh = window.innerHeight;
      const y = Math.max(0, Math.min(vh - 1, Math.round(lineRef.current(vh))));
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => state.set(e.target, e.isIntersecting));
          let next: Band = 'night';
          state.forEach((on, el) => {
            if (on && el.isConnected) next = el.getAttribute('data-band') === 'day' ? 'day' : 'night';
          });
          setBand(next);
        },
        { rootMargin: `-${y}px 0px -${vh - y - 1}px 0px`, threshold: 0 }
      );
      document.querySelectorAll('[data-band]').forEach((el) => io?.observe(el));
    };
    setup();
    window.addEventListener('resize', setup);
    return () => {
      io?.disconnect();
      window.removeEventListener('resize', setup);
    };
  }, []);

  return band;
}

/** Scroll to a pixel offset: eased through the smooth scroller when it runs. */
export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 1.1, force: true });
  else window.scrollTo({ top: y });
}
