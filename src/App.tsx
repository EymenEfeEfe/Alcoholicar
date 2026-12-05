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
  ChevronRight,
  Send,
  CheckCircle2,
  ArrowRight,
  Activity,
  Menu,
  X as CloseIcon,
  Mic,
  Bluetooth,
  Camera,
  GitBranch
} from 'lucide-react';
import { translations, Language } from './locales.ts';
import CarSimulator3D from './components/CarSimulator3D.tsx';
import CockpitBlueprint from './components/CockpitBlueprint.tsx';
import EmergencyPhoneMock from './components/EmergencyPhoneMock.tsx';
import ReflexBrakingGame from './components/ReflexBrakingGame.tsx';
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

export default function App() {
  const [lang, setLang] = useState<Language>('tr');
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
    <div className="min-h-screen bg-[#111215] text-zinc-100 flex flex-col font-sans selection:bg-[#e8590c]/25 selection:text-orange-200">
      
      {/* 1. TOP BAR: Clean 3-Zone Hardware Navigation */}
      <header className="sticky top-0 z-50 bg-[#111215]/90 backdrop-blur-md border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 px-5 sm:px-6 py-3.5">
          
          {/* Zone 1: Brand Wordmark */}
          <a href="#" className="flex items-center gap-2.5 text-white whitespace-nowrap shrink-0">
            <div className="w-8 h-8 rounded-lg bg-[#181a1f] border border-white/10 flex items-center justify-center">
              <span className="w-2.5 h-2.5 rounded-full bg-[#e8590c]"></span>
            </div>
            <span className="font-display font-bold text-lg text-white tracking-tight">AlcoholiCar</span>
          </a>

          {/* Zone 2: Primary Navigation */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-zinc-400">
            <a href="#problem" className="hover:text-white transition-colors whitespace-nowrap shrink-0">{t.nav.problem}</a>
            <a href="#how-it-works" className="hover:text-white transition-colors whitespace-nowrap shrink-0">{t.nav.howItWorks}</a>
            <a href="#simulator" className="hover:text-white transition-colors whitespace-nowrap shrink-0">{t.nav.simulator}</a>
            <a href="#features" className="hover:text-white transition-colors whitespace-nowrap shrink-0">{t.nav.features}</a>
            <a href="#team" className="hover:text-white transition-colors whitespace-nowrap shrink-0">{t.nav.team}</a>
          </nav>

          {/* Zone 3: Language Switch + Primary Action + Mobile Drawer */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="flex items-center p-0.5 rounded-lg bg-[#181a1f] border border-white/10 text-xs font-medium">
              {(['tr', 'en', 'de'] as Language[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  className={`px-2.5 py-1 rounded-md transition-colors uppercase ${
                    lang === l
                      ? 'bg-[#e8590c] text-white font-semibold'
                      : 'text-zinc-400 hover:text-zinc-200'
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
              className="px-4 py-2 rounded-lg text-xs font-semibold text-zinc-950 bg-zinc-100 hover:bg-white transition-colors whitespace-nowrap shrink-0 hidden sm:flex items-center gap-2 tactile-press"
            >
              <Activity className="w-3.5 h-3.5 text-[#e8590c]" />
              <span>{t.nav.trySimulator}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg bg-[#181a1f] border border-white/10 text-zinc-300 hover:text-white"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <CloseIcon className="w-5 h-5 text-[#e8590c]" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#16181d] border-t border-white/[0.08] px-6 py-4 space-y-3 text-sm">
            <nav className="flex flex-col space-y-1">
              {[
                { href: '#problem', label: t.nav.problem },
                { href: '#how-it-works', label: t.nav.howItWorks },
                { href: '#simulator', label: t.nav.simulator },
                { href: '#features', label: t.nav.features },
                { href: '#team', label: t.nav.team }
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 text-zinc-300 hover:text-white border-b border-white/[0.05] flex items-center justify-between font-medium"
                >
                  <span>{item.label}</span>
                  <ChevronRight className="w-4 h-4 text-zinc-600" />
                </a>
              ))}
            </nav>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShow3dSim(true);
                }}
                className="w-full py-2.5 text-white font-semibold flex items-center justify-center gap-2 tactile-btn-orange"
              >
                <Car className="w-4 h-4" />
                <span>{t.simulator.experience3dBtn}</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 2. HERO SECTION: Clean Automotive Industrial Design */}
      <section className="relative pt-12 pb-16 lg:pt-16 lg:pb-24 border-b border-white/[0.08] bg-[#111215] overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
            
            <div className="lg:col-span-8 space-y-5 text-left">
              {/* Unboxed Clean Metadata Line */}
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-zinc-400">
                <span className="w-2 h-2 rounded-full bg-[#e8590c]"></span>
                <span className="text-zinc-200 font-semibold">{t.hero.badgeStatus}</span>
                <span className="text-zinc-600">·</span>
                <span className="text-[#40c057] font-medium">{t.hero.badgePhase}</span>
              </div>

              {/* Clean Geometric Display Headline */}
              <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl text-white tracking-tight leading-[1.06]">
                {t.hero.titleLine1} <br />
                <span className="text-zinc-400">{t.hero.titleLine2}</span>
              </h1>

              {/* Human-Centered Description */}
              <p className="text-base text-zinc-300 leading-relaxed max-w-2xl">
                {t.hero.subtitle}
              </p>

              {/* Smooth Tactile Action Controls */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShow3dSim(true)}
                  className="px-5 py-3 text-white font-semibold text-sm flex items-center gap-2 whitespace-nowrap shrink-0 tactile-btn-orange"
                >
                  <Car className="w-4 h-4" />
                  <span>{t.simulator.experience3dBtn}</span>
                </button>

                <a
                  href="#simulator"
                  className="px-5 py-3 text-zinc-100 font-semibold text-sm flex items-center gap-2 whitespace-nowrap shrink-0 tactile-btn-metal"
                >
                  <Activity className="w-4 h-4 text-[#e8590c]" />
                  <span>{t.hero.trySimBtn}</span>
                </a>

                <button
                  type="button"
                  onClick={() => {
                    setHeroViewMode('blueprint');
                    document.getElementById('cockpit-plate')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-4 py-3 rounded-xl bg-[#181a1f] hover:bg-[#20232a] border border-white/[0.08] text-zinc-300 font-medium text-sm flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                >
                  <span>{t.hero.seeHowBtn}</span>
                  <ChevronRight className="w-4 h-4 text-zinc-500" />
                </button>

                {/* Audio Switch */}
                <button
                  type="button"
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className="px-3.5 py-3 rounded-xl bg-[#181a1f] border border-white/[0.08] text-zinc-300 hover:text-white transition-colors flex items-center gap-2 text-xs font-medium"
                  title={soundEnabled ? t.hero.soundOn : t.hero.soundOff}
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4 text-[#e8590c]" /> : <VolumeX className="w-4 h-4 text-zinc-500" />}
                  <span>{soundEnabled ? t.hero.soundOn : t.hero.soundOff}</span>
                </button>
              </div>
            </div>

            {/* Right 4 Cols: Clean Project Stage Summary Card */}
            <div className="lg:col-span-4 rounded-2xl border border-white/[0.08] bg-[#16181d] p-5 space-y-3">
              <div className="text-xs font-medium text-zinc-400 border-b border-white/[0.06] pb-2.5 flex items-center justify-between">
                <span>{t.hero.stageBoxHeader}</span>
                <span className="w-2 h-2 rounded-full bg-[#e8590c]"></span>
              </div>
              <div className="flex items-center justify-between gap-2 py-1">
                <span className="text-xs text-zinc-400">{t.hero.stageLabel}</span>
                <span className="text-sm text-[#ff922b] font-semibold text-right">{t.hero.stageValue}</span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed pt-1 border-t border-white/[0.06]">
                {t.hero.stageNote}
              </p>
            </div>

          </div>

          {/* Cockpit Photo & Wiring Schematic Showcase */}
          <div id="cockpit-plate" className="mt-10 rounded-2xl border border-white/[0.08] bg-[#16181d] p-3 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 px-2 pb-3 border-b border-white/[0.06] mb-3">
              <div className="flex items-center gap-2.5 text-sm font-medium text-zinc-200">
                <span className="w-2 h-2 rounded-full bg-[#e8590c]"></span>
                <span>
                  {heroViewMode === 'photo'
                    ? lang === 'tr' ? 'Araç Kokpit Entegrasyonu' : lang === 'de' ? 'Cockpit-Integration' : 'Vehicle Cockpit Integration'
                    : lang === 'tr' ? 'Sistem Bağlantı ve Akış Şeması' : lang === 'de' ? 'System-Schaltplan' : 'System Wiring Schematic'}
                </span>
              </div>

              <div className="flex items-center p-1 rounded-lg bg-[#111215] border border-white/[0.08] text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setHeroViewMode('photo')}
                  className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 ${
                    heroViewMode === 'photo' ? 'bg-[#e8590c] text-white font-semibold' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>{lang === 'tr' ? 'Kokpit Görünümü' : lang === 'de' ? 'Cockpit-Foto' : 'Cockpit View'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setHeroViewMode('blueprint')}
                  className={`px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5 ${
                    heroViewMode === 'blueprint' ? 'bg-[#e8590c] text-white font-semibold' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <GitBranch className="w-3.5 h-3.5" />
                  <span>{lang === 'tr' ? 'Devre Şeması' : lang === 'de' ? 'Schaltplan' : 'Wiring Schematic'}</span>
                </button>
              </div>
            </div>

            {heroViewMode === 'photo' ? (
              <div className="relative w-full overflow-hidden rounded-xl border border-white/[0.08] h-[320px] sm:h-[400px] lg:h-[480px] bg-[#111215]">
                <img
                  src={cockpitRealPhoto}
                  onError={(e) => {
                    e.currentTarget.src = '/cockpit_real.jpg';
                  }}
                  alt="Real debadged car cockpit interior with unbranded steering wheel"
                  className="w-full h-full object-cover"
                  loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111215] via-[#111215]/30 to-transparent"></div>

                {/* Clean Hardware Summary Overlay */}
                <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 sm:p-4 rounded-xl bg-[#111215]/90 backdrop-blur-md border border-white/10 text-xs">
                  <div>
                    <div className="text-white font-semibold text-sm flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#37b24d]"></span>
                      <span>{t.hero.telemetryRelayTitle}</span>
                    </div>
                    <div className="text-zinc-400 mt-0.5">{t.hero.telemetryRelayDesc}</div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-zinc-300">
                    <span className="text-zinc-400">{t.hero.telemetryChip}</span>
                    <span className="text-zinc-600 hidden md:inline">·</span>
                    <span className="text-zinc-300 hidden md:inline">{t.hero.telemetrySolenoid}</span>
                    <span className="px-2.5 py-1 rounded-md bg-[#132217] text-[#40c057] border border-[#37b24d]/30 font-semibold">
                      {t.hero.telemetryReady}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <CockpitBlueprint
                isRelayArmed={bacValue < 0.05}
                bacLevel={bacValue}
                lang={lang}
                intakeMode={intakeMode}
              />
            )}

            {/* Key Targets Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 pt-3 mt-3 border-t border-white/[0.06] text-xs">
              <div className="p-3.5 rounded-xl bg-[#111215] border border-white/[0.06] flex items-center justify-between">
                <span className="text-zinc-400 font-medium">{t.hero.metricResponseLabel}</span>
                <span className="text-white font-display font-bold text-sm tabular-nums">{t.hero.metricResponse}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-[#111215] border border-white/[0.06] flex items-center justify-between">
                <span className="text-zinc-400 font-medium">{t.hero.metricRelayLabel}</span>
                <span className="text-[#ff922b] font-display font-bold text-sm tabular-nums">{t.hero.metricRelay}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-[#111215] border border-white/[0.06] flex items-center justify-between">
                <span className="text-zinc-400 font-medium">{t.hero.metricLimitLabel}</span>
                <span className="text-[#40c057] font-display font-bold text-sm tabular-nums">{t.hero.metricLimit}</span>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 3. THE PROBLEM SECTION */}
      <section id="problem" className="py-16 lg:py-22 border-b border-white/[0.08] bg-[#16181d]">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          
          <div className="max-w-3xl mb-10 text-left">
            <div className="text-xs font-semibold text-[#e8590c] mb-2">
              {t.problem.badge}
            </div>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-white tracking-tight">
              {t.problem.title}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-zinc-400 leading-relaxed">
              {t.problem.desc}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { title: t.problem.card1Title, desc: t.problem.card1Desc, fact: t.problem.card1Fact, accent: 'text-[#ff922b]' },
              { title: t.problem.card2Title, desc: t.problem.card2Desc, fact: t.problem.card2Fact, accent: 'text-[#ff922b]' },
              { title: t.problem.card3Title, desc: t.problem.card3Desc, fact: t.problem.card3Fact, accent: 'text-[#40c057]' }
            ].map((card, i) => (
              <div key={i} className="p-6 rounded-2xl bg-[#1b1d23] border border-white/[0.08] flex flex-col justify-between">
                <div>
                  <h3 className="font-display font-bold text-lg text-white mb-2.5">{card.title}</h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">{card.desc}</p>
                </div>
                <div className={`pt-4 mt-6 border-t border-white/[0.06] text-xs font-semibold ${card.accent}`}>
                  {card.fact}
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 4. HOW IT WORKS: 3-Stage Process */}
      <section id="how-it-works" className="py-16 lg:py-22 border-b border-white/[0.08] bg-[#111215]">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          
          <div className="max-w-3xl mb-10 text-left">
            <div className="text-xs font-semibold text-[#e8590c] mb-2">
              {t.howItWorks.badge}
            </div>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-white tracking-tight">
              {t.howItWorks.title}
            </h2>
            <p className="mt-3 text-zinc-400 text-sm sm:text-base leading-relaxed">
              {t.howItWorks.desc}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { title: t.howItWorks.step1Title, desc: t.howItWorks.step1Desc, tag: t.howItWorks.step1Tag, dot: 'bg-[#e8590c]' },
              { title: t.howItWorks.step2Title, desc: t.howItWorks.step2Desc, tag: t.howItWorks.step2Tag, dot: 'bg-[#e8590c]' },
              { title: t.howItWorks.step3Title, desc: t.howItWorks.step3Desc, tag: t.howItWorks.step3Tag, dot: 'bg-[#37b24d]' }
            ].map((step, i) => (
              <div key={i} className="p-6 rounded-2xl bg-[#16181d] border border-white/[0.08] hover:border-white/20 transition-colors flex flex-col justify-between">
                <div>
                  <h3 className="font-display font-bold text-lg text-white mb-2.5">{step.title}</h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">{step.desc}</p>
                </div>
                <div className="pt-4 mt-6 border-t border-white/[0.06] text-xs font-medium text-zinc-300 flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${step.dot}`}></span>
                  <span>{step.tag}</span>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 5. INTERACTIVE TEST & CALIBRATION BENCH */}
      <section id="simulator" className="py-16 lg:py-24 border-b border-white/[0.08] bg-[#16181d]">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl text-left">
              <div className="text-xs font-semibold text-[#e8590c] mb-2">
                {t.simulator.badge}
              </div>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-white tracking-tight">
                {t.simulator.title}
              </h2>
              <p className="mt-2.5 text-zinc-400 text-sm sm:text-base">
                {t.simulator.desc}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShow3dSim(true)}
              className="px-5 py-3 text-white text-sm font-semibold flex items-center gap-2 tactile-btn-orange shrink-0 self-start md:self-auto"
            >
              <Car className="w-4 h-4" />
              <span>{t.simulator.experience3dBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Main Calibration Console */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#1b1d23] p-5 sm:p-6">

            {/* Console Top Bar + Web-BLE Hardware Link */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-white/[0.06] text-sm">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#37b24d]"></span>
                <span className="text-white font-display font-semibold">
                  {lang === 'tr' ? 'Canlı Test ve Röle Konsolu' : lang === 'de' ? 'Live-Test- und Relaiskonsole' : 'Live Test & Relay Console'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleConnectBle}
                className={`px-3.5 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-2 transition-colors ${
                  bleStatus === 'connected'
                    ? 'bg-[#132217] border-[#37b24d] text-[#40c057]'
                    : 'bg-[#111215] border-white/10 hover:border-[#e8590c] text-zinc-200'
                }`}
              >
                <Bluetooth className={`w-3.5 h-3.5 ${bleStatus === 'connected' ? 'text-[#40c057]' : 'text-[#e8590c]'}`} />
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
              <div className="mb-5 px-4 py-2.5 rounded-xl bg-[#111215] border border-[#e8590c]/40 text-xs text-orange-300">
                {bleMessage}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left Column: Preset Scenarios, Slider & Controls (Col 5) */}
              <div className="lg:col-span-5 space-y-4">
                
                <div>
                  <div className="flex items-center justify-between text-xs mb-2.5">
                    <span className="text-zinc-200 font-semibold">{t.simulator.selectScenario}</span>
                    <span className="text-[#ff922b] font-medium">{t.simulator.thresholdNotice}</span>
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
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-colors flex items-center justify-between text-xs ${
                            isSelected
                              ? isDanger
                                ? 'bg-[#2a140c] border-[#e8590c] text-white'
                                : 'bg-[#23262e] border-white/30 text-white'
                              : 'bg-[#111215] border-white/[0.06] text-zinc-400 hover:border-white/20 hover:text-zinc-200'
                          }`}
                        >
                          <div>
                            <span className="font-semibold text-sm">{preset.label}</span>
                            <div className="text-xs text-zinc-400 mt-0.5">{preset.desc}</div>
                          </div>
                          <div className={`px-2.5 py-1 rounded-md text-xs tabular-nums font-semibold ${
                            isDanger ? 'bg-[#e8590c]/15 text-[#ff922b]' : 'bg-[#1b1d23] text-zinc-300'
                          }`}>
                            {preset.bac.toFixed(2)}%
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Ergonomic BAC Slider */}
                <div className="p-4 rounded-xl bg-[#111215] border border-white/[0.06] space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-300 font-medium">{t.simulator.customBac}</span>
                    <span className="text-[#ff922b] font-display font-bold tabular-nums text-sm">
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
                    <span className="text-[#ff922b] font-semibold">{t.simulator.limitLabel}</span>
                    <span>{t.simulator.dangerousLabel}</span>
                  </div>
                </div>

                {/* Anti-Cheat Dual Gate Mode Selector */}
                <div className="p-4 rounded-xl bg-[#111215] border border-white/[0.06] space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-200">{t.simulator.intakeGateTitle}</span>
                    <ShieldCheck className={`w-4 h-4 ${intakeMode === 'valid_breath' ? 'text-[#40c057]' : 'text-[#e8590c]'}`} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setIntakeMode('valid_breath');
                        setSimStatus('idle');
                        synth.playTick();
                      }}
                      className={`px-3 py-2 rounded-lg border text-left transition-colors ${
                        intakeMode === 'valid_breath'
                          ? 'bg-[#132217] border-[#37b24d] text-[#69db7c] font-semibold'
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
                      className={`px-3 py-2 rounded-lg border text-left transition-colors ${
                        intakeMode === 'cheat_balloon'
                          ? 'bg-[#2a140c] border-[#e8590c] text-[#ff922b] font-semibold'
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
                          ? 'rounded-xl bg-[#24262b] border border-white/10 text-zinc-500 cursor-not-allowed'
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
                          ? 'rounded-xl bg-[#e8590c] text-white animate-pulse border border-white/25'
                          : 'text-zinc-200 tactile-btn-metal'
                      }`}
                      title={lang === 'tr' ? 'Gerçek mikrofona üfleyerek test et' : 'Blow into microphone'}
                    >
                      <Mic className="w-4 h-4 text-[#e8590c]" />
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
                    <div className="p-3.5 rounded-xl bg-[#111215] border border-[#e8590c] text-xs space-y-2">
                      <div className="flex items-center justify-between text-[#ff922b] font-semibold">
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
                          className="h-full bg-[#e8590c] transition-all duration-75"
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
                    <div className="p-3 rounded-xl bg-[#111215] border border-[#e8590c]/40 text-xs text-orange-300">
                      {micNotice}
                    </div>
                  )}
                </div>

              </div>

              {/* Right Column: Clean Telemetry Display & Mock Phone & Widmark (Col 7) */}
              <div className="lg:col-span-7 space-y-4">
                
                <div className="rounded-2xl border border-white/[0.08] bg-[#111215] p-5 sm:p-6">
                  
                  <div className="flex items-center justify-between pb-3.5 mb-5 border-b border-white/[0.06] text-xs">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${
                        simStatus === 'passed'
                          ? 'bg-[#37b24d]'
                          : simStatus === 'locked' || simStatus === 'cheat_blocked'
                          ? 'bg-[#e8590c] animate-pulse'
                          : 'bg-zinc-600'
                      }`}></span>
                      <span className="text-zinc-200 font-semibold">{t.simulator.sampleIntake}</span>
                    </div>
                    <span className="text-zinc-400">{isTesting ? t.simulator.analyzingText : t.simulator.fuelCellMeasurement}</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
                    
                    <div className="p-5 rounded-xl bg-[#16181d] border border-white/[0.06] text-center">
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
                                ? '#e8590c'
                                : simStatus === 'passed'
                                ? '#37b24d'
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
                          ? 'text-[#ff922b]'
                          : simStatus === 'passed'
                          ? 'text-[#40c057]'
                          : 'text-white'
                      }`}>
                        {bacValue.toFixed(3)}%
                      </div>
                      <div className="text-xs text-zinc-500 mt-1.5">{t.simulator.safeLimitText}</div>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      <div className="p-3 rounded-xl bg-[#16181d] border border-white/[0.06]">
                        <div className="text-zinc-400">{t.simulator.relayBus}</div>
                        <div className={`text-sm font-semibold mt-0.5 ${
                          simStatus === 'passed'
                            ? 'text-[#40c057]'
                            : simStatus === 'locked' || simStatus === 'cheat_blocked'
                            ? 'text-[#ff922b]'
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

                      <div className="p-3 rounded-xl bg-[#16181d] border border-white/[0.06]">
                        <div className="text-zinc-400">{t.simulator.intakeGateTitle}</div>
                        <div className={`text-xs font-semibold mt-0.5 ${
                          simStatus === 'cheat_blocked' || intakeMode === 'cheat_balloon'
                            ? 'text-[#ff922b]'
                            : simStatus === 'passed' || simStatus === 'locked'
                            ? 'text-[#40c057]'
                            : 'text-zinc-200'
                        }`}>
                          {intakeMode === 'cheat_balloon'
                            ? t.simulator.antiCheatFail
                            : simStatus === 'passed' || simStatus === 'locked'
                            ? t.simulator.antiCheatPass
                            : t.simulator.antiCheatStandby}
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-[#16181d] border border-white/[0.06]">
                        <div className="text-zinc-400">
                          {lang === 'tr' ? 'Acil LTE Bildirimi' : lang === 'de' ? 'LTE-Notfallmeldung' : 'Emergency LTE Link'}
                        </div>
                        <div className={`text-xs font-semibold mt-0.5 ${
                          simStatus === 'locked' ? 'text-[#ff922b]' : 'text-zinc-300'
                        }`}>
                          {simStatus === 'locked' ? t.simulator.lteTxActive : t.simulator.lteStandby}
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-[#16181d] border border-white/[0.06]">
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
                          <div className="text-xs text-[#ff922b] mt-1 leading-relaxed">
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
                <div className="p-4 sm:p-5 rounded-xl bg-[#111215] border border-white/[0.08] text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                    <span className="text-zinc-200 font-semibold text-sm">{t.simulator.calcTitle}</span>
                    <span className="text-[#ff922b] font-display font-bold tabular-nums text-sm">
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
                          className="w-7 h-7 rounded-lg bg-[#1b1d23] border border-white/10 font-semibold hover:bg-[#252830]"
                        >
                          -
                        </button>
                        <span className="text-white font-semibold px-1 tabular-nums">{drinksCount}</span>
                        <button
                          type="button"
                          onClick={() => setDrinksCount(drinksCount + 1)}
                          className="w-7 h-7 rounded-lg bg-[#1b1d23] border border-white/10 font-semibold hover:bg-[#252830]"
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
                          className="w-7 h-7 rounded-lg bg-[#1b1d23] border border-white/10 font-semibold hover:bg-[#252830]"
                        >
                          -
                        </button>
                        <span className="text-white font-semibold px-1 tabular-nums">{hoursElapsed}h</span>
                        <button
                          type="button"
                          onClick={() => setHoursElapsed(hoursElapsed + 1)}
                          className="w-7 h-7 rounded-lg bg-[#1b1d23] border border-white/10 font-semibold hover:bg-[#252830]"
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
                        className="h-7 rounded-lg bg-[#1b1d23] border border-white/10 px-2 text-zinc-200 w-full"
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
                      <div className="flex items-center h-7 rounded-lg bg-[#1b1d23] border border-white/10 p-0.5">
                        <button
                          type="button"
                          onClick={() => setUserGender('male')}
                          className={`flex-1 h-full rounded-md text-[11px] font-semibold transition-colors tabular-nums ${
                            userGender === 'male' ? 'bg-[#e8590c] text-white' : 'text-zinc-400 hover:text-zinc-200'
                          }`}
                          title="r = 0.68"
                        >
                          {lang === 'tr' ? 'E·0.68' : lang === 'de' ? 'M·0.68' : 'M·0.68'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setUserGender('female')}
                          className={`flex-1 h-full rounded-md text-[11px] font-semibold transition-colors tabular-nums ${
                            userGender === 'female' ? 'bg-[#e8590c] text-white' : 'text-zinc-400 hover:text-zinc-200'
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

      {/* 6. ARCHITECTURE BENTO GRID */}
      <section id="features" className="py-16 lg:py-22 border-b border-white/[0.08] bg-[#111215]">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          
          <div className="max-w-3xl mb-10 text-left">
            <div className="text-xs font-semibold text-[#e8590c] mb-2">
              {t.features.badge}
            </div>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-white tracking-tight">
              {t.features.title}
            </h2>
            <p className="mt-3 text-zinc-400 text-sm sm:text-base leading-relaxed">
              {t.features.desc}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {[
              { span: 'md:col-span-7', icon: <Lock className="w-5 h-5" />, title: t.features.feat1Title, desc: t.features.feat1Desc, tag: t.features.feat1Tag, highlight: true },
              { span: 'md:col-span-5', icon: <Bell className="w-5 h-5" />, title: t.features.feat2Title, desc: t.features.feat2Desc, tag: t.features.feat2Tag, highlight: false },
              { span: 'md:col-span-5', icon: <ShieldCheck className="w-5 h-5" />, title: t.features.feat3Title, desc: t.features.feat3Desc, tag: t.features.feat3Tag, highlight: false },
              { span: 'md:col-span-7', icon: <Zap className="w-5 h-5" />, title: t.features.feat4Title, desc: t.features.feat4Desc, tag: t.features.feat4Tag, highlight: true },
              { span: 'md:col-span-6', icon: <Car className="w-5 h-5" />, title: t.features.feat5Title, desc: t.features.feat5Desc, tag: t.features.feat5Tag, highlight: false },
              { span: 'md:col-span-6', icon: <Smartphone className="w-5 h-5" />, title: t.features.feat6Title, desc: t.features.feat6Desc, tag: t.features.feat6Tag, highlight: false }
            ].map((feat, idx) => (
              <div
                key={idx}
                className={`${feat.span} p-6 rounded-2xl border border-white/[0.08] hover:border-white/20 transition-colors flex flex-col justify-between ${
                  feat.highlight ? 'bg-[#181a20]' : 'bg-[#15171c]'
                }`}
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#111215] border border-white/10 flex items-center justify-center text-[#e8590c] mb-4">
                    {feat.icon}
                  </div>
                  <h3 className="font-display font-bold text-lg text-white mb-2">{feat.title}</h3>
                  <p className="text-sm text-zinc-400 leading-relaxed mb-5">{feat.desc}</p>
                </div>
                <div className="text-xs font-medium text-[#40c057] pt-3.5 border-t border-white/[0.06]">{feat.tag}</div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 7. DEVELOPMENT TEAM */}
      <section id="team" className="py-16 lg:py-22 border-b border-white/[0.08] bg-[#16181d]">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          
          <div className="max-w-3xl mb-10 text-left">
            <div className="text-xs font-semibold text-[#e8590c] mb-2">
              {t.team.badge}
            </div>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-white tracking-tight">
              {t.team.title}
            </h2>
            <p className="mt-3 text-zinc-400 text-sm sm:text-base leading-relaxed">
              {t.team.desc}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { code: '01', role: t.team.member1Role, desc: t.team.member1Desc },
              { code: '02', role: t.team.member2Role, desc: t.team.member2Desc },
              { code: '03', role: t.team.member3Role, desc: t.team.member3Desc }
            ].map((m, idx) => (
              <div key={idx} className="p-6 rounded-2xl bg-[#1b1d23] border border-white/[0.08]">
                <div className="w-10 h-10 rounded-xl bg-[#111215] border border-white/10 font-display font-bold text-sm text-[#e8590c] flex items-center justify-center mb-4 tabular-nums">
                  {m.code}
                </div>
                <h3 className="font-display font-bold text-lg text-white">{m.role}</h3>
                <p className="text-sm text-zinc-400 mt-2.5 leading-relaxed">{m.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 p-6 rounded-2xl bg-[#1b1d23] border border-white/[0.08] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h4 className="font-display font-bold text-lg text-white">{t.team.visionTitle}</h4>
              <p className="text-sm text-zinc-400 mt-1 max-w-xl">{t.team.visionDesc}</p>
            </div>
            <a
              href="#simulator"
              className="px-5 py-3 text-white font-semibold text-sm whitespace-nowrap shrink-0 flex items-center gap-2 tactile-btn-orange"
            >
              <span>{t.team.exploreBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

        </div>
      </section>

      {/* 8. FAQ & PROJECT UPDATES */}
      <section className="py-16 lg:py-22 border-b border-white/[0.08] bg-[#111215]">
        <div className="max-w-4xl mx-auto px-5 sm:px-6">
          
          <div className="mb-10 text-left">
            <h2 className="font-display font-bold text-3xl text-white tracking-tight">
              {t.faq.title}
            </h2>
            <p className="mt-2.5 text-zinc-400 text-sm sm:text-base">
              {t.faq.desc}
            </p>
          </div>

          <div className="space-y-3">
            {[
              { q: t.faq.q1, a: t.faq.a1 },
              { q: t.faq.q2, a: t.faq.a2 },
              { q: t.faq.q3, a: t.faq.a3 },
              { q: t.faq.q4, a: t.faq.a4 },
            ].map((item, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-[#16181d] border border-white/[0.08]">
                <h3 className="font-display font-bold text-white text-base mb-1.5">{item.q}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>

          {/* Development Updates Form */}
          <div className="mt-10 p-6 sm:p-8 rounded-2xl bg-[#16181d] border border-white/[0.08] text-left">
            <h3 className="font-display font-bold text-xl text-white mb-2">{t.faq.formTitle}</h3>
            <p className="text-sm text-zinc-400 max-w-md mb-5">{t.faq.formDesc}</p>

            {subscribeSubmitted ? (
              <div className="p-3.5 rounded-xl bg-[#132217] border border-[#37b24d]/40 text-[#40c057] text-sm inline-flex items-center gap-2 font-medium">
                <CheckCircle2 className="w-4 h-4" />
                <span>{t.faq.formSuccess}</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2.5 max-w-md">
                <input
                  type="email"
                  required
                  placeholder={t.faq.formPlaceholder}
                  value={subscribeEmail}
                  onChange={(e) => setSubscribeEmail(e.target.value)}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-[#111215] border border-white/10 text-zinc-200 text-sm focus:outline-none focus:border-[#e8590c]"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 text-white font-semibold text-sm whitespace-nowrap shrink-0 flex items-center justify-center gap-2 tactile-btn-orange"
                >
                  <Send className="w-4 h-4" />
                  <span>{t.faq.formBtn}</span>
                </button>
              </form>
            )}
          </div>

        </div>
      </section>

      {/* 9. CLEAN FOOTER */}
      <footer className="py-8 bg-[#0d0e11] border-t border-white/[0.08] text-xs text-zinc-500">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-sm text-zinc-200">AlcoholiCar</span>
            <span className="text-zinc-700">·</span>
            <span>{t.footer.tagline}</span>
          </div>

          <div className="flex items-center gap-5 text-zinc-400 text-xs font-medium">
            <a href="#problem" className="hover:text-white transition-colors">{t.nav.problem}</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">{t.nav.howItWorks}</a>
            <a href="#simulator" className="hover:text-white transition-colors">{t.nav.simulator}</a>
            <a href="#team" className="hover:text-white transition-colors">{t.nav.team}</a>
          </div>

          <div className="text-xs text-zinc-500">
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

