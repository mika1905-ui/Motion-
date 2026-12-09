/* Sprache: Deutsch (Standard) oder Englisch.
   - Umschalter „DE | EN“ im Menü, Wahl wird gespeichert, ?lang=en / ?lang=de in der Adresse geht auch.
   - Ohne gespeicherte Wahl: Englisch, wenn der Browser kein Deutsch spricht.
   - Englisch: Das Wörterbuch (i18n-en.js) wird nur dann geladen. Die fertige Seite wird übersetzt –
     auch alles, was später dazukommt (Projektfenster, Pakete, Preisrechner, Chat …).
   Neue Texte übersetzen: in i18n-en.js „deutscher Text“: „english text“ ergänzen. */
(() => {
  const KEY = 'sw-lang';
  const get = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const put = v => { try { localStorage.setItem(KEY, v); } catch {} };
  const q = new URLSearchParams(location.search).get('lang');
  const browserDe = (navigator.languages || [navigator.language || 'de']).some(l => /^de\b/i.test(l));
  // Suchmaschinen & Prüf-Tools melden meist Englisch – sie sollen die deutsche Seite indexieren
  const bot = /bot|crawl|spider|slurp|google|bing|yandex|duckduck|baidu|lighthouse|headless|facebookexternalhit|preview/i.test(navigator.userAgent);
  const lang = q === 'en' || q === 'de' ? q : get() || (browserDe || bot ? 'de' : 'en');
  if (q === 'en' || q === 'de') put(q);
  const I = window.I18N = { lang, set: l => { put(l); const u = new URL(location.href); u.searchParams.delete('lang'); location.href = u.href; } };
  document.documentElement.lang = lang;

  // Umschalter im Menü (beide Sprachen)
  const addSwitch = () => {
    const right = document.querySelector('.gnav-right'); if (!right || right.querySelector('.lang-sw')) return;
    const sw = document.createElement('div'); sw.className = 'lang-sw'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', lang === 'en' ? 'Language' : 'Sprache');
    sw.innerHTML = ['de', 'en'].map(l => `<button type="button" data-l="${l}" lang="${l}" aria-pressed="${l === lang}" aria-label="${l === 'de' ? 'Deutsch' : 'English'}">${l.toUpperCase()}</button>`).join('');
    sw.addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.l !== lang) I.set(b.dataset.l); });
    right.insertBefore(sw, right.firstChild);
  };
  if (lang !== 'en') { document.addEventListener('DOMContentLoaded', addSwitch); return; }

  // ── Englisch ──
  document.documentElement.classList.add('i18n-wait');
  const cur = document.currentScript && document.currentScript.src;
  const v = cur && cur.includes('?') ? cur.slice(cur.indexOf('?')) : '';
  document.write(`<script src="${cur ? new URL('i18n-en.js', cur).pathname : 'i18n-en.js'}${v}"><\/script>`);

  const INL = new Set(['B', 'STRONG', 'I', 'EM', 'MARK', 'SPAN', 'A', 'BR', 'SMALL', 'S', 'U', 'SUP', 'SUB', 'CODE', 'ABBR', 'TIME']);
  const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'svg', 'SVG']);
  const ATTR = ['placeholder', 'aria-label', 'title', 'alt', 'data-label'];
  const norm = s => s.replace(/\s+/g, ' ').trim();
  const num = s => s.replace(/\./g, ',');                       // 1.290 → 1,290
  const esc = t => t.replace(/&/g, '&amp;');
  const part = t => { const r = look(t); if (r != null) return r; const u = t.replace(/&amp;/g, '&'); if (u !== t) { const r2 = look(u); if (r2 != null) return esc(r2); } return t; };
  const wk = n => n === '1' ? 'week' : 'weeks';
  const PAT = [
    [/^ab ([\d.]+) €( \/ Monat)?$/, (m, n, mo) => `from €${num(n)}${mo ? ' / month' : ''}`],
    [/^\+ ([\d.]+) €( \/ (Monat|Mon\.))?$/, (m, n, mo) => `+ €${num(n)}${mo ? ' / month' : ''}`],
    [/^([\d.]+) €( \/ Monat)?$/, (m, n, mo) => `€${num(n)}${mo ? ' / month' : ''}`],
    [/^\+ ([\d.]+) €<small> \/ Monat<\/small>$/, (m, n) => `+ €${num(n)}<small> / month</small>`],
    [/^<small>ab<\/small> ([\d.]+) €( <small>\/ Monat<\/small>)?$/, (m, n, mo) => `<small>from</small> €${num(n)}${mo ? ' <small>/ month</small>' : ''}`],
    [/^Einzeln gebucht <s>([\d.]+) €<\/s> · du sparst <b>([\d.]+) €<\/b>$/, (m, a, b) => `Booked separately <s>€${num(a)}</s> · you save <b>€${num(b)}</b>`],
    [/^⏱ Fertig in ca\. ([\d–-]+) Wochen$/, (m, n) => `⏱ Ready in approx. ${n} weeks`],
    [/^<b>(\d+)<\/b> Leistungen? ausgewählt <span>(?:Anfrage senden|Send enquiry) →<\/span>$/, (m, n) => `<b>${n}</b> ${n === '1' ? 'service' : 'services'} selected <span>Send enquiry →</span>`],
    [/^(Guten Morgen|Hi|Guten Abend)! 👋 Ich bin der Assistent von <b>(.+?)<\/b>\. .*$/, (m, g, b) => `${g === 'Guten Morgen' ? 'Good morning' : g === 'Guten Abend' ? 'Good evening' : 'Hi'}! 👋 I'm the <b>${b}</b> assistant. I know all the services, prices, projects and the process – just ask me or tap a topic below. I can also take you straight to the right place.`],
    [/^(.+) · gemessen am (Handy|Desktop)$/, (m, h, d) => `${h} · measured on ${d === 'Handy' ? 'mobile' : 'desktop'}`],
    [/^(Handy|Desktop) (<i [^>]*>\d+<\/i>)$/, (m, d, i) => `${d === 'Handy' ? 'Mobile' : 'Desktop'} ${i}`],
    [/^Paket (Starter|Business|Launch)$/, (m, x) => `${x} package`],
    [/^(?:<b>)?Fast ein Paket: (Starter|Business|Launch)(?:<\/b>)?$/, m => m.replace("Fast ein Paket:", "Almost a package:")],
    [/^(\d+) (weitere |weiterer )?Werbeclips?$/, (m, n, w) => `${n} ${w ? 'more ' : ''}ad clip${n === '1' ? '' : 's'}`],
    [/^nur ([\d.]+) € mehr als jetzt$/, (m, n) => `only €${num(n)} more than now`],
    [/^sogar ([\d.]+) € günstiger als jetzt$/, (m, n) => `even €${num(n)} cheaper than now`],
    [/^Im Portfolio sind (\d+) Arbeiten aus (\d+) Branchen:$/, (m, a, b) => `The portfolio contains ${a} projects from ${b} industries:`],
    [/^<b>(\d+)<\/b> Konzepte$/, (m, n) => `<b>${n}</b> concepts`],
    [/^gibt es (\d+) Arbeit(en)?:$/, (m, n) => `there ${n === '1' ? 'is 1 project' : `are ${n} projects`}:`],
    [/^Arbeiten für (.+)$/, (m, x) => `Work for ${part(x)}`],
    [/^(.+): Bild (\d+) vergrößern$/, (m, x, n) => `${part(x)}: enlarge image ${n}`],
    [/^(.+) Ansicht (\d+)$/, (m, x, n) => `${part(x)} view ${n}`],
    [/^(.+) Handy-Ansicht$/, (m, x) => `${part(x)} mobile view`],
    [/^(.+) ansehen →$/, (m, x) => `See ${part(x)} →`],
    [/^(.+) ansehen$/, (m, x) => `View ${part(x)}`],
    [/^Bild (\d+)$/, (m, n) => `Image ${n}`],
    [/^(Video & Spots|Webseiten|Websites|Dazu passend|Logo & Branding|Social Media|Chatbots & Tools|Pakete|Betreuung|Extra): (.+?)( entfernen)?$/, (m, c, x, r) => `${part(c)}: ${r ? 'remove ' : ''}${part(x)}`],
    [/^<i>(.)<\/i> (.+)$/, (m, i, x) => `<i>${i}</i> ${part(x)}`],
    [/^<span class="no">(\d+)<\/span>(.+)$/, (m, n, x) => `<span class="no">${n}</span>${part(x)}`],
    [/^<em>Warum das wichtig ist<\/em>(.+)$/, (m, x) => `<em>Why it matters</em>${part(x)}`],
    [/^(.+?)<span class="n">(.+)<\/span>$/, (m, x, n) => `${part(x)}<span class="n">${n}</span>`],
    [/^(.+?) <i>(\d+)<\/i>$/, (m, x, n) => `${part(x)} <i>${n}</i>`],
    [/^(.+?)<small>(\d+) Projekte?<\/small>$/, (m, x, n) => `${part(x)}<small>${n} ${n === '1' ? 'project' : 'projects'}</small>`],
    [/^<b>(.+?)<\/b> – (.+?)(?: \((Website|Werbespot)\))?$/, (m, b, x, t) => `<b>${b}</b> – ${part(x)}${t ? ` (${t === 'Werbespot' ? 'ad' : 'website'})` : ''}`],
    [/^\((.+)\):$/, (m, x) => `(${part(x)}):`],
    [/^(Alles|Alle|Werbespots|Webseiten|Chatbots) (\d+)$/, (m, x, n) => `${({ Alles: 'All', Alle: 'All', Werbespots: 'Ads', Webseiten: 'Websites', Chatbots: 'Chatbots' })[x]} ${n}`],
    [/^(.+) · (.+)$/, m => { const ps = m.split(' · '), tr = ps.map(part); return tr.some((t, i) => t !== ps[i]) ? tr.join(' · ') : m; }],
  ];
  let D = {};
  const look = k => {
    if (Object.prototype.hasOwnProperty.call(D, k)) return D[k];
    for (const [re, f] of PAT) if (re.test(k)) { const r = k.replace(re, f); return r === k ? null : r; }
    return null;
  };
  const trText = n => {
    const raw = n.textContent, k = norm(raw); if (!k) return;
    const v = look(k); if (v == null || v === k) return;
    n.textContent = raw.match(/^\s*/)[0] + v + raw.match(/\s*$/)[0];
  };
  const trAttr = e => { for (const a of ATTR) { const val = e.getAttribute(a); if (val) { const t = look(norm(val)); if (t != null && t !== val) e.setAttribute(a, t); } } };
  const inlineOnly = e => { for (const c of e.children) if (!INL.has(c.tagName) || !inlineOnly(c)) return false; return true; };
  const hasText = e => { for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) return true; return false; };
  const tr = e => {
    if (e.nodeType === 3) return trText(e);
    if (e.nodeType !== 1 || SKIP.has(e.tagName) || e.hasAttribute('data-noi18n')) return;
    trAttr(e);
    if (e.tagName === 'INPUT' && /submit|button/.test(e.type) && e.value) { const t = look(norm(e.value)); if (t) e.value = t; }
    if (e.children.length && hasText(e) && inlineOnly(e)) { const t = look(norm(e.innerHTML)); if (t != null) { e.innerHTML = t; return; } }
    for (const c of [...e.childNodes]) tr(c);
  };
  const legal = () => {
    const pg = document.body.dataset.page;
    if (!['impressum', 'datenschutz', 'agb'].includes(pg)) return;
    const m = document.querySelector('main') || document.body;
    const n = document.createElement('div'); n.className = 'i18n-legal';
    n.innerHTML = '<b>Note:</b> These legal texts are only available in German. The German version is legally binding.';
    m.insertBefore(n, m.firstChild);
  };
  const start = () => {
    D = window.I18N_EN || {};
    if (window.I18N_EN_PAGES && window.I18N_EN_PAGES[document.body.dataset.page]) Object.assign(D, window.I18N_EN_PAGES[document.body.dataset.page]);
    addSwitch(); legal();
    const t = look(norm(document.title)); if (t) document.title = t;
    tr(document.body);
    new MutationObserver(list => {
      for (const m of list) {
        if (m.type === 'childList') m.addedNodes.forEach(tr);
        else if (m.type === 'characterData') trText(m.target);
        else if (m.type === 'attributes') trAttr(m.target);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
    document.documentElement.classList.remove('i18n-wait');
  };
  I.t = k => look(norm(k)) ?? k;
  document.addEventListener('DOMContentLoaded', start);
  setTimeout(() => document.documentElement.classList.remove('i18n-wait'), 2500);
})();
