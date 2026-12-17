import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'motion/react';
import { scrollLock, scrollToY, useReduced } from './Experience.tsx';
import { CURTAIN, EASE } from './Edition.tsx';

/**
 * Site chrome: the full-screen menu for small screens, the shutter that
 * wipes into and out of the 3D simulator, and a footer that the page lifts
 * off as it scrolls away.
 */

/* ------------------------------------------------------------------ */
/* Menu                                                                 */
/* ------------------------------------------------------------------ */

export function MenuOverlay({
  open,
  label,
  items,
  active,
  onNavigate,
  onClose,
  footer,
}: {
  open: boolean;
  label: string;
  items: { id: string; label: string }[];
  active: string;
  onNavigate: (id: string) => void;
  onClose: () => void;
  footer?: React.ReactNode;
}) {
  const reduce = useReduced();

  useEffect(() => {
    if (!open) return;
    scrollLock.add('menu');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      scrollLock.remove('menu');
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="site-menu"
          role="dialog"
          aria-modal="true"
          aria-label={label}
          initial={reduce ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
          animate={reduce ? { opacity: 1 } : { clipPath: 'inset(0 0 0% 0)' }}
          exit={reduce ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: reduce ? 0 : 0.6, ease: CURTAIN }}
          className="lg:hidden fixed inset-0 z-[45] bg-black flex flex-col pt-[52px]"
          data-theme="night"
          data-lenis-prevent
        >
          <nav className="flex-1 overflow-y-auto px-6 sm:px-10 pt-6">
            {items.map((it, i) => (
              <a
                key={it.id}
                href={`#${it.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(it.id);
                }}
                aria-current={active === it.id ? 'true' : undefined}
                className="group flex items-baseline gap-5 py-3 border-b border-hair/[0.08]"
              >
                <span className={`w-6 shrink-0 text-[13px] tabular-nums ${active === it.id ? 'text-accent' : 'text-ink-2'}`}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="block overflow-hidden pb-[0.08em]">
                  <motion.span
                    className={`block font-display font-semibold text-[clamp(2.1rem,9vw,3.5rem)] leading-[1.08] tracking-[-0.035em] ${
                      active === it.id ? 'text-ink' : 'text-ink group-hover:text-ink-2'
                    }`}
                    initial={reduce ? false : { y: '110%' }}
                    animate={{ y: '0%' }}
                    transition={{ duration: 0.7, delay: 0.18 + i * 0.05, ease: EASE }}
                  >
                    {it.label}
                  </motion.span>
                </span>
              </a>
            ))}
          </nav>
          {footer && (
            <motion.div
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.45 }}
              className="px-6 sm:px-10 py-6 border-t border-hair/[0.08]"
            >
              {footer}
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/* Shutter between the page and the 3D simulator                         */
/* ------------------------------------------------------------------ */

export function Shutter({ cover, label }: { cover: boolean; label: string }) {
  return (
    <AnimatePresence>
      {cover && (
        <motion.div
          key="shutter"
          aria-hidden="true"
          initial={{ clipPath: 'inset(100% 0 0 0)' }}
          animate={{ clipPath: 'inset(0% 0 0 0)' }}
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.6, ease: CURTAIN }}
          className="fixed inset-0 z-[120] bg-black flex flex-col justify-end px-6 sm:px-10 lg:px-16 pb-10 sm:pb-14"
        >
          <div className="font-display font-semibold text-[clamp(2.5rem,8vw,7rem)] leading-[0.95] tracking-[-0.045em] text-ink">{label}</div>
          <motion.div
            className="mt-6 h-[2px] bg-accent origin-left"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.7, delay: 0.15, ease: EASE }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/* Footer that stays put while the page lifts off it                     */
/* ------------------------------------------------------------------ */

/**
 * The footer is fixed to the bottom of the screen but only painted inside
 * its own placeholder (clip-path clips fixed descendants too), so the page
 * above slides away and uncovers it. Falls back to a normal footer with
 * reduced motion or when the footer is taller than the screen.
 * `children` receives whether the footer has come into view.
 */
export function RevealFooter({ children, theme = 'night' }: { children: (inView: boolean) => React.ReactNode; theme?: 'night' | 'day' }) {
  const reduce = useReduced();
  const holderRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLElement>(null);
  const [height, setHeight] = useState(0);
  const [fits, setFits] = useState(true);
  const inView = useInView(holderRef, { once: true, amount: 0.35 });

  useLayoutEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const measure = () => {
      setHeight(el.offsetHeight);
      setFits(el.offsetHeight <= window.innerHeight);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [reduce]);

  const fixed = !reduce && fits;
  return (
    <div
      ref={holderRef}
      data-theme={theme}
      data-band={theme}
      className="relative"
      style={fixed ? { height, clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' } : undefined}
    >
      <footer ref={innerRef} className={fixed ? 'fixed inset-x-0 bottom-0' : ''}>
        {children(inView || reduce)}
      </footer>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Presentation mode: full screen, arrow keys step through the page     */
/* ------------------------------------------------------------------ */

/**
 * One step moves a screen down, but never past the start of the next
 * chapter, so pinned scenes play through and every chapter starts clean.
 * Arrow keys, Page Up/Down and Space step; Esc leaves.
 */
export function PresentMode({ on, onExit, hint }: { on: boolean; onExit: () => void; hint: string }) {
  const [pos, setPos] = useState({ n: 1, total: 1 });

  useEffect(() => {
    if (!on) return;
    document.documentElement.requestFullscreen?.().catch(() => {});
    const header = 52;
    const starts = () =>
      [...document.querySelectorAll<HTMLElement>('[data-band]')].map((el) => Math.round(el.getBoundingClientRect().top + window.scrollY - header));
    const update = () => {
      const s = starts();
      const i = s.filter((y) => y <= window.scrollY + 4).length;
      setPos({ n: Math.max(1, i), total: s.length });
    };
    const go = (dir: 1 | -1) => {
      const y = window.scrollY;
      const step = window.innerHeight - header;
      const s = starts();
      let target: number;
      if (dir > 0) {
        const next = s.find((t) => t > y + 4);
        target = next !== undefined ? Math.min(y + step, next) : y + step;
      } else {
        const prev = [...s].reverse().find((t) => t < y - 4);
        target = prev !== undefined ? Math.max(y - step, prev) : 0;
      }
      scrollToY(Math.max(0, target));
    };
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(e.key)) {
        e.preventDefault();
        go(1);
      } else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) {
        e.preventDefault();
        go(-1);
      } else if (e.key === 'Escape') onExit();
    };
    const onFs = () => {
      if (!document.fullscreenElement) onExit();
    };
    update();
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', update, { passive: true });
    document.addEventListener('fullscreenchange', onFs);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', update);
      document.removeEventListener('fullscreenchange', onFs);
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    };
  }, [on, onExit]);

  if (!on) return null;
  return (
    <div data-theme="night" role="status" className="fixed z-[95] bottom-4 right-4 glass-surface rounded-full px-4 py-2 text-[13px] text-ink tabular-nums flex items-center gap-3">
      <span>{pos.n} / {pos.total}</span>
      <span className="text-ink-2">{hint}</span>
    </div>
  );
}
