import React, { useState, useEffect, useRef } from 'react';
import { Gauge, AlertTriangle, Play, RotateCcw, Footprints, OctagonAlert } from 'lucide-react';
import { Language } from '../locales.ts';

interface ReflexBrakingGameProps {
  lang: Language;
  currentBac: number;
  onSoundTrigger?: (type: 'tick' | 'alert' | 'success') => void;
}

export default function ReflexBrakingGame({ lang, currentBac, onSoundTrigger }: ReflexBrakingGameProps) {
  const [gameState, setGameState] = useState<'idle' | 'waiting' | 'hazard' | 'result' | 'early'>('idle');
  const [testBac, setTestBac] = useState<number>(currentBac >= 0.05 ? currentBac : 0.08);
  const [rawReactionMs, setRawReactionMs] = useState<number>(0);
  const [hazardType, setHazardType] = useState<'pedestrian' | 'redlight'>('pedestrian');

  const hazardStartRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const getAlcoholDelayMs = (bac: number) => {
    if (bac < 0.02) return 0;
    if (bac < 0.05) return Math.round((bac / 0.05) * 110);
    if (bac < 0.08) return Math.round(140 + ((bac - 0.05) / 0.03) * 160);
    return Math.round(350 + Math.min(bac - 0.08, 0.15) * 1600);
  };

  const startTest = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setGameState('waiting');
    setHazardType(Math.random() > 0.5 ? 'pedestrian' : 'redlight');
    onSoundTrigger?.('tick');

    const randomDelay = 1600 + Math.random() * 2400;
    timerRef.current = setTimeout(() => {
      hazardStartRef.current = performance.now();
      setGameState('hazard');
      onSoundTrigger?.('alert');
    }, randomDelay);
  };

  const handleBrakePress = () => {
    if (gameState === 'waiting') {
      if (timerRef.current) clearTimeout(timerRef.current);
      setGameState('early');
      onSoundTrigger?.('alert');
      return;
    }

    if (gameState === 'hazard') {
      const elapsed = Math.round(performance.now() - hazardStartRef.current);
      setRawReactionMs(elapsed);
      setGameState('result');
      onSoundTrigger?.('success');
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && (gameState === 'waiting' || gameState === 'hazard')) {
        e.preventDefault();
        handleBrakePress();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState]);

  const penaltyMs = getAlcoholDelayMs(testBac);
  const speedMetersPerSec = 25;
  const rawReactionMeters = (rawReactionMs / 1000) * speedMetersPerSec;
  const extraAlcoholMeters = (penaltyMs / 1000) * speedMetersPerSec;
  const tireBrakingMeters = 44.0;
  const soberTotalMeters = rawReactionMeters + tireBrakingMeters;
  const impairedTotalMeters = rawReactionMeters + extraAlcoholMeters + tireBrakingMeters;

  const copy = {
    tr: {
      badge: '90 km/s Fren Mesafesi Simülasyonu',
      title: 'Refleks Gecikmesi ve Durma Mesafesi Testi',
      desc: 'Ekranda tehlike uyarısı göründüğü anda Boşluk (Space) tuşuna veya Fren butonuna bas. Alkol kaynaklı gecikmenin 90 km/s hızda kaç metre ekstra fren mesafesi eklediğini ölç.',
      selectBac: 'Simüle Promil',
      startBtn: 'Testi Başlat',
      retryBtn: 'Tekrar Ölç',
      brakeBtn: 'Frene Bas (Space)',
      waitingText: 'Sinyal bekleniyor, gözün yolda olsun...',
      earlyTitle: 'Erken Tepki',
      earlyDesc: 'Uyarı görünmeden frene bastın. Tekrar dene.',
      pedestrianAlert: 'Yaya Tespiti — Acil Fren!',
      redlightAlert: 'Kırmızı Işık — Acil Fren!',
      rawLabel: 'Ham Tepki',
      penaltyLabel: `${testBac.toFixed(2)}% Gecikme`,
      extraDistLabel: 'Ekstra Mesafe',
      totalDistLabel: 'Toplam Duruş',
      verdict:
        penaltyMs > 0
          ? `${testBac.toFixed(2)} promilde +${penaltyMs}ms gecikme, 90 km/s hızda fazladan +${extraAlcoholMeters.toFixed(1)} metre fren mesafesi ekler.`
          : '0.00 promilde alkol kaynaklı gecikme olmadan optimum duruş mesafesi.'
    },
    en: {
      badge: '90 km/h Braking Simulation',
      title: 'Reaction Latency & Stopping Distance Test',
      desc: 'Press Space or tap Brake the moment the hazard appears. Measure how alcohol reaction delay adds extra stopping meters at 90 km/h.',
      selectBac: 'Test BAC Level',
      startBtn: 'Start Test',
      retryBtn: 'Measure Again',
      brakeBtn: 'Brake Pedal (Space)',
      waitingText: 'Armed — keep your eyes on the road...',
      earlyTitle: 'Early Trigger',
      earlyDesc: 'You braked before the hazard signal appeared.',
      pedestrianAlert: 'Pedestrian Ahead — Brake!',
      redlightAlert: 'Red Light — Emergency Stop!',
      rawLabel: 'Raw Reflex',
      penaltyLabel: `${testBac.toFixed(2)}% Lag`,
      extraDistLabel: 'Added Distance',
      totalDistLabel: 'Total Stop',
      verdict:
        penaltyMs > 0
          ? `At ${testBac.toFixed(2)}% BAC, +${penaltyMs}ms delay adds +${extraAlcoholMeters.toFixed(1)} meters of stopping distance at 90 km/h.`
          : '0.00% BAC yields zero alcohol latency and baseline stopping distance.'
    },
    de: {
      badge: '90 km/h Bremsweg-Simulation',
      title: 'Reaktions- & Bremsweg-Test',
      desc: 'Drücke beim Gefahrensignal sofort die Leertaste oder Bremsen. Zeigt den zusätzlichen Anhalteweg bei 90 km/h.',
      selectBac: 'Test-Promillewert',
      startBtn: 'Test Starten',
      retryBtn: 'Wiederholen',
      brakeBtn: 'Bremse (Space)',
      waitingText: 'Bereit — achte auf das Signal...',
      earlyTitle: 'Zu Früh Ausgelöst',
      earlyDesc: 'Vor dem Gefahrensignal gebremst.',
      pedestrianAlert: 'Fußgänger — Vollbremsung!',
      redlightAlert: 'Ampel Rot — Vollbremsung!',
      rawLabel: 'Reaktion',
      penaltyLabel: `${testBac.toFixed(2)}% Verzug`,
      extraDistLabel: 'Zusatzweg',
      totalDistLabel: 'Gesamtweg',
      verdict:
        penaltyMs > 0
          ? `Bei ${testBac.toFixed(2)}% verlängern +${penaltyMs}ms den Bremsweg bei 90 km/h um +${extraAlcoholMeters.toFixed(1)} Meter.`
          : 'Bei 0,00% keine alkoholbedingte Verzögerung.'
    }
  }[lang];

  return (
    <div className="mt-8 rounded-sm border border-white/10 bg-[#181a1f] p-5 sm:p-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-white/10">
        <div>
          <div className="text-xs text-[#ea580c] flex items-center gap-1.5 font-semibold">
            <Gauge className="w-3.5 h-3.5" />
            <span>{copy.badge}</span>
          </div>
          <h3 className="font-display font-bold text-lg sm:text-xl text-white mt-1">{copy.title}</h3>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-2xl leading-relaxed">{copy.desc}</p>
        </div>

        <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
          <span className="text-xs text-zinc-400">{copy.selectBac}</span>
          <div className="flex items-center gap-1 bg-[#111215] p-1 rounded-sm border border-white/10">
            {[0.00, 0.05, 0.08, 0.14].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  setTestBac(val);
                  if (gameState === 'result') setGameState('idle');
                }}
                className={`px-2.5 py-1 rounded-sm text-xs font-semibold tabular-nums transition-colors ${
                  Math.abs(testBac - val) < 0.005
                    ? val >= 0.05
                      ? 'bg-[#ea580c] text-white'
                      : 'bg-[#22c55e] text-zinc-950'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {val.toFixed(2)}%
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Hazard Arena */}
      <div className={`rounded-sm border p-6 sm:p-8 text-center transition-colors ${
        gameState === 'hazard'
          ? 'bg-[#2a120d] border-[#ea580c]'
          : gameState === 'waiting'
          ? 'bg-[#181713] border-amber-500/40'
          : 'bg-[#111215] border-white/10'
      }`}>
        {gameState === 'idle' && (
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-sm bg-[#181a1f] border border-white/10 flex items-center justify-center mx-auto text-[#ea580c]">
              <OctagonAlert className="w-5 h-5" />
            </div>
            <button
              type="button"
              onClick={startTest}
              className="px-6 py-3 text-white font-semibold text-sm inline-flex items-center gap-2 tactile-btn-orange"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{copy.startBtn}</span>
            </button>
          </div>
        )}

        {gameState === 'waiting' && (
          <div className="space-y-5">
            <div className="text-amber-400 text-sm font-medium">{copy.waitingText}</div>
            <button
              type="button"
              onPointerDown={handleBrakePress}
              className="w-full max-w-xs py-4 text-zinc-100 font-semibold text-sm touch-none select-none tactile-btn-metal"
            >
              {copy.brakeBtn}
            </button>
          </div>
        )}

        {gameState === 'hazard' && (
          <div className="space-y-5">
            <div className="flex flex-col items-center gap-2 text-[#ea580c]">
              {hazardType === 'pedestrian' ? (
                <Footprints className="w-10 h-10 animate-bounce" />
              ) : (
                <div className="w-9 h-9 rounded-full bg-[#ea580c] border-2 border-white animate-ping" />
              )}
              <div className="text-lg sm:text-xl font-display font-bold text-white">
                {hazardType === 'pedestrian' ? copy.pedestrianAlert : copy.redlightAlert}
              </div>
            </div>
            <button
              type="button"
              onPointerDown={handleBrakePress}
              className="w-full max-w-sm py-5 text-white font-bold text-base touch-none select-none tactile-btn-orange"
            >
              {copy.brakeBtn}
            </button>
          </div>
        )}

        {gameState === 'early' && (
          <div className="space-y-4">
            <div className="text-[#ea580c] font-semibold text-sm flex items-center justify-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              <span>{copy.earlyTitle}</span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-400">{copy.earlyDesc}</p>
            <button
              type="button"
              onClick={startTest}
              className="px-5 py-2.5 text-white font-semibold text-xs inline-flex items-center gap-2 tactile-btn-orange"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{copy.retryBtn}</span>
            </button>
          </div>
        )}

        {gameState === 'result' && (
          <div className="space-y-5 text-left">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-sm bg-[#181a1f] border border-white/10">
                <div className="text-xs text-zinc-400">{copy.rawLabel}</div>
                <div className="text-xl font-display font-bold text-white mt-0.5 tabular-nums">{rawReactionMs} ms</div>
              </div>
              <div className="p-3.5 rounded-sm bg-[#181a1f] border border-white/10">
                <div className="text-xs text-zinc-400">{copy.penaltyLabel}</div>
                <div className={`text-xl font-display font-bold mt-0.5 tabular-nums ${penaltyMs > 0 ? 'text-[#ea580c]' : 'text-[#22c55e]'}`}>
                  +{penaltyMs} ms
                </div>
              </div>
              <div className="p-3.5 rounded-sm bg-[#181a1f] border border-white/10">
                <div className="text-xs text-zinc-400">{copy.extraDistLabel}</div>
                <div className={`text-xl font-display font-bold mt-0.5 tabular-nums ${extraAlcoholMeters > 0 ? 'text-[#ea580c]' : 'text-[#22c55e]'}`}>
                  +{extraAlcoholMeters.toFixed(1)} m
                </div>
              </div>
              <div className="p-3.5 rounded-sm bg-[#181a1f] border border-white/10">
                <div className="text-xs text-zinc-400">{copy.totalDistLabel}</div>
                <div className="text-xl font-display font-bold text-white mt-0.5 tabular-nums">
                  {impairedTotalMeters.toFixed(1)} m
                </div>
              </div>
            </div>

            <div className="p-4 rounded-sm bg-[#181a1f] border border-white/10 space-y-2.5">
              <div className="flex justify-between text-xs text-zinc-400 tabular-nums">
                <span>0.0 m</span>
                <span>0.00% ({soberTotalMeters.toFixed(1)} m)</span>
                {penaltyMs > 0 && <span className="text-[#ea580c] font-semibold">{testBac.toFixed(2)}% ({impairedTotalMeters.toFixed(1)} m)</span>}
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#111215] border border-white/10 overflow-hidden flex">
                <div
                  className="bg-[#22c55e] h-full transition-all"
                  style={{ width: `${Math.min(100, (soberTotalMeters / 80) * 100)}%` }}
                />
                {extraAlcoholMeters > 0 && (
                  <div
                    className="bg-[#ea580c] h-full"
                    style={{ width: `${Math.min(100, (extraAlcoholMeters / 80) * 100)}%` }}
                  />
                )}
              </div>
              <p className="text-xs sm:text-sm text-zinc-200 pt-1">{copy.verdict}</p>
            </div>

            <div className="flex justify-start">
              <button
                type="button"
                onClick={startTest}
                className="px-5 py-2.5 text-white font-semibold text-xs inline-flex items-center gap-2 tactile-btn-metal"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{copy.retryBtn}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
