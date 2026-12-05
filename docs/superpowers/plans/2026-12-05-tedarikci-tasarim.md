# Tedarikçi Tarzı Yeniden Tasarım: Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sitenin görünümünü koyu AI şablonu tarzından, açık zeminli ve ızgaralı bir parça tedarikçisi veri sayfası tarzına çevirmek. Metinler ve davranış aynı kalacak.

**Architecture:** Renkler ve fontlar `src/index.css` içinde Tailwind v4 `@theme` değişkenleri olarak tek yerde tanımlanır. `App.tsx` bölümleri bu değişkenlerle yeniden biçimlendirilir. Etkileşimli bileşenler açık sayfa içinde koyu "cihaz ekranı" olarak kalır; içlerinde yalnızca renk ve köşe değerleri güncellenir. Doğrulama, Playwright ile yazılmış bir tarayıcı kontrol betiğiyle yapılır.

**Tech Stack:** React 19, Vite 8, Tailwind v4, @fontsource/ibm-plex-sans, @fontsource/ibm-plex-mono, Playwright (ortamda kurulu).

**Spec:** `docs/superpowers/specs/2026-12-05-tedarikci-tasarim-design.md`

## Global Constraints
- `src/locales.ts` dosyasında hiçbir değişiklik yapılmaz.
- Fiat'a veya başka bir markaya özel ad, logo ya da renk kullanılmaz.
- Palet: zemin `#f4f3ef`, metin `#16181c`, ikincil metin `#4a4d55`, çizgi `#d9d6ce`, vurgu `#c2410c`. Yeşil yalnızca geçti/hazır durumunu gösterir.
- Koyu cihaz ekranları: zemin `#16181c`, vurgu `#ea580c`, yeşil `#22c55e`.
- Köşe yuvarlaklığı en fazla 2px (`rounded-sm`). Gölge, gradyan ve `bg-clip-text` kullanılmaz.
- Yazı tipleri: IBM Plex Sans ve IBM Plex Mono, `@fontsource` üzerinden. Google Fonts ve Font Awesome bağlantıları kaldırılır.
- `npm run build` ve `npx tsc --noEmit` hatasız geçmelidir.

## Review Focus
- DE dilindeki uzun kelimeler (örn. "Cockpit-Integration") 390px genişlikte başlıklarda ve tablo hücrelerinde taşmamalı. Kontrol betiği üç dilin hepsini dener.
- Mobil menü (hamburger) açık temada okunur olmalı ve kapanabilmeli. Kontrol betiği menüyü açar.
- Devre şeması sekmesine geçildiğinde kokpit alanı yükseklik zıplaması yapmamalı ve taşmamalı.
- Test panelinde "kilitli" durumdayken kırmızı/turuncu uyarılar açık sayfa üzerinde okunabilir kalmalı. Kontrol betiği 0.14% senaryosunu çalıştırır.
- 3D simülatör açılıp kapanabilmeli ve sayfayı kilitlememeli. Kontrol betiği açıp kapatır.

---

### Task 1: Tarayıcı kontrol betiği

**Files:**
- Create: `scripts/check-design.cjs`
- Modify: `package.json` (betik: `"check:design": "node scripts/check-design.cjs"`)

**Interfaces:**
- Produces: `npm run check:design`. `http://localhost:4173` adresinde `vite preview` çalışırken kontrolleri yapar ve ekran görüntülerini `screenshots/` klasörüne kaydeder (bu klasör `.gitignore`'a eklenir). Bir kontrol başarısız olursa çıkış kodu 1 olur.

- [ ] **Step 1: Kontrolleri yaz.** 1440×900 ve 390×844 boyutlarında, TR, EN ve DE dilleri için (dil butonuna tıklanarak):
  - `document.documentElement.scrollWidth <= viewport genişliği`
  - `getComputedStyle(document.body).backgroundColor === 'rgb(244, 243, 239)'`
  - `document.querySelectorAll('[class*="bg-clip-text"],[class*="gradient"]').length === 0`
  - `getComputedStyle(document.body).fontFamily` içinde `IBM Plex Sans` geçmeli.
  - Sayfa hatası (`pageerror`) olmamalı.

  Bunlara ek olarak tek seferlik etkileşim testleri:
  - 390px'te menü butonu açılır ve kapanır.
  - `#cockpit-plate` içindeki şema sekmesine geçilir.
  - 0.14% senaryosu seçilip "Üfle ve Test Et" ile çalıştırılır.
  - 3D simülatör açılır ve kapatılır.

  Her boyut ve dil için tam sayfa ekran görüntüsü alınır.
- [ ] **Step 2:** `npm run build && (npx vite preview --port 4173 &) && npm run check:design` çalıştır. Beklenen sonuç: arka plan renk kontrolü ve font kontrolü BAŞARISIZ olur (mevcut koyu tema), diğer kontroller geçer.
- [ ] **Step 3:** Commit: `test: add browser design check script`

### Task 2: Tema değişkenleri ve fontlar

**Files:**
- Modify: `package.json` (bağımlılıklar: `@fontsource/ibm-plex-sans`, `@fontsource/ibm-plex-mono`)
- Modify: `index.html`: Google Fonts ve Font Awesome `<link>` etiketlerini ve `<body>` üzerindeki koyu sınıfları kaldır.
- Modify: `src/main.tsx`: Plex Sans 400/500/600 ve Plex Mono 400/500 için CSS importları.
- Modify: `src/index.css`

**Interfaces:**
- Produces: Tailwind renk değişkenleri `paper`, `ink`, `ink-2`, `rule`, `accent`, `panel`, `panel-accent`, `ok`. Bunlar `bg-paper`, `text-ink`, `border-rule` gibi sınıflar olarak kullanılır. Font değişkenleri `--font-sans` ve `--font-mono`. `.btn-primary` (düz siyah) ve `.btn-secondary` (1px siyah çerçeveli) sınıfları. `.tactile-*` sınıfları kaldırılır.

- [ ] **Step 1:** Değişkenleri ve buton sınıflarını yaz. Global Constraints'teki değerler kullanılır. `body` zemini `paper`, metin rengi `ink`.
- [ ] **Step 2:** Derle ve kontrolü çalıştır. Beklenen sonuç: arka plan ve font kontrolleri GEÇER. Sayfanın bazı kısımlarının bozuk görünmesi bu aşamada normaldir.
- [ ] **Step 3:** Commit: `feat: add supplier theme tokens and IBM Plex fonts`

### Task 3: Gezinme çubuğu, giriş bölümü ve kokpit alanı

**Files:**
- Modify: `src/App.tsx`: üst çubuk ve mobil menü (~500–600. satırlar), giriş bölümü ve `#cockpit-plate` (~609–793. satırlar)

**Interfaces:**
- Consumes: Task 2'deki değişkenler ve buton sınıfları.

- [ ] **Step 1: Gezinme çubuğu.** Açık zemin ve alt çizgi. Logodaki "Car" kısmı `accent` renginde. Dil seçici mono yazıyla, düz ve çerçeveli. Mobil menü paneli `paper` zeminli.
- [ ] **Step 2: Giriş bölümü.** Masaüstünde iki sütun: solda metin ve butonlar, sağda kenara yaslı kokpit fotoğrafı. Üst etiket mono yazıyla. Başlıktaki gradyan kaldırılır. "Proje Durumu" kartı, etiket ve değer olarak çizgilerle ayrılmış düz bir bloğa dönüşür.
- [ ] **Step 3: Kokpit alanı.** Fotoğrafın üstündeki kart, sol kenarında 3px `accent` çizgisi olan `paper` zeminli bir etikete dönüşür. Altındaki üç değer, aralarında dikey çizgiler olan rakam şeridine dönüşür. Şema sekmesindeki `CockpitBlueprint` koyu ekran olarak kalır.
- [ ] **Step 4:** Derle ve kontrolü çalıştır. Beklenen sonuç: tüm kontroller GEÇER. 1440 ve 390 ekran görüntüleri gözle incelenir ve onaylanan "A" örneğiyle karşılaştırılır.
- [ ] **Step 5:** Commit: `feat: restyle nav, hero and cockpit plate`

### Task 4: Neden Gerekli, Çalışma Prensibi ve Mimari bölümleri

**Files:**
- Modify: `src/App.tsx`: `#problem`, `#how-it-works`, `#features`

- [ ] **Step 1:** `#problem` ve `#how-it-works`: Masaüstünde iki sütun. Solda mono üst etiket ve başlık, sağda numaralı tablo (numara / başlık / açıklama). Her satırın üstünde 1px `rule` çizgisi. Kart altlarındaki renkli etiketler tablonun son sütununda mono yazıyla `ink-2` renginde gösterilir. Mobilde satırlar alt alta dizilir.
- [ ] **Step 2:** `#features`: Altı madde, 1px çizgilerle ayrılmış 3×2'lik hücre ızgarası (390px'te tek sütun). İkon kutuları kaldırılır, ikonlar yalnızca 16px ve `ink` renginde kalır.
- [ ] **Step 3:** Derle, kontrolü çalıştır (tüm kontroller GEÇER), commit: `feat: restyle problem, principle and architecture sections`

### Task 5: Test paneli bölümü ve koyu cihaz ekranları

**Files:**
- Modify: `src/App.tsx`: `#simulator` bölümü (~870–1408. satırlar)
- Modify: `src/components/CockpitBlueprint.tsx`, `EmergencyPhoneMock.tsx`, `ReflexBrakingGame.tsx`, `CarSimulator3D.tsx`

**Interfaces:**
- Consumes: `panel`, `panel-accent`, `ok` değişkenleri.

- [ ] **Step 1:** `#simulator` bölümü: Başlık alanı açık zeminde. Konsolun kendisi `bg-panel rounded-sm` olur ve gölge kullanılmaz. Konsolun içindeki `#e8590c` ve `#ff922b` renkleri `panel-accent` ile, `#37b24d` ve `#40c057` renkleri `ok` ile değiştirilir. `rounded-xl` ve `rounded-2xl` sınıfları `rounded-sm` olur.
- [ ] **Step 2:** Dört bileşende aynı renk ve köşe değişimi yapılır. Bileşenlerin mantığına, durum yönetimine ve Three.js kodundaki geometriye dokunulmaz. Yalnızca renk sabitleri değiştirilir.
- [ ] **Step 3:** Derle ve kontrolü çalıştır. Beklenen sonuç: etkileşim testleri dahil tüm kontroller GEÇER. 0.14% senaryosunun ve 3D simülatörün ekran görüntülerine bakılır.
- [ ] **Step 4:** Commit: `feat: restyle test console and instrument components`

### Task 6: Ekip, SSS, bülten ve alt bilgi

**Files:**
- Modify: `src/App.tsx`: `#team`, SSS ve bülten bölümü, `<footer>`

- [ ] **Step 1:** Ekip: Numaralı üç sütun, aralarında dikey çizgiler. "Sonraki Adım" bloğu üst çizgili ve tek siyah butonlu.
- [ ] **Step 2:** SSS: Kartlar yerine çizgilerle ayrılmış soru-cevap listesi. Bülten: Çerçeveli düz input ve `btn-primary`. Alt bilgi: Üst çizgili, mono yazıyla.
- [ ] **Step 3:** `grep -n "#e8590c\|#111215\|#16181d\|tactile-" src/App.tsx` komutunun hiçbir sonuç döndürmediğini doğrula (koyu cihaz ekranlarının dışında eski renk kalmamalı).
- [ ] **Step 4:** Derleme, `tsc` ve kontrol betiği çalıştırılır, hepsi GEÇER. Commit: `feat: restyle team, FAQ, newsletter and footer`
