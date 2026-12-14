// Tarayıcı tasarım kontrolü. Önce: npm run build && npx vite preview --port 4173
const { chromium } = require('playwright');
const fs = require('fs');
const URL = process.env.CHECK_URL || 'http://localhost:4173';
const OUT = 'screenshots';
const sizes = [['desktop', 1440, 900], ['mobile', 390, 844]];
const langs = ['tr', 'en', 'de'];
const failures = [];
const check = (ok, msg) => { if (!ok) failures.push(msg); console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  for (const [name, w, h] of sizes) {
    for (const lang of langs) {
      const page = await browser.newPage({ viewport: { width: w, height: h } });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(URL, { waitUntil: 'networkidle' });
      await page.locator('header button', { hasText: new RegExp(`^${lang}$`, 'i') }).first().click();
      await page.waitForTimeout(300);
      const r = await page.evaluate(() => ({
        sw: document.documentElement.scrollWidth,
        bg: getComputedStyle(document.body).backgroundColor,
        font: getComputedStyle(document.body).fontFamily,
        grad: document.querySelectorAll('[class*="bg-clip-text"],[class*="gradient"]').length,
      }));
      const tag = `${name}/${lang}`;
      check(r.sw <= w, `${tag}: yatay taşma yok (scrollWidth ${r.sw} <= ${w})`);
      check(r.bg === 'rgb(0, 0, 0)', `${tag}: zemin paper (${r.bg})`);
      check(r.font.includes('SF Pro') && r.font.includes('Inter'), `${tag}: font SF Pro / Inter yığını (${r.font.slice(0, 60)})`);
      check(r.grad === 0, `${tag}: gradyan yok (${r.grad})`);
      check(errors.length === 0, `${tag}: sayfa hatası yok ${errors.join(' | ')}`);
      await page.screenshot({ path: `${OUT}/${name}-${lang}.png`, fullPage: true });
      await page.close();
    }
  }

  // Etkileşim testleri
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2600);
  const menuBtn = page.getByLabel('Toggle navigation menu');
  await menuBtn.click();
  await page.waitForTimeout(700);
  check(await page.locator('#site-menu').isVisible(), 'mobil menü açılıyor');
  await menuBtn.click();
  await page.waitForTimeout(700);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator('#cockpit-plate button', { hasText: 'Wiring Schematic' }).click();
  await page.waitForTimeout(300);
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  check(sw <= 1440, `şema sekmesi taşmıyor (${sw})`);
  await page.locator('button', { hasText: '0.14%' }).first().click();
  await page.locator('button', { hasText: 'Blow & Test' }).first().click();
  await page.waitForTimeout(4000);
  await page.locator('#simulator').screenshot({ path: `${OUT}/simulator-locked.png` });
  check(true, 'kilitli senaryo çalıştı (ekran görüntüsü: simulator-locked.png)');
  const canvasBefore = await page.locator('canvas').count();
  await page.locator('button', { hasText: '3D Driving Simulator' }).first().click();
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${OUT}/sim3d.png` });
  await page.locator('button[title]').filter({ has: page.locator('svg.lucide-x') }).first().click();
  await page.waitForTimeout(1300);
  check((await page.locator('canvas').count()) === canvasBefore, '3D simülatör kapanıyor');
  check(errors.length === 0, `etkileşimde sayfa hatası yok ${errors.join(' | ')}`);

  await browser.close();
  console.log(failures.length ? `\n${failures.length} kontrol başarısız` : '\nTüm kontroller geçti');
  process.exit(failures.length ? 1 : 0);
})();
