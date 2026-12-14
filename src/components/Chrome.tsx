import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'motion/react';
import { scrollLock, useReduced } from './Experience.tsx';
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
