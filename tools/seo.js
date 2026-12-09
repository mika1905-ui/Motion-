#!/usr/bin/env node
/* SEO-Build für portfolio/ – nach tools/branchen_seiten.py ausführen:  node tools/seo.js
 *
 * 1. Vorrendern: Inhalte, die per JavaScript entstehen (FAQ, Projekt-Raster, Preis-Katalog), werden
 *    zwischen <!--pre--> … <!--/pre--> fest ins HTML geschrieben. Suchmaschinen und KI-Crawler,
 *    die kein JavaScript ausführen, sehen so den vollen Text. Im Browser ersetzt das Skript der Seite
 *    den Block sofort durch dasselbe Markup.
 * 2. Strukturierte Daten: FAQPage (faq.html) und BreadcrumbList (Unterseiten) als JSON-LD.
 * 3. sitemap.xml: lastmod je Seite aus dem Git-Stand (geänderte Dateien = heute).
 */
const fs = require('fs'), path = require('path'), http = require('http'), { execSync } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..', 'portfolio');
const SITE = 'https://scrollwerk.de/';
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const write = (f, s) => fs.writeFileSync(path.join(ROOT, f), s);
const ld = (id, data) => `<script type="application/ld+json" id="${id}">${JSON.stringify(data)}</script>`;
const setLd = (s, id, data) => {
  const tag = ld(id, data), re = new RegExp(`<script type="application/ld\\+json" id="${id}">[\\s\\S]*?</script>`);
  return re.test(s) ? s.replace(re, tag) : s.replace('</head>', tag + '\n</head>');
};

// Seite → Container-IDs, deren Inhalt vorgerendert wird
const PRE = {
  'arbeiten.html': ['grid'],
  'faq.html': ['faqs'],
  'preise.html': ['catalog', 'pfaq'],
};
// Brotkrumen der Unterseiten
const CRUMBS = {
  'leistungen.html': 'Leistungen', 'preise.html': 'Preise', 'pakete.html': 'Branchen-Pakete', 'arbeiten.html': 'Arbeiten',
  'faq.html': 'Häufige Fragen', 'ueber-mich.html': 'Über mich', 'kontakt.html': 'Kontakt', 'karriere.html': 'Karriere',
  'check.html': 'Website-Check',
};

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  // Chat, Videos & Co. bremsen nur – Medien nicht laden
  await page.route(/\.(mp4|webp|png|jpg|woff2)(\?|$)/, r => r.abort());

  for (const [file, ids] of Object.entries(PRE)) {
    await page.goto(base + file, { waitUntil: 'load' });
    let s = read(file);
    for (const id of ids) {
      const html = await page.evaluate(id => {
        const el = document.getElementById(id).cloneNode(true);
        // FAQ: nur die Liste „Alle“, sichtbar
        el.querySelectorAll('[data-tabpanel]').forEach(p => p.dataset.tabpanel === 'alle' ? p.removeAttribute('hidden') : p.remove());
        el.querySelectorAll('.in, .h-in').forEach(n => n.classList.remove('in', 'h-in'));
        return el.innerHTML.trim().replace(/\n\s*\n/g, '\n');
      }, id);
      const re = new RegExp(`(id="${id}"[^>]*>)<!--pre-->[\\s\\S]*?<!--/pre-->`);
      if (!re.test(s)) throw new Error(`${file}: Marker für #${id} fehlt`);
      s = s.replace(re, (_, open) => `${open}<!--pre-->${html}<!--/pre-->`);
      console.log(`${file} #${id}: ${html.length} Zeichen`);
    }
    if (file === 'faq.html') {
      const faq = await page.evaluate(() => FAQ.map(f => [f.q, f.a]));
      s = setLd(s, 'ld-faq', { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: 'de-DE',
        mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
      console.log(`faq.html: FAQPage mit ${faq.length} Fragen`);
    }
    write(file, s);
  }
  await browser.close();
  server.close();

  for (const [file, name] of Object.entries(CRUMBS)) {
    write(file, setLd(read(file), 'ld-bc', { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Scrollwerk', item: SITE },
      { '@type': 'ListItem', position: 2, name, item: SITE + file },
    ] }));
  }

  // Sitemap: lastmod aus Git
  const today = new Date().toISOString().slice(0, 10);
  let sm = read('sitemap.xml');
  sm = sm.replace(/<loc>https:\/\/scrollwerk\.de\/([^<]*)<\/loc><lastmod>[^<]*<\/lastmod>/g, (m, rel) => {
    const f = 'portfolio/' + (rel || 'index.html');
    let d = today;
    try {
      const dirty = execSync(`git status --porcelain -- "${f}"`, { cwd: path.join(ROOT, '..') }).toString().trim();
      if (!dirty) d = execSync(`git log -1 --format=%cs -- "${f}"`, { cwd: path.join(ROOT, '..') }).toString().trim() || today;
    } catch { }
    return `<loc>${SITE}${rel}</loc><lastmod>${d}</lastmod>`;
  });
  write('sitemap.xml', sm);
  console.log('sitemap.xml aktualisiert');
})().catch(e => { console.error(e); process.exit(1); });
