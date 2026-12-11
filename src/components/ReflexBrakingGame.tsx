import React, { useState, useEffect, useRef } from 'react';
import { Footprints } from 'lucide-react';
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
      selectBac: 'Simüle BAC',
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
          ? `${testBac.toFixed(2)} BAC değerinde +${penaltyMs}ms gecikme, 90 km/s hızda fazladan +${extraAlcoholMeters.toFixed(1)} metre fren mesafesi ekler.`
          : '0.00 BAC değerinde alkol kaynaklı gecikme olmadan optimum duruş mesafesi.'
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
      selectBac: 'Test-BAC-Wert',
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
    <div className="mt-24 lg:mt-32 font-sans">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10">
        <div>
          <div className="text-[15px] text-[#a1a1a6]">{copy.badge}</div>
          <h3 className="font-display font-semibold text-[28px] sm:text-[32px] leading-tight tracking-[-0.025em] text-[#f5f5f7] mt-2">{copy.title}</h3>
          <p className="text-[15px] sm:text-[17px] text-[#a1a1a6] mt-4 max-w-2xl leading-relaxed">{copy.desc}</p>
        </div>

        <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
          <span className="text-[13px] text-[#6e6e73]">{copy.selectBac}</span>
          <div className="flex items-center gap-1 bg-[#161617] p-1 rounded-full">
            {[0.00, 0.05, 0.08, 0.14].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  setTestBac(val);
                  if (gameState === 'result') setGameState('idle');
                }}
                className={`px-3 py-1.5 rounded-full text-[13px] font-medium tabular-nums transition-colors duration-300 ${
                  Math.abs(testBac - val) < 0.005
                    ? val >= 0.05
                      ? 'bg-[#2c2c2e] text-[#f26b1d]'
                      : 'bg-[#2c2c2e] text-[#f5f5f7]'
                    : 'text-[#6e6e73] hover:text-[#a1a1a6]'
                }`}
              >
                {val.toFixed(2)}%
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Hazard Arena */}
      <div className={`rounded-[28px] border px-5 py-10 sm:p-12 text-center transition-colors duration-500 bg-[#161617] ${
        gameState === 'hazard' ? 'border-[#f26b1d]' : 'border-transparent'
      }`}>
        {gameState === 'idle' && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={startTest}
              className="px-7 py-3 rounded-full bg-[#f5f5f7] text-black font-medium text-[15px] hover:bg-white transition-colors duration-300"
            >
              {copy.startBtn}
            </button>
          </div>
        )}

        {gameState === 'waiting' && (
          <div className="space-y-5">
            <div className="text-[#f5f5f7] text-sm font-medium">{copy.waitingText}</div>
            <button
              type="button"
              onPointerDown={handleBrakePress}
              className="w-full max-w-xs py-4 text-[#f5f5f7] font-semibold text-sm touch-none select-none tactile-btn-metal"
            >
              {copy.brakeBtn}
            </button>
          </div>
        )}

        {gameState === 'hazard' && (
          <div className="space-y-5">
            <div className="flex flex-col items-center gap-2 text-[#f26b1d]">
              {hazardType === 'pedestrian' ? (
                <Footprints className="w-10 h-10" />
              ) : (
                <div className="w-9 h-9 rounded-full bg-[#f26b1d] border-2 border-white" />
              )}
              <div className="text-lg sm:text-[28px] font-display font-semibold tracking-[-0.02em] text-[#f5f5f7]">
                {hazardType === 'pedestrian' ? copy.pedestrianAlert : copy.redlightAlert}
              </div>
            </div>
            <button
              type="button"
              onPointerDown={handleBrakePress}
              className="w-full max-w-sm py-5 text-black font-semibold text-base touch-none select-none tactile-btn-orange"
            >
              {copy.brakeBtn}
            </button>
          </div>
        )}

        {gameState === 'early' && (
          <div className="space-y-4">
            <div className="text-[#f26b1d] font-semibold text-sm flex items-center justify-center gap-2">
              <span>{copy.earlyTitle}</span>
            </div>
            <p className="text-xs sm:text-sm text-[#a1a1a6]">{copy.earlyDesc}</p>
            <button
              type="button"
              onClick={startTest}
              className="px-6 py-2.5 rounded-full bg-[#f5f5f7] text-black font-medium text-[13px] hover:bg-white transition-colors duration-300"
            >
              {copy.retryBtn}
            </button>
          </div>
        )}

        {gameState === 'result' && (
          <div className="space-y-5 text-left">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-8">
              <div>
                <div className="text-[13px] text-[#6e6e73]">{copy.rawLabel}</div>
                <div className="text-[28px] font-display font-semibold tracking-[-0.02em] text-[#f5f5f7] mt-0.5 tabular-nums">{rawReactionMs} ms</div>
              </div>
              <div>
                <div className="text-[13px] text-[#6e6e73]">{copy.penaltyLabel}</div>
                <div className={`text-[28px] font-display font-semibold tracking-[-0.02em] mt-0.5 tabular-nums ${penaltyMs > 0 ? 'text-[#f26b1d]' : 'text-[#f5f5f7]'}`}>
                  +{penaltyMs} ms
                </div>
              </div>
              <div>
                <div className="text-[13px] text-[#6e6e73]">{copy.extraDistLabel}</div>
                <div className={`text-[28px] font-display font-semibold tracking-[-0.02em] mt-0.5 tabular-nums ${extraAlcoholMeters > 0 ? 'text-[#f26b1d]' : 'text-[#f5f5f7]'}`}>
                  +{extraAlcoholMeters.toFixed(1)} m
                </div>
              </div>
              <div>
                <div className="text-[13px] text-[#6e6e73]">{copy.totalDistLabel}</div>
                <div className="text-[28px] font-display font-semibold tracking-[-0.02em] text-[#f5f5f7] mt-0.5 tabular-nums">
                  {impairedTotalMeters.toFixed(1)} m
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-white/[0.07] space-y-3">
              <div className="flex justify-between text-xs text-[#a1a1a6] tabular-nums">
                <span>0.0 m</span>
                <span>0.00% ({soberTotalMeters.toFixed(1)} m)</span>
                {penaltyMs > 0 && <span className="text-[#f26b1d] font-semibold">{testBac.toFixed(2)}% ({impairedTotalMeters.toFixed(1)} m)</span>}
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#2c2c2e] overflow-hidden flex">
                <div
                  className="bg-[#f5f5f7] h-full transition-all"
                  style={{ width: `${Math.min(100, (soberTotalMeters / 80) * 100)}%` }}
                />
                {extraAlcoholMeters > 0 && (
                  <div
                    className="bg-[#f26b1d] h-full"
                    style={{ width: `${Math.min(100, (extraAlcoholMeters / 80) * 100)}%` }}
                  />
                )}
              </div>
              <p className="text-xs sm:text-sm text-[#f5f5f7] pt-1">{copy.verdict}</p>
            </div>

            <div className="flex justify-start">
              <button
                type="button"
                onClick={startTest}
                className="px-6 py-2.5 text-[#f5f5f7] font-medium text-[13px] tactile-btn-metal"
              >
                {copy.retryBtn}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
