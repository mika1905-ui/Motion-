/* Gemeinsame Logik aller Seiten: Navigation (Apple-Stil mit Flyouts), Footer,
   Projekt-Karten & -Details, Video-Lightbox, Formulare (Web3Forms), Terminbuchung. */
(() => {
const C = window.CONFIG || {};
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const page = document.body.dataset.page || '';
const euro = n => n == null ? 'auf Anfrage' : n.toLocaleString('de-DE') + ' €';
window.SITE = { esc, euro, $, $$ };

/* ───────── header ───────── */
const B = window.BRANCHEN || [], P = window.PROJECTS || [];
const count = id => P.filter(p => p.branche === id && !p.spotOnly).length;
const NAV = [
  { href: 'arbeiten.html', label: 'Arbeiten', key: 'arbeiten', flyout: {
      head: 'Arbeiten nach Branche', big: B.slice(0, 5).map(b => [`arbeiten.html#${b.id}`, b.name, count(b.id) ? `${count(b.id)} Projekt${count(b.id) > 1 ? 'e' : ''}` : 'Demnächst']),
      small: [['arbeiten.html', 'Alle Projekte'], ['arbeiten.html#spots', 'Nur Werbespots'], ['arbeiten.html#web', 'Nur Webseiten'], ['arbeiten.html#bots', 'Nur Chatbots'], ...B.slice(5).map(b => [`arbeiten.html#${b.id}`, b.name])] } },
  { href: 'leistungen.html', label: 'Leistungen', key: 'leistungen', flyout: {
      head: 'Leistungen', big: [['leistungen.html#web', 'Websites', 'Onepager · Website · Relaunch'], ['leistungen.html#shop', 'Online-Shops', 'Stripe · Shopify'], ['leistungen.html#extras', 'Dazu passend', 'Werbeclip · Branding · Chatbot'], ['leistungen.html#betreuung', 'Betreuung', 'Hosting · Updates · Änderungen']],
      small: [['webdesign-kmu.html', 'Webdesign für KMU'], ['leistungen.html#ablauf', 'So läuft ein Projekt'], ['preise.html', 'Preise ansehen'], ['faq.html', 'Häufige Fragen']] } },
  { href: 'preise.html', label: 'Preise', key: 'preise', flyout: {
      head: 'Preise', big: [['pakete.html', 'Branchen-Pakete', 'Fertig geschnürt & konfigurierbar'], ['preise.html', 'Alle Preise', 'Startpreise für jede Leistung'], ['preise.html#rechner', 'Preisrechner', 'Was kostet mein Projekt?']],
      small: [['pakete.html', 'Alle Branchen-Pakete'], ['kontakt.html', 'Branche nicht dabei? Anfragen']] } },
  { href: 'check.html', label: 'Gratis-Check', key: 'check' },
  { href: 'ueber-mich.html', label: 'Über mich', key: 'ueber' },
  { href: 'karriere.html', label: 'Karriere', key: 'karriere' },
  { href: 'faq.html', label: 'FAQ', key: 'faq' },
  { href: 'kontakt.html', label: 'Kontakt', key: 'kontakt' },
];
const BOOK = C.calLink ? ['kontakt.html#termin', 'Termin buchen'] : ['kontakt.html#anfrage', 'Projekt anfragen'];
const header = document.createElement('header');
header.className = 'gnav'; header.id = 'nav';
header.innerHTML = `
  <div class="gnav-bar">
    <a class="logo" href="index.html" aria-label="${esc(C.brand)} – Startseite"><img class="logo-mark" src="brand/scrollwerk-icon.svg" alt="" width="30" height="30"><span>${esc(C.brand)}</span></a>
    <nav class="gnav-links" aria-label="Hauptnavigation">
      ${NAV.map((n, i) => `<a href="${n.href}" class="${page === n.key ? 'active' : ''}" ${n.flyout ? `data-fly="${i}" aria-haspopup="true"` : ''}>${n.label}</a>`).join('')}
    </nav>
    <div class="gnav-right">
      <a class="btn btn-sm" href="${BOOK[0]}">${BOOK[1]}</a>
      <button class="burger" aria-label="Menü öffnen" aria-expanded="false"><span></span><span></span></button>
    </div>
  </div>
  <div class="flyout" aria-hidden="true">
    ${NAV.map((n, i) => n.flyout ? `<div class="fly-panel" data-panel="${i}">
      <div class="fly-col"><p class="fly-head">${n.flyout.head}</p>${n.flyout.big.map(([h, t, s]) => `<a class="fly-big" href="${h}">${esc(t)}<small>${esc(s || '')}</small></a>`).join('')}</div>
      <div class="fly-col fly-small"><p class="fly-head">Mehr</p>${n.flyout.small.map(([h, t]) => `<a href="${h}">${esc(t)}</a>`).join('')}</div>
    </div>` : '').join('')}
  </div>
`;
document.body.prepend(header);
{ const m = document.querySelector('main'); if (m && !m.id) m.id = 'main'; if (m) { m.setAttribute('tabindex', '-1'); header.insertAdjacentHTML('beforebegin', '<a class="skip" href="#main">Zum Inhalt springen</a>'); } }
// mobile menu lives outside the header: the header's backdrop-filter would otherwise clip it to 60 px
const SUBTXT = { arbeiten: 'Projekte nach Branche', leistungen: 'Spots, Webseiten, Chatbots', preise: 'Pakete & Katalog', pakete: 'Fertig für deine Branche', check: 'Kostenlos & unverbindlich', ueber: 'Wer dahinter steckt', karriere: 'Jobs & Initiativbewerbung', faq: 'Häufige Fragen', kontakt: 'Anfrage & Termin' };
const mnav = document.createElement('div');
mnav.className = 'mnav'; mnav.hidden = true; mnav.id = 'mnav';
mnav.setAttribute('role', 'dialog'); mnav.setAttribute('aria-label', 'Menü');
mnav.innerHTML = `<nav class="mnav-list">
    ${NAV.map((n, i) => `<div class="mnav-item" style="--i:${i}">${n.flyout
      ? `<button class="mnav-toggle" aria-expanded="false"><span>${n.label}<small>${SUBTXT[n.key] || ''}</small></span><i aria-hidden="true">+</i></button>
         <div class="mnav-sub"><div><a href="${n.href}">Übersicht</a>${n.flyout.big.concat(n.flyout.small.filter(x => x[0] !== n.href)).map(([h, t, st]) => `<a href="${h}">${esc(t)}${st ? `<small>${esc(st)}</small>` : ''}</a>`).join('')}</div></div>`
      : `<a class="mnav-link ${page === n.key ? 'active' : ''}" href="${n.href}"><span>${n.label}<small>${SUBTXT[n.key] || ''}</small></span><i aria-hidden="true">→</i></a>`}</div>`).join('')}
  </nav>
  <div class="mnav-cta">
    <a class="btn" href="${BOOK[0]}">${C.calLink ? 'Termin vereinbaren' : 'Projekt anfragen'}</a>
    ${C.whatsapp ? `<a class="btn btn-ghost" href="https://wa.me/${esc(C.whatsapp)}" target="_blank" rel="noopener">Über WhatsApp schreiben</a>` : `<a class="btn btn-ghost" href="kontakt.html">Projekt anfragen</a>`}
    <p class="mnav-note">Antwort innerhalb von ${esc(C.responseTime || '24 Stunden')}</p>
  </div>`;
header.after(mnav);
/* Flüssig: Dauer-Animationen pausieren, wenn ihr Bereich nicht zu sehen ist */
const pauseWhenHidden = (sel, cls) => { const el = document.querySelector(sel); if (!el || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(([e]) => document.documentElement.classList.toggle(cls, !e.isIntersecting), { rootMargin: '100px' }).observe(el); };
addEventListener('DOMContentLoaded', () => { pauseWhenHidden('.hero', 'hero-off'); pauseWhenHidden('.marquee', 'marq-off'); });
document.body.insertAdjacentHTML('afterbegin', '<div class="blobs" aria-hidden="true"><span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span></div><div class="grain" aria-hidden="true"></div><div class="fly-dim"></div>');

// desktop flyouts (hover + keyboard)
const fly = $('.flyout', header), dim = $('.fly-dim');
let flyTimer = null;
const openFly = i => {
  clearTimeout(flyTimer);
  $$('.fly-panel', fly).forEach(p => p.classList.toggle('on', p.dataset.panel == i));
  header.classList.add('fly-open'); fly.setAttribute('aria-hidden', 'false');
};
const closeFly = () => { flyTimer = setTimeout(() => { header.classList.remove('fly-open'); fly.setAttribute('aria-hidden', 'true'); }, 120); };
$$('[data-fly]', header).forEach(a => {
  a.addEventListener('mouseenter', () => openFly(a.dataset.fly));
  a.addEventListener('focus', () => openFly(a.dataset.fly));
});
$$('.gnav-links a:not([data-fly])', header).forEach(a => a.addEventListener('mouseenter', closeFly));
fly.addEventListener('mouseenter', () => clearTimeout(flyTimer));
header.addEventListener('mouseleave', closeFly);
addEventListener('keydown', e => { if (e.key === 'Escape') { header.classList.remove('fly-open'); } });

// mobile menu
const burger = $('.burger', header);
const setMenu = open => {
  mnav.hidden = !open; header.classList.toggle('m-open', open);
  requestAnimationFrame(() => mnav.classList.toggle('show', open));
  burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
  document.documentElement.style.overflow = open ? 'hidden' : '';
  document.documentElement.classList.toggle('menu-open', open);
};
burger.addEventListener('click', () => setMenu(mnav.hidden));
$$('.mnav-toggle', mnav).forEach(b => b.addEventListener('click', () => {
  const item = b.parentElement, open = !item.classList.contains('open');
  $$('.mnav-item.open', mnav).forEach(x => { if (x !== item) { x.classList.remove('open'); $('.mnav-toggle', x).setAttribute('aria-expanded', false); } });
  item.classList.toggle('open', open); b.setAttribute('aria-expanded', open);
}));
mnav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !mnav.hidden) setMenu(false); });
/* scroll progress bar + solid header – one rAF-throttled handler */
const prog = document.createElement('div'); prog.className = 'scroll-prog'; prog.setAttribute('aria-hidden', 'true'); document.body.appendChild(prog);
let scrollTick = false;
const onScroll = () => {
  if (scrollTick) return; scrollTick = true;
  requestAnimationFrame(() => {
    scrollTick = false;
    header.classList.toggle('solid', scrollY > 10);
    const max = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0})`;
  });
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* light spot that follows the cursor over cards (desktop only) */
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.addEventListener('pointermove', e => {
    const c = e.target.closest && e.target.closest('.pcard, .svc');
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
}

/* ───────── footer ───────── */
const social = [['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['linkedin', 'LinkedIn']].filter(([k]) => C[k]);
const footer = document.createElement('footer');
footer.className = 'site-foot';
footer.innerHTML = `
  <div class="foot-cta reveal">
    <h2>Dein Auftritt ist<br>der nächste.</h2>
    <div class="foot-cta-btns"><a class="btn btn-big" href="kontakt.html#anfrage">Projekt anfragen</a>${C.calLink ? '<a class="btn btn-ghost" href="kontakt.html#termin">Kostenloses Erstgespräch</a>' : C.whatsapp ? `<a class="btn btn-ghost" href="https://wa.me/${esc(C.whatsapp)}" target="_blank" rel="noopener">Per WhatsApp schreiben</a>` : ''}</div>
  </div>
  <div class="foot-grid">
    <div><a class="logo" href="index.html"><img class="logo-mark" src="brand/scrollwerk-icon.svg" alt="" width="30" height="30"><span>${esc(C.brand)}</span></a>
      <p class="foot-claim">Webdesign aus ${esc(C.city)} – Websites, Werbeclips &amp; Branding.<br>${esc(C.region)}.</p>
      ${C.email ? `<a class="foot-mail" href="mailto:${esc(C.email)}">${esc(C.email)}</a>` : ''}<p class="foot-claim">Antwort innerhalb von ${esc(C.responseTime || '24 Stunden')}.</p></div>
    <div><p class="fh">Webdesign</p><a href="webdesign-kmu.html">Webdesign für KMU</a><a href="pakete.html">Branchen-Pakete</a><a href="preise.html#rechner">Preisrechner</a><a href="kontakt.html">Branche nicht dabei?</a></div>
    <div><p class="fh">Studio</p><a href="check.html">Gratis-Check</a><a href="leistungen.html">Leistungen</a><a href="preise.html">Preise</a><a href="ueber-mich.html">Über mich</a><a href="ueber-mich.html#team">Team</a><a href="karriere.html">Karriere</a><a href="faq.html">FAQ</a></div>
    <div><p class="fh">Kontakt</p><a href="kontakt.html#anfrage">Projekt anfragen</a>${C.calLink ? '<a href="kontakt.html#termin">Termin buchen</a>' : ''}${C.whatsapp ? `<a href="https://wa.me/${esc(C.whatsapp)}" target="_blank" rel="noopener">WhatsApp</a>` : ''}${social.map(([k, l]) => `<a href="${esc(C[k])}" target="_blank" rel="noopener">${l}</a>`).join('')}</div>
  </div>
  <div class="foot-bottom"><span>© ${new Date().getFullYear()} ${esc(C.brand)} · ${esc(C.owner)}</span>
    <span class="foot-links"><a href="impressum.html">Impressum</a><a href="datenschutz.html">Datenschutz</a><a href="agb.html">AGB</a><a href="bildnachweise.html">Bildnachweise</a><button class="motion-toggle" type="button">Bewegung anhalten</button></span></div>`;
document.body.appendChild(footer);

if (C.whatsapp) {
  document.body.insertAdjacentHTML('beforeend', `<a class="wa-float" href="https://wa.me/${esc(C.whatsapp)}?text=${encodeURIComponent('Hi ' + (C.owner || '').split(' ')[0] + ', ich habe eine Frage zu einem Projekt.')}" target="_blank" rel="noopener" aria-label="WhatsApp schreiben"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.4-.3Z"/></svg></a>`);
}

/* ───────── config bindings ───────── */
$$('[data-cfg]').forEach(el => { const v = C[el.dataset.cfg]; if (v) el.textContent = v; else if (el.dataset.empty) el.textContent = el.dataset.empty; });
$$('[data-if]').forEach(el => { if (!C[el.dataset.if]) el.remove(); });

/* ───────── project cards & detail ───────── */
const bName = id => (B.find(b => b.id === id) || {}).name || '';
window.SITE.ss = (src, sizes) => {
  if (/-[123]\.webp$/.test(src)) { const b = src.slice(0, -5); return `srcset="${b}-960.webp 960w, ${b}-1440.webp 1440w, ${src} 2880w" sizes="${sizes}"`; }
  if (/-mobile\.webp$/.test(src)) { const b = src.slice(0, -5); return `srcset="${b}-600.webp 600w, ${src} 1170w" sizes="${sizes}"`; }
  return '';
};
window.SITE.projectCard = p => p.kind === 'spot' ? `
  <button class="pcard spot-card${p.wide ? ' wide' : ''} reveal" style="--c:${p.color}" data-project="${p.id}" aria-label="${esc(p.title)} ansehen">
    <span class="pmedia"><video src="${p.video}" poster="${p.poster}" muted loop playsinline preload="none"></video><span class="play" aria-hidden="true">▶</span></span>
    <span class="pinfo"><small>${esc(bName(p.branche))} · Werbespot · ${esc(p.format)}</small><b>${esc(p.title)}</b><span>${esc(p.sub)}</span></span>
  </button>` : `
  <button class="pcard ${p.kind === 'bot' ? 'bot-card' : 'web-card'} reveal" style="--c:${p.color}" data-project="${p.id}" aria-label="${esc(p.title)} ansehen">
    ${p.kind === 'bot'
      ? `<span class="pmedia"><img src="${p.ring || p.mobile}" alt="" loading="lazy"></span>`
      : `<span class="pmedia"><span class="pbrowser"><i></i><i></i><i></i></span><img src="${p.images[0]}" ${window.SITE.ss(p.images[0], '(max-width: 700px) 92vw, (max-width: 1100px) 46vw, 30vw')} alt="" loading="lazy" decoding="async">${p.mobile ? `<img class="pmob" src="${p.mobile}" ${window.SITE.ss(p.mobile, '(max-width: 700px) 30vw, 10vw')} alt="" loading="lazy" decoding="async">` : ''}</span>`}
    <span class="pinfo"><small>${esc(bName(p.branche))} · ${p.kind === 'bot' ? 'Chatbot' : 'Website'}</small><b>${esc(p.title)}</b><span>${esc(p.sub)}</span></span>
  </button>`;
window.SITE.soonCard = b => `
  <a class="soon-card reveal" style="--c:${b.color}" href="kontakt.html?branche=${encodeURIComponent(b.name)}">
    <span class="soon-ico">${b.icon}</span>
    <span class="soon-badge">Demnächst verfügbar</span>
    <b>${esc(b.name)}</b>
    <span>Hier entsteht gerade etwas. Du bist aus dieser Branche? Werde das erste Projekt.</span>
    <span class="soon-link">Projekt anfragen →</span>
  </a>`;

/* ───────── Projektfenster-Galerie: wischen, Pfeile, antippen = Vollbild mit Zoom ───────── */
const isPhone = () => matchMedia('(max-width: 700px)').matches;
const shotsOf = p => {
  const d = p.images.map(src => ({ src, m: false }));
  if (!p.mobile) return d;
  const m = { src: p.mobile, m: true };
  return isPhone() ? [m, ...d] : [...d, m];   // Handy: zuerst die Handy-Ansicht, die ist in Originalgröße lesbar
};
const galleryHTML = p => {
  const sh = shotsOf(p);
  return `<div class="pm-media web"><div class="pm-gal">
      <div class="pm-track">${sh.map((s, i) => `<button class="pm-shot${s.m ? ' is-m' : ''}" type="button" data-z="${i}" aria-label="${esc(p.title)}: Bild ${i + 1} vergrößern">
        <img src="${s.src}" alt="${esc(p.title)} ${s.m ? 'Handy-Ansicht' : 'Ansicht ' + (i + 1)}" ${i ? 'loading="lazy"' : ''} decoding="async" draggable="false"></button>`).join('')}</div>
      ${sh.length > 1 ? '<button class="pm-nav prev" type="button" aria-label="Vorheriges Bild">‹</button><button class="pm-nav next" type="button" aria-label="Nächstes Bild">›</button>' : ''}
    </div>
    <div class="pm-bar">${sh.length > 1 ? `<div class="pm-dots">${sh.map((_, i) => `<button type="button" aria-label="Bild ${i + 1}" class="${i ? '' : 'on'}" data-i="${i}"></button>`).join('')}</div>` : ''}
      <span class="pm-zoom" aria-hidden="true"><svg viewBox="0 0 24 24" width="15" height="15"><path d="M10.5 3a7.5 7.5 0 0 1 5.9 12.1l4.8 4.8-1.4 1.4-4.8-4.8A7.5 7.5 0 1 1 10.5 3Zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Zm1 2.5v2h2v2h-2v2h-2v-2h-2v-2h2v-2h2Z" fill="currentColor"/></svg>${isPhone() ? 'Antippen zum Vergrößern' : 'Klicken zum Vergrößern'}</span>
    </div></div>`;
};
const initGallery = p => {
  const tr = $('.pm-track', modal); if (!tr) return;
  const shots = $$('.pm-shot', tr), dots = $$('.pm-dots button', modal), prev = $('.pm-nav.prev', modal), next = $('.pm-nav.next', modal);
  let cur = 0;
  const fitH = () => { const s = shots[cur]; if (s) tr.style.height = s.offsetHeight + 'px'; };
  const go = i => { i = Math.max(0, Math.min(shots.length - 1, i)); tr.scrollTo({ left: shots[i].offsetLeft, behavior: 'smooth' }); };
  const sync = () => {
    const i = Math.round(tr.scrollLeft / (tr.clientWidth || 1)); if (i === cur && tr.style.height) return; cur = i;
    dots.forEach((d, k) => d.classList.toggle('on', k === i));
    if (prev) { prev.disabled = i <= 0; next.disabled = i >= shots.length - 1; }
    fitH();
  };
  tr.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
  dots.forEach(d => d.addEventListener('click', () => go(+d.dataset.i)));
  if (prev) { prev.addEventListener('click', () => go(cur - 1)); next.addEventListener('click', () => go(cur + 1)); }
  shots.forEach(b => b.addEventListener('click', () => openZoom(shots.map(x => $('img', x).src), +b.dataset.z)));
  $$('img', tr).forEach(im => im.complete || im.addEventListener('load', fitH, { once: true }));
  modal._galKey = e => { if (e.key === 'ArrowRight') go(cur + 1); if (e.key === 'ArrowLeft') go(cur - 1); };
  tr.style.height = ''; cur = -1; sync(); addEventListener('resize', fitH);
};

/* Vollbild-Ansicht: Wischen zwischen Bildern, Doppeltippen/Klicken zoomt, zwei Finger zoomen stufenlos, gezoomt verschieben */
let zv = null;
const openZoom = (srcs, start = 0) => {
  if (zv) zv.remove();
  const touch = matchMedia('(pointer: coarse)').matches;
  zv = document.createElement('div'); zv.className = 'zv'; zv.setAttribute('role', 'dialog'); zv.setAttribute('aria-modal', 'true'); zv.setAttribute('aria-label', 'Bild in voller Größe');
  zv.innerHTML = `<div class="zv-track">${srcs.map(s => `<div class="zv-slide"><div class="zv-scroll"><img src="${s}" alt="" draggable="false"></div></div>`).join('')}</div>
    <button class="zv-close" type="button" aria-label="Schließen">✕</button>
    ${srcs.length > 1 ? '<span class="zv-count"></span><button class="zv-nav prev" type="button" aria-label="Vorheriges Bild">‹</button><button class="zv-nav next" type="button" aria-label="Nächstes Bild">›</button>' : ''}
    <p class="zv-hint">${touch ? 'Doppeltippen oder mit zwei Fingern zoomen' : 'Klicken zum Zoomen · Pfeiltasten zum Blättern'}</p>`;
  document.body.appendChild(zv);
  const prevOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
  const track = $('.zv-track', zv), slides = $$('.zv-scroll', zv), count = $('.zv-count', zv);
  let cur = start;
  const st = slides.map(() => ({ s: 1 }));
  const geo = (el) => { const im = $('img', el), W = el.clientWidth, H = el.clientHeight, nw = im.naturalWidth || W, nh = im.naturalHeight || H, k = Math.min(W / nw, H / nh); return { im, W, H, fw: nw * k, fh: nh * k, nw }; };
  const maxS = el => { const g = geo(el); return Math.max(3, g.nw / g.fw); };
  const apply = (i, s, cx, cy) => {
    const el = slides[i], g = geo(el), o = st[i];
    s = Math.max(1, Math.min(maxS(el), s));
    const r = g.im.getBoundingClientRect(), er = el.getBoundingClientRect();
    if (cx == null) { cx = er.left + g.W / 2; cy = er.top + g.H / 2; }
    const fx = (cx - r.left) / r.width, fy = (cy - r.top) / r.height;
    o.s = s;
    if (s <= 1.01) { o.s = 1; el.classList.remove('z'); g.im.style.cssText = ''; zv.classList.toggle('zoomed', st.some(x => x.s > 1)); return; }
    el.classList.add('z'); zv.classList.add('zoomed');
    const w = g.fw * s, h = g.fh * s, ml = Math.max(0, (g.W - w) / 2), mt = Math.max(0, (g.H - h) / 2);
    g.im.style.cssText = `width:${w}px;height:${h}px;margin:${mt}px 0 0 ${ml}px`;
    el.scrollLeft = ml + fx * w - (cx - er.left); el.scrollTop = mt + fy * h - (cy - er.top);
  };
  const toggle = (i, cx, cy) => { const el = slides[i], g = geo(el); apply(i, st[i].s > 1 ? 1 : Math.min(maxS(el), Math.max(2.5, g.nw / devicePixelRatio / g.fw)), cx, cy); };
  const show = (i, smooth) => { cur = Math.max(0, Math.min(slides.length - 1, i)); track.scrollTo({ left: cur * track.clientWidth, behavior: smooth ? 'smooth' : 'auto' }); upd(); };
  const upd = () => {
    if (count) count.textContent = `${cur + 1} / ${slides.length}`;
    const p = $('.zv-nav.prev', zv), n = $('.zv-nav.next', zv); if (p) { p.disabled = cur <= 0; n.disabled = cur >= slides.length - 1; }
  };
  track.addEventListener('scroll', () => { const i = Math.round(track.scrollLeft / (track.clientWidth || 1)); if (i !== cur) { st.forEach((o, k) => o.s > 1 && k !== i && apply(k, 1)); cur = i; upd(); } }, { passive: true });
  const close = () => { removeEventListener('keydown', onKey, true); removeEventListener('resize', onRs); zv.remove(); zv = null; document.body.style.overflow = prevOverflow; const f = $('.pm-shot[data-z="' + cur + '"]', modal); if (f) f.focus({ preventScroll: true }); };
  const onKey = e => {
    if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); if (st[cur].s > 1) apply(cur, 1); else close(); }
    else if (e.key === 'ArrowRight') { e.stopImmediatePropagation(); show(cur + 1, true); }
    else if (e.key === 'ArrowLeft') { e.stopImmediatePropagation(); show(cur - 1, true); }
    else if (e.key === '+' || e.key === '=') apply(cur, st[cur].s * 1.5);
    else if (e.key === '-') apply(cur, st[cur].s / 1.5);
  };
  const onRs = () => { st.forEach((o, k) => o.s > 1 && apply(k, 1)); show(cur); };
  addEventListener('keydown', onKey, true); addEventListener('resize', onRs);
  $('.zv-close', zv).addEventListener('click', close);
  $$('.zv-nav', zv).forEach(b => b.addEventListener('click', () => show(cur + (b.classList.contains('next') ? 1 : -1), true)));
  slides.forEach((el, i) => {
    let pt = 'mouse', lastTap = 0, lx = 0, ly = 0, pinch = null, drag = null, moved = 0;
    el.addEventListener('pointerdown', e => { pt = e.pointerType; moved = 0;
      if (pt === 'mouse' && st[i].s > 1) { drag = { x: e.clientX, y: e.clientY, l: el.scrollLeft, t: el.scrollTop }; el.setPointerCapture(e.pointerId); } });
    el.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved = Math.max(moved, Math.abs(dx) + Math.abs(dy)); el.scrollLeft = drag.l - dx; el.scrollTop = drag.t - dy; });
    el.addEventListener('pointerup', () => { drag = null; });
    el.addEventListener('click', e => {
      if (pt !== 'mouse') return;               // Touch: Doppeltippen (unten)
      if (moved > 5) return;
      if (e.target.tagName !== 'IMG' && st[i].s <= 1) { close(); return; }   // Klick neben das Bild schließt
      toggle(i, e.clientX, e.clientY);
    });
    el.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); apply(i, st[i].s * Math.exp(-e.deltaY / 200), e.clientX, e.clientY); }, { passive: false });
    const d2 = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    el.addEventListener('touchstart', e => { if (e.touches.length === 2) { pinch = { d: d2(e.touches), s: st[i].s }; e.preventDefault(); } }, { passive: false });
    el.addEventListener('touchmove', e => {
      if (pinch && e.touches.length === 2) { e.preventDefault(); const t = e.touches; apply(i, pinch.s * d2(t) / pinch.d, (t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2); }
    }, { passive: false });
    el.addEventListener('touchend', e => {
      if (pinch) { if (e.touches.length < 2) { if (st[i].s < 1.05) apply(i, 1); pinch = null; lastTap = 0; } return; }
      if (e.changedTouches.length !== 1 || e.touches.length) return;
      const t = e.changedTouches[0], now = Date.now();
      if (now - lastTap < 320 && Math.hypot(t.clientX - lx, t.clientY - ly) < 30) { e.preventDefault(); toggle(i, t.clientX, t.clientY); lastTap = 0; }
      else { lastTap = now; lx = t.clientX; ly = t.clientY; }
    });
  });
  ['gesturestart', 'gesturechange'].forEach(n => zv.addEventListener(n, e => e.preventDefault()));
  requestAnimationFrame(() => { show(start); $('.zv-close', zv).focus(); setTimeout(() => zv && zv.classList.add('hint-off'), 2600); });
};
window.SITE.zoom = openZoom;
const modal = document.createElement('div');
modal.className = 'pmodal'; modal.hidden = true;
modal.innerHTML = '<div class="pm-box" role="dialog" aria-modal="true"><button class="pm-close" aria-label="Schließen">✕</button><div class="pm-body"></div></div>';
document.body.appendChild(modal);
const openProject = id => {
  const p = P.find(x => x.id === id); if (!p) return;
  const media = p.kind === 'spot'
    ? `<div class="pm-media${p.wide ? ' wide' : ''}"><video src="${p.video}" poster="${p.poster}" controls playsinline autoplay></video></div>`
    : galleryHTML(p);
  $('.pm-body', modal).innerHTML = `${media}
    <div class="pm-text" style="--accent:${p.color}">
      <p class="kicker">${esc(bName(p.branche))} · ${({ spot: 'Werbespot', web: 'Website', bot: 'Chatbot' })[p.kind]}</p>
      <h3>${esc(p.title)}</h3><p class="pm-sub">${esc(p.sub)}</p>
      ${p.brief ? `<p class="pm-brief"><b>Aufgabe</b>${esc(p.brief)}</p>` : ''}
      <p>${esc(p.text)}</p>
      ${p.why ? `<div class="pm-why"><b>Designentscheidungen</b><ul>${p.why.map(w => `<li>${esc(w)}</li>`).join('')}</ul></div>` : ''}
      <ul class="tags">${p.tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
      <div class="pm-cta">${p.live === '#chat' ? '<button class="btn btn-accent" type="button" data-trychat>Jetzt live testen</button>' : p.live ? `<a class="btn btn-accent" href="${p.live}" target="_blank" rel="noopener">Live ansehen ↗</a>` : ''}<a class="btn btn-ghost" href="kontakt.html?projekt=${encodeURIComponent(p.title)}">So etwas anfragen</a></div>
      <p class="note">${esc(p.note || 'Unbeauftragte Spec-Arbeit zur Demonstration. Keine Verbindung zur gezeigten Marke.')}</p>
    </div>`;
  modal.hidden = false; document.body.style.overflow = 'hidden';
  initGallery(p);
  $('.pm-close', modal).focus();
};
const closeModal = () => { modal._galKey = null; const v = $('video', modal); if (v) v.pause(); modal.hidden = true; $('.pm-body', modal).innerHTML = ''; document.body.style.overflow = ''; };
document.addEventListener('click', e => {
  const c = e.target.closest('[data-project]'); if (c) { e.preventDefault(); openProject(c.dataset.project); return; }
  if (e.target.closest('[data-trychat]')) { closeModal(); if (window.FLUXEBOT) window.FLUXEBOT.open(true); return; }
  if (e.target === modal || e.target.closest('.pm-close')) closeModal();
});
addEventListener('keydown', e => { if (modal.hidden || zv) return; if (e.key === 'Escape') closeModal(); else if (modal._galKey) modal._galKey(e); });

/* ───────── generic behaviours ───────── */
window.SITE.refresh = () => {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
  $$('.reveal:not(.in)').forEach(el => io.observe(el));
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = $('video', e.target); if (!v) return;
    if (e.isIntersecting && !reduce) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
  }), { threshold: 0.45 });
  $$('.spot-card:not([data-v])').forEach(el => { el.dataset.v = 1; vio.observe(el); });
  $$('.slides:not([data-s])').forEach(box => {
    box.dataset.s = 1; const imgs = $$('img', box); imgs[0].classList.add('on'); if (reduce) return;
    let i = 0, t = null; const step = () => { imgs[i].classList.remove('on'); i = (i + 1) % imgs.length; imgs[i].classList.add('on'); };
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !t) t = setInterval(step, 2600); if (!e.isIntersecting && t) { clearInterval(t); t = null; } }, { threshold: 0.3 }).observe(box);
  });
};
requestAnimationFrame(() => document.body.classList.add('ready'));

// Apple-style segmented tabs: [data-tabs] container with buttons [data-tab] and panels [data-panel]
window.SITE.tabs = (root, onChange) => {
  const btns = $$('[data-tab]', root.querySelector('.seg') || root);
  const panels = $$('[data-tabpanel]', root);
  const set = id => {
    btns.forEach(b => { const on = b.dataset.tab === id; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    panels.forEach(p => { p.hidden = p.dataset.tabpanel !== id; });
    move();
    onChange && onChange(id); window.SITE.refresh();
  };
  const move = () => {
    const ind = root.querySelector('.seg-ind'), cur = btns.find(b => b.classList.contains('on'));
    if (ind && cur) { ind.style.width = cur.offsetWidth + 'px'; ind.style.transform = `translateX(${cur.offsetLeft}px)`; }
  };
  btns.forEach(b => b.addEventListener('click', () => set(b.dataset.tab)));
  addEventListener('resize', move); document.fonts && document.fonts.ready.then(move);
  return set;
};

/* ───────── forms → E-Mail (Web3Forms) ───────── */
window.SITE.form = (form, { subject, onDone } = {}) => {
  const status = $('.form-status', form);
  const show = (cls, html) => { status.className = 'form-status ' + cls; status.innerHTML = html; status.hidden = false; };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const fd = new FormData(form);
    if (fd.get('botcheck')) return;                       // spam honeypot
    const data = {};
    for (const [k, v] of fd.entries()) { if (k === 'botcheck') continue; data[k] = data[k] ? data[k] + ', ' + v : v; }
    const subj = (typeof subject === 'function' ? subject(data) : subject) || 'Neue Anfrage über die Website';
    const btn = $('button[type=submit]', form);
    if (!C.web3formsKey) {
      // Fallback, solange kein Formular-Schlüssel eingetragen ist: E-Mail-Programm öffnen
      const body = Object.entries(data).filter(([k]) => k !== 'Datenschutz').map(([k, v]) => `${k.replace(/_/g, ' ')}: ${v}`).join('\n');
      if (!C.email && C.whatsapp) {
        window.open(`https://wa.me/${C.whatsapp}?text=${encodeURIComponent(subj + '\n\n' + body)}`, '_blank', 'noopener');
        show('ok', 'WhatsApp öffnet sich mit deiner fertigen Anfrage – du musst nur noch auf „Senden“ tippen. Kein WhatsApp? Schreib mir über <a href="' + esc(C.instagram || 'kontakt.html') + '" target="_blank" rel="noopener">Instagram</a>.');
        return;
      }
      if (!C.email) { show('warn', 'Das Formular ist gleich startklar – bitte schreib mir so lange über Instagram.'); return; }
      location.href = `mailto:${C.email}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
      show('ok', 'Dein E-Mail-Programm öffnet sich mit deiner Anfrage – nur noch auf „Senden“ tippen.');
      return;
    }
    btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = 'Wird gesendet …';
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: C.web3formsKey, subject: subj, from_name: C.brand + ' Website', replyto: data.E_Mail || data.email || '', ...data }),
      });
      const j = await res.json();
      if (!j.success) throw new Error(j.message || 'Fehler');
      form.reset(); onDone ? onDone() : (location.href = 'danke.html');
    } catch (err) {
      show('err', `Das hat leider nicht geklappt (${esc(err.message)}). Bitte versuch es noch einmal${C.email ? ` oder schreib direkt an <a href="mailto:${esc(C.email)}">${esc(C.email)}</a>` : ''}.`);
    } finally { btn.disabled = false; btn.textContent = btn.dataset.label; }
  });
};

/* ───────── Terminbuchung (Cal.com, 2-Klick-Lösung) ───────── */
window.SITE.booking = el => {
  if (!el) return;
  if (!C.calLink) {
    el.innerHTML = `<div class="soon-card static" style="--c:#6A3BFF"><span class="soon-ico">◷</span><span class="soon-badge">Demnächst verfügbar</span>
      <b>Online-Terminbuchung</b><span>Bald kannst du hier direkt einen freien Termin für dein kostenloses Erstgespräch wählen. Bis dahin: schick einfach eine Anfrage – ich melde mich mit Terminvorschlägen.</span>
      <a class="soon-link" href="#anfrage">Zur Anfrage →</a></div>`;
    return;
  }
  el.innerHTML = `<div class="consent-box"><span class="soon-ico">◷</span><b>Kostenloses Erstgespräch buchen</b>
    <p>Wähle einen freien Termin (15–30 Min., per Video oder Telefon). Beim Laden des Kalenders werden Daten an Cal.com übertragen – mehr dazu in der <a href="datenschutz.html">Datenschutzerklärung</a>.</p>
    <button class="btn">Kalender laden</button></div>`;
  $('button', el).addEventListener('click', () => {
    el.innerHTML = `<iframe class="cal-frame" src="https://cal.com/${esc(C.calLink)}?embed=true&theme=dark&layout=month_view" title="Termin buchen" loading="lazy"></iframe>`;
  });
};

/* ───────── Bewegung anhalten ───────── */
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const applyMotion = still => {
  document.documentElement.classList.toggle('still', still);
  $$('video').forEach(v => { if (still) v.pause(); });
  $$('.motion-toggle').forEach(b => b.textContent = still ? 'Bewegung abspielen' : 'Bewegung anhalten');
};
applyMotion(store.get('fluxe-still') === '1');
document.addEventListener('click', e => { if (e.target.closest('.motion-toggle')) { const s = !document.documentElement.classList.contains('still'); store.set('fluxe-still', s ? '1' : '0'); applyMotion(s); } });

/* ───────── Auswahl für die Anfrage (Katalog „+“) ───────── */
const getSel = () => { try { return JSON.parse(store.get('fluxe-auswahl') || '[]'); } catch { return []; } };
const updSel = () => {
  const sel = getSel();
  $$('[data-add]').forEach(b => { const on = sel.includes(b.dataset.add); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); const l = b.querySelector('.lbl'); if (l) l.textContent = on ? 'In der Anfrage' : 'Zur Anfrage'; });
  let bar = $('.sel-bar');
  if (!sel.length || page === 'kontakt') { if (bar) bar.hidden = true; return; }
  if (!bar) { bar = document.createElement('a'); bar.className = 'sel-bar'; bar.href = 'kontakt.html#anfrage'; document.body.appendChild(bar); }
  bar.hidden = false;
  bar.innerHTML = `<b>${sel.length}</b> ${sel.length > 1 ? 'Leistungen' : 'Leistung'} ausgewählt <span>Anfrage senden →</span>`;
};
const setSel = a => { store.set('fluxe-auswahl', JSON.stringify(a)); updSel(); };
window.SITE.selection = { get: getSel, set: setSel, clear: () => setSel([]), update: updSel };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-add]'); if (!b) return;
  const sel = getSel(), k = b.dataset.add;
  setSel(sel.includes(k) ? sel.filter(x => x !== k) : [...sel, k]);
});
updSel();

/* ───────── Handy: Sticky-Leiste „Erstgespräch“ ─────────
   Erscheint nach dem ersten Bildschirm, verschwindet am Seitenende (Footer-CTA), bei offenem Chat
   und wenn die Auswahl-Leiste aus dem Katalog sichtbar ist. Nicht auf Seiten, die schon eine eigene Leiste/Formular haben. */
if (!['kontakt', 'danke', 'preise'].includes(page) && !document.getElementById('pkMbar')) {
  const sb = document.createElement('a');
  sb.className = 'sticky-cta'; sb.href = BOOK[0]; sb.hidden = true;
  sb.innerHTML = `<img src="img/team/mika-avatar.webp" alt="" width="36" height="36"><span><b>Gratis-Erstgespräch</b><small>15 Min. · kostenlos</small></span><i aria-hidden="true">→</i>`;
  document.body.appendChild(sb);
  const mq = matchMedia('(max-width: 760px)');
  let footIn = false, raf = 0;
  const upd = () => {
    raf = 0;
    const sel = $('.sel-bar'), chat = $('.bot.open'), form = $('#quick');
    const formIn = form && (() => { const r = form.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; })();
    const show = mq.matches && scrollY > innerHeight * 0.85 && !footIn && !formIn && !(sel && !sel.hidden) && !chat;
    if (sb.hidden === show) { sb.hidden = !show; requestAnimationFrame(() => sb.classList.toggle('in', show)); }
  };
  const fc = $('.foot-cta');
  if (fc) new IntersectionObserver(([e]) => { footIn = e.isIntersecting; upd(); }).observe(fc);
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
  addEventListener('resize', upd); document.addEventListener('click', () => setTimeout(upd, 50)); upd();
}

/* ───────── Motion: Überschriften gleiten aus einer Maske, Ablauf-Linie folgt dem Scrollen ───────── */
// Große Überschriften Wort für Wort aus einer Maske schieben (wie der Hero-Titel).
// Läuft erst, wenn die Übersetzung fertig ist, damit das Wörterbuch noch ganze Sätze findet.
const splitHead = h => {
  let i = 0;
  const wrap = node => { const o = document.createElement('span'); o.className = 'hw'; node.replaceWith(o); o.append(node); node.style.setProperty('--i', i++); };
  const walk = el => [...el.childNodes].forEach(c => {
    if (c.nodeType === 3) {
      const f = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(t => {
        if (!t) return;
        if (/^\s+$/.test(t)) { f.append(' '); return; }
        const o = document.createElement('span'), w = document.createElement('span');
        o.className = 'hw'; w.textContent = t; w.style.setProperty('--i', i++); o.append(w); f.append(o);
      });
      c.replaceWith(f);
    } else if (c.nodeType === 1 && c.tagName !== 'BR') {
      // Verlaufsschrift (background-clip: text) und Markierungen als Ganzes bewegen, sonst bricht die Darstellung
      const cs = getComputedStyle(c);
      if (cs.backgroundClip === 'text' || cs.webkitBackgroundClip === 'text' || c.tagName === 'MARK') wrap(c); else walk(c);
    }
  });
  walk(h);
  h.classList.add('h-split');
};
const initHeads = () => {
  if (reduce || !('IntersectionObserver' in window)) return;
  if (document.documentElement.classList.contains('i18n-wait')) { setTimeout(initHeads, 80); return; }
  // Überschriften, die beim Laden schon zu sehen sind, bleiben ruhig stehen – animiert wird nur, was erst beim Scrollen kommt.
  const vh = innerHeight;
  const hs = $$('h1, h2').filter(h => !h.closest('.hero, .pmodal, .pcard, .pj, .ex-card, .gnav, .foot-grid, [data-nosplit]')
    && !h.querySelector('img, svg, input') && h.getBoundingClientRect().top > vh && parseFloat(getComputedStyle(h).fontSize) >= 30);
  if (!hs.length) return;
  const show = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('h-in'); show.unobserve(e.target); } }), { threshold: 0.2 });
  // erst kurz bevor die Überschrift ins Bild kommt aufteilen – nichts davon passiert während des Seitenstarts
  const prep = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    prep.unobserve(e.target);
    const h = e.target;
    if (h.getBoundingClientRect().top < innerHeight * 0.9) return; // schon im Bild: nicht mehr verstecken
    splitHead(h); show.observe(h);
  }), { rootMargin: '0px 0px 50% 0px' });
  hs.forEach(h => prep.observe(h));
};
// nach dem Laden und wenn der Browser Luft hat starten, damit der Seitenstart flüssig bleibt
const idle = fn => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 300));
if (document.readyState === 'complete') idle(initHeads); else addEventListener('load', () => idle(initHeads), { once: true });

// Ablauf: Die Linie über den Schritten füllt sich mit dem Scrollen, erreichte Schritte leuchten auf.
$$('ol.steps').forEach(ol => {
  if (reduce) return;
  const lis = $$(':scope > li', ol); if (!lis.length) return;
  ol.classList.add('live');
  let raf = 0;
  const upd = () => {
    raf = 0;
    const r = ol.getBoundingClientRect(), vh = innerHeight;
    const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height * 0.5 + vh * 0.45)));
    lis.forEach((li, k) => { const f = Math.min(1, Math.max(0, p * lis.length - k)); li.style.setProperty('--f', f.toFixed(3)); li.classList.toggle('lit', f > 0.02); });
  };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
  addEventListener('resize', upd); requestAnimationFrame(upd);
});

window.SITE.refresh();
// Chat-Assistent laden
const ver = (document.currentScript && document.currentScript.src.split('?v=')[1]) || String(Date.now());
if (!window.FLUXEBOT_LOADING) { window.FLUXEBOT_LOADING = true; const bs = document.createElement('script'); bs.src = 'chat.js?v=' + ver; document.body.appendChild(bs); }
})();
