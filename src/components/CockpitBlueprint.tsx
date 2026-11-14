import React, { useState } from 'react';
import { Wind, Zap, Activity, Radio } from 'lucide-react';
import { Language } from '../locales.ts';

interface CockpitBlueprintProps {
  isRelayArmed: boolean;
  bacLevel: number;
  lang: Language;
  intakeMode?: 'valid_breath' | 'cheat_balloon';
}

export default function CockpitBlueprint({
  isRelayArmed,
  bacLevel,
  lang,
  intakeMode = 'valid_breath'
}: CockpitBlueprintProps) {
  const [activeComponent, setActiveComponent] = useState<'sensor' | 'relay' | 'lte' | 'cluster'>('sensor');

  const isCheatMode = intakeMode === 'cheat_balloon';
  const isSafe = isRelayArmed && !isCheatMode;

  const labels = {
    tr: {
      title: 'Sistem Bağlantı Şeması',
      subtitle: 'Planlanan pin eşleşmesi, hile önleyici kapı ve Quectel LTE sinyal akışı',
      sensorTitle: 'Yakıt Hücresi & Hile Önleyici',
      sensorDesc: 'GPIO 4 (Hücre) · GPIO 5 (NTC 33.5–36.5°C) · GPIO 6 (2.2s Akış)',
      relayTitle: '40A Marş Rölesi (Terminal 50)',
      relayDesc: 'GPIO 16 üzerinden opto-izoleli marş kesici',
      lteTitle: 'Planlanan Quectel LTE + GNSS',
      lteDesc: 'Limit aşımında telefondan bağımsız acil SMS ve konum',
      clusterTitle: 'Araç CAN Hattı & Uyku Hedefi',
      clusterDesc: 'CAN üzerinden kokpit bilgisi ve ~7.4mA uyku hedefi',
      locked: isCheatMode ? 'Hile Engellendi · Marş Kesik' : 'Terminal 50 Kesik · LTE Aktif',
      unlocked: 'Terminal 50 Açık (12.6V)',
      clickHint: 'Sinyali izlemek için bir bloğa tıkla'
    },
    en: {
      title: 'System Wiring Schematic',
      subtitle: 'Planned pinout, dual-sensor anti-cheat gate, and Quectel LTE signal path',
      sensorTitle: 'Fuel Cell & Anti-Cheat Gate',
      sensorDesc: 'GPIO 4 (Cell) · GPIO 5 (NTC 33.5–36.5°C) · GPIO 6 (2.2s Flow)',
      relayTitle: '40A Starter Relay (Terminal 50)',
      relayDesc: 'Opto-isolated starter cutoff via GPIO 16',
      lteTitle: 'Planned Quectel LTE + GNSS',
      lteDesc: 'Standalone emergency SMS and GPS location on lockout',
      clusterTitle: 'Vehicle CAN Bus & Sleep Target',
      clusterDesc: 'CAN status sync with ~7.4mA standby target',
      locked: isCheatMode ? 'Spoof Blocked · Starter Cut' : 'Terminal 50 Cut · LTE Active',
      unlocked: 'Terminal 50 Permitted (12.6V)',
      clickHint: 'Select a module to trace signals'
    },
    de: {
      title: 'System-Schaltplan',
      subtitle: 'Geplante Pinbelegung, Anti-Cheat-Gate und Quectel-LTE-Signalweg',
      sensorTitle: 'Brennstoffzelle & Anti-Cheat',
      sensorDesc: 'GPIO 4 (Zelle) · GPIO 5 (NTC 33,5–36,5°C) · GPIO 6 (2,2s)',
      relayTitle: '40A Anlasserrelais (Klemme 50)',
      relayDesc: 'Optoisolierte Anlasser-Sperre über GPIO 16',
      lteTitle: 'Geplantes Quectel LTE + GNSS',
      lteDesc: 'Autarke Notfall-SMS und GPS-Standort bei Sperre',
      clusterTitle: 'CAN-Bus & Ruhestrom-Ziel',
      clusterDesc: 'CAN-Statusmeldung mit ~7,4mA Tiefschlaf-Zielwert',
      locked: isCheatMode ? 'Trick Blockiert · Gesperrt' : 'Klemme 50 Aus · LTE Aktiv',
      unlocked: 'Klemme 50 Frei (12,6V)',
      clickHint: 'Modul anklicken für Signalfluss'
    }
  }[lang];

  const isLteActive = activeComponent === 'lte' || (!isSafe && !isCheatMode);
  const svgFont = 'DM Sans, Plus Jakarta Sans, sans-serif';

  return (
    <div className="relative w-full bg-[#15161a] border border-white/10 rounded-xl p-4 sm:p-5 flex flex-col justify-between font-sans">
      
      {/* Top Drawing Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-white/10">
        <div>
          <div className="text-sm font-display font-bold text-white">
            {labels.title}
          </div>
          <div className="text-xs text-zinc-400 mt-0.5">
            {labels.subtitle}
          </div>
        </div>
        <div className="text-xs text-zinc-400 hidden sm:block">
          {labels.clickHint}
        </div>
      </div>

      {/* Main Clean Engineering Schematic */}
      <div className="relative w-full aspect-[16/9] min-h-[290px] max-h-[465px] rounded-lg border border-white/10 bg-[#0e0f12] flex items-center justify-center overflow-hidden">
        
        <svg
          viewBox="0 0 840 460"
          className="w-full h-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Subtle Sheet Frame */}
          <rect x="18" y="18" width="804" height="424" rx="10" stroke="#25272e" strokeWidth="1" />
          <text x="34" y="38" fill="#71717a" fontSize="10" fontWeight="500" fontFamily={svgFont}>
            Güç Hattı: +12V Kontak → Regülatör → +3.3V · Tasarım Fazı
          </text>

          {/* === BUS 1: J1 FUEL CELL + ANTI-CHEAT -> U1 ESP32-S3 === */}
          <path
            d="M 220 112 L 315 112"
            stroke={activeComponent === 'sensor' ? '#e8590c' : '#3f3f46'}
            strokeWidth={activeComponent === 'sensor' ? '2.5' : '1.5'}
            className={activeComponent === 'sensor' ? 'svg-signal-flow-fast' : ''}
          />
          <path
            d="M 220 139 L 315 139"
            stroke={isCheatMode ? '#e8590c' : activeComponent === 'sensor' ? '#37b24d' : '#3f3f46'}
            strokeWidth={activeComponent === 'sensor' || isCheatMode ? '2.2' : '1.5'}
            className={activeComponent === 'sensor' || isCheatMode ? 'svg-signal-flow' : ''}
          />
          <path
            d="M 220 166 L 315 166"
            stroke={activeComponent === 'sensor' ? '#37b24d' : '#3f3f46'}
            strokeWidth={activeComponent === 'sensor' ? '2.2' : '1.5'}
            className={activeComponent === 'sensor' ? 'svg-signal-flow' : ''}
          />
          <path d="M 220 193 L 315 193" stroke="#3f3f46" strokeWidth="1.5" />

          {/* GND symbol on J1 */}
          <line x1="85" y1="220" x2="85" y2="240" stroke="#52525b" strokeWidth="1.5" />
          <line x1="73" y1="240" x2="97" y2="240" stroke="#52525b" strokeWidth="1.5" />
          <line x1="78" y1="245" x2="92" y2="245" stroke="#52525b" strokeWidth="1.5" />
          <text x="85" y="259" fill="#71717a" fontSize="9.5" textAnchor="middle" fontFamily={svgFont}>GND</text>

          {(activeComponent === 'sensor' || isCheatMode) && (
            <>
              <circle r="3.5" fill="#e8590c">
                <animateMotion dur="0.7s" repeatCount="indefinite" path="M 220 112 L 315 112" />
              </circle>
              <circle r="3.5" fill={isCheatMode ? '#e8590c' : '#37b24d'}>
                <animateMotion dur="0.85s" repeatCount="indefinite" path="M 220 139 L 315 139" />
              </circle>
              <circle r="3.5" fill="#37b24d">
                <animateMotion dur="0.95s" repeatCount="indefinite" path="M 220 166 L 315 166" />
              </circle>
            </>
          )}

          {/* === BUS 2: U1 ESP32 -> K1 40A SSR -> TERMINAL 50 STARTER SOLENOID === */}
          <path
            d="M 510 135 L 595 135"
            stroke={activeComponent === 'relay' ? '#e8590c' : '#3f3f46'}
            strokeWidth={activeComponent === 'relay' ? '2.5' : '1.5'}
            className={activeComponent === 'relay' ? 'svg-signal-flow-fast' : ''}
          />
          <path d="M 510 168 L 595 168" stroke="#3f3f46" strokeWidth="1.5" />

          {/* High-Current +12V IGN -> K1 COM -> NO -> TERM 50 */}
          <path d="M 695 72 L 695 105" stroke="#e8590c" strokeWidth="2.5" />
          <text x="695" y="63" fill="#e8590c" fontSize="10.5" fontWeight="600" textAnchor="middle" fontFamily={svgFont}>
            +12V Akü (40A Sigorta)
          </text>

          <path
            d="M 695 210 L 695 290"
            stroke={isSafe ? '#37b24d' : '#e8590c'}
            strokeWidth="3"
            strokeDasharray={isSafe ? '8 6' : '3 6'}
            className={isSafe ? 'svg-signal-flow-fast' : ''}
          />
          {isSafe ? (
            <circle r="4.5" fill="#37b24d">
              <animateMotion dur="0.65s" repeatCount="indefinite" path="M 695 210 L 695 290" />
            </circle>
          ) : (
            <g transform="translate(695, 250)">
              <rect x="-12" y="-10" width="24" height="20" rx="4" fill="#121316" stroke="#e8590c" strokeWidth="1.5" />
              <line x1="-5" y1="-5" x2="5" y2="5" stroke="#e8590c" strokeWidth="2" />
              <line x1="5" y1="-5" x2="-5" y2="5" stroke="#e8590c" strokeWidth="2" />
            </g>
          )}

          {/* === BUS 3: U1 ESP32 -> U2 QUECTEL LTE + GNSS === */}
          <path
            d="M 395 240 L 395 290"
            stroke={isLteActive ? '#e8590c' : '#3f3f46'}
            strokeWidth={isLteActive ? '2.5' : '1.5'}
            className={isLteActive ? 'svg-signal-flow-fast' : ''}
          />
          <path
            d="M 430 240 L 430 290"
            stroke={isLteActive ? '#e8590c' : '#3f3f46'}
            strokeWidth={isLteActive ? '2' : '1.5'}
            className={isLteActive ? 'svg-signal-flow' : ''}
          />
          {isLteActive && (
            <>
              <circle r="4" fill="#e8590c">
                <animateMotion dur="0.7s" repeatCount="indefinite" path="M 395 240 L 395 290" />
              </circle>
              <circle r="3.5" fill="#f59e0b">
                <animateMotion dur="0.85s" repeatCount="indefinite" path="M 430 240 L 430 290" />
              </circle>
            </>
          )}

          {/* === BUS 4: U1 ESP32 -> P1 CAN-BUS TRANSCEIVER === */}
          <path
            d="M 315 212 L 265 212 L 265 322 L 220 322"
            stroke={activeComponent === 'cluster' ? '#37b24d' : '#3f3f46'}
            strokeWidth={activeComponent === 'cluster' ? '2.5' : '1.5'}
            className={activeComponent === 'cluster' ? 'svg-signal-flow' : ''}
          />
          <path
            d="M 315 226 L 250 226 L 250 350 L 220 350"
            stroke={activeComponent === 'cluster' ? '#e8590c' : '#3f3f46'}
            strokeWidth={activeComponent === 'cluster' ? '2' : '1.5'}
            className={activeComponent === 'cluster' ? 'svg-signal-flow' : ''}
          />
          {activeComponent === 'cluster' && (
            <>
              <circle r="4" fill="#37b24d">
                <animateMotion dur="1.0s" repeatCount="indefinite" path="M 315 212 L 265 212 L 265 322 L 220 322" />
              </circle>
              <circle r="3.5" fill="#e8590c">
                <animateMotion dur="1.2s" repeatCount="indefinite" path="M 315 226 L 250 226 L 250 350 L 220 350" />
              </circle>
            </>
          )}

          {/* === COMPONENT J1: FUEL CELL + ANTI-CHEAT DUAL SENSOR GATE === */}
          <g className="cursor-pointer" onClick={() => setActiveComponent('sensor')}>
            <rect
              x="35"
              y="75"
              width="185"
              height="145"
              rx="8"
              fill="#17191e"
              stroke={isCheatMode || activeComponent === 'sensor' ? '#e8590c' : '#3f3f46'}
              strokeWidth={isCheatMode || activeComponent === 'sensor' ? '2' : '1.2'}
            />
            <text x="46" y="94" fill="#e8590c" fontSize="10.5" fontWeight="700" fontFamily={svgFont}>
              Yakıt Hücresi + Hile Kapısı
            </text>
            <line x1="35" y1="102" x2="220" y2="102" stroke="#2c2f36" strokeWidth="1" />

            <text x="210" y="117" fill="#e4e4e7" fontSize="9" textAnchor="end" fontFamily={svgFont}>
              1 · Sensör (mV)
            </text>
            <text x="210" y="143" fill={isCheatMode ? '#e8590c' : '#37b24d'} fontSize="9" fontWeight="600" textAnchor="end" fontFamily={svgFont}>
              2 · NTC Isı Kapısı
            </text>
            <text x="210" y="170" fill="#37b24d" fontSize="9" textAnchor="end" fontFamily={svgFont}>
              3 · Pitot Akış (2.2s)
            </text>
            <text x="210" y="197" fill="#a1a1aa" fontSize="9" textAnchor="end" fontFamily={svgFont}>
              4 · Besleme 3.3V
            </text>

            {/* Sensor Dial Graphic */}
            <circle cx="78" cy="152" r="24" fill="#111215" stroke={isSafe ? '#37b24d' : '#e8590c'} strokeWidth="2.5" />
            <text x="78" y="149" fill="#e4e4e7" fontSize="8" fontWeight="700" textAnchor="middle" fontFamily={svgFont}>
              Pt-Cell
            </text>
            <text x="78" y="162" fill={isCheatMode ? '#e8590c' : '#37b24d'} fontSize="8" fontWeight="600" textAnchor="middle" fontFamily={svgFont}>
              {isCheatMode ? '22.0°C' : '34.2°C'}
            </text>

            <rect x="43" y="189" width="86" height="21" rx="4" fill="#111215" stroke={isCheatMode ? '#e8590c' : '#37b24d'} strokeWidth="1" />
            <text x="86" y="203" fill={isCheatMode ? '#e8590c' : '#37b24d'} fontSize="8" fontWeight="600" textAnchor="middle" fontFamily={svgFont}>
              {isCheatMode ? 'Hile Reddedildi' : 'Kapı Hazır'}
            </text>
          </g>

          {/* === COMPONENT U1: ESP32-S3 MCU === */}
          <g className="cursor-pointer" onClick={() => setActiveComponent('sensor')}>
            <rect
              x="315"
              y="75"
              width="195"
              height="165"
              rx="8"
              fill="#17191e"
              stroke="#52525b"
              strokeWidth="1.5"
            />
            <text x="412" y="94" fill="#f4f4f5" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily={svgFont}>
              ESP32-S3 Kontrol Ünitesi
            </text>
            <line x1="315" y1="102" x2="510" y2="102" stroke="#2c2f36" strokeWidth="1" />

            {/* Left Pins */}
            <text x="323" y="117" fill="#fb923c" fontSize="9" fontFamily={svgFont}>GPIO 4 (ADC1)</text>
            <text x="323" y="143" fill="#37b24d" fontSize="9" fontFamily={svgFont}>GPIO 5 (NTC)</text>
            <text x="323" y="170" fill="#37b24d" fontSize="9" fontFamily={svgFont}>GPIO 6 (Basınç)</text>
            <text x="323" y="197" fill="#a1a1aa" fontSize="9" fontFamily={svgFont}>3.3V Giriş</text>
            <text x="323" y="223" fill="#71717a" fontSize="8" fontFamily={svgFont}>CAN H/L</text>

            {/* Right Pins */}
            <text x="502" y="139" fill="#fb923c" fontSize="9" textAnchor="end" fontFamily={svgFont}>GPIO 16 (Röle)</text>
            <text x="502" y="172" fill="#a1a1aa" fontSize="9" textAnchor="end" fontFamily={svgFont}>Şase (GND)</text>

            {/* Bottom UART Pins to LTE */}
            <text x="412" y="233" fill="#e8590c" fontSize="8.5" fontWeight="600" textAnchor="middle" fontFamily={svgFont}>
              UART LTE Hattı
            </text>

            {/* Internal State Badge */}
            <rect x="378" y="188" width="122" height="27" rx="5" fill="#111215" stroke={isSafe ? '#37b24d' : '#e8590c'} strokeWidth="1" />
            <text x="439" y="205" fill={isSafe ? '#37b24d' : '#e8590c'} fontSize="9" fontWeight="700" textAnchor="middle" fontFamily={svgFont}>
              {isCheatMode
                ? 'Hile Engellendi'
                : isSafe
                ? 'BAC < 0.05% · Uygun'
                : `BAC ${bacLevel.toFixed(2)}% · Kilit`}
            </text>
          </g>

          {/* === COMPONENT K1: 40A SOLID STATE RELAY === */}
          <g className="cursor-pointer" onClick={() => setActiveComponent('relay')}>
            <rect
              x="595"
              y="105"
              width="205"
              height="105"
              rx="8"
              fill="#17191e"
              stroke={activeComponent === 'relay' ? '#e8590c' : '#3f3f46'}
              strokeWidth={activeComponent === 'relay' ? '2' : '1.2'}
            />
            <text x="605" y="124" fill="#e8590c" fontSize="10.5" fontWeight="700" fontFamily={svgFont}>
              40A Katı Hal Rölesi (SSR)
            </text>
            <line x1="595" y1="131" x2="800" y2="131" stroke="#2c2f36" strokeWidth="1" />

            <text x="605" y="146" fill="#e4e4e7" fontSize="9" fontFamily={svgFont}>Tetik +</text>
            <text x="605" y="173" fill="#a1a1aa" fontSize="9" fontFamily={svgFont}>Tetik -</text>

            <text x="790" y="146" fill="#e4e4e7" fontSize="9" textAnchor="end" fontFamily={svgFont}>Giriş (+12V)</text>
            <text x="790" y="195" fill={isSafe ? '#37b24d' : '#e8590c'} fontSize="9.5" fontWeight="700" textAnchor="end" fontFamily={svgFont}>
              {isSafe ? 'Kontak Kapalı' : 'Kontak Açık'}
            </text>

            {/* Physical Relay Contact Symbol */}
            <line x1="690" y1="150" x2="690" y2="190" stroke="#52525b" strokeWidth="1.5" strokeDasharray="3 2" />
            <line
              x1="705"
              y1="150"
              x2={isSafe ? '705' : '728'}
              y2="187"
              stroke={isSafe ? '#37b24d' : '#e8590c'}
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>

          {/* === COMPONENT M1: STARTER MOTOR SOLENOID (TERMINAL 50) === */}
          <g className="cursor-pointer" onClick={() => setActiveComponent('relay')}>
            <rect
              x="595"
              y="290"
              width="205"
              height="95"
              rx="8"
              fill="#17191e"
              stroke={activeComponent === 'relay' ? (isSafe ? '#37b24d' : '#e8590c') : '#3f3f46'}
              strokeWidth={activeComponent === 'relay' ? '2' : '1.2'}
            />
            <text x="697" y="315" fill="#f4f4f5" fontSize="10.5" fontWeight="700" textAnchor="middle" fontFamily={svgFont}>
              Marş Selenoidi
            </text>
            <line x1="595" y1="323" x2="800" y2="323" stroke="#2c2f36" strokeWidth="1" />
            <text x="697" y="343" fill="#a1a1aa" fontSize="9.5" textAnchor="middle" fontFamily={svgFont}>
              Araç Tesisatı · Terminal 50
            </text>
            <text x="697" y="366" fill={isSafe ? '#37b24d' : '#e8590c'} fontSize="10.5" fontWeight="700" textAnchor="middle" fontFamily={svgFont}>
              {isSafe ? '12.6V Marş İzni Verildi' : '0.0V Devre İzole'}
            </text>
          </g>

          {/* === COMPONENT U2: PLANNED QUECTEL LTE + GNSS EMERGENCY MODULE === */}
          <g className="cursor-pointer" onClick={() => setActiveComponent('lte')}>
            <rect
              x="315"
              y="290"
              width="195"
              height="95"
              rx="8"
              fill="#17191e"
              stroke={isLteActive ? '#e8590c' : '#3f3f46'}
              strokeWidth={isLteActive ? '2' : '1.2'}
            />
            <text x="412" y="310" fill="#e8590c" fontSize="10.5" fontWeight="700" textAnchor="middle" fontFamily={svgFont}>
              Quectel LTE + GNSS Modülü
            </text>
            <line x1="315" y1="318" x2="510" y2="318" stroke="#2c2f36" strokeWidth="1" />
            <text x="412" y="336" fill="#d4d4d8" fontSize="9" textAnchor="middle" fontFamily={svgFont}>
              Cat-M1 Modem & Dahili eSIM
            </text>
            <text x="412" y="351" fill="#71717a" fontSize="8.5" textAnchor="middle" fontFamily={svgFont}>
              Planlanan Bağımsız Bildirim
            </text>
            <rect x="330" y="359" width="165" height="20" rx="4" fill="#111215" stroke={isLteActive ? '#e8590c' : '#3f3f46'} strokeWidth="1" />
            <text x="412" y="372" fill={isLteActive ? '#e8590c' : '#a1a1aa'} fontSize="8.5" fontWeight="600" textAnchor="middle" fontFamily={svgFont}>
              {!isSafe && !isCheatMode ? 'Acil SMS & Konum Gönderiliyor' : 'Kilit Anında Devreye Girer'}
            </text>
          </g>

          {/* === COMPONENT P1: CAN CLUSTER === */}
          <g className="cursor-pointer" onClick={() => setActiveComponent('cluster')}>
            <rect
              x="35"
              y="290"
              width="185"
              height="95"
              rx="8"
              fill="#17191e"
              stroke={activeComponent === 'cluster' ? '#37b24d' : '#3f3f46'}
              strokeWidth={activeComponent === 'cluster' ? '2' : '1.2'}
            />
            <text x="46" y="310" fill="#f4f4f5" fontSize="10.5" fontWeight="700" fontFamily={svgFont}>
              Araç CAN Hattı
            </text>
            <line x1="35" y1="318" x2="220" y2="318" stroke="#2c2f36" strokeWidth="1" />
            <text x="208" y="336" fill="#37b24d" fontSize="9" textAnchor="end" fontFamily={svgFont}>
              CAN_H (500kbps)
            </text>
            <text x="208" y="353" fill="#e8590c" fontSize="9" textAnchor="end" fontFamily={svgFont}>
              CAN_L (Referans)
            </text>
            <text x="46" y="372" fill="#a1a1aa" fontSize="9" fontFamily={svgFont}>
              Uyku Hedefi: ~7.4mA
            </text>
          </g>
        </svg>

        {/* Bottom Status Badge */}
        <div className="absolute bottom-3 right-3 bg-[#111215]/95 border border-white/15 rounded-lg px-3 py-1.5 text-xs font-medium flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${isSafe ? 'bg-[#37b24d]' : 'bg-[#e8590c]'}`}></span>
          <span className={isSafe ? 'text-[#37b24d]' : 'text-[#e8590c]'}>
            {isSafe ? labels.unlocked : labels.locked}
          </span>
        </div>

      </div>

      {/* Clickable Pinout Sub-Panels */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 mt-3.5 pt-3.5 border-t border-white/10 text-xs text-zinc-400">
        <button
          type="button"
          onClick={() => setActiveComponent('sensor')}
          className={`p-3 rounded-lg text-left border transition-colors ${
            activeComponent === 'sensor' ? 'bg-[#1f2127] border-[#e8590c] text-white' : 'bg-[#111215] border-white/10 hover:border-white/20'
          }`}
        >
          <div className="text-xs text-[#e8590c] flex items-center gap-1.5 font-semibold">
            <Wind className="w-3.5 h-3.5 shrink-0" />
            <span>{labels.sensorTitle}</span>
          </div>
          <div className="text-zinc-300 mt-1 text-xs leading-relaxed">{labels.sensorDesc}</div>
        </button>

        <button
          type="button"
          onClick={() => setActiveComponent('relay')}
          className={`p-3 rounded-lg text-left border transition-colors ${
            activeComponent === 'relay' ? 'bg-[#1f2127] border-[#e8590c] text-white' : 'bg-[#111215] border-white/10 hover:border-white/20'
          }`}
        >
          <div className="text-xs text-[#e8590c] flex items-center gap-1.5 font-semibold">
            <Zap className="w-3.5 h-3.5 shrink-0" />
            <span>{labels.relayTitle}</span>
          </div>
          <div className="text-zinc-300 mt-1 text-xs leading-relaxed">{labels.relayDesc}</div>
        </button>

        <button
          type="button"
          onClick={() => setActiveComponent('lte')}
          className={`p-3 rounded-lg text-left border transition-colors ${
            activeComponent === 'lte' ? 'bg-[#1f2127] border-[#e8590c] text-white' : 'bg-[#111215] border-white/10 hover:border-white/20'
          }`}
        >
          <div className="text-xs text-[#e8590c] flex items-center gap-1.5 font-semibold">
            <Radio className="w-3.5 h-3.5 shrink-0" />
            <span>{labels.lteTitle}</span>
          </div>
          <div className="text-zinc-300 mt-1 text-xs leading-relaxed">{labels.lteDesc}</div>
        </button>

        <button
          type="button"
          onClick={() => setActiveComponent('cluster')}
          className={`p-3 rounded-lg text-left border transition-colors ${
            activeComponent === 'cluster' ? 'bg-[#1f2127] border-[#37b24d] text-white' : 'bg-[#111215] border-white/10 hover:border-white/20'
          }`}
        >
          <div className="text-xs text-[#37b24d] flex items-center gap-1.5 font-semibold">
            <Activity className="w-3.5 h-3.5 shrink-0" />
            <span>{labels.clusterTitle}</span>
          </div>
          <div className="text-zinc-300 mt-1 text-xs leading-relaxed">{labels.clusterDesc}</div>
        </button>
      </div>

    </div>
  );
}
