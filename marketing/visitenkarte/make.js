// Erzeugt die druckfertige PDF (91 × 61 mm inkl. 3 mm Beschnitt) und PNG-Vorschauen.
// Kontaktdaten: node make.js "E-Mail" "Telefon" "Instagram"  – z. B. node make.js "" "+49 162 1921155" "@scrollwerk.de"  (leer = Zeile entfällt)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [email = '', tel = '', ig = ''] = process.argv.slice(2);
(async () => {
  let html = fs.readFileSync(path.join(__dirname, 'karte.html'), 'utf8').replace('{{EMAIL}}', email).replace('{{TEL}}', tel).replace('{{IG}}', ig);
  for (const [k, v] of [['email', email], ['tel', tel], ['ig', ig]]) if (!v) html = html.replace(new RegExp(`<div data-opt="${k}">.*?<\\/div>\\n`), '');
  const tmp = path.join(__dirname, '_karte.html'); fs.writeFileSync(tmp, html);
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + tmp, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
  await p.emulateMedia({ media: 'print' });
  await p.pdf({ path: path.join(__dirname, 'Scrollwerk-Visitenkarte-Druck.pdf'), width: '91mm', height: '61mm', printBackground: true, preferCSSPageSize: true });
  // Vorschau: auf Endformat (85 × 55 mm) beschnitten, 1200 dpi-ähnlich
  const q = await b.newPage({ deviceScaleFactor: 4 }); await q.goto('file://' + tmp, { waitUntil: 'load' }); await q.emulateMedia({ media: 'print' }); await q.evaluate(() => document.fonts.ready);
  const mm = 96 / 25.4;
  const pages = await q.$$('.page');
  for (const [i, el] of pages.entries()) { const r = await el.boundingBox(); await q.screenshot({ path: path.join(__dirname, `vorschau-${i ? 'rueckseite' : 'vorderseite'}.png`), clip: { x: r.x + 3 * mm, y: r.y + 3 * mm, width: 85 * mm, height: 55 * mm } }); }
  await b.close(); fs.unlinkSync(tmp); console.log('ok');
})();
