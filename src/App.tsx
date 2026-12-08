import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Car,
  Lock,
  Bell,
  Wind,
  Smartphone,
  RotateCcw,
  Volume2,
  VolumeX,
  Zap,
  Send,
  CheckCircle2,
  ArrowRight,
  Menu,
  X as CloseIcon,
  Mic,
  Bluetooth,
  Camera,
  GitBranch
} from 'lucide-react';
import { translations, Language } from './locales.ts';

const PAGE_TITLES: Record<Language, string> = {
  en: 'AlcoholiCar — Smart Ignition Interlock & Safety System',
  tr: 'AlcoholiCar — Akıllı Marş Kilidi & Güvenlik Sistemi',
  de: 'AlcoholiCar — Intelligente Alkohol-Wegfahrsperre & Sicherheitssystem',
};
import CarSimulator3D from './components/CarSimulator3D.tsx';
import CockpitBlueprint from './components/CockpitBlueprint.tsx';
import EmergencyPhoneMock from './components/EmergencyPhoneMock.tsx';
import ReflexBrakingGame from './components/ReflexBrakingGame.tsx';
import HeroDeviceSketch from './components/HeroDeviceSketch.tsx';
import { motion, useInView, animate } from 'motion/react';
import crashPhoto from './assets/images/drunk_crash_cdc_phil_973.webp';
import cockpitRealPhoto from './assets/images/real_cockpit_interior_1792699063777.jpg';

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
}

const synth = new AudioSynth();

function Reveal({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Animates the first number inside a label like "< 2.8 sn" or "0,050%" when it scrolls into view. */
function CountUp({ value }: { value: string }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const match = value.match(/\d+(?:[.,]\d+)?/);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (!inView || !match) return;
    const raw = match[0];
    const sep = raw.includes(',') ? ',' : '.';
    const decimals = raw.split(/[.,]/)[1]?.length ?? 0;
    const target = parseFloat(raw.replace(',', '.'));
    const controls = animate(0, target, {
      duration: 1.4,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setShown(value.replace(raw, v.toFixed(decimals).replace('.', sep))),
    });
    return () => controls.stop();
  }, [inView]);
  return <span ref={ref}>{shown}</span>;
}

const stripIndex = (s: string) => s.replace(/^\s*\d+\.\s*/, '');

function SectionIntro({ badge, title, desc }: { badge: string; title: string; desc?: string }) {
  return (
    <Reveal className="lg:col-span-4">
      <div className="font-mono text-[11px] tracking-wider uppercase text-accent mb-5">{badge}</div>
      <h2 className="font-display font-medium text-4xl sm:text-5xl text-ink tracking-[-0.04em] leading-[1]">{title}</h2>
      {desc && <p className="mt-5 text-ink-2 leading-relaxed">{desc}</p>}
    </Reveal>
  );
}

function NumberedRows({ rows }: { rows: { title: string; desc: string; note: string }[] }) {
  return (
    <div className="lg:col-span-8 border-t border-ink">
      {rows.map((row, i) => (
        <Reveal key={i} delay={i * 0.08} className="grid grid-cols-[2.5rem_1fr] md:grid-cols-[3rem_14rem_1fr] gap-x-4 md:gap-x-8 gap-y-2 py-7 border-b border-rule">
          <div className="font-mono text-xs text-accent pt-1">{String(i + 1).padStart(2, '0')}</div>
          <h3 className="font-display font-semibold text-lg text-ink leading-snug">{stripIndex(row.title)}</h3>
          <div className="col-start-2 md:col-start-3 md:row-start-1">
            <p className="text-ink-2 leading-relaxed">{row.desc}</p>
            <div className="mt-3 font-mono text-[11px] uppercase tracking-wider text-ink-3">{row.note}</div>
          </div>
        </Reveal>
      ))}
    </div>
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [heroViewMode, setHeroViewMode] = useState<'photo' | 'blueprint'>('photo');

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

  const runSimulationTest = () => {
    if (isTesting) return;
    setIsTesting(true);
    setSimStatus('testing');
    setTestProgress(0);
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
        setIsTesting(false);
        if (intakeMode === 'cheat_balloon') {
          setSimStatus('cheat_blocked');
          synth.playLockoutAlert();
          return;
        }
        const isSafe = bacValue < 0.05;
        if (isSafe) {
          setSimStatus('passed');
          synth.playSuccessIgnition();
        } else {
          setSimStatus('locked');
          synth.playLockoutAlert();
        }
      }
    }, 65);
  };

  // Real Microphone Blow Test using Web Audio API
  const startMicBlowTest = async () => {
    if (isMicListening) {
      micCleanupRef.current?.();
      return;
    }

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

        if (avg > 24) {
          progress = Math.min(100, progress + 1.15);
          setTestProgress(Math.round(progress));
        } else {
          progress = Math.max(0, progress - 0.25);
          setTestProgress(Math.round(progress));
        }

        if (progress >= 100) {
          cleanup();
          setIsTesting(false);
          if (intakeMode === 'cheat_balloon') {
            setSimStatus('cheat_blocked');
            synth.playLockoutAlert();
            return;
          }
          const isSafe = bacValue < 0.05;
          if (isSafe) {
            setSimStatus('passed');
            synth.playSuccessIgnition();
          } else {
            setSimStatus('locked');
            synth.playLockoutAlert();
          }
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

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col font-sans">
      
      {/* 1. TOP BAR */}
      <header className="sticky top-0 z-50 bg-paper/95 backdrop-blur-sm border-b border-rule">
        <div className="max-w-[96rem] mx-auto flex items-center justify-between gap-4 px-5 sm:px-8 lg:px-12 py-4">
          
          <a href="#" className="flex items-center whitespace-nowrap shrink-0">
            <span className="font-display font-bold text-lg text-ink tracking-tight">Alcoholi<span className="text-accent">Car</span></span>
          </a>

          <nav className="hidden lg:flex items-center gap-8 text-sm text-ink-2">
            <a href="#problem" className="hover:text-ink transition-colors whitespace-nowrap shrink-0">{t.nav.problem}</a>
            <a href="#how-it-works" className="hover:text-ink transition-colors whitespace-nowrap shrink-0">{t.nav.howItWorks}</a>
            <a href="#simulator" className="hover:text-ink transition-colors whitespace-nowrap shrink-0">{t.nav.simulator}</a>
            <a href="#features" className="hover:text-ink transition-colors whitespace-nowrap shrink-0">{t.nav.features}</a>
            <a href="#team" className="hover:text-ink transition-colors whitespace-nowrap shrink-0">{t.nav.team}</a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="flex items-center border border-rule font-mono text-[11px]">
              {(['en', 'tr', 'de'] as Language[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  className={`px-2.5 py-1.5 transition-colors uppercase ${
                    lang === l ? 'bg-ink text-paper' : 'text-ink-3 hover:text-ink'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                const el = document.getElementById('simulator');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="btn-secondary px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 hidden sm:inline-flex"
            >
              <span>{t.nav.trySimulator}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 border border-rule text-ink hover:bg-paper-2"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <CloseIcon className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-paper border-t border-rule px-5 sm:px-8 py-4 space-y-4 text-sm">
            <nav className="flex flex-col">
              {[
                { href: '#problem', label: t.nav.problem },
                { href: '#how-it-works', label: t.nav.howItWorks },
                { href: '#simulator', label: t.nav.simulator },
                { href: '#features', label: t.nav.features },
                { href: '#team', label: t.nav.team }
              ].map((item, i) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3 text-ink border-b border-rule flex items-center gap-4"
                >
                  <span className="font-mono text-[11px] text-accent">0{i + 1}</span>
                  <span>{item.label}</span>
                </a>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setShow3dSim(true);
              }}
              className="btn-primary w-full py-3 font-medium"
            >
              <Car className="w-4 h-4" />
              <span>{t.simulator.experience3dBtn}</span>
            </button>
          </div>
        )}
      </header>

      {/* 2. HERO */}
      <section className="relative grain overflow-hidden border-b border-rule">
        <div className="relative max-w-[96rem] mx-auto px-5 sm:px-8 lg:px-12 min-h-[calc(100svh-4.5rem)] grid grid-rows-[auto_1fr_auto] pt-8 lg:pt-10 pb-8 lg:pb-10">

          {/* Top row: giant title + research note */}
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-8">
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="font-display font-medium text-[clamp(2.75rem,6.4vw,6.75rem)] leading-[0.92] tracking-[-0.045em] text-ink max-w-[15ch]"
            >
              {t.hero.titleLine1}{' '}
              <span className="text-ink-3">{t.hero.titleLine2}</span>
            </motion.h1>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="lg:max-w-[16rem] lg:pt-3 text-xs leading-relaxed"
            >
              <div className="font-medium text-ink">{t.hero.stageBoxHeader}</div>
              <div className="mt-1 text-accent">{t.hero.stageValue}</div>
              <p className="mt-2 text-ink-3">{t.hero.stageNote}</p>
            </motion.div>
          </div>

          {/* Center stage: triangle + live 3D device */}
          <div className="relative min-h-[300px] sm:min-h-[340px] lg:-mt-24 -mx-5 sm:mx-0">
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.2, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="hero-triangle absolute left-1/2 bottom-0 -translate-x-1/2 w-[min(84vw,36rem)] aspect-[1.15/1] opacity-95"
            />
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="absolute inset-0"
            >
              <HeroDeviceSketch className="absolute left-1/2 bottom-[4%] -translate-x-1/2 w-[min(100vw,52rem)] h-auto" />
            </motion.div>
          </div>

          {/* Bottom row: description + actions / big wordmark */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="relative z-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 pt-6"
          >
            <div className="max-w-sm">
              <div className="text-xs font-medium text-ink">{t.hero.badgeStatus}</div>
              <p className="mt-2 text-xs text-ink-3 leading-relaxed">{t.hero.subtitle}</p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShow3dSim(true)}
                  className="btn-primary px-5 py-2.5 text-sm font-medium whitespace-nowrap"
                >
                  <Car className="w-4 h-4" />
                  <span>{t.simulator.experience3dBtn}</span>
                </button>
                <a href="#simulator" className="btn-secondary px-5 py-2.5 text-sm font-medium whitespace-nowrap">
                  <span>{t.hero.trySimBtn}</span>
                </a>
                <button
                  type="button"
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className="text-ink-3 hover:text-ink inline-flex items-center gap-1.5 text-xs px-1"
                  title={soundEnabled ? t.hero.soundOn : t.hero.soundOff}
                >
                  {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                  <span>{soundEnabled ? t.hero.soundOn : t.hero.soundOff}</span>
                </button>
              </div>
            </div>

            <div className="lg:text-right">
              <div className="font-display font-medium text-3xl sm:text-4xl tracking-[-0.03em] text-ink">AlcoholiCar</div>
              <div className="font-display text-2xl sm:text-3xl tracking-[-0.03em] text-ink-2">{t.hero.badgePhase}</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2b. COCKPIT & SCHEMATIC + KEY FIGURES */}
      <section className="border-b border-rule">
        <div className="max-w-[96rem] mx-auto px-5 sm:px-8 lg:px-12 py-16 lg:py-24">
          <Reveal><div id="cockpit-plate" className="flex flex-col border border-rule bg-paper-2">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6 py-3 border-b border-rule">
              <span className="font-mono text-[11px] uppercase tracking-wider text-ink-3">
                {heroViewMode === 'photo'
                  ? lang === 'tr' ? 'Araç Kokpit Entegrasyonu' : lang === 'de' ? 'Cockpit-Integration' : 'Vehicle Cockpit Integration'
                  : lang === 'tr' ? 'Sistem Bağlantı ve Akış Şeması' : lang === 'de' ? 'System-Schaltplan' : 'System Wiring Schematic'}
              </span>

              <div className="flex items-center border border-rule text-xs">
                <button
                  type="button"
                  onClick={() => setHeroViewMode('photo')}
                  className={`px-3 py-1.5 transition-colors flex items-center gap-1.5 ${
                    heroViewMode === 'photo' ? 'bg-ink text-paper' : 'text-ink-2 hover:text-ink'
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>{lang === 'tr' ? 'Kokpit Görünümü' : lang === 'de' ? 'Cockpit-Foto' : 'Cockpit View'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setHeroViewMode('blueprint')}
                  className={`px-3 py-1.5 transition-colors flex items-center gap-1.5 border-l border-rule ${
                    heroViewMode === 'blueprint' ? 'bg-ink text-paper' : 'text-ink-2 hover:text-ink'
                  }`}
                >
                  <GitBranch className="w-3.5 h-3.5" />
                  <span>{lang === 'tr' ? 'Devre Şeması' : lang === 'de' ? 'Schaltplan' : 'Wiring Schematic'}</span>
                </button>
              </div>
            </div>

            {heroViewMode === 'photo' ? (
              <div className="relative w-full flex-1 min-h-[360px] sm:min-h-[520px] overflow-hidden bg-panel">
                <img
                  src={cockpitRealPhoto}
                  onError={(e) => {
                    e.currentTarget.src = '/cockpit_real.jpg';
                  }}
                  alt="Real debadged car cockpit interior with unbranded steering wheel"
                  className="absolute inset-0 w-full h-full object-cover"
                  loading="eager"
                />

                <div className="absolute left-4 right-4 bottom-4 sm:right-auto sm:left-6 sm:bottom-6 sm:max-w-md bg-paper border-l-[3px] border-accent px-4 py-3.5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-ink-3">{t.hero.telemetryChip} · {t.hero.telemetrySolenoid}</div>
                  <div className="mt-1 font-medium text-ink flex items-center gap-2">
                    <span>{t.hero.telemetryRelayTitle}</span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#22c55e] border border-[#22c55e]/40 px-1.5 py-0.5">{t.hero.telemetryReady}</span>
                  </div>
                  <div className="mt-1 text-xs text-ink-2 leading-relaxed">{t.hero.telemetryRelayDesc}</div>
                </div>
              </div>
            ) : (
              <div className="flex-1 p-3 sm:p-4 bg-panel">
                <CockpitBlueprint
                  isRelayArmed={bacValue < 0.05}
                  bacLevel={bacValue}
                  lang={lang}
                  intakeMode={intakeMode}
                />
              </div>
            )}
          </div></Reveal>

          <dl className="mt-0 grid grid-cols-1 sm:grid-cols-3 border-x border-b border-rule">
            {[
              { k: t.hero.metricResponseLabel, v: t.hero.metricResponse },
              { k: t.hero.metricRelayLabel, v: t.hero.metricRelay },
              { k: t.hero.metricLimitLabel, v: t.hero.metricLimit }
            ].map((m, i) => (
              <Reveal key={m.k} delay={i * 0.1} className={`px-6 sm:px-8 py-8 sm:py-10 border-rule ${i > 0 ? 'border-t sm:border-t-0 sm:border-l' : ''}`}>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-3">{m.k}</dt>
                <dd className="mt-3 font-display text-5xl sm:text-6xl font-medium tracking-[-0.04em] text-ink tabular-nums"><CountUp value={m.v} /></dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      {/* 3. THE PROBLEM SECTION */}
      <section id="problem" className="border-b border-rule">
        <div className="max-w-[96rem] mx-auto px-5 sm:px-8 lg:px-12 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionIntro badge={t.problem.badge} title={t.problem.title} desc={t.problem.desc} />
            <Reveal delay={0.15}>
              <figure className="mt-10">
                <img
                  src={crashPhoto}
                  alt="Wrecked red car after an alcohol-related crash"
                  className="w-full aspect-[575/453] object-cover border border-rule"
                  loading="lazy"
                />
                <figcaption className="mt-3 font-mono text-[10px] tracking-wider text-ink-3">
                  CDC / PUBLIC HEALTH IMAGE LIBRARY #973
                </figcaption>
              </figure>
            </Reveal>
          </div>
          <NumberedRows
            rows={[
              { title: t.problem.card1Title, desc: t.problem.card1Desc, note: t.problem.card1Fact },
              { title: t.problem.card2Title, desc: t.problem.card2Desc, note: t.problem.card2Fact },
              { title: t.problem.card3Title, desc: t.problem.card3Desc, note: t.problem.card3Fact }
            ]}
          />
        </div>
      </section>

      {/* 4. HOW IT WORKS */}
      <section id="how-it-works" className="border-b border-rule bg-paper-2/60">
        <div className="max-w-[96rem] mx-auto px-5 sm:px-8 lg:px-12 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          <SectionIntro badge={t.howItWorks.badge} title={t.howItWorks.title} desc={t.howItWorks.desc} />
          <NumberedRows
            rows={[
              { title: t.howItWorks.step1Title, desc: t.howItWorks.step1Desc, note: t.howItWorks.step1Tag },
              { title: t.howItWorks.step2Title, desc: t.howItWorks.step2Desc, note: t.howItWorks.step2Tag },
              { title: t.howItWorks.step3Title, desc: t.howItWorks.step3Desc, note: t.howItWorks.step3Tag }
            ]}
          />
        </div>
      </section>

      {/* 5. INTERACTIVE TEST & CALIBRATION BENCH */}
      <section id="simulator" className="border-b border-rule bg-paper-2/60">
        <div className="max-w-[96rem] mx-auto px-5 sm:px-8 lg:px-12 py-16 lg:py-24">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-end mb-10">
            <div className="lg:col-span-8">
              <div className="font-mono text-[11px] tracking-wider uppercase text-accent mb-5">{t.simulator.badge}</div>
              <h2 className="font-display font-medium text-4xl sm:text-5xl text-ink tracking-[-0.04em] leading-[1]">
                {t.simulator.title}
              </h2>
              <p className="mt-5 text-ink-2 leading-relaxed max-w-2xl">
                {t.simulator.desc}
              </p>
            </div>
            <div className="lg:col-span-4 lg:justify-self-end">
              <button
                type="button"
                onClick={() => setShow3dSim(true)}
                className="btn-primary px-5 py-3 text-sm font-medium whitespace-nowrap"
              >
                <Car className="w-4 h-4" />
                <span>{t.simulator.experience3dBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Main Calibration Console */}
          <div className="rounded-sm border border-ink bg-panel p-5 sm:p-6">

            {/* Console Top Bar + Web-BLE Hardware Link */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-white/[0.06] text-sm">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e]"></span>
                <span className="text-white font-display font-semibold">
                  {lang === 'tr' ? 'Canlı Test ve Röle Konsolu' : lang === 'de' ? 'Live-Test- und Relaiskonsole' : 'Live Test & Relay Console'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleConnectBle}
                className={`px-3.5 py-1.5 rounded-sm border text-xs font-medium flex items-center gap-2 transition-colors ${
                  bleStatus === 'connected'
                    ? 'bg-[#132217] border-[#22c55e] text-[#22c55e]'
                    : 'bg-[#111215] border-white/10 hover:border-[#ea580c] text-zinc-200'
                }`}
              >
                <Bluetooth className={`w-3.5 h-3.5 ${bleStatus === 'connected' ? 'text-[#22c55e]' : 'text-[#ea580c]'}`} />
                <span>
                  {bleStatus === 'connected'
                    ? `BLE: ${bleDeviceName}`
                    : bleStatus === 'connecting'
                    ? '...'
                    : lang === 'tr'
                    ? 'Donanım Bağla (Bluetooth)'
                    : lang === 'de'
                    ? 'Hardware verbinden (BLE)'
                    : 'Connect Hardware (BLE)'}
                </span>
              </button>
            </div>

            {bleMessage && (
              <div className="mb-5 px-4 py-2.5 rounded-sm bg-[#111215] border border-[#ea580c]/40 text-xs text-orange-300">
                {bleMessage}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left Column: Preset Scenarios, Slider & Controls (Col 5) */}
              <div className="lg:col-span-5 space-y-4">
                
                <div>
                  <div className="flex items-center justify-between text-xs mb-2.5">
                    <span className="text-zinc-200 font-semibold">{t.simulator.selectScenario}</span>
                    <span className="text-[#fb923c] font-medium">{t.simulator.thresholdNotice}</span>
                  </div>

                  <div className="space-y-2">
                    {presets.map((preset) => {
                      const isSelected = selectedPreset === preset.id;
                      const isDanger = preset.bac >= 0.05;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleSelectPreset(preset.id, preset.bac)}
                          className={`w-full text-left px-3.5 py-2.5 rounded-sm border transition-colors flex items-center justify-between text-xs ${
                            isSelected
                              ? isDanger
                                ? 'bg-[#2a140c] border-[#ea580c] text-white'
                                : 'bg-[#23262e] border-white/30 text-white'
                              : 'bg-[#111215] border-white/[0.06] text-zinc-400 hover:border-white/20 hover:text-zinc-200'
                          }`}
                        >
                          <div>
                            <span className="font-semibold text-sm">{preset.label}</span>
                            <div className="text-xs text-zinc-400 mt-0.5">{preset.desc}</div>
                          </div>
                          <div className={`px-2.5 py-1 rounded-sm text-xs tabular-nums font-semibold ${
                            isDanger ? 'bg-[#ea580c]/15 text-[#fb923c]' : 'bg-[#1b1d23] text-zinc-300'
                          }`}>
                            {preset.bac.toFixed(2)}%
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Ergonomic BAC Slider */}
                <div className="p-4 rounded-sm bg-[#111215] border border-white/[0.06] space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-300 font-medium">{t.simulator.customBac}</span>
                    <span className="text-[#fb923c] font-display font-bold tabular-nums text-sm">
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
                    className="industrial-slider"
                  />

                  <div className="flex justify-between text-xs text-zinc-500">
                    <span>{t.simulator.soberLabel}</span>
                    <span className="text-[#fb923c] font-semibold">{t.simulator.limitLabel}</span>
                    <span>{t.simulator.dangerousLabel}</span>
                  </div>
                </div>

                {/* Anti-Cheat Dual Gate Mode Selector */}
                <div className="p-4 rounded-sm bg-[#111215] border border-white/[0.06] space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-200">{t.simulator.intakeGateTitle}</span>
                    <ShieldCheck className={`w-4 h-4 ${intakeMode === 'valid_breath' ? 'text-[#22c55e]' : 'text-[#ea580c]'}`} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setIntakeMode('valid_breath');
                        setSimStatus('idle');
                        synth.playTick();
                      }}
                      className={`px-3 py-2 rounded-sm border text-left transition-colors ${
                        intakeMode === 'valid_breath'
                          ? 'bg-[#132217] border-[#22c55e] text-[#69db7c] font-semibold'
                          : 'bg-[#1b1d23] border-white/[0.06] text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {t.simulator.validBreathBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIntakeMode('cheat_balloon');
                        setSimStatus('idle');
                        synth.playTick();
                      }}
                      className={`px-3 py-2 rounded-sm border text-left transition-colors ${
                        intakeMode === 'cheat_balloon'
                          ? 'bg-[#2a140c] border-[#ea580c] text-[#fb923c] font-semibold'
                          : 'bg-[#1b1d23] border-white/[0.06] text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {t.simulator.cheatBalloonBtn}
                    </button>
                  </div>
                </div>

                {/* Primary Test Action Buttons */}
                <div className="space-y-2.5 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={runSimulationTest}
                      disabled={isTesting}
                      className={`flex-1 py-3 px-4 text-sm font-semibold flex items-center justify-center gap-2 ${
                        isTesting
                          ? 'rounded-sm bg-[#24262b] border border-white/10 text-zinc-500 cursor-not-allowed'
                          : 'text-white tactile-btn-orange'
                      }`}
                    >
                      {isTesting ? (
                        <>
                          <RotateCcw className="w-4 h-4 animate-spin" />
                          <span>{t.simulator.analyzingBtn}</span>
                        </>
                      ) : (
                        <>
                          <Wind className="w-4 h-4" />
                          <span>{t.simulator.breatheBtn}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={startMicBlowTest}
                      className={`py-3 px-3.5 text-xs font-semibold flex items-center gap-1.5 shrink-0 ${
                        isMicListening
                          ? 'rounded-sm bg-[#ea580c] text-white border border-white/25'
                          : 'text-zinc-200 tactile-btn-metal'
                      }`}
                      title={lang === 'tr' ? 'Gerçek mikrofona üfleyerek test et' : 'Blow into microphone'}
                    >
                      <Mic className="w-4 h-4 text-[#ea580c]" />
                      <span>
                        {isMicListening
                          ? lang === 'tr' ? 'Dinleniyor...' : 'Listening...'
                          : lang === 'tr' ? 'Mikrofona Üfle' : lang === 'de' ? 'Mikro-Test' : 'Blow Mic'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleResetSimulator}
                      className="p-3 text-zinc-300 hover:text-white tactile-btn-metal"
                      title={t.simulator.resetTitle}
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>

                  {isMicListening && (
                    <div className="p-3.5 rounded-sm bg-[#111215] border border-[#ea580c] text-xs space-y-2">
                      <div className="flex items-center justify-between text-[#fb923c] font-semibold">
                        <span>
                          {lang === 'tr'
                            ? 'Mikrofona 2 saniye üfleyin...'
                            : lang === 'de'
                            ? '2 Sekunden ins Mikrofon pusten...'
                            : 'Blow into microphone for 2s...'}
                        </span>
                        <span className="tabular-nums">{testProgress}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#1b1d23] overflow-hidden">
                        <div
                          className="h-full bg-[#ea580c] transition-all duration-75"
                          style={{ width: `${Math.max(testProgress, micAirflowLevel * 0.25)}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-xs text-zinc-400 tabular-nums">
                        <span>{lang === 'tr' ? 'Hava Akışı' : 'Airflow'}: {micAirflowLevel}%</span>
                        <span>{lang === 'tr' ? 'Hedef' : 'Target'}: 100%</span>
                      </div>
                    </div>
                  )}

                  {micNotice && (
                    <div className="p-3 rounded-sm bg-[#111215] border border-[#ea580c]/40 text-xs text-orange-300">
                      {micNotice}
                    </div>
                  )}
                </div>

              </div>

              {/* Right Column: Clean Telemetry Display & Mock Phone & Widmark (Col 7) */}
              <div className="lg:col-span-7 space-y-4">
                
                <div className="rounded-sm border border-white/[0.08] bg-[#111215] p-5 sm:p-6">
                  
                  <div className="flex items-center justify-between pb-3.5 mb-5 border-b border-white/[0.06] text-xs">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${
                        simStatus === 'passed'
                          ? 'bg-[#22c55e]'
                          : simStatus === 'locked' || simStatus === 'cheat_blocked'
                          ? 'bg-[#ea580c]'
                          : 'bg-zinc-600'
                      }`}></span>
                      <span className="text-zinc-200 font-semibold">{t.simulator.sampleIntake}</span>
                    </div>
                    <span className="text-zinc-400">{isTesting ? t.simulator.analyzingText : t.simulator.fuelCellMeasurement}</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
                    
                    <div className="p-5 rounded-sm bg-[#16181d] border border-white/[0.06] text-center">
                      <div className="h-16 w-full flex items-center justify-center mb-3">
                        <svg className="w-full h-full" viewBox="0 0 200 60" preserveAspectRatio="none">
                          <path
                            d={
                              isTesting
                                ? `M 0 30 Q 25 ${30 - (testProgress % 30)}, 50 30 T 100 30 T 150 30 T 200 30`
                                : simStatus === 'locked' || simStatus === 'cheat_blocked'
                                ? 'M 0 30 L 30 10 L 60 50 L 90 10 L 120 50 L 150 15 L 200 30'
                                : simStatus === 'passed'
                                ? 'M 0 30 Q 50 20, 100 30 T 200 30'
                                : 'M 0 30 L 200 30'
                            }
                            fill="transparent"
                            stroke={
                              simStatus === 'locked' || simStatus === 'cheat_blocked'
                                ? '#ea580c'
                                : simStatus === 'passed'
                                ? '#22c55e'
                                : '#71717a'
                            }
                            strokeWidth="2.5"
                            strokeLinecap="round"
                          />
                        </svg>
                      </div>

                      <div className="text-xs text-zinc-400 font-medium">{t.simulator.currentBac}</div>
                      <div className={`font-display text-4xl font-bold tracking-tight tabular-nums mt-1 ${
                        simStatus === 'locked' || simStatus === 'cheat_blocked'
                          ? 'text-[#fb923c]'
                          : simStatus === 'passed'
                          ? 'text-[#22c55e]'
                          : 'text-white'
                      }`}>
                        {simStatus === 'passed' || simStatus === 'locked' ? `${bacValue.toFixed(3)}%` : '— —'}
                      </div>
                      <div className="text-xs text-zinc-500 mt-1.5">{t.simulator.safeLimitText}</div>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      <div className="p-3 rounded-sm bg-[#16181d] border border-white/[0.06]">
                        <div className="text-zinc-400">{t.simulator.relayBus}</div>
                        <div className={`text-sm font-semibold mt-0.5 ${
                          simStatus === 'passed'
                            ? 'text-[#22c55e]'
                            : simStatus === 'locked' || simStatus === 'cheat_blocked'
                            ? 'text-[#fb923c]'
                            : 'text-zinc-200'
                        }`}>
                          {simStatus === 'passed'
                            ? t.simulator.starterEngaged
                            : simStatus === 'cheat_blocked'
                            ? t.simulator.starterCheatBlocked
                            : simStatus === 'locked'
                            ? t.simulator.starterLocked
                            : t.simulator.starterReady}
                        </div>
                      </div>

                      <div className="p-3 rounded-sm bg-[#16181d] border border-white/[0.06]">
                        <div className="text-zinc-400">{t.simulator.intakeGateTitle}</div>
                        <div className={`text-xs font-semibold mt-0.5 ${
                          simStatus === 'cheat_blocked' || intakeMode === 'cheat_balloon'
                            ? 'text-[#fb923c]'
                            : simStatus === 'passed' || simStatus === 'locked'
                            ? 'text-[#22c55e]'
                            : 'text-zinc-200'
                        }`}>
                          {intakeMode === 'cheat_balloon'
                            ? t.simulator.antiCheatFail
                            : simStatus === 'passed' || simStatus === 'locked'
                            ? t.simulator.antiCheatPass
                            : t.simulator.antiCheatStandby}
                        </div>
                      </div>

                      <div className="p-3 rounded-sm bg-[#16181d] border border-white/[0.06]">
                        <div className="text-zinc-400">
                          {lang === 'tr' ? 'Acil LTE Bildirimi' : lang === 'de' ? 'LTE-Notfallmeldung' : 'Emergency LTE Link'}
                        </div>
                        <div className={`text-xs font-semibold mt-0.5 ${
                          simStatus === 'locked' ? 'text-[#fb923c]' : 'text-zinc-300'
                        }`}>
                          {simStatus === 'locked' ? t.simulator.lteTxActive : t.simulator.lteStandby}
                        </div>
                      </div>

                      <div className="p-3 rounded-sm bg-[#16181d] border border-white/[0.06]">
                        <div className="text-zinc-400">
                          {lang === 'tr' ? 'Sistem Değerlendirmesi' : lang === 'de' ? 'Systemstatus' : 'System Assessment'}
                        </div>
                        <div className="text-xs font-semibold text-white mt-0.5 leading-snug">
                          {simStatus === 'passed' && t.simulator.statusPassedTitle}
                          {simStatus === 'locked' && t.simulator.statusLockedTitle}
                          {simStatus === 'cheat_blocked' && t.simulator.statusCheatTitle}
                          {simStatus === 'testing' && t.simulator.statusTestingTitle}
                          {simStatus === 'idle' && t.simulator.statusIdleTitle}
                        </div>
                        {simStatus === 'cheat_blocked' && (
                          <div className="text-xs text-[#fb923c] mt-1 leading-relaxed">
                            {t.simulator.statusCheatDesc}
                          </div>
                        )}
                      </div>
                    </div>

                  </div>

                </div>

                {/* Interactive Mock Phone & Rideshare Dispatch (When Locked) */}
                {simStatus === 'locked' && (
                  <EmergencyPhoneMock
                    bacValue={bacValue}
                    lang={lang}
                    gpsText={t.simulator.gpsText}
                    onSoundClick={() => synth.playTick()}
                  />
                )}

                {/* Widmark Estimator Card */}
                <div className="p-4 sm:p-5 rounded-sm bg-[#111215] border border-white/[0.08] text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                    <span className="text-zinc-200 font-semibold text-sm">{t.simulator.calcTitle}</span>
                    <span className="text-[#fb923c] font-display font-bold tabular-nums text-sm">
                      {t.simulator.calcEst.replace('{bac}', estimatedBac.toFixed(3))}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 items-end">
                    <div>
                      <span className="text-zinc-400 block mb-1.5">{t.simulator.drinksLabel}</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDrinksCount(Math.max(0, drinksCount - 1))}
                          className="w-7 h-7 rounded-sm bg-[#1b1d23] border border-white/10 font-semibold hover:bg-[#252830]"
                        >
                          -
                        </button>
                        <span className="text-white font-semibold px-1 tabular-nums">{drinksCount}</span>
                        <button
                          type="button"
                          onClick={() => setDrinksCount(drinksCount + 1)}
                          className="w-7 h-7 rounded-sm bg-[#1b1d23] border border-white/10 font-semibold hover:bg-[#252830]"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div>
                      <span className="text-zinc-400 block mb-1.5">{t.simulator.hoursLabel}</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setHoursElapsed(Math.max(1, hoursElapsed - 1))}
                          className="w-7 h-7 rounded-sm bg-[#1b1d23] border border-white/10 font-semibold hover:bg-[#252830]"
                        >
                          -
                        </button>
                        <span className="text-white font-semibold px-1 tabular-nums">{hoursElapsed}h</span>
                        <button
                          type="button"
                          onClick={() => setHoursElapsed(hoursElapsed + 1)}
                          className="w-7 h-7 rounded-sm bg-[#1b1d23] border border-white/10 font-semibold hover:bg-[#252830]"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div>
                      <span className="text-zinc-400 block mb-1.5">{t.simulator.weightLabel}</span>
                      <select
                        value={userWeight}
                        onChange={(e) => setUserWeight(parseInt(e.target.value))}
                        className="h-7 rounded-sm bg-[#1b1d23] border border-white/10 px-2 text-zinc-200 w-full"
                      >
                        <option value="55">55 kg</option>
                        <option value="60">60 kg</option>
                        <option value="70">70 kg</option>
                        <option value="80">80 kg</option>
                        <option value="90">90 kg</option>
                      </select>
                    </div>
                    <div>
                      <span className="text-zinc-400 block mb-1.5">
                        {lang === 'tr' ? 'Dağılım (r)' : lang === 'de' ? 'Faktor (r)' : 'Factor (r)'}
                      </span>
                      <div className="flex items-center h-7 rounded-sm bg-[#1b1d23] border border-white/10 p-0.5">
                        <button
                          type="button"
                          onClick={() => setUserGender('male')}
                          className={`flex-1 h-full rounded-sm text-[11px] font-semibold transition-colors tabular-nums ${
                            userGender === 'male' ? 'bg-[#ea580c] text-white' : 'text-zinc-400 hover:text-zinc-200'
                          }`}
                          title="r = 0.68"
                        >
                          {lang === 'tr' ? 'E·0.68' : lang === 'de' ? 'M·0.68' : 'M·0.68'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setUserGender('female')}
                          className={`flex-1 h-full rounded-sm text-[11px] font-semibold transition-colors tabular-nums ${
                            userGender === 'female' ? 'bg-[#ea580c] text-white' : 'text-zinc-400 hover:text-zinc-200'
                          }`}
                          title="r = 0.55"
                        >
                          {lang === 'tr' ? 'K·0.55' : lang === 'de' ? 'W·0.55' : 'F·0.55'}
                        </button>
                      </div>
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
                        className="w-full h-8 text-white text-xs font-semibold tactile-btn-metal"
                      >
                        {t.simulator.applyBtn}
                      </button>
                    </div>
                  </div>
                </div>

              </div>

            </div>

          </div>

          {/* Reflex & Braking Distance Mini Game */}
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

      {/* 6. ARCHITECTURE */}
      <section id="features" className="border-b border-rule">
        <div className="max-w-[96rem] mx-auto px-5 sm:px-8 lg:px-12 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 mb-12">
            <SectionIntro badge={t.features.badge} title={t.features.title} desc={t.features.desc} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-rule">
            {[
              { icon: <Lock className="w-4 h-4" />, title: t.features.feat1Title, desc: t.features.feat1Desc, tag: t.features.feat1Tag },
              { icon: <Bell className="w-4 h-4" />, title: t.features.feat2Title, desc: t.features.feat2Desc, tag: t.features.feat2Tag },
              { icon: <ShieldCheck className="w-4 h-4" />, title: t.features.feat3Title, desc: t.features.feat3Desc, tag: t.features.feat3Tag },
              { icon: <Zap className="w-4 h-4" />, title: t.features.feat4Title, desc: t.features.feat4Desc, tag: t.features.feat4Tag },
              { icon: <Car className="w-4 h-4" />, title: t.features.feat5Title, desc: t.features.feat5Desc, tag: t.features.feat5Tag },
              { icon: <Smartphone className="w-4 h-4" />, title: t.features.feat6Title, desc: t.features.feat6Desc, tag: t.features.feat6Tag }
            ].map((feat, idx) => (
              <Reveal key={idx} delay={(idx % 3) * 0.08} className="group relative p-6 sm:p-8 border-r border-b border-rule flex flex-col transition-colors hover:bg-paper-2">
                <span className="absolute left-0 top-0 h-[2px] w-0 bg-accent transition-all duration-500 group-hover:w-full" />
                <div className="flex items-center justify-between text-ink">
                  {feat.icon}
                  <span className="font-mono text-[11px] text-ink-3">M-{String(idx + 1).padStart(2, '0')}</span>
                </div>
                <h3 className="mt-6 font-display font-semibold text-lg text-ink">{feat.title}</h3>
                <p className="mt-2 text-sm text-ink-2 leading-relaxed flex-1">{feat.desc}</p>
                <div className="mt-6 font-mono text-[11px] uppercase tracking-wider text-ink-3">{feat.tag}</div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. DEVELOPMENT TEAM */}
      <section id="team" className="border-b border-rule bg-paper-2/60">
        <div className="max-w-[96rem] mx-auto px-5 sm:px-8 lg:px-12 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 mb-12">
            <SectionIntro badge={t.team.badge} title={t.team.title} desc={t.team.desc} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 border-t border-ink">
            {[
              { code: '01', role: t.team.member1Role, desc: t.team.member1Desc },
              { code: '02', role: t.team.member2Role, desc: t.team.member2Desc },
              { code: '03', role: t.team.member3Role, desc: t.team.member3Desc }
            ].map((m, idx) => (
              <div key={idx} className={`py-8 md:px-8 border-b border-rule ${idx > 0 ? 'md:border-l' : 'md:pl-0'}`}>
                <div className="font-mono text-xs text-accent">{m.code}</div>
                <h3 className="mt-4 font-display font-semibold text-lg text-ink">{m.role}</h3>
                <p className="mt-2 text-sm text-ink-2 leading-relaxed">{m.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 pt-8 border-t border-rule flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h4 className="font-display font-semibold text-xl text-ink">{t.team.visionTitle}</h4>
              <p className="mt-2 text-ink-2 max-w-xl leading-relaxed">{t.team.visionDesc}</p>
            </div>
            <a href="#simulator" className="btn-primary px-5 py-3 text-sm font-medium whitespace-nowrap shrink-0">
              <span>{t.team.exploreBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* 8. FAQ & PROJECT UPDATES */}
      <section className="border-b border-rule">
        <div className="max-w-[96rem] mx-auto px-5 sm:px-8 lg:px-12 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          <div className="lg:col-span-4">
            <SectionIntro badge="FAQ" title={t.faq.title} desc={t.faq.desc} />
          </div>

          <div className="lg:col-span-8">
            <dl className="border-t border-ink">
              {[
                { q: t.faq.q1, a: t.faq.a1 },
                { q: t.faq.q2, a: t.faq.a2 },
                { q: t.faq.q3, a: t.faq.a3 },
                { q: t.faq.q4, a: t.faq.a4 },
              ].map((item, idx) => (
                <div key={idx} className="py-6 border-b border-rule">
                  <dt className="font-display font-semibold text-ink">{item.q}</dt>
                  <dd className="mt-2 text-ink-2 leading-relaxed">{item.a}</dd>
                </div>
              ))}
            </dl>

            {/* Development Updates Form */}
            <div className="mt-12">
              <h3 className="font-display font-semibold text-xl text-ink">{t.faq.formTitle}</h3>
              <p className="mt-2 text-ink-2 max-w-md">{t.faq.formDesc}</p>

              {subscribeSubmitted ? (
                <div className="mt-5 inline-flex items-center gap-2 border border-[#22c55e]/40 text-[#22c55e] px-4 py-3 text-sm">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{t.faq.formSuccess}</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="mt-5 flex flex-col sm:flex-row max-w-lg">
                  <input
                    type="email"
                    required
                    placeholder={t.faq.formPlaceholder}
                    value={subscribeEmail}
                    onChange={(e) => setSubscribeEmail(e.target.value)}
                    className="flex-1 min-w-0 px-4 py-3 bg-paper border border-ink sm:border-r-0 text-ink text-sm placeholder:text-ink-3 focus:outline-none focus:border-accent rounded-none"
                  />
                  <button type="submit" className="btn-primary mt-2 sm:mt-0 px-5 py-3 text-sm font-medium whitespace-nowrap shrink-0">
                    <Send className="w-4 h-4" />
                    <span>{t.faq.formBtn}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 9. FOOTER */}
      <footer className="bg-paper">
        <div className="max-w-[96rem] mx-auto px-5 sm:px-8 lg:px-12 py-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-start text-sm">
          <div>
            <div className="font-display font-bold text-ink">Alcoholi<span className="text-accent">Car</span></div>
            <div className="mt-1 font-mono text-[11px] uppercase tracking-wider text-ink-3">{t.footer.tagline}</div>
          </div>

          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-ink-2">
            <a href="#problem" className="hover:text-ink transition-colors">{t.nav.problem}</a>
            <a href="#how-it-works" className="hover:text-ink transition-colors">{t.nav.howItWorks}</a>
            <a href="#simulator" className="hover:text-ink transition-colors">{t.nav.simulator}</a>
            <a href="#team" className="hover:text-ink transition-colors">{t.nav.team}</a>
          </nav>

          <div className="md:text-right font-mono text-[11px] uppercase tracking-wider text-ink-3">
            © {new Date().getFullYear()} {t.footer.copyright}
          </div>
        </div>
      </footer>

      {/* 3D Car & Cockpit Simulator Modal */}
      {show3dSim && (
        <CarSimulator3D
          initialBac={bacValue}
          lang={lang}
          t={t}
          onClose={() => setShow3dSim(false)}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled(!soundEnabled)}
        />
      )}

    </div>
  );
}

