// Website-Demo: nimmt scrollwerk.de Bild für Bild auf (virtuelle Zeit, 60 fps) – Desktop, Tablet, Handy.
// Aufruf: node record.js desktop|tablet|phone  → frames/<gerät>/NNNNN.jpg + frames/<gerät>/meta.json
// Die Website muss lokal laufen: (cd portfolio && python3 -m http.server 8766)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const BASE = process.env.BASE || 'http://localhost:8766/';
const FPS = 60, DT = 1000 / FPS;
const DEV = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, touch: false },
  tablet: { viewport: { width: 820, height: 1180 }, deviceScaleFactor: 2, touch: true, isMobile: true,
    userAgent: 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' },
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, touch: true, isMobile: true,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' },
};

// Virtuelle Zeit: rAF, performance.now, setTimeout/Interval und alle CSS-/Web-Animationen laufen nur, wenn wir einen Schritt machen.
const VT = `(() => {
  let vt = 0, q = [], id = 0, timers = [], tid = 0;
  const rRaf = window.requestAnimationFrame.bind(window), rST = window.setTimeout.bind(window), rSI = window.setInterval.bind(window), rCT = window.clearTimeout.bind(window);
  window.__vtOn = false;
  window.requestAnimationFrame = cb => { if (!window.__vtOn) return rRaf(cb); q.push([++id, cb]); return id; };
  const rCaf = window.cancelAnimationFrame.bind(window);
  window.cancelAnimationFrame = i => { q = q.filter(x => x[0] !== i); rCaf(i); };
  const pn = performance.now.bind(performance);
  performance.now = () => window.__vtOn ? vt : pn();
  window.setTimeout = (fn, ms = 0, ...a) => { if (!window.__vtOn) return rST(fn, ms, ...a); const i = 1e6 + ++tid; timers.push({ i, due: vt + (+ms || 0), fn, a }); return i; };
  window.setInterval = (fn, ms = 0, ...a) => { if (!window.__vtOn) return rSI(fn, ms, ...a); const i = 1e6 + ++tid; timers.push({ i, due: vt + (+ms || 0), fn, a, every: Math.max(1, +ms || 1) }); return i; };
  window.clearTimeout = window.clearInterval = i => { timers = timers.filter(t => t.i !== i); rCT(i); };
  const syncAnims = () => { for (const an of document.getAnimations()) { if (an.__vt0 === undefined) { an.__vt0 = vt - (an.currentTime || 0); try { an.pause(); } catch (e) {} } try { an.currentTime = vt - an.__vt0; } catch (e) {} } };
  window.__startVT = () => { vt = pn(); window.__vtOn = true; syncAnims(); };
  window.__step = ms => {
    const end = vt + ms;
    for (let guard = 0; guard < 200; guard++) { timers.sort((a, b) => a.due - b.due); const t = timers[0]; if (!t || t.due > end) break;
      vt = Math.max(vt, t.due); if (t.every) t.due += t.every; else timers.shift(); try { typeof t.fn === 'function' ? t.fn(...t.a) : 0; } catch (e) { console.error(e); } }
    vt = end; const cbs = q; q = []; for (const [, cb] of cbs) { try { cb(vt); } catch (e) { console.error(e); } }
    syncAnims();
  };
})();`;
const CSS = `.reveal{opacity:1!important;transform:none!important;transition:none!important}
.pj-free .pj-view,.pm-track,.pj-chips{scroll-snap-type:none!important;scroll-behavior:auto!important}html{scroll-behavior:auto!important}
.bot-dot{display:none!important}`;

const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);

async function record(name, scenes) {
  const D = DEV[name.split('-')[0]];
  const OUT = path.join(__dirname, 'frames', name); fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const meta = { device: name, fps: FPS, viewport: D.viewport, dpr: D.deviceScaleFactor, touch: D.touch, frames: [], events: [], scenes: [] };
  let n = 0;
  for (const sc of scenes) {
    const ctx = await b.newContext({ viewport: D.viewport, deviceScaleFactor: D.deviceScaleFactor, isMobile: !!D.isMobile, hasTouch: D.touch, userAgent: D.userAgent, locale: 'de-DE', reducedMotion: 'no-preference' });
    await ctx.addInitScript(VT);
    await ctx.addInitScript(() => { try { localStorage.setItem('sw-lang', 'de'); sessionStorage.clear(); } catch (e) {} });
    const p = await ctx.newPage(); p.on('pageerror', e => console.log(name, 'ERR', e.message));
    const cdp = await ctx.newCDPSession(p);
    await p.goto(BASE + sc.url, { waitUntil: 'load' });
    await p.addStyleTag({ content: CSS + (sc.css || '') });
    // alle Lazy-Bilder vorladen
    await p.evaluate(async () => { const H = document.documentElement.scrollHeight; for (let y = 0; y < H; y += innerHeight * .8) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } scrollTo(0, 0); });
    await p.waitForTimeout(1500);
    if (sc.before) await sc.before(p);
    await p.waitForTimeout(800);
    await p.evaluate(() => window.__startVT());
    meta.scenes.push({ name: sc.name, f0: n });
    const st = { x: sc.cursor ? sc.cursor[0] : D.viewport.width * .7, y: sc.cursor ? sc.cursor[1] : D.viewport.height * .8, down: false, touch: null, zoom: { s: 1, x: null, y: null }, caption: null };
    const pos = async t => {
      if (Array.isArray(t) && typeof t[0] === 'number') return t;
      return p.evaluate(t => { const [sel, ax = .5, ay = .5, dx = 0, dy = 0] = Array.isArray(t) ? t : [t]; const el = document.querySelector(sel); if (!el) throw new Error('missing ' + sel); const r = el.getBoundingClientRect(); return [r.left + r.width * ax + dx, r.top + r.height * ay + dy]; }, t);
    };
    const snap = async () => {
      await p.evaluate(ms => window.__step(ms), DT);
      await p.waitForTimeout(D.touch ? 45 : 55);
      const [sx, sy] = await p.evaluate(() => [scrollX, scrollY]);
      const r = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92, clip: { x: sx, y: sy, width: D.viewport.width, height: D.viewport.height, scale: D.deviceScaleFactor } });
      fs.writeFileSync(path.join(OUT, String(n).padStart(5, '0') + '.jpg'), Buffer.from(r.data, 'base64'));
      let cur = 'arrow';
      if (!D.touch) cur = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); if (!e) return 'arrow'; const c = getComputedStyle(e).cursor; return c === 'pointer' ? 'hand' : c === 'ew-resize' || c === 'col-resize' ? 'resize' : c === 'text' ? 'text' : 'arrow'; }, [st.x, st.y]);
      meta.frames.push({ x: +st.x.toFixed(1), y: +st.y.toFixed(1), c: cur, d: st.down ? 1 : 0, t: st.touch ? { ...st.touch } : null, z: { ...st.zoom }, cap: st.caption });
      n++;
    };
    const frames = s => Math.max(1, Math.round(s * FPS));
    const moveTo = async (tgt, dur, curve = 1) => {
      const [x1, y1] = await pos(tgt), x0 = st.x, y0 = st.y, N = frames(dur);
      const mx = (x0 + x1) / 2 + (y1 - y0) * .18 * curve, my = (y0 + y1) / 2 - (x1 - x0) * .18 * curve;   // leichte Kurve wie eine echte Hand
      for (let i = 1; i <= N; i++) { const t = ease(i / N), u = 1 - t; st.x = u * u * x0 + 2 * u * t * mx + t * t * x1; st.y = u * u * y0 + 2 * u * t * my + t * t * y1; if (!D.touch) await p.mouse.move(st.x, st.y); await snap(); }
    };
    const scrollTo = async (target, dur, swipeX) => {
      const [a, b2] = await p.evaluate(tg => { const R = v => { if (typeof v === 'number') return v; if (v[0] === '+') return scrollY + +v.slice(1);
        if (v.startsWith('pj:')) { const host = document.getElementById('pj'), tr = host.querySelector('.pj-track'), vw = host.querySelector('.pj-view'), it = host.querySelectorAll('.pj-item')[+v.slice(3)]; const maxX = tr.scrollWidth - vw.clientWidth, dist = host.offsetHeight - innerHeight; const tx = it.offsetLeft - parseFloat(getComputedStyle(tr).paddingLeft); return host.getBoundingClientRect().top + scrollY + tx / (maxX || 1) * dist + 1; } const [sel, fr = '0', off = '0'] = v.split('@'); const el = document.querySelector(sel); return el.getBoundingClientRect().top + scrollY + (+fr) * (el.offsetHeight - innerHeight) + (+off); }; const H = document.documentElement.scrollHeight - innerHeight; return [scrollY, Math.max(0, Math.min(H, R(tg)))]; }, target);
      const N = frames(dur);
      const sw = D.touch ? { x: swipeX || D.viewport.width * .62 } : null;
      for (let i = 1; i <= N; i++) {
        const t = ease(i / N), y = a + (b2 - a) * t;
        await p.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), y);
        if (sw) { // Finger wischt nach oben (bzw. unten), wiederholt bei langen Strecken
          const k = i / N, strokes = Math.max(1, Math.round(Math.abs(b2 - a) / (D.viewport.height * .9))), ph = (k * strokes) % 1, up = b2 > a;
          const yy = D.viewport.height * (up ? .78 - .5 * ease(Math.min(1, ph / .8)) : .28 + .5 * ease(Math.min(1, ph / .8)));
          st.touch = { x: sw.x, y: yy, a: ph < .8 ? 1 : Math.max(0, 1 - (ph - .8) / .2), p: 1 };
        }
        await snap();
      }
      st.touch = null;
    };
    const hscroll = async (sel, toLeft, dur) => {
      const [a, b2, ry] = await p.evaluate(([sel, to]) => { const el = document.querySelector(sel); const r = el.getBoundingClientRect(); const T = typeof to === 'number' ? to : (() => { const c = el.querySelectorAll(to.child)[to.i]; const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || to.pad || 0; return c.getBoundingClientRect().left - r.left + el.scrollLeft - pad; })(); return [el.scrollLeft, Math.max(0, Math.min(el.scrollWidth - el.clientWidth, T)), r.top + r.height / 2]; }, [sel, toLeft]);
      const N = frames(dur), W = D.viewport.width;
      for (let i = 1; i <= N; i++) { const t = ease(i / N); await p.evaluate(([sel, v]) => { document.querySelector(sel).scrollLeft = v; }, [sel, a + (b2 - a) * t]);
        if (D.touch) { const ph = (i / N); st.touch = { x: W * (b2 > a ? .82 - .55 * ease(Math.min(1, ph / .85)) : .2 + .55 * ease(Math.min(1, ph / .85))), y: ry, a: ph < .85 ? 1 : Math.max(0, 1 - (ph - .85) / .15), p: 1 }; }
        await snap(); }
      st.touch = null;
    };
    const tap = async (tgt, opt = {}) => {
      const [x, y] = await pos(tgt);
      if (!D.touch) { await moveTo([x, y], opt.move ?? .75, opt.curve ?? 1); }
      else { st.x = x; st.y = y; for (let i = 1; i <= frames(.18); i++) { st.touch = { x, y, a: i / frames(.18), p: 1 }; await snap(); } }
      if (opt.zoom) st.zoom = { s: opt.zoom, x, y };
      meta.events.push({ type: 'click', f: n, x, y });
      st.down = true; if (D.touch) st.touch = { x, y, a: 1, p: .82 };
      for (let i = 0; i < frames(.08); i++) await snap();
      if (D.touch) await p.touchscreen.tap(x, y); else { await p.mouse.down(); await p.mouse.up(); }
      st.down = false;
      for (let i = 1; i <= frames(.3); i++) { if (D.touch) st.touch = { x, y, a: 1 - i / frames(.3), p: 1 + .25 * i / frames(.3) }; await snap(); }
      st.touch = null;
    };
    const range = async (sel, from, to, dur) => {
      const N = frames(dur);
      for (let i = 0; i <= N; i++) {
        const v = from + (to - from) * ease(i / N);
        const [x, y] = await p.evaluate(([sel, v]) => { const r = document.querySelector(sel); r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); const b = r.getBoundingClientRect(); return [b.left + b.width * v / 100, b.top + b.height / 2]; }, [sel, v]);
        st.x = x; st.y = y; st.down = !D.touch; if (D.touch) st.touch = { x, y, a: 1, p: .9 };
        if (!D.touch) await p.mouse.move(x, y);
        await snap();
      }
      st.down = false; st.touch = null;
    };
    for (const a of sc.plan) {
      if (a.caption !== undefined && !a.t) { st.caption = a.caption; continue; }
      if (a.zoom !== undefined && !a.t) { const [x, y] = a.at ? await pos(a.at) : [null, null]; st.zoom = { s: a.zoom, x, y }; continue; }
      switch (a.t) {
        case 'wait': for (let i = 0; i < frames(a.dur); i++) await snap(); break;
        case 'move': await moveTo(a.to, a.dur || .8, a.curve ?? 1); break;
        case 'scroll': await scrollTo(a.to, a.dur || 1.2, a.x); break;
        case 'hscroll': await hscroll(a.el, a.to, a.dur || 1); break;
        case 'tap': await tap(a.to, a); break;
        case 'range': await range(a.el, a.from, a.to, a.dur); break;
        case 'key': await p.keyboard.press(a.key); break;
        case 'eval': await p.evaluate(a.fn); break;
      }
    }
    meta.scenes[meta.scenes.length - 1].f1 = n;
    await ctx.close();
    console.log(name, sc.name, 'bis Bild', n);
  }
  await b.close();
  fs.writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify(meta));
  console.log(name, 'fertig:', n, 'Bilder =', (n / FPS).toFixed(1), 's');
}

// ───────── Drehbuch ─────────
const plans = {
  desktop: [
    { name: 'start', url: 'index.html', cursor: [1180, 760], plan: [
      { caption: 'Websites, die auffallen' },
      { t: 'wait', dur: .9 },
      { t: 'move', to: ['.hero-cta .btn', .5, .5], dur: 1.1 },
      { t: 'wait', dur: .5 },
      { t: 'move', to: ['.hero-cta .btn-ghost', .5, .5], dur: .6 },
      { t: 'wait', dur: .3 },
      { caption: 'Projekte zum Durchscrollen' },
      { t: 'move', to: [1180, 640], dur: .6 },
      { t: 'scroll', to: '#pj@0@2', dur: 1.3 },
      { t: 'scroll', to: 'pj:3', dur: 2.6 },
      { t: 'wait', dur: .2 },
      { t: 'scroll', to: 'pj:1', dur: 1.5 },
      { t: 'wait', dur: .3 },
      { caption: 'Jedes Projekt im Detail' },
      { t: 'tap', to: '.pj-item.cur .pj-card', zoom: 1.32 },
      { t: 'wait', dur: 1.1 },
      { t: 'tap', to: '.pm-nav.next', move: .7 },
      { t: 'wait', dur: .9 },
      { t: 'tap', to: '.pm-nav.next', move: .3 },
      { t: 'wait', dur: .9 },
      { zoom: 1 },
      { t: 'tap', to: '.pm-close', move: .8 },
      { t: 'wait', dur: .4 },
      { caption: 'Vorher · Nachher' },
      { t: 'move', to: [1250, 700], dur: .5 },
      { t: 'scroll', to: '#bx@0@-40', dur: 1.6 },
      { t: 'wait', dur: 2.6 },
      { zoom: 1.18, at: '.bx-win' },
      { t: 'move', to: ['.ba-range', .26, .5], dur: .7 },
      { t: 'range', el: '.ba-range', from: 26, to: 78, dur: 1.4 },
      { t: 'wait', dur: .25 },
      { t: 'range', el: '.ba-range', from: 78, to: 26, dur: 1.2 },
      { zoom: 1 },
      { t: 'wait', dur: .5 },
    ] },
    { name: 'pakete', url: 'pakete.html', cursor: [1100, 520], before: p => p.evaluate(() => scrollTo(0, document.getElementById('pkTiles').getBoundingClientRect().top + scrollY - 110)), plan: [
      { caption: 'Pakete selbst zusammenstellen' },
      { t: 'wait', dur: .4 },
      { t: 'tap', to: '.pk-tile[data-b="handwerk"]', zoom: 1.12 },
      { t: 'wait', dur: .6 },
      { zoom: 1 },
      { t: 'move', to: [1050, 600], dur: .5 },
      { t: 'scroll', to: '.pk-x@0@-330', dur: 1.2 },
      { zoom: 1.25, at: '.pk-x' },
      { t: 'tap', to: '.pk-x[data-ei="0"]', move: .7 },
      { t: 'wait', dur: .5 },
      { t: 'tap', to: '.pk-x[data-ei="1"]', move: .6 },
      { t: 'wait', dur: .5 },
      { zoom: 1.25, at: '.pk-total' },
      { t: 'move', to: ['.pk-total', .4, .6], dur: .9 },
      { t: 'wait', dur: 1.2 },
      { zoom: 1 },
      { t: 'wait', dur: .4 },
    ] },
    { name: 'chat', url: 'index.html', cursor: [900, 620], before: p => p.evaluate(() => scrollTo(0, document.getElementById('pj').getBoundingClientRect().top + scrollY + 900)), plan: [
      { caption: 'Chat-Assistent – rund um die Uhr' },
      { t: 'wait', dur: .3 },
      { t: 'tap', to: '.bot-fab', move: .9 },
      { t: 'wait', dur: .9 },
      { zoom: 1.3, at: '.bot-panel' },
      { t: 'tap', to: '.bot-chips button[data-q="Was kostet eine Website?"]', move: .8 },
      { t: 'wait', dur: 2.8 },
      { zoom: 1 },
      { t: 'wait', dur: .6 },
    ] },
  ],
};
// Tablet & Handy: gleiche Geschichte, mit Antippen und Wischen
const touchPlan = (dev) => {
  const ph = dev === 'phone';
  return [
    { name: 'start', url: 'index.html', plan: [
      { caption: 'Websites, die auffallen' },
      { t: 'wait', dur: 1.4 },
      { caption: 'Projekte zum Durchwischen' },
      { t: 'scroll', to: '#pj@0@-6', dur: 1.3 },
      { t: 'wait', dur: .3 },
      { t: 'hscroll', el: '.pj-view', to: { child: '.pj-item', i: 1, pad: ph ? 16 : 28 }, dur: .9 },
      { t: 'wait', dur: .5 },
      { t: 'hscroll', el: '.pj-view', to: { child: '.pj-item', i: 2, pad: ph ? 16 : 28 }, dur: .9 },
      { t: 'wait', dur: .5 },
      { t: 'hscroll', el: '.pj-view', to: { child: '.pj-item', i: 1, pad: ph ? 16 : 28 }, dur: .8 },
      { t: 'wait', dur: .4 },
      { caption: 'Jedes Projekt im Detail' },
      { t: 'tap', to: ['.pj-item:nth-child(2) .pj-card', .5, .45], zoom: 1.12 },
      { t: 'wait', dur: 1.2 },
      { t: 'hscroll', el: '.pm-track', to: { child: '.pm-shot', i: 1 }, dur: .8 },
      { t: 'wait', dur: .8 },
      { zoom: 1 },
      { t: 'tap', to: '.pm-close' },
      { t: 'wait', dur: .4 },
      { caption: 'Vorher · Nachher' },
      { t: 'scroll', to: '#bx@0@-10', dur: 1.6 },
      { t: 'wait', dur: 2.6 },
      { t: 'range', el: '.ba-range', from: ph ? 10 : 26, to: 75, dur: 1.3 },
      { t: 'wait', dur: .2 },
      { t: 'range', el: '.ba-range', from: 75, to: ph ? 10 : 26, dur: 1.1 },
      { t: 'wait', dur: .5 },
    ] },
    { name: 'pakete', url: 'pakete.html', before: p => p.evaluate(() => scrollTo(0, document.getElementById('pkTiles').getBoundingClientRect().top + scrollY - 90)), plan: [
      { caption: 'Pakete selbst zusammenstellen' },
      { t: 'wait', dur: .4 },
      { t: 'tap', to: '.pk-tile[data-b="handwerk"]' },
      { t: 'wait', dur: .6 },
      { t: 'scroll', to: '.pk-x@0@-' + (ph ? 260 : 380), dur: 1.3 },
      { t: 'tap', to: '.pk-x[data-ei="0"]', zoom: 1.1 },
      { t: 'wait', dur: .5 },
      { t: 'tap', to: '.pk-x[data-ei="1"]' },
      { t: 'wait', dur: 1.3 },
      { zoom: 1 },
      { t: 'wait', dur: .3 },
    ] },
    { name: 'chat', url: 'index.html', before: p => p.evaluate(() => scrollTo(0, 420)), plan: [
      { caption: 'Chat-Assistent – rund um die Uhr' },
      { t: 'wait', dur: .3 },
      { t: 'tap', to: '.bot-fab' },
      { t: 'wait', dur: .9 },
      ...(ph ? [] : [{ zoom: 1.45, at: '.bot-panel' }]),
      { t: 'tap', to: '.bot-chips button[data-q="Was kostet eine Website?"]' },
      { t: 'wait', dur: 3 },
      { zoom: 1 },
    ] },
  ];
};
plans.tablet = touchPlan('tablet');
// Für Reels: Fahrt durch die LINDENHOF-Seite (Foto-Geschichte) auf dem Handy
plans['phone-lh'] = [{ name: 'lh', url: 'projekte/lindenhof/', plan: [
  { t: 'wait', dur: .6 },
  { t: 'scroll', to: '+2600', dur: 4.6 },
  { t: 'wait', dur: .4 },
] }];
plans.phone = touchPlan('phone');

const which = process.argv[2] || 'desktop';
record(which, plans[which]).catch(e => { console.error(e); process.exit(1); });
