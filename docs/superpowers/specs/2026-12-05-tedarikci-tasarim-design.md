# AlcoholiCar: Tedarikçi Tarzı Yeniden Tasarım

## Amaç ve neden
Site, otomobil üreticilerinin mühendislik ve satın alma ekiplerine sunulacak. Şu anki
görünüm (koyu zemin, gradyanlı başlıklar, tekrarlayan "01/02/03" kart dizileri, ikon
kutuları, yeşil etiketler) hazır bir AI şablonundan çıkmış gibi duruyor. Hedef: siteyi
bir parça tedarikçisinin teknik sunumu gibi göstermek, yani "bu ekip işini biliyor"
dedirtmek.

## Hedefler
- Açık zeminli, ızgara çizgileriyle bölünmüş, veri sayfası (datasheet) tarzında bir
  görünüm. Onaylanan örnek görsel: "A" seçeneği.
- Kart yığınlarını tablo ve liste düzenlerine çevirmek, gradyanları ve süs amaçlı ikon
  kutularını kaldırmak.
- Mobilde ve masaüstünde düzgün görünmek.

## Hedef dışı
- Metin ve içerik değişikliği yok. `locales.ts` aynen kalır (TR/EN/DE).
- Simülatörün, testlerin ve 3D sahnenin çalışma mantığı değişmez.
- Performans işleri (kod bölme, görsel sıkıştırma) bu işin parçası değil, ayrı yapılır.

## Kesinlikle olmaması gerekenler
- Fiat'a veya herhangi bir marka adına, logosuna, rengine özel hiçbir şey eklenmez.
- Etkileşimli özelliklerden hiçbiri bozulmaz ya da kaldırılmaz.

## Yaklaşımlar
- **A. Tedarikçi / veri sayfası tarzı (seçildi):** Açık zemin, ince çizgili ızgara,
  tablo düzenleri. Bir otomobil üreticisi ekibine en çok güven veren tarz. İşin
  büyüklüğü: tüm sayfa elden geçer.
- B. Koyu temayı koruyup kalıbı kırmak: daha az iş, ama şablon hissi tam gitmez.
- C. Sinematik otomotiv reklamı: elde gerçek ürün fotoğrafı yok ve son kullanıcıya
  satış yapan sitelere uyuyor, tedarikçi sunumuna değil.

Kullanıcı A'yı seçti, ekip lideri onayladı.

## Kararlar
- **Renkler:** Zemin `#f4f3ef` (kırık beyaz), metin `#16181c`, ikincil metin `#4a4d55`,
  çizgiler `#d9d6ce`, tek vurgu rengi koyu turuncu `#c2410c`. Yeşil yalnızca gerçek
  bir "geçti/hazır" durumunu göstermek için kullanılır, süs olarak kullanılmaz.
  Renkler Tailwind tema değişkenleri olarak tek yerde (`index.css`) tanımlanır.
- **Yazı tipleri:** IBM Plex Sans (metin ve başlıklar) ve IBM Plex Mono (etiketler,
  teknik değerler). `@fontsource` paketleriyle siteyle birlikte sunulur, Google Fonts
  bağlantısı kalkar. Kullanılmayan Font Awesome CDN bağlantısı da kalkar.
- **Biçim:** Köşe yuvarlaklığı yok ya da en fazla 2px. Gölge yok. Butonlar düz siyah
  (birincil) veya çerçeveli (ikincil). Bölüm başlıklarında mono yazıyla küçük üst
  etiket.
- **Bölümler:**
  - Gezinme çubuğu: örnekteki gibi; sağda çerçeveli buton, dil seçici korunur.
  - Giriş (hero): solda metin, sağda kenardan kenara fotoğraf ve teknik etiket;
    altında 4 sütunlu rakam şeridi. Devre şeması sekmesi korunur.
  - Neden Gerekli / Çalışma Prensibi / Mimari: kartlar yerine numaralı tablo satırları
    veya ızgara çizgili hücreler.
  - Ekip ve SSS: aynı ızgara diliyle.
  - Bülten formu ve alt bilgi: sade, çizgilerle ayrılmış.
- **Etkileşimli bileşenler** (test paneli, devre şeması, telefon ekranı, refleks oyunu,
  3D simülatör): açık sayfa içinde koyu "cihaz ekranı" olarak kalırlar, tıpkı bir
  araç göstergesi gibi. Turuncu, yeşil ve yuvarlaklık değerleri yeni paletle uyumlu
  hale getirilir, iç düzenleri ve mantıkları değişmez.

## Uygulayıcıya bırakılanlar
- Her bölümün tam aralık değerleri ve mobilde nasıl kırılacağı.
- Tailwind sınıflarının hangi ortak bileşenlere ayrılacağı.

## Doğrulama
- `npm run build` ve `tsc --noEmit` hatasız geçmeli.
- 1440px ve 390px genişlikte ekran görüntüleri alınmalı: yatay taşma olmamalı.
- TR, EN ve DE dillerinin hepsinde metinler taşmadan sığmalı.
- Simülatör senaryoları, nefes testi, refleks oyunu ve 3D simülatör açılıp
  çalıştırılarak kontrol edilmeli.
