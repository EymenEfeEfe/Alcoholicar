import type { Language } from './locales.ts';

/** Words for the interactive layer: hold-to-blow, the impairment scene, menu, footer and settings. */
export type XpCopy = {
  hold: string;
  holding: string;
  holdHint: string;
  tooShort: string;
  menu: string;
  close: string;
  animations: string;
  sound: string;
  on: string;
  off: string;
  notice: string;
  noticeOn: string;
  noticeKeep: string;
  clock: (time: string) => string;
  backToTop: string;
  present: string;
  presentHint: string;
  chapters: string;
  settings: string;
  skip: string;
  impair: {
    label: string;
    scroll: string;
    steps: { at: number; text: string }[];
    cut: string;
    source: string;
  };
};

export const xpCopy: Record<Language, XpCopy> = {
  en: {
    hold: 'Hold to blow',
    holding: 'Keep blowing',
    holdHint: 'Press and hold for 2 seconds, the way you would blow into the sensor.',
    tooShort: 'Too short. The sensor needs 2 seconds of steady breath.',
    menu: 'Menu',
    close: 'Close',
    animations: 'Animations',
    sound: 'Sound',
    on: 'On',
    off: 'Off',
    notice: 'Your system asks for less motion, so animations are off.',
    noticeOn: 'Turn animations on',
    noticeKeep: 'Keep them off',
    clock: (time) => `${time} in Türkiye`,
    backToTop: 'Back to top',
    present: 'Presentation mode',
    presentHint: 'Arrow keys to move, Esc to exit',
    chapters: 'Chapters',
    settings: 'Settings',
    skip: 'Skip to content',
    impair: {
      label: 'Blood alcohol',
      scroll: 'Keep scrolling to raise the level.',
      steps: [
        { at: 0, text: 'Sober. Eyes follow the road and hands follow the eyes.' },
        { at: 0.02, text: 'Vision starts to slip. Following a moving car and doing two things at once both get harder.' },
        { at: 0.05, text: 'Coordination drops. Steering gets harder and reactions to an emergency slow down.' },
      ],
      cut: 'At 0.050% AlcoholiCar opens the starter line.',
      source: 'Effects as described by NHTSA, “The ABCs of BAC”.',
    },
  },
  tr: {
    hold: 'Basılı tut ve üfle',
    holding: 'Üflemeye devam et',
    holdHint: 'Sensöre üfler gibi 2 saniye basılı tut.',
    tooShort: 'Çok kısa. Sensör 2 saniye kesintisiz nefes istiyor.',
    menu: 'Menü',
    close: 'Kapat',
    animations: 'Animasyonlar',
    sound: 'Ses',
    on: 'Açık',
    off: 'Kapalı',
    notice: 'Sistemin daha az hareket istiyor, bu yüzden animasyonlar kapalı.',
    noticeOn: 'Animasyonları aç',
    noticeKeep: 'Kapalı kalsın',
    clock: (time) => `Türkiye'de saat ${time}`,
    backToTop: 'Başa dön',
    present: 'Sunum modu',
    presentHint: 'Ok tuşlarıyla ilerle, çıkmak için Esc',
    chapters: 'Bölümler',
    settings: 'Ayarlar',
    skip: 'İçeriğe geç',
    impair: {
      label: 'Kandaki alkol',
      scroll: 'Kaydırdıkça seviye yükselir.',
      steps: [
        { at: 0, text: 'Ayık. Gözler yolu, eller gözleri takip ediyor.' },
        { at: 0.02, text: 'Görüş kaymaya başlar. Hareket eden bir aracı izlemek ve aynı anda iki iş yapmak zorlaşır.' },
        { at: 0.05, text: 'Koordinasyon düşer. Direksiyon hâkimiyeti zorlaşır, acil durumlara tepki yavaşlar.' },
      ],
      cut: '0.050% değerinde AlcoholiCar marş hattını açar.',
      source: 'Etkiler: NHTSA, “The ABCs of BAC”.',
    },
  },
  de: {
    hold: 'Halten und pusten',
    holding: 'Weiter pusten',
    holdHint: '2 Sekunden gedrückt halten, so wie beim Pusten in den Sensor.',
    tooShort: 'Zu kurz. Der Sensor braucht 2 Sekunden gleichmäßigen Atem.',
    menu: 'Menü',
    close: 'Schließen',
    animations: 'Animationen',
    sound: 'Ton',
    on: 'An',
    off: 'Aus',
    notice: 'Dein System wünscht weniger Bewegung, deshalb sind Animationen aus.',
    noticeOn: 'Animationen einschalten',
    noticeKeep: 'Aus lassen',
    clock: (time) => `${time} Uhr in der Türkei`,
    backToTop: 'Nach oben',
    present: 'Präsentationsmodus',
    presentHint: 'Pfeiltasten zum Blättern, Esc zum Beenden',
    chapters: 'Kapitel',
    settings: 'Einstellungen',
    skip: 'Zum Inhalt springen',
    impair: {
      label: 'Blutalkohol',
      scroll: 'Weiter scrollen, um den Wert zu erhöhen.',
      steps: [
        { at: 0, text: 'Nüchtern. Die Augen folgen der Straße, die Hände den Augen.' },
        { at: 0.02, text: 'Das Sehen lässt nach. Einem fahrenden Auto zu folgen und zwei Dinge gleichzeitig zu tun, fällt schwerer.' },
        { at: 0.05, text: 'Die Koordination sinkt. Lenken fällt schwerer, Reaktionen im Notfall werden langsamer.' },
      ],
      cut: 'Bei 0,050 % öffnet AlcoholiCar die Anlasserleitung.',
      source: 'Wirkungen laut NHTSA, „The ABCs of BAC“.',
    },
  },
};
