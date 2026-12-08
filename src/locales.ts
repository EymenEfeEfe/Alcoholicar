export type Language = 'tr' | 'en' | 'de';

export interface Translation {
  nav: {
    problem: string;
    howItWorks: string;
    features: string;
    simulator: string;
    hardware: string;
    team: string;
    trySimulator: string;
  };
  hero: {
    badgeStatus: string;
    badgePhase: string;
    titleLine1: string;
    titleLine2: string;
    subtitle: string;
    trySimBtn: string;
    seeHowBtn: string;
    soundOn: string;
    soundOff: string;
    metricResponse: string;
    metricResponseLabel: string;
    metricRelay: string;
    metricRelayLabel: string;
    metricLimit: string;
    metricLimitLabel: string;
    telemetryArmed: string;
    telemetrySolenoid: string;
    telemetryRelayTitle: string;
    telemetryRelayDesc: string;
    telemetryReady: string;
    telemetryChip: string;
    stageBoxHeader: string;
    stageLabel: string;
    stageValue: string;
    stageNote: string;
  };
  problem: {
    badge: string;
    title: string;
    desc: string;
    card1Title: string;
    card1Desc: string;
    card1Fact: string;
    card2Title: string;
    card2Desc: string;
    card2Fact: string;
    card3Title: string;
    card3Desc: string;
    card3Fact: string;
  };
  howItWorks: {
    badge: string;
    title: string;
    desc: string;
    step1Title: string;
    step1Desc: string;
    step1Tag: string;
    step2Title: string;
    step2Desc: string;
    step2Tag: string;
    step3Title: string;
    step3Desc: string;
    step3Tag: string;
  };
  simulator: {
    badge: string;
    title: string;
    desc: string;
    selectScenario: string;
    thresholdNotice: string;
    presets: {
      sober: { label: string; desc: string };
      cider: { label: string; desc: string };
      border: { label: string; desc: string };
      impaired: { label: string; desc: string };
      party: { label: string; desc: string };
    };
    customBac: string;
    soberLabel: string;
    limitLabel: string;
    dangerousLabel: string;
    intakeGateTitle: string;
    validBreathBtn: string;
    cheatBalloonBtn: string;
    breatheBtn: string;
    analyzingBtn: string;
    resetTitle: string;
    relayBus: string;
    engineStarter: string;
    starterReady: string;
    starterEngaged: string;
    starterLocked: string;
    starterCheatBlocked: string;
    analyzingText: string;
    currentBac: string;
    safeLimitText: string;
    sampleIntake: string;
    fuelCellMeasurement: string;
    statusIdleTitle: string;
    statusIdleDesc: string;
    statusTestingTitle: string;
    statusTestingDesc: string;
    statusPassedTitle: string;
    statusPassedDesc: string;
    statusPassedBadge: string;
    statusLockedTitle: string;
    statusLockedDesc: string;
    statusLockedBadge: string;
    statusCheatTitle: string;
    statusCheatDesc: string;
    antiCheatPass: string;
    antiCheatFail: string;
    antiCheatStandby: string;
    lteStandby: string;
    lteTxActive: string;
    pushToStartTitle: string;
    pushToStartWire: string;
    engineText: string;
    startText: string;
    stopText: string;
    sosHeader: string;
    sosRecipient: string;
    sosDelivered: string;
    sosMessage: string;
    gpsText: string;
    batteryText: string;
    calcTitle: string;
    calcEst: string;
    drinksLabel: string;
    hoursLabel: string;
    weightLabel: string;
    applyBtn: string;
    experience3dBtn: string;
    sim3dModalTitle: string;
    sim3dModalSubtitle: string;
    sim3dControlsHint: string;
    sim3dCockpit: string;
    sim3dChase: string;
    sim3dTestBlow: string;
    sim3dRestartEngine: string;
    sim3dSpeed: string;
    sim3dEngineUnlocked: string;
    sim3dEngineLocked: string;
    sim3dClose: string;
  };
  features: {
    badge: string;
    title: string;
    desc: string;
    feat1Title: string;
    feat1Desc: string;
    feat1Tag: string;
    feat2Title: string;
    feat2Desc: string;
    feat2Tag: string;
    feat3Title: string;
    feat3Desc: string;
    feat3Tag: string;
    feat4Title: string;
    feat4Desc: string;
    feat4Tag: string;
    feat5Title: string;
    feat5Desc: string;
    feat5Tag: string;
    feat6Title: string;
    feat6Desc: string;
    feat6Tag: string;
  };
  team: {
    badge: string;
    title: string;
    desc: string;
    member1Role: string;
    member1Desc: string;
    member2Role: string;
    member2Desc: string;
    member3Role: string;
    member3Desc: string;
    visionTitle: string;
    visionDesc: string;
    exploreBtn: string;
  };
  faq: {
    title: string;
    desc: string;
    q1: string;
    a1: string;
    q2: string;
    a2: string;
    q3: string;
    a3: string;
    q4: string;
    a4: string;
    formTitle: string;
    formDesc: string;
    formPlaceholder: string;
    formBtn: string;
    formSuccess: string;
  };
  footer: {
    tagline: string;
    copyright: string;
  };
}

export const translations: Record<Language, Translation> = {
  tr: {
    nav: {
      problem: "Neden Gerekli",
      howItWorks: "Nasıl Çalışır",
      features: "Mimari",
      simulator: "Test Paneli",
      hardware: "Şema",
      team: "Ekip",
      trySimulator: "Paneli Aç"
    },
    hero: {
      badgeStatus: "AlcoholiCar MK1",
      badgePhase: "Tasarım ve Simülasyon Fazı",
      titleLine1: "Marş Hattı Üzerinde",
      titleLine2: "Fiziksel Güvenlik Bariyeri.",
      subtitle: "Kandaki alkol 0.05% sınırını aştığında aracın marş hattını (Terminal 50) donanımsal olarak ayırmak üzere tasarlandı. Çift sensörlü hile önleyici kapı ve yerleşik LTE acil bildirim mimarisini şu an devre şeması ve etkileşimli simülatörde doğruluyoruz.",
      trySimBtn: "Test Panelini Aç",
      seeHowBtn: "Devre Şemasını Gör",
      soundOn: "Ses Açık",
      soundOff: "Ses Kapalı",
      metricResponse: "< 2.8 sn",
      metricResponseLabel: "Hedef Tepki Süresi",
      metricRelay: "40A SSR",
      metricRelayLabel: "Planlanan Röle Kapasitesi",
      metricLimit: "0.050%",
      metricLimitLabel: "Donanım Kesme Eşiği",
      telemetryArmed: "Simülasyon Hazır",
      telemetrySolenoid: "Terminal 50 · 12.6V",
      telemetryRelayTitle: "40A Katı Hal Marş Rölesi",
      telemetryRelayDesc: "Marş selenoid hattıyla seri bağlanması planlanan normalde açık güvenlik rölesi",
      telemetryReady: "Hazır",
      telemetryChip: "ESP32-S3",
      stageBoxHeader: "Proje Durumu",
      stageLabel: "Mevcut Aşama",
      stageValue: "Tasarım ve Simülasyon Fazı",
      stageNote: "Henüz fiziksel üretime geçilmedi. Planlanan Terminal 50 kesici, çift sensörlü hile önleyici kapı ve LTE acil bildirim modülü simülasyon ortamında geliştiriliyor."
    },
    problem: {
      badge: "Neden Gerekli",
      title: "İrade Bir Güvenlik Katmanı Değildir. Fiziksel Devre Öyledir.",
      desc: "Kandaki alkol 0.05% sınırını aştığında motorun marş hattını doğrudan donanımda kesmeyi hedefliyoruz. Yazılım çökse bile röle açık devre kalacak şekilde tasarlanan net bir fiziksel önlem.",
      card1Title: "01. Algı Yanılgısı ve Refleks Kaybı",
      card1Desc: "Alkol, hareket koordinasyonu bozulmadan önce karar verme mekanizmasını zayıflatır. Sürücü kendini iyi hissetse bile fren tepkisi gecikebilir.",
      card1Fact: "Kan alkol oranı arttıkça kaza riski artar",
      card2Title: "02. Hareket Öncesi Müdahale",
      card2Desc: "Araç hareket ettikten sonra telefona düşen uyarıların etkisi kalmaz. Güvenlik kilidi, kontak marş motorunu döndürmeden hemen önce devreye girmelidir.",
      card2Fact: "Çözüm: Terminal 50 hattında seri izolasyon",
      card3Title: "03. Yolda Bırakmayan LTE Bildirimi",
      card3Desc: "Aracı kilitlemek tek başına yetmez; sürücünün eve güvenle dönmesi gerekir. Planlanan yerleşik LTE modem, telefondan bağımsız şekilde yakınlara konum ve taksi bilgisi iletir.",
      card3Fact: "Planlanan Modül: Quectel Cat-M1 LTE ve eSIM"
    },
    howItWorks: {
      badge: "Çalışma Prensibi",
      title: "Hedef: Kontak Çevrilmeden Önce 3 Saniyeden Kısa",
      desc: "Telefon eşleşmesi veya bulut beklemesi olmadan tüm doğrulama sürecinin araç içi ünitede yerel olarak çalışması planlandı.",
      step1Title: "01. Hile Önleyici Nefes Kapısı",
      step1Desc: "Sürücü 2 saniye boyunca üfler. Sıcaklık sensörü 33.5–36.5°C insan nefesi ısısını, basınç sensörü ise kesintisiz akciğer akışını doğrulayarak balon hilesini ayırt etmeyi hedefler.",
      step1Tag: "Sıcaklık (NTC) ve Fark Basınç Kontrolü",
      step2Title: "02. Seçici Yakıt Hücresi Analizi",
      step2Desc: "Naneli sakız veya parfümden etkilenen basit sensörler yerine yalnızca etanole tepki veren platin yakıt hücresi planlandı.",
      step2Tag: "Platin Yakıt Hücresi · Planlanan Sensör",
      step3Title: "03. Marş İzni veya LTE Acil Bildirim",
      step3Desc: "Değer 0.05% altında ve nefes ısısı geçerliyse marş rölesi kapanır. Limit aşılırsa marş kilitlenir ve yerleşik LTE modem üzerinden yakınlara konum iletilmesi planlanıyor.",
      step3Tag: "40A Marş Rölesi ve Quectel LTE"
    },
    simulator: {
      badge: "İnteraktif Simülasyon",
      title: "AlcoholiCar Test ve Kalibrasyon Paneli",
      desc: "BAC değerini ayarla, hile önleyici kapıyı (normal nefes veya balon hilesi) dene ya da mikrofonuna üfleyerek röle ve LTE tepkisini canlı test et.",
      selectScenario: "Hazır Senaryolar",
      thresholdNotice: "Yasal Eşik: 0.050% BAC",
      presets: {
        sober: { label: "0.00% · Ayık Referans", desc: "Temiz ölçüm; marş rölesi devreyi tamamlar" },
        cider: { label: "0.02% · Düşük Seviye", desc: "Hafif içecek; güvenli sınırın altında" },
        border: { label: "0.05% · Kesme Sınırı", desc: "Sistemin marşı durdurduğu tam eşik" },
        impaired: { label: "0.08% · Yüksek BAC", desc: "Simülasyonda belirgin refleks gecikmesi" },
        party: { label: "0.14% · Kritik Seviye", desc: "Tam kilit ve planlanan LTE acil bildirimi" }
      },
      customBac: "Manuel BAC Ayarı",
      soberLabel: "0.00%",
      limitLabel: "0.05% Sınır",
      dangerousLabel: "0.25%",
      intakeGateTitle: "Hile Önleyici Kapı Testi",
      validBreathBtn: "İnsan Nefesi (34.2°C)",
      cheatBalloonBtn: "Balon / Soğuk Hava (22.0°C)",
      breatheBtn: "Üfle ve Test Et",
      analyzingBtn: "Analiz Ediliyor...",
      resetTitle: "Paneli Sıfırla",
      relayBus: "Terminal 50 Marş Hattı",
      engineStarter: "Marş Motoru",
      starterReady: "Beklemede",
      starterEngaged: "İzin Verildi (12.6V)",
      starterLocked: "Kilitli (0.0V)",
      starterCheatBlocked: "Hile Engellendi (0.0V)",
      analyzingText: "Ölçüm Sürüyor",
      currentBac: "Ölçülen BAC",
      safeLimitText: "Kesme Sınırı: 0.050%",
      sampleIntake: "Nefes sinyali",
      fuelCellMeasurement: "Beklemede",
      statusIdleTitle: "Örnek Bekleniyor",
      statusIdleDesc: "Testi başlat veya mikrofonuna üfleyerek nefes akışını tetikle.",
      statusTestingTitle: "Nefes ve Sıcaklık Doğrulanıyor",
      statusTestingDesc: "Sıcaklık profili ve kesintisiz hava akışı kontrol ediliyor.",
      statusPassedTitle: "Marş İzni Verildi",
      statusPassedDesc: "Okunan değer {bac}% < 0.050% ve nefes ısısı geçerli. Motor çalıştırılabilir.",
      statusPassedBadge: "Simülasyon: kilit devre dışı",
      statusLockedTitle: "Marş Kilitlendi · Demo: SMS Gönderilmedi",
      statusLockedDesc: "Okunan değer ({bac}%) sınırı aştı. Simülasyonda marş hattı kesildi; gerçek SMS veya konum gönderilmedi.",
      statusLockedBadge: "Demo senaryosu · Gerçek SMS gönderilmedi",
      statusCheatTitle: "Hile Algılandı · Marş Reddedildi",
      statusCheatDesc: "Giriş havası 22.0°C (soğuk hava / balon). Simülasyonda hile önleyici kapı, BAC ölçümü yapmadan marşa izin vermedi.",
      antiCheatPass: "34.2°C İnsan Nefesi · Akış Doğrulandı",
      antiCheatFail: "22.0°C Soğuk Hava · Simülasyon: Balon Reddedildi",
      antiCheatStandby: "Sıcaklık ve Basınç Kapısı Hazır",
      lteStandby: "Quectel LTE · Beklemede",
      lteTxActive: "Demo: Acil SMS ve Konum Simüle Edildi",
      pushToStartTitle: "Marş Butonu",
      pushToStartWire: "Terminal 50",
      engineText: "Motor",
      startText: "Başlat",
      stopText: "Durdur",
      sosHeader: "Planlanan LTE Bildirim Önizlemesi · Demo, gerçek SMS değil",
      sosRecipient: "Alıcı: Kayıtlı Yakınlar",
      sosDelivered: "Simüle edildi",
      sosMessage: "AlcoholiCar Uyarısı: Araç {bac}% BAC nedeniyle marşı kilitledi. Konum: Barbaros Blv, Beşiktaş.",
      gpsText: "41.0422° N, 29.0067° E",
      batteryText: "12.6V Akü",
      calcTitle: "Widmark BAC Hesaplayıcı",
      calcEst: "Tahmini: {bac}% BAC",
      drinksLabel: "İçecek (14g)",
      hoursLabel: "Süre (Saat)",
      weightLabel: "Kilo (kg)",
      applyBtn: "Panele Aktar",
      experience3dBtn: "3D Sürüş Simülatörü",
      sim3dModalTitle: "AlcoholiCar 3D Kokpit ve Sürüş Simülatörü",
      sim3dModalSubtitle: "Terminal 50 marş kilidi ve alkol refleks gecikmesi simülasyonu",
      sim3dControlsHint: "Sürüş: W/A/S/D veya Yön Tuşları · C: Kamera · Space: Fren",
      sim3dCockpit: "Kokpit Görüşü",
      sim3dChase: "Dış Kamera",
      sim3dTestBlow: "Üfle ve Test Et",
      sim3dRestartEngine: "Konumu Sıfırla",
      sim3dSpeed: "Hız",
      sim3dEngineUnlocked: "Terminal 50: 12.6V (Motor Çalışıyor)",
      sim3dEngineLocked: "Terminal 50: Kesik (Marş Kilitli)",
      sim3dClose: "Panele Dön"
    },
    features: {
      badge: "Planlanan Mimari",
      title: "Üretim Öncesi Modüler Güvenlik Tasarımı",
      desc: "Fiziksel kart üretimine geçmeden önce tüm elektronik alt sistemler, koruma katmanları ve acil durum senaryoları simülasyon ortamında doğrulanıyor.",
      feat1Title: "40A Katı Hal Marş Rölesi",
      feat1Desc: "Aracın marş selenoidi (Terminal 50) ile seri bağlanması planlanıyor. Varsayılan olarak açık devredir; yalnızca geçerli nefes testinde kapanır.",
      feat1Tag: "Normalde Açık Güvenlik Topolojisi",
      feat2Title: "Bağımsız LTE ve GNSS Modülü",
      feat2Desc: "Sürücünün telefonunun şarjı bitse dahi yerleşik Quectel Cat-M1 modem ve eSIM üzerinden acil kişilere koordinatlı SMS gönderecek şekilde tasarlandı.",
      feat2Tag: "Quectel Cat-M1 + Dahili Konum",
      feat3Title: "Hile Önleyici Çift Sensör Kapısı",
      feat3Desc: "Balon veya hava pompasıyla sistemin kandırılmasını zorlaştırmak için 33.5–36.5°C nefes sıcaklığı ve 2.2 saniyelik kesintisiz hava akışı birlikte aranır. Donanımda henüz test edilmedi.",
      feat3Tag: "Sıcaklık + Fark Basınç Doğrulaması",
      feat4Title: "Bulut Bağlantısı Olmadan Çalışma",
      feat4Desc: "Tüm sensör okumaları ve karar mekanizması araç içi ESP32-S3 işlemci üzerinde yerel olarak çalışır; kapalı otoparkta bile gecikmesiz yanıt verir.",
      feat4Tag: "Yerel İşleme · Sıfır Ağ Gecikmesi",
      feat5Title: "Düşük Güç Uyku Hedefi",
      feat5Desc: "Kontak kapandıktan 30 saniye sonra derin uyku moduna geçecek şekilde kurgulandı; uzun süreli parklarda araç aküsünü yormaması hedeflenir.",
      feat5Tag: "Hedef Bekleme Akımı: ~7.4mA",
      feat6Title: "Tarayıcıdan Canlı Teşhis (Web-BLE)",
      feat6Desc: "Uygulama aşamasına geçildiğinde ek mobil uygulama kurmadan doğrudan tarayıcı üzerinden sensör verilerini okuyabilecek şekilde hazırlandı.",
      feat6Tag: "Kablosuz Bluetooth Bağlantısı"
    },
    team: {
      badge: "Geliştirme Ekibi",
      title: "Tasarım ve Simülasyon Aşamasında",
      desc: "Mühendislik ve tasarım öğrencileriyiz. Fiziksel devre üretimine geçmeden önce elektronik mimariyi, hile önleyici mantığı, LTE akışını ve 3D simülasyonu eksiksiz tasarlıyoruz.",
      member1Role: "Elektronik ve Devre Tasarımı",
      member1Desc: "KiCad devre şemasını, 40A röle güç katını ve Terminal 50 araç tesisat bağlantısını planlıyor.",
      member2Role: "Gömülü Yazılım ve LTE Telemetri",
      member2Desc: "Sensör birleştirme algoritmasını, hile önleme kapısını ve Quectel LTE acil bildirim akışını geliştiriyor.",
      member3Role: "Endüstriyel Tasarım ve Arayüz",
      member3Desc: "Nefes haznesi ergonomisini, kokpit yerleşimini ve etkileşimli simülasyon deneyimini tasarlıyor.",
      visionTitle: "Sonraki Adım: Fiziksel Prototip",
      visionDesc: "Tasarım ve simülasyon doğrulamasının ardından ilk donanım revizyonunu toplayıp araç üstünde test etmeyi hedefliyoruz.",
      exploreBtn: "Test Panelini Aç"
    },
    faq: {
      title: "Sıkça Sorulan Teknik Sorular",
      desc: "Planlanan güç tüketimi, hile koruması ve sürüş güvenliği hakkında net yanıtlar.",
      q1: "Araç park halindeyken aküyü bitirir mi?",
      a1: "Planlanan güç yönetiminde kontak kapandıktan 30 saniye sonra sistem derin uykuya geçer ve ~7.4mA seviyesinde kalması hedeflenir. Bu değer araç saatinden düşüktür.",
      q2: "Balon veya pompa ile hile yapılabilir mi?",
      a2: "Hayır. Hile önleyici çift sensör kapısı, 2.2 saniyelik basınçlı akışın yanında 33.5–36.5°C arası insan nefesi sıcaklığı ister. Bunu yukarıdaki Test Panelinden deneyebilirsin.",
      q3: "Seyir halindeyken motoru durdurma ihtimali var mı?",
      a3: "Hayır. Devre yalnızca marş motorunu döndüren Terminal 50 hattına bağlanacak şekilde planlandı; yakıt pompasına veya ateşlemeye müdahale etmez.",
      q4: "Gerçek donanım bu arayüze bağlanabilecek mi?",
      a4: "Evet. Fiziksel uygulama fazına geçildiğinde test panelindeki Bluetooth bağlantısı doğrudan canlı sensör verisini okuyabilecek şekilde hazırlandı.",
      formTitle: "Geliştirme Güncellemelerini Al",
      formDesc: "Tasarım doğrulamasından fiziksel üretime geçiş sürecindeki güncellemeleri paylaşıyoruz.",
      formPlaceholder: "eposta@adresin.com",
      formBtn: "Abone Ol",
      formSuccess: "Kaydedildi. Yeni tasarım ve test güncellemeleri e-posta adresine iletilecek."
    },
    footer: {
      tagline: "Tasarım ve Simülasyon Fazı",
      copyright: "AlcoholiCar Projesi. Tüm hakları saklıdır."
    }
  },

  en: {
    nav: {
      problem: "Why It Matters",
      howItWorks: "How It Works",
      features: "Architecture",
      simulator: "Test Bench",
      hardware: "Schematic",
      team: "Team",
      trySimulator: "Open Bench"
    },
    hero: {
      badgeStatus: "AlcoholiCar MK1",
      badgePhase: "Design & Simulation Phase",
      titleLine1: "Physical Ignition Barrier",
      titleLine2: "On Starter Terminal 50.",
      subtitle: "Designed to physically isolate starter solenoid Terminal 50 whenever blood alcohol exceeds 0.05%. We are currently validating the dual-sensor anti-cheat gate, Quectel LTE emergency alerts, and 3D driving response in simulation.",
      trySimBtn: "Open Test Bench",
      seeHowBtn: "View Schematic",
      soundOn: "Audio On",
      soundOff: "Audio Muted",
      metricResponse: "< 2.8s",
      metricResponseLabel: "Target Response Time",
      metricRelay: "40A SSR",
      metricRelayLabel: "Planned Relay Rating",
      metricLimit: "0.050%",
      metricLimitLabel: "Cutoff Threshold",
      telemetryArmed: "Simulation Ready",
      telemetrySolenoid: "Terminal 50 · 12.6V",
      telemetryRelayTitle: "40A Solid-State Starter Relay",
      telemetryRelayDesc: "Normally-open safety relay designed to wire in series with the starter solenoid",
      telemetryReady: "Standby",
      telemetryChip: "ESP32-S3",
      stageBoxHeader: "Project Stage",
      stageLabel: "Current Phase",
      stageValue: "Design & Simulation Phase",
      stageNote: "Physical manufacturing has not started yet. The planned Terminal 50 cutoff, anti-cheat gate, and Quectel LTE alert flow are modeled in this interactive bench."
    },
    problem: {
      badge: "Why It Matters",
      title: "Willpower Fails At 2 AM. A Relay Doesn’t.",
      desc: "Designed to disconnect starter line Terminal 50 directly in hardware whenever blood alcohol crosses 0.05%. Even if software stalls, the circuit stays safely open.",
      card1Title: "01. Judgment & Reaction Loss",
      card1Desc: "Alcohol impairs risk assessment before motor control visibly degrades. Even when drivers feel fine, braking response can lag.",
      card1Fact: "Crash risk rises as blood alcohol rises",
      card2Title: "02. Pre-Ignition Isolation",
      card2Desc: "Once the car is moving, phone notifications cannot help. Safety intervention must happen upstream before the starter cranks.",
      card2Fact: "Architecture: Series cutoff on Terminal 50",
      card3Title: "03. Standalone LTE Dispatch",
      card3Desc: "Locking an impaired driver shouldn't leave them stranded. Our planned onboard Quectel LTE modem texts emergency contacts with GPS coordinates without needing a phone.",
      card3Fact: "Planned Module: Quectel Cat-M1 LTE & eSIM"
    },
    howItWorks: {
      badge: "How It Works",
      title: "Target: Under 3 Seconds Before The Key Turns",
      desc: "No cloud latency or companion app delays. Designed so verification executes locally inside the vehicle unit.",
      step1Title: "01. Anti-Cheat Breath Gate",
      step1Desc: "Driver blows for 2 seconds. A thermal sensor checks 33.5–36.5°C human breath warmth while a differential pressure sensor verifies lung airflow to help detect balloon spoofing.",
      step1Tag: "Thermal (NTC) + Pressure Gate",
      step2Title: "02. Selective Fuel Cell Reading",
      step2Desc: "Instead of cheap sensors fooled by mints or perfume, a platinum fuel cell selectively reacts to ethanol.",
      step2Tag: "Platinum Fuel Cell · Planned Sensor",
      step3Title: "03. Starter Release or LTE Alert",
      step3Desc: "Under 0.05% with valid breath heat, the starter relay closes. Over the limit, ignition remains isolated and the planned Quectel LTE module would notify emergency contacts.",
      step3Tag: "40A Starter Relay & Quectel LTE"
    },
    simulator: {
      badge: "Interactive Simulation",
      title: "AlcoholiCar Test & Calibration Panel",
      desc: "Dial in BAC levels, test the anti-cheat gate (valid breath vs. balloon spoof), or blow into your microphone to observe relay and LTE behavior.",
      selectScenario: "Preset Scenarios",
      thresholdNotice: "Legal Limit: 0.050% BAC",
      presets: {
        sober: { label: "0.00% · Sober Baseline", desc: "Clean intake; starter relay closes" },
        cider: { label: "0.02% · Low Intake", desc: "Light drink; below trip threshold" },
        border: { label: "0.05% · Cutoff Limit", desc: "Exact threshold where relay isolates" },
        impaired: { label: "0.08% · Impaired", desc: "Simulated heavy reaction lag" },
        party: { label: "0.14% · Critical Level", desc: "Full lockout + planned LTE emergency alert" }
      },
      customBac: "Manual BAC Adjustment",
      soberLabel: "0.00%",
      limitLabel: "0.05% Limit",
      dangerousLabel: "0.25%",
      intakeGateTitle: "Anti-Cheat Gate Mode",
      validBreathBtn: "Human Breath (34.2°C)",
      cheatBalloonBtn: "Balloon / Cold Air (22.0°C)",
      breatheBtn: "Blow & Test",
      analyzingBtn: "Analyzing...",
      resetTitle: "Reset Panel",
      relayBus: "Terminal 50 Starter Line",
      engineStarter: "Starter Motor",
      starterReady: "Standby",
      starterEngaged: "Permitted (12.6V)",
      starterLocked: "Locked (0.0V)",
      starterCheatBlocked: "Spoof Blocked (0.0V)",
      analyzingText: "Sampling",
      currentBac: "Measured BAC",
      safeLimitText: "Cutoff Limit: 0.050%",
      sampleIntake: "Breath signal",
      fuelCellMeasurement: "Standby",
      statusIdleTitle: "Waiting for Sample",
      statusIdleDesc: "Press Blow & Test or blow into your microphone to trigger airflow.",
      statusTestingTitle: "Verifying Breath & Heat",
      statusTestingDesc: "Checking thermal profile and continuous pressure flow.",
      statusPassedTitle: "Ignition Permitted",
      statusPassedDesc: "Reading {bac}% < 0.050% with valid breath temperature. Starter ready.",
      statusPassedBadge: "Simulation: interlock cleared",
      statusLockedTitle: "Ignition Locked · Demo: No SMS Sent",
      statusLockedDesc: "Reading ({bac}%) exceeded limit. Starter isolated in the simulation; no real SMS or location was sent.",
      statusLockedBadge: "Demo scenario · No real SMS sent",
      statusCheatTitle: "Spoof Detected · Start Denied",
      statusCheatDesc: "Intake air is 22.0°C (cold air / balloon). In this simulation the anti-cheat gate denied the start without taking a BAC reading.",
      antiCheatPass: "34.2°C Human Breath · Flow Verified",
      antiCheatFail: "22.0°C Cold Air · Simulated Balloon Rejected",
      antiCheatStandby: "Thermal & Pressure Gate Ready",
      lteStandby: "Quectel LTE · Standby",
      lteTxActive: "Demo: Emergency SMS & Location Simulated",
      pushToStartTitle: "Ignition Button",
      pushToStartWire: "Terminal 50",
      engineText: "Engine",
      startText: "Start",
      stopText: "Stop",
      sosHeader: "Planned LTE Notification Preview · Demo, no real SMS",
      sosRecipient: "Recipient: Emergency Contact",
      sosDelivered: "Simulated",
      sosMessage: "AlcoholiCar Alert: Starter locked at {bac}% BAC. Location: Elm St, Downtown.",
      gpsText: "37.7749° N, 122.4194° W",
      batteryText: "12.6V Battery",
      calcTitle: "Widmark BAC Estimator",
      calcEst: "Estimated: {bac}% BAC",
      drinksLabel: "Drinks (14g)",
      hoursLabel: "Hours",
      weightLabel: "Weight (kg)",
      applyBtn: "Sync to Panel",
      experience3dBtn: "3D Driving Simulator",
      sim3dModalTitle: "AlcoholiCar 3D Cockpit & Driving Simulator",
      sim3dModalSubtitle: "Terminal 50 ignition lock and alcohol reaction lag simulation",
      sim3dControlsHint: "Drive: W/A/S/D or Arrows · C: Camera · Space: Brake",
      sim3dCockpit: "Cockpit View",
      sim3dChase: "Chase View",
      sim3dTestBlow: "Blow & Test",
      sim3dRestartEngine: "Reset Position",
      sim3dSpeed: "Speed",
      sim3dEngineUnlocked: "Terminal 50: 12.6V (Engine Running)",
      sim3dEngineLocked: "Terminal 50: Cut (Starter Locked)",
      sim3dClose: "Back to Panel"
    },
    features: {
      badge: "Planned Architecture",
      title: "Modular Pre-Production Safety Design",
      desc: "Before moving to physical fabrication, every electronic subsystem, anti-cheat layer, and emergency fallback is validated in simulation.",
      feat1Title: "40A Solid-State Starter Relay",
      feat1Desc: "Planned in series with starter solenoid Terminal 50. Normally-open fail-safe design ensures the starter stays cut unless cleared.",
      feat1Tag: "Normally-Open Safety Topology",
      feat2Title: "Independent LTE & GNSS Module",
      feat2Desc: "Built around an embedded Quectel Cat-M1 modem + eSIM to send emergency GPS alerts even if the driver's phone is dead.",
      feat2Tag: "Quectel Cat-M1 + Onboard GPS",
      feat3Title: "Dual-Sensor Anti-Cheat Gate",
      feat3Desc: "Designed to make balloon or pump spoofing harder by requiring 33.5–36.5°C breath warmth alongside 2.2s continuous airflow. Not yet tested on hardware.",
      feat3Tag: "Thermal + Differential Pressure",
      feat4Title: "Zero Cloud Dependency",
      feat4Desc: "All sampling and interlock decisions run locally on the onboard ESP32-S3, working reliably even inside underground garages.",
      feat4Tag: "Local Processing · Zero Latency",
      feat5Title: "Low-Power Sleep Target",
      feat5Desc: "Designed to enter deep sleep 30s after ignition-off, targeting ~7.4mA standby draw so parked car batteries remain safe.",
      feat5Tag: "Target Standby Draw: ~7.4mA",
      feat6Title: "Browser Live Diagnostics",
      feat6Desc: "Planned: pair directly from Chrome/Android via Web Bluetooth to inspect live sensor telemetry once hardware is assembled.",
      feat6Tag: "Wireless Web-BLE Interface"
    },
    team: {
      badge: "Development Team",
      title: "Design & Simulation Stage",
      desc: "We are engineering and design students modeling the complete electronics architecture, anti-cheat logic, LTE workflow, and 3D simulator before starting physical board fabrication.",
      member1Role: "Electronics & Circuit Design",
      member1Desc: "Designing the schematic, 40A relay power stage, and Terminal 50 vehicle harness integration.",
      member2Role: "Embedded Firmware & LTE",
      member2Desc: "Developing sensor fusion logic, anti-cheat verification, and Quectel LTE emergency dispatch.",
      member3Role: "Industrial Design & Interface",
      member3Desc: "Crafting the breath intake ergonomics, cockpit layout, and interactive simulation experience.",
      visionTitle: "Next Step: Physical Prototype",
      visionDesc: "After validating the design and simulation models, we plan to assemble and bench-test the first hardware revision.",
      exploreBtn: "Open Test Bench"
    },
    faq: {
      title: "Technical FAQ",
      desc: "Key questions on planned power draw, anti-cheat protection, and driving safety.",
      q1: "Will it drain a parked car battery?",
      a1: "In our planned power architecture, the unit enters deep sleep 30 seconds after ignition-off, targeting ~7.4mA—less than a factory dashboard clock.",
      q2: "Can someone spoof it with a balloon or air pump?",
      a2: "No. The planned anti-cheat gate requires both 2.2 seconds of continuous airflow and 33.5–36.5°C human breath warmth. You can test this in the simulator above.",
      q3: "Could it shut off the engine while driving?",
      a3: "No. It connects strictly to starter solenoid Terminal 50, with zero link to fuel pumps or ignition coils.",
      q4: "Can real hardware connect to this web interface?",
      a4: "Yes. Once assembled, the Web Bluetooth button in the test panel is ready to stream live sensor telemetry.",
      formTitle: "Get Development Updates",
      formDesc: "Follow our progress as we move from design and simulation into physical prototyping.",
      formPlaceholder: "you@email.com",
      formBtn: "Subscribe",
      formSuccess: "Saved. We will send future design and milestone updates to your inbox."
    },
    footer: {
      tagline: "Design & Simulation Phase",
      copyright: "AlcoholiCar Project. All rights reserved."
    }
  },

  de: {
    nav: {
      problem: "Warum",
      howItWorks: "Ablauf",
      features: "Architektur",
      simulator: "Prüfstand",
      hardware: "Schaltplan",
      team: "Team",
      trySimulator: "Prüfstand"
    },
    hero: {
      badgeStatus: "AlcoholiCar MK1",
      badgePhase: "Design- & Simulationsphase",
      titleLine1: "Physische Zündsperre",
      titleLine2: "An Klemme 50.",
      subtitle: "Konzipiert, um ab 0,05% Blutalkohol die Anlasserleitung (Klemme 50) hardwareseitig zu trennen. Aktuell validieren wir das Dual-Sensor-Anti-Cheat-Gate, die Quectel-LTE-Notfallmeldung und das Fahrverhalten im interaktiven Simulator.",
      trySimBtn: "Prüfstand öffnen",
      seeHowBtn: "Schaltplan ansehen",
      soundOn: "Ton An",
      soundOff: "Ton Aus",
      metricResponse: "< 2,8s",
      metricResponseLabel: "Ziel-Reaktionszeit",
      metricRelay: "40A SSR",
      metricRelayLabel: "Geplantes Relais",
      metricLimit: "0,050%",
      metricLimitLabel: "Abschaltgrenze",
      telemetryArmed: "Simulation Bereit",
      telemetrySolenoid: "Klemme 50 · 12,6V",
      telemetryRelayTitle: "40A Solid-State-Anlasserrelais",
      telemetryRelayDesc: "Schließer-Sicherheitsrelais für den seriellen Einbau in die Anlasserleitung",
      telemetryReady: "Bereit",
      telemetryChip: "ESP32-S3",
      stageBoxHeader: "Projektphase",
      stageLabel: "Aktueller Stand",
      stageValue: "Design- & Simulationsphase",
      stageNote: "Noch keine Hardware-Fertigung. Geplante Klemme-50-Sperre, Anti-Cheat-Sensorik und LTE-Notruf werden hier vorab simuliert."
    },
    problem: {
      badge: "Warum Es Wichtig Ist",
      title: "Willenskraft versagt nachts. Ein Relais nicht.",
      desc: "Konzipiert, um ab 0,05% Klemme 50 direkt in der Hardware zu isolieren. Selbst bei Softwarefehlern bleibt der Stromkreis sicher getrennt.",
      card1Title: "01. Verzögerte Reaktion",
      card1Desc: "Alkohol dämpft die Risikowahrnehmung, bevor die Motorik sichtbar nachlässt. Bremsreaktionen können sich verzögern.",
      card1Fact: "Mit steigendem Blutalkohol steigt das Unfallrisiko",
      card2Title: "02. Eingriff vor dem Start",
      card2Desc: "Rollt das Auto bereits, helfen Handy-Warnungen nicht mehr. Die Sperre muss greifen, bevor der Anlasser dreht.",
      card2Fact: "Architektur: Serielles Trennen von Klemme 50",
      card3Title: "03. Autarke LTE-Meldung",
      card3Desc: "Niemand soll stranden: Ein geplantes Quectel-LTE-Modem sendet unabhängig vom Smartphone GPS-Koordinaten an Notfallkontakte.",
      card3Fact: "Geplantes Modul: Quectel Cat-M1 LTE & eSIM"
    },
    howItWorks: {
      badge: "Funktionsweise",
      title: "Ziel: unter 3 Sekunden vor dem Zündschlüssel",
      desc: "Ohne Cloud-Latenz oder App-Wartezeit: Die komplette Prüfung erfolgt lokal im Fahrzeugmodul.",
      step1Title: "01. Anti-Cheat-Atemprüfung",
      step1Desc: "2 Sekunden gleichmäßig pusten. Ein Wärmesensor prüft 33,5–36,5°C Atemwärme und ein Drucksensor den Lungenstrom, um Ballon-Tricks zu erkennen.",
      step1Tag: "Wärme- & Differenzdruckprüfung",
      step2Title: "02. Selektive Brennstoffzelle",
      step2Desc: "Statt fehlalarm-anfälliger Sensoren reagiert eine geplante Platin-Brennstoffzelle gezielt auf Ethanol.",
      step2Tag: "Platin-Zelle · Geplanter Sensor",
      step3Title: "03. Freigabe oder LTE-Notruf",
      step3Desc: "Unter 0,05% bei gültiger Atemwärme schließt das Relais. Darüber bleibt der Anlasser gesperrt und das geplante Quectel-LTE-Modul soll eine Notfall-SMS senden.",
      step3Tag: "40A Relais & Quectel LTE"
    },
    simulator: {
      badge: "Interaktive Simulation",
      title: "AlcoholiCar Test- & Kalibrierpanel",
      desc: "BAC-Wert einstellen, Anti-Cheat-Gate (Atem vs. Ballon) testen oder ins Mikrofon pusten, um Relais und LTE-Reaktion zu prüfen.",
      selectScenario: "Szenarien",
      thresholdNotice: "Grenzwert: 0,050% BAC",
      presets: {
        sober: { label: "0,00% · Nüchtern", desc: "Referenzwert; Relais schließt" },
        cider: { label: "0,02% · Leicht", desc: "Unter dem Schwellenwert" },
        border: { label: "0,05% · Schaltgrenze", desc: "Genauer Auslösepunkt" },
        impaired: { label: "0,08% · Erhöht", desc: "Simulierter Reaktionsverzug" },
        party: { label: "0,14% · Kritisch", desc: "Vollsperre & geplante LTE-Meldung" }
      },
      customBac: "Manuelle Einstellung",
      soberLabel: "0,00%",
      limitLabel: "0,05% Limit",
      dangerousLabel: "0,25%",
      intakeGateTitle: "Anti-Cheat-Modus",
      validBreathBtn: "Menschlicher Atem (34,2°C)",
      cheatBalloonBtn: "Ballon / Kaltluft (22,0°C)",
      breatheBtn: "Pusten & Testen",
      analyzingBtn: "Analysiere...",
      resetTitle: "Zurücksetzen",
      relayBus: "Klemme 50 Anlasserleitung",
      engineStarter: "Anlasser",
      starterReady: "Bereit",
      starterEngaged: "Freigegeben (12,6V)",
      starterLocked: "Gesperrt (0,0V)",
      starterCheatBlocked: "Trick Blockiert (0,0V)",
      analyzingText: "Messung läuft",
      currentBac: "Gemessener Wert",
      safeLimitText: "Schwellwert: 0,050%",
      sampleIntake: "Atemsignal",
      fuelCellMeasurement: "Bereit",
      statusIdleTitle: "Warte auf Probe",
      statusIdleDesc: "Taste drücken oder ins Mikrofon pusten.",
      statusTestingTitle: "Atem & Wärme werden geprüft",
      statusTestingDesc: "Temperaturprofil und Luftstrom werden validiert.",
      statusPassedTitle: "Start Freigegeben",
      statusPassedDesc: "Wert {bac}% < 0,050% bei gültiger Atemwärme. Anlasser bereit.",
      statusPassedBadge: "Simulation: Sperre inaktiv",
      statusLockedTitle: "Start Gesperrt · Demo: keine SMS gesendet",
      statusLockedDesc: "Wert ({bac}%) über Limit. Klemme 50 in der Simulation getrennt; keine echte SMS oder Standortmeldung gesendet.",
      statusLockedBadge: "Demo-Szenario · Keine echte SMS gesendet",
      statusCheatTitle: "Manipulation Erkannt · Abgelehnt",
      statusCheatDesc: "Lufttemperatur 22,0°C (Kaltluft/Ballon). In der Simulation verweigert das Anti-Cheat-Gate den Start ohne BAC-Messung.",
      antiCheatPass: "34,2°C Atemwärme · Strom bestätigt",
      antiCheatFail: "22,0°C Kaltluft · Ballon in Simulation abgelehnt",
      antiCheatStandby: "Wärme- & Druckprüfung bereit",
      lteStandby: "Quectel LTE · Bereit",
      lteTxActive: "Demo: Notfall-SMS & GPS simuliert",
      pushToStartTitle: "Startknopf",
      pushToStartWire: "Klemme 50",
      engineText: "Motor",
      startText: "Start",
      stopText: "Stopp",
      sosHeader: "Geplante LTE-Vorschau · Demo, keine echte SMS",
      sosRecipient: "Empfänger: Notfallkontakt",
      sosDelivered: "Simuliert",
      sosMessage: "AlcoholiCar Warnung: Klemme 50 bei {bac}% gesperrt. Standort: Kaiser-Wilhelm-Ring.",
      gpsText: "50.9375° N, 6.9603° E",
      batteryText: "12,6V Batterie",
      calcTitle: "Widmark-Rechner",
      calcEst: "Schätzung: {bac}% BAC",
      drinksLabel: "Drinks (14g)",
      hoursLabel: "Stunden",
      weightLabel: "Gewicht (kg)",
      applyBtn: "Übernehmen",
      experience3dBtn: "3D-Fahrsimulator",
      sim3dModalTitle: "AlcoholiCar 3D-Cockpit & Fahrsimulator",
      sim3dModalSubtitle: "Klemme-50-Sperre und Alkohol-Reaktionslatenz",
      sim3dControlsHint: "Fahren: W/A/S/D oder Pfeile · C: Kamera · Space: Bremse",
      sim3dCockpit: "Cockpit",
      sim3dChase: "Außenansicht",
      sim3dTestBlow: "Pusten & Testen",
      sim3dRestartEngine: "Position zurücksetzen",
      sim3dSpeed: "Tempo",
      sim3dEngineUnlocked: "Klemme 50: 12,6V (Motor läuft)",
      sim3dEngineLocked: "Klemme 50: Getrennt (Gesperrt)",
      sim3dClose: "Zurück"
    },
    features: {
      badge: "Geplante Architektur",
      title: "Modulares Sicherheitskonzept vor Fertigung",
      desc: "Vor dem physischen Aufbau werden alle elektronischen Subsysteme, Schutzschichten und Notfallabläufe in der Simulation geprüft.",
      feat1Title: "40A Solid-State-Anlasserrelais",
      feat1Desc: "In Reihe mit Klemme 50 geplant. Failsafe-Schließer-Logik hält den Anlasser bis zur gültigen Atemprüfung getrennt.",
      feat1Tag: "Normally-Open-Sicherheitstopologie",
      feat2Title: "Autarkes LTE- & GNSS-Modul",
      feat2Desc: "Quectel Cat-M1 + eSIM senden Standortdaten und Notfall-SMS unabhängig vom Smartphone des Fahrers.",
      feat2Tag: "Quectel Cat-M1 + Integriertes GPS",
      feat3Title: "Anti-Cheat-Doppelsensorik",
      feat3Desc: "Soll Luftballons und Pumpen erschweren (Atemwärme 33,5–36,5°C und 2,2s Luftstrom). Noch nicht an Hardware getestet.",
      feat3Tag: "Wärme- & Differenzdruckprüfung",
      feat4Title: "Ohne Cloud-Abhängigkeit",
      feat4Desc: "Sämtliche Auswertungen laufen lokal auf dem ESP32-S3 – zuverlässig selbst in Tiefgaragen.",
      feat4Tag: "Lokale Verarbeitung · Null Latenz",
      feat5Title: "Geringer Ruhestrom-Zielwert",
      feat5Desc: "Konzipiert für Tiefschlaf 30s nach Zündung-Aus (~7,4mA Zielwert), um die Autobatterie zu schonen.",
      feat5Tag: "Ziel-Ruhestrom: ~7,4mA",
      feat6Title: "Live-Diagnose im Browser",
      feat6Desc: "Geplant: direkte Web-Bluetooth-Verbindung zum Auslesen von Sensordaten nach dem Aufbau.",
      feat6Tag: "Kabellose Web-BLE-Schnittstelle"
    },
    team: {
      badge: "Entwicklungsteam",
      title: "In der Design- & Simulationsphase",
      desc: "Wir sind Ingenieur- und Designstudenten und modellieren Schaltplan, Anti-Cheat-Logik, LTE-Ablauf und 3D-Simulation vor der Fertigung.",
      member1Role: "Elektronik & Schaltplan",
      member1Desc: "Plant KiCad-Schaltplan, 40A-Relaisstufe und Klemme-50-Integration.",
      member2Role: "Embedded Firmware & LTE",
      member2Desc: "Entwickelt Sensorfusion, Anti-Cheat-Prüfung und Quectel-LTE-Notfallversand.",
      member3Role: "Industriedesign & Interface",
      member3Desc: "Gestaltet Atemkammer-Ergonomie, Cockpit-Layout und Simulations-UI.",
      visionTitle: "Nächster Schritt: Physischer Prototyp",
      visionDesc: "Nach Abschluss der Simulation planen wir den Aufbau und Test der ersten Hardware-Revision.",
      exploreBtn: "Prüfstand öffnen"
    },
    faq: {
      title: "Technische Fragen",
      desc: "Antworten zu Ruhestrom-Zielwerten, Manipulationsschutz und Fahrsicherheit.",
      q1: "Entlädt das Modul die Autobatterie?",
      a1: "Im geplanten Energiemanagement wechselt das Modul 30s nach Zündung-Aus in den Tiefschlaf (~7,4mA Zielwert) – weniger als eine Fahrzeuguhr.",
      q2: "Kann man es mit einem Ballon austricksen?",
      a2: "Nein. Das Anti-Cheat-Gate prüft 2,2s Luftstrom und 33,5–36,5°C Atemwärme gleichzeitig – direkt oben im Simulator testbar.",
      q3: "Kann der Motor während der Fahrt ausgehen?",
      a3: "Nein. Nur Klemme 50 des Anlassers wird unterbrochen – kein Eingriff in Benzinpumpe oder Zündung.",
      q4: "Lässt sich echte Hardware verbinden?",
      a4: "Ja. Sobald aufgebaut, ist der Web-Bluetooth-Button im Testpanel für Live-Telemetrie vorbereitet.",
      formTitle: "Entwicklungs-Updates erhalten",
      formDesc: "Verfolge unseren Fortschritt von der Simulation bis zum physischen Prototyp.",
      formPlaceholder: "name@email.de",
      formBtn: "Abonnieren",
      formSuccess: "Gespeichert. Weitere Design- und Meilenstein-Updates folgen per E-Mail."
    },
    footer: {
      tagline: "Design- & Simulationsphase",
      copyright: "AlcoholiCar Projekt. Alle Rechte vorbehalten."
    }
  }
};
