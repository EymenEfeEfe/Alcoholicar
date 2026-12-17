import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Menu, X as CloseIcon } from 'lucide-react';
import { translations, Language } from './locales.ts';
import { xpCopy } from './copy.ts';
import CockpitBlueprint from './components/CockpitBlueprint.tsx';
import EmergencyPhoneMock from './components/EmergencyPhoneMock.tsx';
import ReflexBrakingGame from './components/ReflexBrakingGame.tsx';
import { AnatomyScene, ScrollText, ZoomImage } from './components/ScrollMotion.tsx';
import { ChapterMark, ChapterRail, GiantWordmark, HorizontalRail, INTRO_DELAY, KineticTitle, Marquee, Preloader } from './components/Edition.tsx';
import { ImpairmentScene } from './components/Impairment.tsx';
import { BreathTrace, HoldButton, Odometer } from './components/Instrument.tsx';
import { MenuOverlay, PresentMode, RevealFooter, Shutter } from './components/Chrome.tsx';
import Segmented from './components/Segmented.tsx';
import PointerGlow, { glowAt } from './components/PointerGlow.tsx';
import { motion, useInView, useMotionValue, useScroll, useSpring, animate } from 'motion/react';
import { Cursor, Magnetic, MotionNotice, SmoothScroll, scrollLock, scrollToTarget, useBandAt, useMotionPref, useReduced, useTurkeyTime } from './components/Experience.tsx';
import crashPhoto from './assets/images/drunk_crash_cdc_phil_973.webp';
import cockpitRealPhoto from './assets/images/real_cockpit_interior_1792699063777.jpg';

// Three.js and the simulator load only when someone opens it (the shutter covers the wait).
const CarSimulator3D = React.lazy(() => import('./components/CarSimulator3D.tsx'));

const PAGE_TITLES: Record<Language, string> = {
  en: 'AlcoholiCar — Smart Ignition Interlock & Safety System',
  tr: 'AlcoholiCar — Akıllı Marş Kilidi & Güvenlik Sistemi',
  de: 'AlcoholiCar — Intelligente Alkohol-Wegfahrsperre & Sicherheitssystem',
};

// Web Audio API Synthesizer with mechanical relay snap, starter motor crank & failed solenoid sounds
class AudioSynth {
  ctx: AudioContext | null = null;
  enabled: boolean = true;

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playRelayClick() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(35, now + 0.045);
    gain.gain.setValueAtTime(0.38, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.045);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  // Realistic relay close -> 3 starter motor compression cranks -> engine roar settling to idle
  playSuccessIgnition() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // 1. Crisp relay contact close
    this.playRelayClick();

    // 2. Rhythmic starter crank ("marş marş marş")
    [0.06, 0.23, 0.40].forEach((offset) => {
      const crankOsc = ctx.createOscillator();
      const crankGain = ctx.createGain();
      crankOsc.type = 'sawtooth';
      crankOsc.frequency.setValueAtTime(62, now + offset);
      crankOsc.frequency.linearRampToValueAtTime(102, now + offset + 0.08);
      crankOsc.frequency.linearRampToValueAtTime(58, now + offset + 0.14);
      crankGain.gain.setValueAtTime(0.15, now + offset);
      crankGain.gain.exponentialRampToValueAtTime(0.008, now + offset + 0.15);
      crankOsc.connect(crankGain);
      crankGain.connect(ctx.destination);
      crankOsc.start(now + offset);
      crankOsc.stop(now + offset + 0.16);
    });

    // 3. Engine ignition catch ("vroom") -> smooth idle
    const engOsc = ctx.createOscillator();
    const engGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(380, now + 0.55);

    engOsc.type = 'sawtooth';
    engOsc.frequency.setValueAtTime(78, now + 0.55);
    engOsc.frequency.linearRampToValueAtTime(165, now + 0.8);
    engOsc.frequency.exponentialRampToValueAtTime(66, now + 1.45);

    engGain.gain.setValueAtTime(0.01, now + 0.55);
    engGain.gain.linearRampToValueAtTime(0.24, now + 0.72);
    engGain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);

    engOsc.connect(filter);
    filter.connect(engGain);
    engGain.connect(ctx.destination);
    engOsc.start(now + 0.55);
    engOsc.stop(now + 1.55);
  }

  // Realistic failed starter solenoid clicks ("tık-tık-tık-cıvvv") + heavy relay trip + lockout alarm
  playLockoutAlert() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // 1. Rapid dry solenoid dead clicks ("tık-tık-tık")
    [0, 0.09, 0.18].forEach((offset) => {
      const clickOsc = ctx.createOscillator();
      const clickGain = ctx.createGain();
      clickOsc.type = 'square';
      clickOsc.frequency.setValueAtTime(1700, now + offset);
      clickOsc.frequency.exponentialRampToValueAtTime(150, now + offset + 0.035);
      clickGain.gain.setValueAtTime(0.25, now + offset);
      clickGain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.04);
      clickOsc.connect(clickGain);
      clickGain.connect(ctx.destination);
      clickOsc.start(now + offset);
      clickOsc.stop(now + offset + 0.045);
    });

    // 2. Weak starter whine cut cold by 40A relay ("cıvvv")
    const whine = ctx.createOscillator();
    const whineGain = ctx.createGain();
    whine.type = 'sawtooth';
    whine.frequency.setValueAtTime(215, now + 0.25);
    whine.frequency.exponentialRampToValueAtTime(52, now + 0.46);
    whineGain.gain.setValueAtTime(0.14, now + 0.25);
    whineGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    whine.connect(whineGain);
    whineGain.connect(ctx.destination);
    whine.start(now + 0.25);
    whine.stop(now + 0.5);

    // 3. Urgent hardware lockout double buzz
    [0.54, 0.72].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(320, now + offset);
      osc.frequency.linearRampToValueAtTime(210, now + offset + 0.12);
      gain.gain.setValueAtTime(0.14, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.01, now + offset + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.16);
    });
  }

  playTick() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.06, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.005, this.ctx.currentTime + 0.03);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.04);
  }

  // Soft band-passed noise while the blow control is held; returns a stop function
  startBreath() {
    if (!this.enabled) return () => {};
    this.init();
    if (!this.ctx) return () => {};
    const ctx = this.ctx;
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.Q.value = 0.8;
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    band.frequency.setValueAtTime(650, now);
    band.frequency.linearRampToValueAtTime(1250, now + 2);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.25);
    src.connect(band);
    band.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    let stopped = false;
    return () => {
      if (stopped) return;
      stopped = true;
      const t = ctx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      src.stop(t + 0.2);
    };
  }
}

const synth = new AudioSynth();

const EASE = [0.25, 0.1, 0.25, 1] as const;
const WRAP = 'max-w-[80rem] mx-auto px-6 sm:px-10 lg:px-16';

/** Text and blocks rise a few pixels into place once, when they scroll into view. */
function Reveal({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReduced();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.7, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** First-screen content: plays once on page load instead of waiting for a scroll. */
function LoadIn({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReduced();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Counts the first number inside a label like "< 2.8 sn" or "0,050%" when it scrolls into view. */
function CountUp({ value }: { value: string }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReduced();
  const match = value.match(/\d+(?:[.,]\d+)?/);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (!inView || !match || reduce) return;
    const raw = match[0];
    const sep = raw.includes(',') ? ',' : '.';
    const decimals = raw.split(/[.,]/)[1]?.length ?? 0;
    const target = parseFloat(raw.replace(',', '.'));
    const controls = animate(0, target, {
      duration: 0.8,
      ease: EASE,
      onUpdate: (v) => setShown(value.replace(raw, v.toFixed(decimals).replace('.', sep))),
    });
    return () => controls.stop();
  }, [inView]);
  return <span ref={ref}>{shown}</span>;
}

const stripIndex = (s: string) => s.replace(/^\s*\d+\.\s*/, '');


/** Section heading whose words rise out of a mask when it scrolls into view. */
function SectionTitle({ children, className = '' }: { children: string; className?: string }) {
  return (
    <KineticTitle
      as="h2"
      trigger="view"
      text={children}
      className={`font-display font-semibold text-[clamp(2.1rem,4.6vw,4rem)] leading-[1.06] tracking-[-0.03em] text-ink ${className}`}
    />
  );
}

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const t = translations[lang];

  // Simulator State
  const [bacValue, setBacValue] = useState<number>(0.00);
  const [isTesting, setIsTesting] = useState<boolean>(false);
  const [testProgress, setTestProgress] = useState<number>(0);
  const [simStatus, setSimStatus] = useState<'idle' | 'testing' | 'passed' | 'locked' | 'cheat_blocked'>('idle');
  const [intakeMode, setIntakeMode] = useState<'valid_breath' | 'cheat_balloon'>('valid_breath');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [selectedPreset, setSelectedPreset] = useState<string>('sober');

  const [show3dSim, setShow3dSim] = useState<boolean>(false);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [heroViewMode, setHeroViewMode] = useState<'photo' | 'blueprint'>('photo');

  // Interactive layer: copy, motion preference, the shutter into the 3D simulator
  const xp = xpCopy[lang];
  const { reduced, setPref } = useMotionPref();
  const [shutter, setShutter] = useState<string | null>(null);
  const clock = useTurkeyTime(lang === 'en' ? 'en-GB' : lang);
  const decimalSep = lang === 'de' ? ',' : '.';

  // Night and day chapters: the header and the chapter rail take the colours of what is beneath them
  const headerBand = useBandAt(() => 26);
  const railBand = useBandAt((vh) => vh / 2);

  // Hero breath: 0–1 airflow for the signal line, and the press-and-hold state
  const breath = useMotionValue(0);
  const heroRef = useRef<HTMLElement>(null);
  const islandRef = useRef<HTMLDivElement>(null);
  const holdRef = useRef({ raf: 0, active: false, progress: 0, last: 0, shown: -1 });
  const stopBreathSound = useRef<() => void>(() => {});
  const [holding, setHolding] = useState(false); // finger or key is down
  const [holdLive, setHoldLive] = useState(false); // the hold sample is filling or draining
  const [holdHint, setHoldHint] = useState(false);

  // Drink Estimator State
  const [drinksCount, setDrinksCount] = useState<number>(2);
  const [hoursElapsed, setHoursElapsed] = useState<number>(1);
  const [userWeight, setUserWeight] = useState<number>(70);
  const [userGender, setUserGender] = useState<'male' | 'female'>('male');
  const [estimatedBac, setEstimatedBac] = useState<number>(0.04);

  // Microphone Blow Detection State (Web Audio API)
  const [isMicListening, setIsMicListening] = useState<boolean>(false);
  const [micAirflowLevel, setMicAirflowLevel] = useState<number>(0);
  const [micNotice, setMicNotice] = useState<string | null>(null);
  const micCleanupRef = React.useRef<(() => void) | null>(null);

  // Web Bluetooth (ESP32 BLE) State
  const [bleStatus, setBleStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [bleDeviceName, setBleDeviceName] = useState<string>('');
  const [bleMessage, setBleMessage] = useState<string | null>(null);

  // Email form state
  const [subscribeEmail, setSubscribeEmail] = useState<string>('');
  const [subscribeSubmitted, setSubscribeSubmitted] = useState<boolean>(false);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = PAGE_TITLES[lang];
  }, [lang]);

  useEffect(() => {
    synth.enabled = soundEnabled;
  }, [soundEnabled]);

  // Which section is in the middle of the screen, for the menu
  const [activeSection, setActiveSection] = useState<string>('');
  useEffect(() => {
    const ids = ['problem', 'how-it-works', 'simulator', 'features', 'team'];
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActiveSection(e.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    els.forEach((el) => io.observe(el));
    const onScroll = () => {
      if (window.scrollY < window.innerHeight * 0.5) setActiveSection('');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Thin reading-progress line under the top bar
  const reduceMotion = useReduced();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 220, damping: 40, restDelta: 0.001 });

  useEffect(() => {
    return () => {
      micCleanupRef.current?.();
    };
  }, []);

  useEffect(() => {
    const alcoholGrams = drinksCount * 14;
    const bodyWaterFactor = userGender === 'male' ? 0.68 : 0.55;
    const weightGrams = userWeight * 1000;
    const rawBac = (alcoholGrams / (weightGrams * bodyWaterFactor)) * 100;
    const metabolized = hoursElapsed * 0.015;
    const finalBac = Math.max(0, Math.round((rawBac - metabolized) * 1000) / 1000);
    setEstimatedBac(finalBac);
  }, [drinksCount, hoursElapsed, userWeight, userGender]);

  const presets = [
    { id: 'sober', label: t.simulator.presets.sober.label, bac: 0.00, desc: t.simulator.presets.sober.desc },
    { id: 'cider', label: t.simulator.presets.cider.label, bac: 0.02, desc: t.simulator.presets.cider.desc },
    { id: 'border', label: t.simulator.presets.border.label, bac: 0.05, desc: t.simulator.presets.border.desc },
    { id: 'impaired', label: t.simulator.presets.impaired.label, bac: 0.08, desc: t.simulator.presets.impaired.desc },
    { id: 'party', label: t.simulator.presets.party.label, bac: 0.14, desc: t.simulator.presets.party.desc }
  ];

  const handleSelectPreset = (pId: string, val: number) => {
    setSelectedPreset(pId);
    setBacValue(val);
    setSimStatus('idle');
    synth.playTick();
  };

  // One verdict for every way of taking a sample: button, hold, microphone
  const finishTest = () => {
    setIsTesting(false);
    breath.set(0);
    if (intakeMode === 'cheat_balloon') {
      setSimStatus('cheat_blocked');
      synth.playLockoutAlert();
      return;
    }
    if (bacValue < 0.05) {
      setSimStatus('passed');
      synth.playSuccessIgnition();
    } else {
      setSimStatus('locked');
      synth.playLockoutAlert();
    }
  };

  const runSimulationTest = () => {
    if (isTesting) return;
    setIsTesting(true);
    setSimStatus('testing');
    setTestProgress(0);
    breath.set(1);
    synth.playRelayClick();

    let current = 0;
    const interval = setInterval(() => {
      current += 4;
      setTestProgress(Math.min(current, 100));

      if (current % 24 === 0) {
        synth.playTick();
      }

      if (current >= 100) {
        clearInterval(interval);
        finishTest();
      }
    }, 65);
  };

  // Press and hold: two seconds of steady "breath" fill the sample; letting go early drains it.
  const HOLD_MS = 2000;
  const startHold = () => {
    const h = holdRef.current;
    if (h.active || (isTesting && h.raf === 0)) return;
    micCleanupRef.current?.();
    h.active = true;
    h.last = performance.now();
    setHolding(true);
    setHoldLive(true);
    setHoldHint(false);
    setIsTesting(true);
    setSimStatus('testing');
    synth.playRelayClick();
    stopBreathSound.current = synth.startBreath();

    const tick = (now: number) => {
      const dt = Math.min(64, now - h.last);
      h.last = now;
      h.progress = h.active ? Math.min(100, h.progress + (dt / HOLD_MS) * 100) : Math.max(0, h.progress - (dt / 380) * 100);
      breath.set(h.active ? 0.65 + 0.35 * (h.progress / 100) : h.progress / 100);
      const shown = Math.round(h.progress / 2) * 2;
      if (shown !== h.shown) {
        h.shown = shown;
        setTestProgress(shown);
      }
      if (h.progress >= 100) {
        h.raf = 0;
        h.active = false;
        h.progress = 0;
        h.shown = -1;
        setHolding(false);
        setHoldLive(false);
        stopBreathSound.current();
        finishTest();
        return;
      }
      if (!h.active && h.progress <= 0) {
        h.raf = 0;
        h.shown = -1;
        breath.set(0);
        setHoldLive(false);
        setIsTesting(false);
        setSimStatus('idle');
        setTestProgress(0);
        return;
      }
      h.raf = requestAnimationFrame(tick);
    };
    cancelAnimationFrame(h.raf);
    h.raf = requestAnimationFrame(tick);
  };

  const endHold = () => {
    const h = holdRef.current;
    if (!h.active) return;
    h.active = false;
    setHolding(false);
    stopBreathSound.current();
    if (h.progress < 100) setHoldHint(true);
  };

  useEffect(() => () => cancelAnimationFrame(holdRef.current.raf), []);

  // Real Microphone Blow Test using Web Audio API
  const startMicBlowTest = async () => {
    if (isMicListening) {
      // Stopped by hand before the sample was complete: back to waiting.
      micCleanupRef.current?.();
      setIsTesting(false);
      setSimStatus('idle');
      setTestProgress(0);
      return;
    }
    if (isTesting) return;

    setMicNotice(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicNotice(
        lang === 'tr'
          ? 'Tarayıcı mikrofon API erişimini desteklemiyor.'
          : lang === 'de'
          ? 'Mikrofon-API wird vom Browser nicht unterstützt.'
          : 'Browser does not support microphone capture.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      });

      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtx();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      setIsMicListening(true);
      setIsTesting(true);
      setSimStatus('testing');
      setTestProgress(0);
      synth.playRelayClick();

      let progress = 0;
      let animId = 0;

      const cleanup = () => {
        cancelAnimationFrame(animId);
        stream.getTracks().forEach((tr) => tr.stop());
        audioCtx.close().catch(() => {});
        setIsMicListening(false);
        setMicAirflowLevel(0);
        breath.set(0);
        micCleanupRef.current = null;
      };
      micCleanupRef.current = cleanup;

      const sampleLoop = () => {
        analyser.getByteFrequencyData(dataArray);
        // Average broadband wind / breath turbulence energy across spectrum
        let sum = 0;
        for (let i = 2; i < 64; i++) {
          sum += dataArray[i];
        }
        const avg = sum / 62;
        const normalized = Math.min(100, Math.round((avg / 95) * 100));
        setMicAirflowLevel(normalized);
        breath.set(normalized / 100);

        if (avg > 24) {
          progress = Math.min(100, progress + 1.15);
          setTestProgress(Math.round(progress));
        } else {
          progress = Math.max(0, progress - 0.25);
          setTestProgress(Math.round(progress));
        }

        if (progress >= 100) {
          cleanup();
          finishTest();
          return;
        }

        animId = requestAnimationFrame(sampleLoop);
      };

      animId = requestAnimationFrame(sampleLoop);
    } catch {
      setIsMicListening(false);
      setIsTesting(false);
      setSimStatus('idle');
      setMicNotice(
        lang === 'tr'
          ? 'Mikrofon izni verilmedi veya cihaz bulunamadı.'
          : lang === 'de'
          ? 'Mikrofonzugriff verweigert oder kein Mikrofon gefunden.'
          : 'Microphone permission denied or unavailable.'
      );
    }
  };

  // Real ESP32 Web Bluetooth (Web-BLE) Connection
  const handleConnectBle = async () => {
    setBleMessage(null);
    const navAny = navigator as unknown as {
      bluetooth?: {
        requestDevice: (opts: unknown) => Promise<{
          name?: string;
          gatt?: {
            connect: () => Promise<{
              getPrimaryService: (uuid: string) => Promise<{
                getCharacteristic: (uuid: string) => Promise<{
                  startNotifications: () => Promise<void>;
                  addEventListener: (ev: string, cb: (e: { target: { value: DataView } }) => void) => void;
                }>;
              }>;
            }>;
          };
        }>;
      };
    };

    if (!navAny.bluetooth) {
      setBleMessage(
        lang === 'tr'
          ? 'Web-BLE için Chrome / Edge masaüstü veya Android kullanmalısın.'
          : lang === 'de'
          ? 'Für Web-BLE bitte Chrome oder Edge (Desktop/Android) nutzen.'
          : 'Use Chrome or Edge on Desktop/Android for Web Bluetooth.'
      );
      return;
    }

    try {
      setBleStatus('connecting');
      const NORDIC_UART_SERVICE = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
      const NORDIC_UART_TX = '6e400003-b5a3-f393-e0a9-e50e24dcca9e';

      const device = await navAny.bluetooth.requestDevice({
        filters: [{ namePrefix: 'AlcoholiCar' }, { namePrefix: 'ESP32' }, { services: [NORDIC_UART_SERVICE] }],
        optionalServices: [NORDIC_UART_SERVICE]
      });

      const server = await device.gatt?.connect();
      if (!server) throw new Error('GATT connect failed');

      setBleDeviceName(device.name || 'ESP32-AlcoholiCar');
      setBleStatus('connected');
      synth.playTick();

      const service = await server.getPrimaryService(NORDIC_UART_SERVICE);
      const txChar = await service.getCharacteristic(NORDIC_UART_TX);
      await txChar.startNotifications();

      txChar.addEventListener('characteristicvaluechanged', (event) => {
        const decoder = new TextDecoder();
        const raw = decoder.decode(event.target.value).trim();
        const match = raw.match(/(\d+(\.\d+)?)/);
        if (match) {
          const parsedBac = Math.min(0.4, Math.max(0, parseFloat(match[1])));
          setBacValue(parsedBac);
          setSelectedPreset('custom');
          setSimStatus(parsedBac < 0.05 ? 'passed' : 'locked');
        }
      });
    } catch {
      setBleStatus('disconnected');
      setBleMessage(
        lang === 'tr'
          ? 'ESP32 Bluetooth bağlantısı iptal edildi veya cihaz bulunamadı.'
          : lang === 'de'
          ? 'ESP32 Bluetooth-Verbindung abgebrochen.'
          : 'ESP32 BLE pairing cancelled or no hardware in range.'
      );
    }
  };

  // Quick Fix #3: Reset panel AND reset BAC slider back to 0.00%
  const handleResetSimulator = () => {
    micCleanupRef.current?.();
    cancelAnimationFrame(holdRef.current.raf);
    holdRef.current = { raf: 0, active: false, progress: 0, last: 0, shown: -1 };
    stopBreathSound.current();
    setHolding(false);
    setHoldLive(false);
    setHoldHint(false);
    breath.set(0);
    setSimStatus('idle');
    setTestProgress(0);
    setIsTesting(false);
    setBacValue(0.00);
    setSelectedPreset('sober');
    setIntakeMode('valid_breath');
    setMicNotice(null);
    synth.playRelayClick();
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (subscribeEmail && subscribeEmail.includes('@')) {
      setSubscribeSubmitted(true);
    }
  };

  // Hero readout: rises with the test progress, then holds the measured value.
  const heroValue = isTesting
    ? bacValue * (testProgress / 100)
    : simStatus === 'passed' || simStatus === 'locked' ? bacValue : 0;
  const heroAlarm = simStatus === 'locked' || simStatus === 'cheat_blocked';

  const stateText = (on: boolean) => (on ? 'text-accent' : 'text-ink');

  // Hero status island: say clearly that the number is a simulation, and in which phase it is.
  const island = {
    tr: { sim: 'Simülasyon', waiting: 'Örnek bekleniyor', measuring: 'Ölçüm sürüyor', result: 'Demo sonucu' },
    en: { sim: 'Simulation', waiting: 'Waiting for a sample', measuring: 'Measuring', result: 'Demo result' },
    de: { sim: 'Simulation', waiting: 'Probe ausstehend', measuring: 'Messung läuft', result: 'Demo-Ergebnis' }
  }[lang];
  const heroPhase = isTesting || simStatus === 'testing' ? 'measuring' : simStatus === 'idle' ? 'waiting' : 'result';

  const navItems = [
    { id: 'problem', label: t.nav.problem },
    { id: 'how-it-works', label: t.nav.howItWorks },
    { id: 'simulator', label: t.nav.simulator },
    { id: 'features', label: t.nav.features },
    { id: 'team', label: t.nav.team }
  ];
  const isAlarm = simStatus === 'locked' || simStatus === 'cheat_blocked';

  // Into and out of the 3D simulator behind a shutter; the page underneath stays still meanwhile
  const shutterTimers = useRef<number[]>([]);
  const runShutter = (label: string, swap: () => void) => {
    if (reduced) {
      swap();
      return;
    }
    shutterTimers.current.forEach(clearTimeout);
    setShutter(label);
    shutterTimers.current = [
      window.setTimeout(swap, 640),
      window.setTimeout(() => setShutter(null), 860),
    ];
  };
  const preloadSim = () => {
    void import('./components/CarSimulator3D.tsx');
  };
  // Fetch the simulator quietly once the page has settled, so opening it is instant.
  useEffect(() => {
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    const id = window.setTimeout(() => (idle ? idle(preloadSim) : preloadSim()), 6000);
    return () => window.clearTimeout(id);
  }, []);
  const openSim = () => {
    preloadSim();
    setMenuOpen(false);
    runShutter(t.simulator.experience3dBtn, () => setShow3dSim(true));
  };
  const closeSim = () => runShutter('AlcoholiCar', () => setShow3dSim(false));
  useEffect(() => () => shutterTimers.current.forEach(clearTimeout), []);
  useEffect(() => {
    if (!show3dSim) return;
    scrollLock.add('sim');
    return () => scrollLock.remove('sim');
  }, [show3dSim]);

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const [presenting, setPresenting] = useState(false);
  const exitPresent = useCallback(() => setPresenting(false), []);
  const startPresent = () => {
    setMenuOpen(false);
    setPresenting(true);
    scrollToTarget('top');
  };
  const navigateTo = (id: string) => {
    setMenuOpen(false);
    scrollLock.remove('menu');
    requestAnimationFrame(() => scrollToTarget(`#${id}`));
  };

  const motionToggle = (
    <Segmented
      size="sm"
      ariaLabel={xp.animations}
      value={reduced ? 'off' : 'on'}
      onChange={(v: 'on' | 'off') => setPref(v === 'on' ? 'full' : 'reduced')}
      options={[
        { value: 'on', label: xp.on },
        { value: 'off', label: xp.off }
      ]}
    />
  );
  const soundToggle = (
    <Segmented
      size="sm"
      ariaLabel={xp.sound}
      value={soundEnabled ? 'on' : 'off'}
      onChange={(v: 'on' | 'off') => setSoundEnabled(v === 'on')}
      options={[
        { value: 'on', label: xp.on },
        { value: 'off', label: xp.off }
      ]}
    />
  );

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col font-sans">
      <a
        href="#problem"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[130] focus:px-4 focus:py-2 focus:rounded-full focus:bg-ink focus:text-paper focus:text-[13px] focus:font-medium"
      >
        {xp.skip}
      </a>
      <SmoothScroll />
      <Cursor />
      <PointerGlow />
      <Preloader label={t.hero.metricLimitLabel} />
      <ChapterRail chapters={navItems} active={activeSection} theme={railBand} />
      <Shutter cover={shutter !== null} label={shutter ?? ''} />
      <PresentMode on={presenting} onExit={exitPresent} hint={xp.presentHint} />
      <MotionNotice text={xp.notice} turnOn={xp.noticeOn} keepOff={xp.noticeKeep} />

      {/* 1. TOP BAR */}
      <header data-theme={menuOpen ? 'night' : headerBand} className="sticky top-0 z-50 glass-bar">
        <div className={`${WRAP} flex items-center justify-between gap-4 h-[52px]`}>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              scrollToTarget('top');
            }}
            className="whitespace-nowrap shrink-0 font-display font-semibold text-[19px] sm:text-[21px] tracking-[-0.02em] text-ink transition-colors duration-300"
          >
            Alcoholi<span className="text-accent transition-colors duration-300">Car</span>
          </a>

          <div className="flex items-center gap-5 lg:gap-8 min-w-0">
            <nav className="hidden lg:flex items-center gap-7 text-[12px]">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={activeSection === item.id ? 'true' : undefined}
                  className={`relative py-1 whitespace-nowrap transition-colors duration-300 ${
                    activeSection === item.id ? 'text-ink' : 'text-ink-2 hover:text-ink'
                  }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 -bottom-[9px] h-px bg-ink transition-opacity duration-300 ${
                      activeSection === item.id ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </a>
              ))}
            </nav>

            <Segmented
              size="sm"
              ariaLabel="Language"
              value={lang}
              onChange={(l: Language) => setLang(l)}
              options={(['en', 'tr', 'de'] as Language[]).map((l) => ({ value: l, label: <span className="uppercase">{l}</span> }))}
            />

            <div className="hidden sm:block">
              <Magnetic>
                <a
                  href="#simulator"
                  className="inline-flex items-center px-3.5 py-1 rounded-full bg-ink text-paper text-[12px] font-medium whitespace-nowrap hover:bg-ink-hover transition-colors duration-300"
                >
                  {t.nav.trySimulator}
                </a>
              </Magnetic>
            </div>

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="lg:hidden p-1.5 -mr-1.5 text-ink"
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
              aria-controls="site-menu"
            >
              {menuOpen ? <CloseIcon className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <motion.div
          aria-hidden="true"
          className="absolute left-0 right-0 bottom-0 h-[2px] bg-accent origin-left"
          style={{ scaleX: reduceMotion ? scrollYProgress : smoothProgress }}
        />
      </header>

      <MenuOverlay
        open={menuOpen}
        label={xp.menu}
        items={navItems}
        active={activeSection}
        onNavigate={navigateTo}
        onClose={closeMenu}
        footer={
          <div className="flex flex-col gap-5">
            <button type="button" onClick={openSim} className="btn-primary self-start px-5 py-2.5 text-[15px] font-medium">
              {t.simulator.experience3dBtn}
            </button>
            <div className="flex flex-wrap items-center justify-between gap-4 text-[13px] text-ink-2">
              <span className="flex items-center gap-3">
                {xp.animations}
                {motionToggle}
              </span>
              <span className="tabular-nums">{xp.clock(clock)}</span>
            </div>
          </div>
        }
      />

      {/* 2. HERO: the measurement itself, live. No drawing of hardware that does not exist yet. */}
      <section ref={heroRef} data-theme="night" data-band="night" className="relative bg-paper flex flex-col lg:min-h-[max(640px,calc(100svh-52px))]">
        <BreathTrace level={breath} status={simStatus} anchorRef={islandRef} />
        <div className={`${WRAP} relative z-10 w-full flex-1 flex flex-col pt-12 sm:pt-16 lg:pt-12 pb-16 lg:pb-12`}>
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 lg:gap-12">
            <div>
              <LoadIn delay={INTRO_DELAY}>
                <div className="font-display text-[19px] sm:text-[21px] font-semibold tracking-[-0.015em] text-ink-2">{t.hero.badgeStatus}</div>
              </LoadIn>
              <KineticTitle
                delay={INTRO_DELAY + 0.05}
                text={`${t.hero.titleLine1} ${t.hero.titleLine2}`}
                className="mt-3 font-display font-semibold text-[clamp(2.5rem,min(5.2vw,9svh),5rem)] leading-[1.02] tracking-[-0.035em] text-ink max-w-[22ch]"
              />
            </div>
            <LoadIn delay={INTRO_DELAY + 0.5} className="shrink-0 lg:pb-2">
              <Magnetic>
                <button
                  type="button"
                  onClick={openSim}
                 
                  className="btn-secondary px-6 py-3 text-[15px] font-medium whitespace-nowrap"
                >
                  {t.simulator.experience3dBtn}
                </button>
              </Magnetic>
            </LoadIn>
          </div>

          <LoadIn delay={INTRO_DELAY + 0.3} className="mt-16 lg:mt-auto lg:pt-10 grid lg:grid-cols-12 gap-8">
            <div ref={islandRef} className="lg:col-start-5 lg:col-span-8 glass-surface rounded-[32px] px-6 py-6 sm:px-9 sm:py-8">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px]" aria-live="polite">
                <span className="px-2.5 py-0.5 rounded-full bg-hair/[0.08] text-ink font-medium">{island.sim}</span>
                <span className={heroPhase === 'measuring' ? 'text-ink' : 'text-ink-2'}>{island[heroPhase]}</span>
              </div>
              <div className="mt-4 flex items-baseline gap-3 sm:gap-4">
                <Odometer
                  value={heroValue}
                  sep={decimalSep}
                  className={`font-display font-semibold tabular-nums leading-[0.86] tracking-[-0.055em] text-[clamp(5.5rem,min(15vw,21svh),13.5rem)] transition-colors duration-500 ${
                    heroAlarm ? 'text-accent' : heroPhase === 'waiting' ? 'text-ink-2' : 'text-ink'
                  }`}
                />
                <span className="font-display text-[clamp(1rem,1.6vw,1.5rem)] font-medium text-ink-2">% BAC</span>
              </div>

              {/* Scale from 0 to 0.25 with the 0.05 cutoff marked */}
              <div className="mt-6 relative h-[2px] bg-track" aria-hidden="true">
                <div className="absolute inset-y-0 left-0 bg-ink" style={{ width: `${Math.min(heroValue, 0.05) / 0.25 * 100}%` }} />
                {heroValue > 0.05 && (
                  <div className="absolute inset-y-0 bg-accent" style={{ left: '20%', width: `${(Math.min(heroValue, 0.25) - 0.05) / 0.25 * 100}%` }} />
                )}
                <div className="absolute -top-2 h-[18px] w-px bg-ink-2" style={{ left: '20%' }} />
              </div>
              <div className="mt-3 relative h-4 text-[12px] text-ink-2 tabular-nums">
                <span className="absolute left-0">{t.simulator.soberLabel}</span>
                <span className="absolute pl-1.5 sm:pl-0 sm:-translate-x-1/2 whitespace-nowrap" style={{ left: '20%' }}>{t.simulator.limitLabel}</span>
                <span className="absolute right-0">{t.simulator.dangerousLabel}</span>
              </div>

              {heroPhase === 'result' && (
                <p className={`mt-6 text-[17px] font-medium transition-colors duration-500 ${heroAlarm ? 'text-accent' : 'text-ink'}`}>
                  {simStatus === 'passed' && t.simulator.statusPassedTitle}
                  {simStatus === 'locked' && t.simulator.statusLockedTitle}
                  {simStatus === 'cheat_blocked' && t.simulator.statusCheatTitle}
                </p>
              )}
              {micNotice && <p className="mt-2 text-[13px] text-ink-2">{micNotice}</p>}

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-4">
                <Segmented
                  glow
                  ariaLabel={t.simulator.selectScenario}
                  value={selectedPreset}
                  onChange={(id: 'sober' | 'impaired') => handleSelectPreset(id, id === 'sober' ? 0 : 0.08)}
                  options={[
                    { value: 'sober', label: '0.00%' },
                    { value: 'impaired', label: '0.08%' }
                  ]}
                />
                <HoldButton
                  progress={holdLive ? testProgress : 0}
                  active={holding}
                  label={xp.hold}
                  activeLabel={xp.holding}
                  describedBy="hold-hint"
                  onStart={startHold}
                  onEnd={endHold}
                />
                <button
                  type="button"
                  onClick={(e) => {
                    glowAt(e.currentTarget);
                    startMicBlowTest();
                  }}
                  className="text-[15px] text-ink hover:text-ink-2 transition-colors duration-300 whitespace-nowrap"
                >
                  {isMicListening
                    ? lang === 'tr' ? 'Dinleniyor...' : lang === 'de' ? 'Hört zu...' : 'Listening...'
                    : lang === 'tr' ? 'Mikrofona üfle' : lang === 'de' ? 'Ins Mikrofon pusten' : 'Blow into your microphone'}
                </button>
              </div>
              <p id="hold-hint" aria-live="polite" className={holdHint ? 'mt-4 text-[13px] text-ink' : 'sr-only'}>
                {holdHint ? xp.tooShort : xp.holdHint}
              </p>
            </div>
          </LoadIn>
        </div>
      </section>

      {/* 2a'. TICKER of the test scenarios */}
      <div data-theme="night" data-band="night" className="bg-paper">
        <Marquee items={presets.map((p) => ({ label: p.label, alarm: p.bac >= 0.05 }))} />
      </div>

      {/* 2a. STATEMENT: the subtitle, lighting up word by word */}
      <section data-theme="night" data-band="night" className="bg-paper">
        <div className={`${WRAP} py-32 lg:py-48`}>
          <ScrollText
            text={t.hero.subtitle}
            className="font-display font-semibold text-[clamp(1.75rem,3.6vw,3.25rem)] leading-[1.16] tracking-[-0.025em] text-ink max-w-[30ch]"
          />
          <Reveal className="mt-20 lg:mt-28 max-w-md lg:ml-auto lg:mr-[8.333%]">
            <div className="text-[17px] font-medium text-ink">{t.hero.badgePhase}</div>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{t.hero.stageNote}</p>
          </Reveal>
        </div>
      </section>

      {/* 3. WHY IT MATTERS */}
      <section id="problem" data-theme="night" data-band="night" className="bg-paper scroll-mt-[52px]">
        <div className={`${WRAP} pt-16`}>
          <ChapterMark n={1} />
        </div>
        <div className={WRAP}>
          <ImpairmentScene copy={xp.impair} title={t.problem.title} sep={decimalSep} />
        </div>
        <div className={`${WRAP} pb-28 lg:pb-40`}>
          <figure className="mt-4 lg:w-1/2 lg:ml-auto">
            <ZoomImage
              src={crashPhoto}
              alt="Wrecked car after an alcohol-related crash"
              className="rounded-[24px] aspect-[575/453]"
            />
            <figcaption className="mt-3 text-[12px] text-ink-2">CDC / Public Health Image Library #973</figcaption>
          </figure>

          <div className="mt-20 lg:mt-28 grid lg:grid-cols-12 gap-8">
            <ScrollText
              text={t.problem.desc}
              className="lg:col-span-8 font-display font-semibold text-[clamp(1.4rem,2.4vw,2.1rem)] leading-[1.25] tracking-[-0.02em] text-ink"
            />
          </div>

          <div className="mt-20 lg:mt-28 grid md:grid-cols-3 gap-12 md:gap-10">
            {[
              { title: t.problem.card1Title, desc: t.problem.card1Desc, note: t.problem.card1Fact },
              { title: t.problem.card2Title, desc: t.problem.card2Desc, note: t.problem.card2Fact },
              { title: t.problem.card3Title, desc: t.problem.card3Desc, note: t.problem.card3Fact }
            ].map((row, i) => (
              <div key={i}>
                <h3 className="font-display font-semibold text-[21px] leading-snug tracking-[-0.015em] text-ink">{stripIndex(row.title)}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{row.desc}</p>
                <p className="mt-4 text-[13px] text-ink-2">{row.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS: one readout stays pinned while the steps pass */}
      <section id="how-it-works" data-theme="day" data-band="day" className="bg-paper scroll-mt-[52px]">
        <div className={`${WRAP} pt-28 lg:pt-40`}>
          <Reveal className="max-w-3xl">
            <ChapterMark n={2} />
            <SectionTitle className="mt-4">{t.howItWorks.title}</SectionTitle>
            <p className="mt-6 text-[17px] sm:text-[19px] leading-[1.55] text-ink-2 max-w-2xl">{t.howItWorks.desc}</p>
          </Reveal>
          <AnatomyScene
            steps={[
              { title: stripIndex(t.howItWorks.step1Title), desc: t.howItWorks.step1Desc, note: t.howItWorks.step1Tag,
                readout: { from: 22.0, value: 34.2, decimals: 1, unit: '°C', sep: lang === 'de' ? ',' : '.', caption: t.simulator.antiCheatPass } },
              { title: stripIndex(t.howItWorks.step2Title), desc: t.howItWorks.step2Desc, note: t.howItWorks.step2Tag,
                readout: { from: 0, value: 0.08, decimals: 3, unit: '% BAC', sep: lang === 'de' ? ',' : '.', caption: t.simulator.currentBac } },
              { title: stripIndex(t.howItWorks.step3Title), desc: t.howItWorks.step3Desc, note: t.howItWorks.step3Tag,
                readout: { from: 12.6, value: 0, decimals: 1, unit: 'V', sep: lang === 'de' ? ',' : '.', alarm: true, caption: `${t.simulator.relayBus}: ${t.simulator.starterLocked}` } }
            ]}
          />
        </div>
      </section>

      {/* 4b. KEY FIGURES: three numbers, deliberately staggered */}
      <section data-theme="day" data-tone="deep" data-band="day" className="bg-paper">
        <div className={`${WRAP} py-28 lg:py-40`}>
          <dl className="grid grid-cols-1 md:grid-cols-12 gap-y-16 md:gap-x-8">
            {[
              { k: t.hero.metricResponseLabel, v: t.hero.metricResponse, pos: 'md:col-span-5' },
              { k: t.hero.metricRelayLabel, v: t.hero.metricRelay, pos: 'md:col-span-5 md:col-start-7 md:mt-24' },
              { k: t.hero.metricLimitLabel, v: t.hero.metricLimit, pos: 'md:col-span-5 md:col-start-3 md:mt-4' }
            ].map((m, i) => (
              <Reveal key={m.k} delay={i * 0.12} className={`flex flex-col-reverse ${m.pos}`}>
                <dt className="mt-4 text-[17px] text-ink-2">{m.k}</dt>
                <dd className="font-display font-semibold text-[clamp(3.25rem,7.5vw,7rem)] leading-none tracking-[-0.045em] text-ink tabular-nums whitespace-nowrap">
                  <CountUp value={m.v} />
                </dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      {/* 4c. COCKPIT PHOTO / WIRING SCHEMATIC */}
      <section data-theme="day" data-band="day" className="bg-paper">
        <div className={`${WRAP} py-28 lg:py-40`}>
          <div id="cockpit-plate">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
              <Reveal>
                <SectionTitle className="max-w-[16ch]">
                  {heroViewMode === 'photo'
                    ? lang === 'tr' ? 'Araç Kokpit Entegrasyonu' : lang === 'de' ? 'Cockpit-Integration' : 'Vehicle Cockpit Integration'
                    : lang === 'tr' ? 'Sistem Bağlantı ve Akış Şeması' : lang === 'de' ? 'System-Schaltplan' : 'System Wiring Schematic'}
                </SectionTitle>
              </Reveal>
              <Segmented
                value={heroViewMode}
                onChange={(m: 'photo' | 'blueprint') => setHeroViewMode(m)}
                options={[
                  { value: 'photo', label: lang === 'tr' ? 'Kokpit Görünümü' : lang === 'de' ? 'Cockpit-Foto' : 'Cockpit View' },
                  { value: 'blueprint', label: lang === 'tr' ? 'Devre Şeması' : lang === 'de' ? 'Schaltplan' : 'Wiring Schematic' }
                ]}
              />
            </div>

            <div className="mt-12 lg:mt-16">
              {heroViewMode === 'photo' ? (
                <figure>
                  <ZoomImage
                    src={cockpitRealPhoto}
                    alt="Car cockpit interior with unbranded steering wheel"
                    className="rounded-[24px] bg-panel aspect-[4/3] sm:aspect-[16/9]"
                  />
                  <figcaption className="mt-6 grid lg:grid-cols-12 gap-4">
                    <div className="lg:col-span-5 text-[17px] text-ink font-medium">{t.hero.telemetryRelayTitle}</div>
                    <div className="lg:col-start-7 lg:col-span-6 text-[15px] leading-relaxed text-ink-2">
                      {t.hero.telemetryRelayDesc}
                      <span className="mt-3 flex flex-wrap gap-x-6 gap-y-1">
                        <span>{t.hero.telemetryChip}</span>
                        <span>{t.hero.telemetrySolenoid}</span>
                        <span>{t.hero.telemetryReady}</span>
                      </span>
                    </div>
                  </figcaption>
                </figure>
              ) : (
                <div data-theme="night" className="rounded-[24px] bg-panel p-3 sm:p-5">
                  <CockpitBlueprint
                    isRelayArmed={bacValue < 0.05}
                    bacLevel={bacValue}
                    lang={lang}
                    intakeMode={intakeMode}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 5. INTERACTIVE TEST & CALIBRATION BENCH */}
      <section id="simulator" data-theme="night" data-band="night" className="bg-paper scroll-mt-[52px]">
        <div className={`${WRAP} py-28 lg:py-40`}>

          <div className="grid lg:grid-cols-12 gap-8 items-end">
            <Reveal className="lg:col-span-8">
                            <ChapterMark n={3} />
              <SectionTitle className="mt-4 max-w-[18ch]">{t.simulator.title}</SectionTitle>
              <p className="mt-6 text-[17px] sm:text-[19px] leading-[1.55] text-ink-2 max-w-2xl">{t.simulator.desc}</p>
            </Reveal>
            <Reveal delay={0.1} className="lg:col-span-4 lg:justify-self-end flex flex-wrap items-center gap-x-6 gap-y-3">
              <Magnetic>
                <button
                  type="button"
                  onClick={openSim}
                 
                  className="btn-primary px-6 py-3 text-[15px] font-medium whitespace-nowrap"
                >
                  {t.simulator.experience3dBtn}
                </button>
              </Magnetic>
              <button
                type="button"
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="text-[13px] text-ink-3 hover:text-ink-2 transition-colors duration-300"
                aria-pressed={soundEnabled}
              >
                {soundEnabled ? t.hero.soundOn : t.hero.soundOff}
              </button>
            </Reveal>
          </div>

          {/* Console */}
          <Reveal delay={0.1} className="mt-16 lg:mt-20">
            <div className="rounded-[28px] bg-[#161617] px-5 py-6 sm:p-10">

              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/[0.07]">
                <span className="font-display text-[19px] font-semibold tracking-[-0.015em] text-ink">
                  {lang === 'tr' ? 'Canlı Test ve Röle Konsolu' : lang === 'de' ? 'Live-Test- und Relaiskonsole' : 'Live Test & Relay Console'}
                </span>
                <button
                  type="button"
                  onClick={handleConnectBle}
                  className={`px-4 py-1.5 rounded-full border text-[13px] transition-colors duration-300 ${
                    bleStatus === 'connected' ? 'border-ink text-ink' : 'border-[#2c2c2f] text-ink-2 hover:border-[#4a4a4e]'
                  }`}
                >
                  {bleStatus === 'connected'
                    ? `BLE: ${bleDeviceName}`
                    : bleStatus === 'connecting'
                    ? '...'
                    : lang === 'tr'
                    ? 'Donanım Bağla (Bluetooth)'
                    : lang === 'de'
                    ? 'Hardware verbinden (BLE)'
                    : 'Connect Hardware (BLE)'}
                </button>
              </div>

              {bleMessage && <p className="mt-5 text-[13px] text-ink-2">{bleMessage}</p>}

              <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">

                {/* Controls */}
                <div className="lg:col-span-5 space-y-9">

                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2 text-[13px]">
                      <span className="font-medium text-ink">{t.simulator.selectScenario}</span>
                      <span className="text-ink-3">{t.simulator.thresholdNotice}</span>
                    </div>
                    <div className="mt-3">
                      {presets.map((preset) => {
                        const isSelected = selectedPreset === preset.id;
                        const isDanger = preset.bac >= 0.05;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={(e) => {
                              glowAt(e.currentTarget);
                              handleSelectPreset(preset.id, preset.bac);
                            }}
                            aria-pressed={isSelected}
                            className={`w-full text-left py-3 border-b border-white/[0.06] flex items-center justify-between gap-4 transition-colors duration-300 ${
                              isSelected ? 'text-ink' : 'text-ink-3 hover:text-ink-2'
                            }`}
                          >
                            <span className="min-w-0">
                              <span className="block text-[15px] font-medium">{preset.label}</span>
                              <span className={`block text-[13px] mt-0.5 ${isSelected ? 'text-ink-2' : 'text-ink-3'}`}>{preset.desc}</span>
                            </span>
                            <span className={`shrink-0 text-[15px] tabular-nums font-medium ${isSelected && isDanger ? 'text-accent' : ''}`}>
                              {preset.bac.toFixed(2)}%
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between text-[13px]">
                      <span className="font-medium text-ink">{t.simulator.customBac}</span>
                      <span className={`font-display text-[17px] font-semibold tabular-nums ${stateText(bacValue >= 0.05)}`}>
                        {bacValue.toFixed(3)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="0.25"
                      step="0.005"
                      value={bacValue}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        setBacValue(val);
                        setSelectedPreset('custom');
                        setSimStatus('idle');
                      }}
                      className="industrial-slider mt-4"
                      aria-label={t.simulator.customBac}
                    />
                    <div className="mt-2 flex justify-between text-[12px] text-ink-3 tabular-nums">
                      <span>{t.simulator.soberLabel}</span>
                      <span className="text-ink-2">{t.simulator.limitLabel}</span>
                      <span>{t.simulator.dangerousLabel}</span>
                    </div>
                  </div>

                  <div>
                    <div className="text-[13px] font-medium text-ink">{t.simulator.intakeGateTitle}</div>
                    <Segmented
                      fill
                      shape="rounded"
                      className="mt-3"
                      ariaLabel={t.simulator.intakeGateTitle}
                      value={intakeMode}
                      onChange={(m: 'valid_breath' | 'cheat_balloon') => {
                        setIntakeMode(m);
                        setSimStatus('idle');
                        synth.playTick();
                      }}
                      options={[
                        { value: 'valid_breath', label: t.simulator.validBreathBtn },
                        { value: 'cheat_balloon', label: t.simulator.cheatBalloonBtn }
                      ]}
                    />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          glowAt(e.currentTarget);
                          runSimulationTest();
                        }}
                        disabled={isTesting}
                        className={`flex-1 min-w-[10rem] px-6 py-3 rounded-full text-[15px] font-medium transition-colors duration-300 ${
                          isTesting ? 'bg-[#18181a] text-ink-3 cursor-not-allowed' : 'bg-ink text-black hover:bg-white'
                        }`}
                      >
                        {isTesting ? t.simulator.analyzingBtn : t.simulator.breatheBtn}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          glowAt(e.currentTarget);
                          startMicBlowTest();
                        }}
                        className={`px-5 py-3 rounded-full text-[13px] font-medium whitespace-nowrap transition-colors duration-300 ${
                          isMicListening ? 'bg-panel-accent text-white' : 'tactile-btn-metal text-ink'
                        }`}
                        title={lang === 'tr' ? 'Gerçek mikrofona üfleyerek test et' : 'Blow into microphone'}
                      >
                        {isMicListening
                          ? lang === 'tr' ? 'Dinleniyor...' : 'Listening...'
                          : lang === 'tr' ? 'Mikrofona Üfle' : lang === 'de' ? 'Mikro-Test' : 'Blow Mic'}
                      </button>
                      <button
                        type="button"
                        onClick={handleResetSimulator}
                        className="px-2 py-3 text-[13px] text-ink-3 hover:text-ink-2 transition-colors duration-300 whitespace-nowrap"
                      >
                        {t.simulator.resetTitle}
                      </button>
                    </div>

                    {isMicListening && (
                      <div className="mt-5 text-[13px]">
                        <div className="flex items-center justify-between text-ink">
                          <span>
                            {lang === 'tr'
                              ? 'Mikrofona 2 saniye üfleyin...'
                              : lang === 'de'
                              ? '2 Sekunden ins Mikrofon pusten...'
                              : 'Blow into microphone for 2s...'}
                          </span>
                          <span className="tabular-nums">{testProgress}%</span>
                        </div>
                        <div className="mt-2 h-1 w-full rounded-full bg-[#1c1c1e] overflow-hidden">
                          <div
                            className="h-full bg-accent"
                            style={{ width: `${Math.max(testProgress, micAirflowLevel * 0.25)}%` }}
                          />
                        </div>
                        <div className="mt-2 flex justify-between text-ink-3 tabular-nums">
                          <span>{lang === 'tr' ? 'Hava Akışı' : 'Airflow'}: {micAirflowLevel}%</span>
                          <span>{lang === 'tr' ? 'Hedef' : 'Target'}: 100%</span>
                        </div>
                      </div>
                    )}

                    {micNotice && <p className="mt-4 text-[13px] text-ink-2">{micNotice}</p>}
                  </div>
                </div>

                {/* Readout */}
                <div className="lg:col-span-7 lg:pl-12 lg:border-l border-white/[0.07]">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-medium text-ink">{t.simulator.sampleIntake}</span>
                    <span className={isTesting ? 'text-accent' : 'text-ink-3'}>
                      {isTesting ? t.simulator.analyzingText : t.simulator.fuelCellMeasurement}
                    </span>
                  </div>

                  <div className="mt-8">
                    <div className="text-[13px] text-ink-3">{t.simulator.currentBac}</div>
                    <div className={`mt-2 font-display font-semibold text-[clamp(3.25rem,7vw,5rem)] leading-none tracking-[-0.04em] tabular-nums ${
                      isAlarm ? 'text-accent' : simStatus === 'passed' ? 'text-ink' : 'text-ink-3'
                    }`}>
                      {simStatus === 'passed' || simStatus === 'locked' ? `${bacValue.toFixed(3)}%` : '— —'}
                    </div>
                    <div className="mt-3 text-[13px] text-ink-3">{t.simulator.safeLimitText}</div>
                    <svg className="mt-6 w-full h-10" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true">
                      <path
                        d={
                          isTesting
                            ? `M 0 20 Q 25 ${20 - (testProgress % 20)}, 50 20 T 100 20 T 150 20 T 200 20`
                            : isAlarm
                            ? 'M 0 20 L 30 6 L 60 34 L 90 6 L 120 34 L 150 10 L 200 20'
                            : simStatus === 'passed'
                            ? 'M 0 20 Q 50 13, 100 20 T 200 20'
                            : 'M 0 20 L 200 20'
                        }
                        fill="none"
                        stroke={isAlarm || isTesting ? '#d63a33' : simStatus === 'passed' ? '#f5f5f7' : '#3a3a3d'}
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                      />
                    </svg>
                  </div>

                  <dl className="mt-8 text-[13px]">
                    <div className="py-4 border-t border-white/[0.07] grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-6">
                      <dt className="text-ink-3">{t.simulator.relayBus}</dt>
                      <dd className={`font-medium ${stateText(isAlarm)}`}>
                        {simStatus === 'passed'
                          ? t.simulator.starterEngaged
                          : simStatus === 'cheat_blocked'
                          ? t.simulator.starterCheatBlocked
                          : simStatus === 'locked'
                          ? t.simulator.starterLocked
                          : t.simulator.starterReady}
                      </dd>
                    </div>
                    <div className="py-4 border-t border-white/[0.07] grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-6">
                      <dt className="text-ink-3">{t.simulator.intakeGateTitle}</dt>
                      <dd className={`font-medium ${stateText(simStatus === 'cheat_blocked' || intakeMode === 'cheat_balloon')}`}>
                        {intakeMode === 'cheat_balloon'
                          ? t.simulator.antiCheatFail
                          : simStatus === 'passed' || simStatus === 'locked'
                          ? t.simulator.antiCheatPass
                          : t.simulator.antiCheatStandby}
                      </dd>
                    </div>
                    <div className="py-4 border-t border-white/[0.07] grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-6">
                      <dt className="text-ink-3">
                        {lang === 'tr' ? 'Acil LTE Bildirimi' : lang === 'de' ? 'LTE-Notfallmeldung' : 'Emergency LTE Link'}
                      </dt>
                      <dd className={`font-medium ${stateText(simStatus === 'locked')}`}>
                        {simStatus === 'locked' ? t.simulator.lteTxActive : t.simulator.lteStandby}
                      </dd>
                    </div>
                    <div className="py-4 border-t border-white/[0.07] grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-6">
                      <dt className="text-ink-3">
                        {lang === 'tr' ? 'Sistem Değerlendirmesi' : lang === 'de' ? 'Systemstatus' : 'System Assessment'}
                      </dt>
                      <dd className="font-medium text-ink">
                        {simStatus === 'passed' && t.simulator.statusPassedTitle}
                        {simStatus === 'locked' && t.simulator.statusLockedTitle}
                        {simStatus === 'cheat_blocked' && t.simulator.statusCheatTitle}
                        {simStatus === 'testing' && t.simulator.statusTestingTitle}
                        {simStatus === 'idle' && t.simulator.statusIdleTitle}
                        {simStatus === 'cheat_blocked' && (
                          <span className="block mt-1 font-normal text-ink-2 leading-relaxed">{t.simulator.statusCheatDesc}</span>
                        )}
                      </dd>
                    </div>
                  </dl>

                  {simStatus === 'locked' && (
                    <div className="mt-8">
                      <EmergencyPhoneMock
                        bacValue={bacValue}
                        lang={lang}
                        gpsText={t.simulator.gpsText}
                        onSoundClick={() => synth.playTick()}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Widmark estimator */}
              <div className="mt-12 pt-8 border-t border-white/[0.07]">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-display text-[17px] font-semibold tracking-[-0.01em] text-ink">{t.simulator.calcTitle}</span>
                  <span className="font-display text-[17px] font-medium tabular-nums text-ink-2">
                    {t.simulator.calcEst.replace('{bac}', estimatedBac.toFixed(3))}
                  </span>
                </div>

                <div className="mt-6 grid grid-cols-2 sm:grid-cols-5 gap-x-6 gap-y-6 items-end text-[13px]">
                  {[
                    { label: t.simulator.drinksLabel, value: `${drinksCount}`, dec: () => setDrinksCount(Math.max(0, drinksCount - 1)), inc: () => setDrinksCount(drinksCount + 1) },
                    { label: t.simulator.hoursLabel, value: `${hoursElapsed}h`, dec: () => setHoursElapsed(Math.max(1, hoursElapsed - 1)), inc: () => setHoursElapsed(hoursElapsed + 1) }
                  ].map((s) => (
                    <div key={s.label}>
                      <span className="block mb-2 text-ink-3">{s.label}</span>
                      <div className="flex items-center gap-3">
                        <button type="button" onClick={s.dec} aria-label="−" className="w-8 h-8 rounded-full bg-[#18181a] text-ink hover:bg-[#232325] transition-colors duration-300">−</button>
                        <span className="min-w-[2ch] text-center text-[15px] font-medium text-ink tabular-nums">{s.value}</span>
                        <button type="button" onClick={s.inc} aria-label="+" className="w-8 h-8 rounded-full bg-[#18181a] text-ink hover:bg-[#232325] transition-colors duration-300">+</button>
                      </div>
                    </div>
                  ))}
                  <div>
                    <span className="block mb-2 text-ink-3">{t.simulator.weightLabel}</span>
                    <select
                      value={userWeight}
                      onChange={(e) => setUserWeight(parseInt(e.target.value))}
                      className="h-8 w-full rounded-full bg-[#18181a] px-3 text-ink border-0"
                    >
                      <option value="55">55 kg</option>
                      <option value="60">60 kg</option>
                      <option value="70">70 kg</option>
                      <option value="80">80 kg</option>
                      <option value="90">90 kg</option>
                    </select>
                  </div>
                  <div>
                    <span className="block mb-2 text-ink-3">
                      {lang === 'tr' ? 'Dağılım (r)' : lang === 'de' ? 'Faktor (r)' : 'Factor (r)'}
                    </span>
                    <Segmented
                      fill
                      size="sm"
                      value={userGender}
                      onChange={(g: 'male' | 'female') => setUserGender(g)}
                      options={[
                        { value: 'male', label: lang === 'tr' ? 'E·0.68' : 'M·0.68', title: 'r = 0.68' },
                        { value: 'female', label: lang === 'tr' ? 'K·0.55' : lang === 'de' ? 'W·0.55' : 'F·0.55', title: 'r = 0.55' }
                      ]}
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <button
                      type="button"
                      onClick={() => {
                        setBacValue(estimatedBac);
                        setSelectedPreset('custom');
                        setSimStatus('idle');
                        synth.playTick();
                      }}
                      className="w-full h-8 rounded-full text-[13px] font-medium text-ink tactile-btn-metal"
                    >
                      {t.simulator.applyBtn}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Reflex & braking distance mini game */}
          <ReflexBrakingGame
            lang={lang}
            currentBac={bacValue}
            onSoundTrigger={(type) => {
              if (type === 'tick') synth.playTick();
              else if (type === 'alert') synth.playLockoutAlert();
              else synth.playRelayClick();
            }}
          />
        </div>
      </section>

      {/* 6. ARCHITECTURE: vertical scroll moves the modules sideways */}
      <section id="features" data-theme="day" data-tone="deep" data-band="day" className="bg-paper scroll-mt-[52px] py-16 lg:py-24">
        <HorizontalRail
          intro={
            <div className={`${WRAP} w-full`}>
              <ChapterMark n={4} />
              <div className="mt-4 grid lg:grid-cols-12 gap-6 items-end">
                <SectionTitle className="lg:col-span-7 !text-[clamp(2rem,4vw,3.75rem)]">{t.features.title}</SectionTitle>
                <p className="lg:col-start-9 lg:col-span-4 text-[15px] leading-[1.55] text-ink-2">{t.features.desc}</p>
              </div>
            </div>
          }
          items={[
            { title: t.features.feat1Title, desc: t.features.feat1Desc, tag: t.features.feat1Tag },
            { title: t.features.feat2Title, desc: t.features.feat2Desc, tag: t.features.feat2Tag },
            { title: t.features.feat3Title, desc: t.features.feat3Desc, tag: t.features.feat3Tag },
            { title: t.features.feat4Title, desc: t.features.feat4Desc, tag: t.features.feat4Tag },
            { title: t.features.feat5Title, desc: t.features.feat5Desc, tag: t.features.feat5Tag },
            { title: t.features.feat6Title, desc: t.features.feat6Desc, tag: t.features.feat6Tag }
          ]}
        />
      </section>

      {/* 7. TEAM */}
      <section id="team" data-theme="day" data-band="day" className="bg-paper scroll-mt-[52px]">
        <div className={`${WRAP} py-28 lg:py-40`}>
          <Reveal className="max-w-3xl">
            <ChapterMark n={5} />
            <SectionTitle className="mt-4">{t.team.badge}</SectionTitle>
            <p className="mt-6 text-[17px] sm:text-[19px] leading-[1.55] text-ink-2">{t.team.desc}</p>
          </Reveal>

          <div className="mt-20 grid md:grid-cols-3 gap-12 md:gap-10">
            {[
              { role: t.team.member1Role, desc: t.team.member1Desc },
              { role: t.team.member2Role, desc: t.team.member2Desc },
              { role: t.team.member3Role, desc: t.team.member3Desc }
            ].map((m, idx) => (
              <div key={idx}>
                <h3 className="font-display font-semibold text-[19px] tracking-[-0.015em] text-ink">{m.role}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{m.desc}</p>
              </div>
            ))}
          </div>

          <Reveal className="mt-24 lg:mt-32 grid lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-start-5 lg:col-span-6">
              <h3 className="font-display font-semibold text-[28px] sm:text-[32px] leading-tight tracking-[-0.025em] text-ink">{t.team.visionTitle}</h3>
              <p className="mt-4 text-[17px] leading-[1.55] text-ink-2">{t.team.visionDesc}</p>
            </div>
            <div className="lg:col-span-2 lg:justify-self-end">
              <a href="#simulator" className="text-[15px] text-ink hover:text-ink-2 transition-colors duration-300 whitespace-nowrap">
                {t.team.exploreBtn}
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 8. FAQ & UPDATES */}
      <section data-theme="day" data-tone="deep" data-band="day" className="bg-paper">
        <div className={`${WRAP} py-28 lg:py-40 grid lg:grid-cols-12 gap-16 lg:gap-8`}>
          <Reveal className="lg:col-span-4">
            <SectionTitle className="!text-[clamp(2rem,3.2vw,3rem)]">{t.faq.title}</SectionTitle>
            <p className="mt-6 text-[17px] leading-[1.55] text-ink-2">{t.faq.desc}</p>
          </Reveal>

          <div className="lg:col-start-6 lg:col-span-7">
            <dl>
              {[
                { q: t.faq.q1, a: t.faq.a1 },
                { q: t.faq.q2, a: t.faq.a2 },
                { q: t.faq.q3, a: t.faq.a3 },
                { q: t.faq.q4, a: t.faq.a4 },
              ].map((item, idx) => (
                <div key={idx} className="py-7 border-t border-rule first:border-t-0 first:pt-0">
                  <dt className="font-display font-semibold text-[19px] tracking-[-0.015em] text-ink">{item.q}</dt>
                  <dd className="mt-3 text-[15px] leading-relaxed text-ink-2">{item.a}</dd>
                </div>
              ))}
            </dl>

            <Reveal className="mt-20">
              <h3 className="font-display font-semibold text-[24px] tracking-[-0.02em] text-ink">{t.faq.formTitle}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-2 max-w-md">{t.faq.formDesc}</p>

              {subscribeSubmitted ? (
                <p className="mt-6 text-[15px] text-ink">{t.faq.formSuccess}</p>
              ) : (
                <form onSubmit={handleSubscribe} className="mt-6 flex flex-col sm:flex-row gap-3 max-w-lg">
                  <input
                    type="email"
                    required
                    placeholder={t.faq.formPlaceholder}
                    value={subscribeEmail}
                    onChange={(e) => setSubscribeEmail(e.target.value)}
                    className="flex-1 min-w-0 px-5 py-3 rounded-full bg-field text-ink text-[15px] placeholder:text-ink-3 border border-transparent focus:outline-none focus:border-ink-2"
                  />
                  <button type="submit" className="btn-primary px-6 py-3 text-[15px] font-medium whitespace-nowrap shrink-0">
                    {t.faq.formBtn}
                  </button>
                </form>
              )}
            </Reveal>
          </div>
        </div>
      </section>

      {/* 9. FOOTER: the page lifts off it; chapters, settings, the giant wordmark */}
      <RevealFooter>
        {(footerInView) => (
          <div className="bg-paper border-t border-hair/[0.08]">
            <div className={`${WRAP} pt-14 sm:pt-20 grid gap-12 md:grid-cols-12`}>
              <nav aria-label={xp.chapters} className="md:col-span-6">
                <div className="text-[13px] text-ink-2">{xp.chapters}</div>
                <ul className="mt-4">
                  {navItems.map((item, i) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="group flex items-baseline gap-4 py-1.5 font-display font-semibold text-[clamp(1.25rem,2vw,1.6rem)] tracking-[-0.02em] text-ink hover:text-ink-2 transition-colors duration-300"
                      >
                        <span className="w-6 shrink-0 text-[12px] font-medium tabular-nums text-ink-2 group-hover:text-accent transition-colors duration-300">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="md:col-start-8 md:col-span-5 flex flex-col gap-4 text-[13px]">
                <div className="text-ink-2">{xp.settings}</div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-ink">{xp.animations}</span>
                  {motionToggle}
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-ink">{xp.sound}</span>
                  {soundToggle}
                </div>
                <button type="button" onClick={startPresent} className="hidden lg:inline-flex self-start mt-1 px-4 py-1.5 rounded-full border border-hair/[0.2] text-ink hover:border-hair/[0.5] transition-colors duration-300">
                  {xp.present}
                </button>
                <div className="pt-2 text-ink-2 tabular-nums">{xp.clock(clock)}</div>
              </div>
            </div>
            <div className="overflow-hidden px-4 sm:px-8 pt-10 sm:pt-14">
              <GiantWordmark play={footerInView} />
            </div>
            <div className={`${WRAP} py-6 flex flex-wrap items-center justify-between gap-4 text-[13px] text-ink-3`}>
              <span>
                © {new Date().getFullYear()} {t.footer.copyright}
              </span>
              <Magnetic>
                <button type="button" onClick={() => scrollToTarget('top')} className="py-1 text-ink hover:text-ink-2 transition-colors duration-300">
                  {xp.backToTop}
                </button>
              </Magnetic>
            </div>
          </div>
        )}
      </RevealFooter>

      {/* 3D Car & Cockpit Simulator Modal */}
      {show3dSim && (
        <React.Suspense fallback={<div className="fixed inset-0 z-50 bg-black" aria-hidden="true" />}>
        <CarSimulator3D
          initialBac={bacValue}
          lang={lang}
          t={t}
          onClose={closeSim}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled(!soundEnabled)}
        />
        </React.Suspense>
      )}

    </div>
  );
}

