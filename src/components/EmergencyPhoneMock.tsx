import React, { useState } from 'react';
import { MapPin, Car, CheckCircle2, PhoneCall, Navigation, BatteryCharging, Wifi } from 'lucide-react';
import { Language } from '../locales.ts';

interface EmergencyPhoneMockProps {
  bacValue: number;
  lang: Language;
  gpsText: string;
  onSoundClick?: () => void;
}

export default function EmergencyPhoneMock({
  bacValue,
  lang,
  gpsText,
  onSoundClick
}: EmergencyPhoneMockProps) {
  const [rideStatus, setRideStatus] = useState<'idle' | 'searching' | 'dispatched'>('idle');

  const handleCallRide = () => {
    if (rideStatus !== 'idle') return;
    onSoundClick?.();
    setRideStatus('searching');
    setTimeout(() => {
      setRideStatus('dispatched');
      onSoundClick?.();
    }, 1300);
  };

  const copy = {
    tr: {
      contactName: 'Acil Durum Kişisi',
      smsTag: 'Quectel LTE Acil SMS',
      smsBody: `AlcoholiCar Uyarısı: Araç ${bacValue.toFixed(3)}% promil nedeniyle kilitlendi. Terminal 50 marş hattı kesik.`,
      mapLocation: 'Barbaros Blv, Beşiktaş',
      callRideBtn: 'Araca BiTaksi / Uber Çağır',
      searchingBtn: 'Yakın sürücü aranıyor...',
      dispatchedTitle: 'Araç Yönlendirildi · 3 dk',
      dispatchedSub: 'Plaka: 34 ALC 01 · Konuma ilerliyor',
      resetRide: 'Sıfırla',
      lockedBadge: 'Kilitli'
    },
    en: {
      contactName: 'Emergency Contact',
      smsTag: 'Quectel LTE Alert SMS',
      smsBody: `AlcoholiCar Alert: Ignition locked at ${bacValue.toFixed(3)}% BAC. Starter Terminal 50 isolated.`,
      mapLocation: 'Elm St, Downtown',
      callRideBtn: 'Dispatch Uber / Rideshare',
      searchingBtn: 'Finding nearest driver...',
      dispatchedTitle: 'Driver En Route · 3 min',
      dispatchedSub: 'Plate: 34 ALC 01 · Heading to pin',
      resetRide: 'Reset',
      lockedBadge: 'Locked'
    },
    de: {
      contactName: 'Notfallkontakt',
      smsTag: 'Quectel LTE Notfall-SMS',
      smsBody: `AlcoholiCar Warnung: Zündung bei ${bacValue.toFixed(3)}% gesperrt. Klemme 50 isoliert.`,
      mapLocation: 'Kaiser-Wilhelm-Ring',
      callRideBtn: 'Taxi / Uber rufen',
      searchingBtn: 'Suche Fahrer in der Nähe...',
      dispatchedTitle: 'Fahrer unterwegs · 3 Min.',
      dispatchedSub: 'Kennzeichen: 34 ALC 01 · Unterwegs',
      resetRide: 'Reset',
      lockedBadge: 'Gesperrt'
    }
  }[lang];

  return (
    <div className="rounded-sm border border-[#ea580c]/60 bg-[#111215] p-4 font-sans text-xs">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
        
        {/* Left: Handset Preview */}
        <div className="md:col-span-6 rounded-sm border border-white/10 bg-[#15161a] p-3.5 flex flex-col justify-between">
          
          <div className="flex items-center justify-between text-[11px] text-zinc-400 pb-2 border-b border-white/10">
            <span className="font-semibold text-zinc-200 tabular-nums">02:14</span>
            <span className="text-[11px] text-zinc-400">LTE-M · eSIM</span>
            <div className="flex items-center gap-1.5 text-zinc-300">
              <Wifi className="w-3.5 h-3.5" />
              <BatteryCharging className="w-4 h-4 text-[#22c55e]" />
            </div>
          </div>

          <div className="flex items-center justify-between py-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-sm bg-[#ea580c]/15 border border-[#ea580c]/50 flex items-center justify-center text-[#ea580c]">
                <PhoneCall className="w-4 h-4" />
              </div>
              <div>
                <div className="text-white font-semibold text-xs">{copy.contactName}</div>
                <div className="text-[11px] text-[#ea580c]">{copy.smsTag}</div>
              </div>
            </div>
            <span className="text-[#22c55e] text-[11px] font-semibold">
              {copy.lockedBadge}
            </span>
          </div>

          <div className="p-3 rounded-sm bg-[#1c1e24] border border-white/10 text-zinc-200 text-xs leading-relaxed">
            {copy.smsBody}
          </div>

          <div className="pt-3">
            {rideStatus === 'idle' && (
              <button
                type="button"
                onClick={handleCallRide}
                className="w-full py-2.5 px-3 text-white font-semibold text-xs flex items-center justify-center gap-2 tactile-btn-orange"
              >
                <Car className="w-3.5 h-3.5" />
                <span>{copy.callRideBtn}</span>
              </button>
            )}

            {rideStatus === 'searching' && (
              <div className="w-full py-2.5 px-3 rounded-sm bg-[#1c1e24] border border-white/15 text-amber-400 font-semibold text-xs text-center">
                {copy.searchingBtn}
              </div>
            )}

            {rideStatus === 'dispatched' && (
              <div className="p-2.5 rounded-sm bg-[#132217] border border-[#22c55e]/60 text-zinc-100 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-semibold text-xs flex items-center gap-1.5 text-[#22c55e]">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{copy.dispatchedTitle}</span>
                  </div>
                  <div className="text-[11px] text-zinc-300 mt-0.5 truncate">{copy.dispatchedSub}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setRideStatus('idle')}
                  className="text-[11px] underline text-zinc-300 hover:text-white shrink-0"
                >
                  {copy.resetRide}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: GNSS Vector Telemetry Map */}
        <div className="md:col-span-6 rounded-sm border border-white/10 bg-[#0e0f12] p-3.5 flex flex-col justify-between relative overflow-hidden min-h-[195px]">
          <svg className="absolute inset-0 w-full h-full opacity-35 pointer-events-none" viewBox="0 0 300 200">
            <path d="M 0 40 L 300 40 M 0 100 L 300 100 M 0 160 L 300 160" stroke="#3f3f46" strokeWidth="1" />
            <path d="M 60 0 L 60 200 M 150 0 L 150 200 M 240 0 L 240 200" stroke="#3f3f46" strokeWidth="1" />
            <path d="M 20 190 Q 150 100, 280 20" stroke="#ea580c" strokeWidth="2" strokeDasharray="5 4" fill="none" />
          </svg>

          <div className="relative z-10 flex items-center justify-between text-[11px]">
            <span className="text-zinc-200 font-medium flex items-center gap-1.5">
              <Navigation className="w-3 h-3 text-[#ea580c]" />
              <span>GNSS Konum</span>
            </span>
            <span className="text-zinc-400 tabular-nums">{gpsText}</span>
          </div>

          <div className="relative z-10 my-auto flex flex-col items-center">
            <div className="relative flex items-center justify-center">
              <span className="absolute w-10 h-10 rounded-full bg-[#ea580c]/25 animate-ping"></span>
              <div className="w-8 h-8 rounded-full bg-[#ea580c] border border-white flex items-center justify-center text-white">
                <MapPin className="w-4 h-4" />
              </div>
            </div>
            {rideStatus === 'dispatched' && (
              <div className="mt-2 px-2.5 py-0.5 rounded-sm bg-[#132217] border border-[#22c55e]/60 text-[#22c55e] text-[11px] font-semibold">
                34 ALC 01 · 450m
              </div>
            )}
          </div>

          <div className="relative z-10 p-2.5 rounded-sm bg-[#111215]/95 border border-white/10 text-xs text-zinc-200 flex items-center justify-between">
            <span className="truncate">{copy.mapLocation}</span>
            <span className="text-[#ea580c] font-semibold shrink-0">{copy.lockedBadge}</span>
          </div>
        </div>

      </div>
    </div>
  );
}
