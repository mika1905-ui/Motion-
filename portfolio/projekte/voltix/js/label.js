// VOLTIX (fiktive Marke, Konzept Scrollwerk) – Etikett komplett als Vektorgrafik gezeichnet (beliebige Auflösung).
// Koordinaten: x in Einheiten der Etikett-Höhe H relativ zur Front-Mitte (x = 0 zeigt zur Kamera);
// y in Einheiten von H ab der Oberkante des bedruckten Körpers.

export const CAN = { r: 0.47, bodyH: 2.33 };
export const ASPECT = (2 * Math.PI * CAN.r) / CAN.bodyH; // label width / height
const HALF = ASPECT / 2;

const FONT = 'Jost, "Futura", "Century Gothic", Arial, sans-serif';
export const BRAND = 'VOLTIX';

// c1/c2 = Dosenfarbe (oben/unten), accent = Blitz-Streifen, ink = Schrift
export const FLAVORS = [
  { id: 'original', name: 'VOLTIX Original', short: 'Original', sub: 'Der Klassiker', flavour: 'CLASSIC ENERGY',
    c1: '#232c66', c2: '#0e1333', accent: '#e4ff3a', ink: '#ffffff', glow: '#5d6bff', liquid: '#ecf04a', ui: '#e4ff3a',
    desc: 'Der Klassiker: Koffein, Taurin und B-Vitamine – spritzig, wach, verlässlich.', price: 1.69, sugar: '11 g' },
  { id: 'zero', zero: true, name: 'VOLTIX Zero', short: 'Zero', sub: 'Zero Zucker · Zero Kalorien', flavour: 'ZERO SUGAR',
    c1: '#2a2d34', c2: '#0b0c0f', accent: '#6ef3ff', ink: '#ffffff', glow: '#3fd8ff', liquid: '#dff8ff', ui: '#6ef3ff',
    desc: 'Volle Ladung ohne Zucker und ohne Kalorien. Gleiche 80 mg Koffein pro Dose.', price: 1.69, sugar: '0 g' },
  { id: 'orange', name: 'VOLTIX Mango Rush', short: 'Mango Rush', sub: 'Mango-Maracuja', flavour: 'MANGO · MARACUJA',
    c1: '#ffa31f', c2: '#ef560c', accent: '#fff3c4', ink: '#ffffff', glow: '#ff8a1f', liquid: '#ffa21c', ui: '#ffa63a',
    desc: 'Reife Mango trifft Maracuja – tropisch, saftig, mit vollem Effekt.', price: 1.69, sugar: '≈ 11 g' },
  { id: 'purple', name: 'VOLTIX Açai Night', short: 'Açai Night', sub: 'Açai-Brombeere', flavour: 'AÇAI · BROMBEERE',
    c1: '#7b34d8', c2: '#3a0f80', accent: '#ff86dc', ink: '#ffffff', glow: '#9b4dff', liquid: '#8f3ad6', ui: '#c08cff',
    desc: 'Dunkle Açai und Brombeere – tief, fruchtig und ein bisschen geheimnisvoll.', price: 1.69, sugar: '≈ 11 g' },
  { id: 'yellow', name: 'VOLTIX Citrus Spark', short: 'Citrus Spark', sub: 'Zitrone-Limette', flavour: 'ZITRONE · LIMETTE',
    c1: '#ffe443', c2: '#f3b300', accent: '#1b2350', ink: '#1b2350', glow: '#ffd62e', liquid: '#ffe03a', ui: '#ffd84a',
    desc: 'Zitrone und Limette – sauer, frisch und hellwach.', price: 1.69, sugar: '≈ 11 g' },
  { id: 'blue', name: 'VOLTIX Blue Surge', short: 'Blue Surge', sub: 'Heidelbeere', flavour: 'HEIDELBEERE',
    c1: '#2f80ff', c2: '#123cc0', accent: '#a6f3ff', ink: '#ffffff', glow: '#4b8bff', liquid: '#4a6cff', ui: '#8fb2ff',
    desc: 'Saftige Heidelbeere mit kühlem Finish. Beerig und belebend.', price: 1.69, sugar: '≈ 11 g' },
  { id: 'green', name: 'VOLTIX Kiwi Volt', short: 'Kiwi Volt', sub: 'Kiwi-Apfel', flavour: 'KIWI · APFEL',
    c1: '#a3e655', c2: '#3aa82a', accent: '#0f2f17', ink: '#0f2f17', glow: '#9be33a', liquid: '#9bdc2a', ui: '#b3ea64',
    desc: 'Grüne Kiwi und knackiger Apfel. Frisch, leicht säuerlich, richtig wach.', price: 1.69, sugar: '≈ 11 g' },
  { id: 'ruby', name: 'VOLTIX Ruby Pulse', short: 'Ruby Pulse', sub: 'Pink Grapefruit', flavour: 'PINK GRAPEFRUIT',
    c1: '#ff5390', c2: '#c40f50', accent: '#ffe24d', ink: '#ffffff', glow: '#ff2d6b', liquid: '#ff3d70', ui: '#ff6f98',
    desc: 'Pinke Grapefruit – fruchtig-herb, leuchtend und unverwechselbar.', price: 1.69, sugar: '≈ 11 g' },
  { id: 'summer', name: 'VOLTIX Coco Chill', short: 'Coco Chill', sub: 'Kokos-Blaubeere', flavour: 'KOKOS · BLAUBEERE',
    c1: '#f7f8fa', c2: '#dde3ea', accent: '#2f80ff', ink: '#1b2350', glow: '#7fb4ff', liquid: '#cfe2ff', ui: '#9cc4ff', pearl: true,
    desc: 'Cremige Kokosnuss trifft Blaubeere. Die limitierte Sommer-Sorte.', price: 1.69, sugar: '≈ 11 g' },
];

let assetsReady = null;
export function loadLabelAssets() { return assetsReady || (assetsReady = loadAll()); }
async function loadAll() {
  const fonts = Promise.all(['700 50px Jost', '800 50px Jost', '500 50px Jost', 'italic 800 50px Jost', 'italic 500 50px Jost', '400 50px Jost']
    .map(f => document.fonts.load(f).catch(() => {})));
  await Promise.race([fonts, new Promise(r => setTimeout(r, 6000))]);
}

/* ---------- helpers ---------- */
function mix(a, b, t) {
  const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

// draw fn(ctx) at x-offsets 0 and ±W so artwork near the seam wraps cleanly
function wrap(ctx, W, fn) { for (const o of [-W, 0, W]) { ctx.save(); ctx.translate(o, 0); fn(); ctx.restore(); } }

function spaced(ctx, text, cx, y, size, weight, width) {
  // even letter spacing so the word spans exactly `width`
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = 'left';
  const ch = [...text], ws = ch.map(c => ctx.measureText(c).width);
  const gap = (width - ws.reduce((a, b) => a + b, 0)) / (ch.length - 1 || 1);
  let x = cx - width / 2;
  ch.forEach((c, i) => { ctx.fillText(c, x, y); x += ws[i] + gap; });
}

function silverFill(ctx, x0, x1, y0, y1, hi = '#eef0f3', lo = '#c3c8cf') {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, hi); g.addColorStop(0.5, mix(hi, lo, 0.45)); g.addColorStop(1, lo);
  return g;
}

function grain(ctx, W, H, alpha = 0.035) {
  // fine vertical brushed lines – looks like printed aluminium up close
  ctx.save();
  ctx.globalAlpha = alpha;
  let s = 11;
  for (let x = 0; x < W; x += 2) {
    s = (s * 9301 + 49297) % 233280;
    ctx.fillStyle = s % 2 ? '#ffffff' : '#000000';
    ctx.fillRect(x, 0, 1, H);
  }
  ctx.restore();
}

function backPanels(ctx, W, H, X, f, dark) {
  const ink = dark ? '#1b2440' : '#ffffff';
  // left back: warning + ingredients
  const px = X(-0.6), py = 0.2 * H, pw = 0.215 * H;
  ctx.save();
  ctx.fillStyle = dark ? 'rgba(255,255,255,.92)' : 'rgba(255,255,255,.14)';
  roundRect(ctx, px - 0.012 * H, py - 0.03 * H, pw + 0.024 * H, 0.47 * H, 0.012 * H); ctx.fill();
  ctx.fillStyle = ink;
  ctx.textAlign = 'left';
  ctx.font = `700 ${0.022 * H}px ${FONT}`;
  ctx.fillText('ZUTATEN', px, py);
  ctx.font = `400 ${0.0145 * H}px ${FONT}`;
  const lines = [f.zero ? 'Wasser, Säuerungsmittel Citronensäure,' : 'Wasser, Saccharose, Glucose,',
    f.zero ? 'Kohlensäure, Säureregulator Natrium-' : 'Säuerungsmittel Citronensäure,',
    f.zero ? 'citrate, Taurin, Süßungsmittel' : 'Kohlensäure, Säureregulatoren,',
    f.zero ? '(Acesulfam K, Sucralose), Koffein,' : 'Taurin, Koffein, Vitamine',
    f.zero ? 'Vitamine (Niacin, B5, B6, B12),' : '(Niacin, Pantothensäure, B6, B12),',
    'Aromen' + (f.zero ? '' : ' (' + f.sub + ')') + ', Farbstoffe.', '',
    'Erhöhter Koffeingehalt.', 'Für Kinder und schwangere oder', 'stillende Frauen nicht empfohlen', '(32 mg/100 ml).', '',
    'VOLTIX ist eine fiktive Marke.', 'Konzept von Scrollwerk –', 'kein echtes Produkt.'];
  lines.forEach((l, i) => ctx.fillText(l, px, py + 0.04 * H + i * 0.0235 * H));
  ctx.restore();

  // right back: barcode + volume
  const qx = X(0.42), qy = 0.24 * H;
  ctx.save();
  ctx.fillStyle = dark ? 'rgba(255,255,255,.92)' : 'rgba(255,255,255,.14)';
  roundRect(ctx, qx - 0.015 * H, qy - 0.015 * H, 0.2 * H, 0.33 * H, 0.012 * H); ctx.fill();
  ctx.fillStyle = '#ffffff';
  roundRect(ctx, qx, qy, 0.15 * H, 0.09 * H, 0.008 * H); ctx.fill();
  ctx.fillStyle = '#000';
  let s = 5, x = qx + 0.012 * H;
  while (x < qx + 0.138 * H) {
    s = (s * 9301 + 49297) % 233280;
    const w = (1 + (s % 4)) * 0.0011 * H;
    ctx.fillRect(x, qy + 0.01 * H, w, 0.06 * H);
    x += w + (1 + (s % 3)) * 0.001 * H;
  }
  ctx.font = `500 ${0.011 * H}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('4 260000 000000', qx + 0.075 * H, qy + 0.083 * H);
  ctx.fillStyle = ink;
  ctx.textAlign = 'left';
  ctx.font = `700 ${0.05 * H}px ${FONT}`;
  ctx.fillText('250 ml', qx, qy + 0.17 * H);
  ctx.font = `400 ${0.0145 * H}px ${FONT}`;
  ['Am besten eiskalt genießen.', 'Kohlensäurehaltig.', '', 'Pfand 0,25 €'].forEach((l, i) => ctx.fillText(l, qx, qy + 0.215 * H + i * 0.024 * H));
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

/* ---------- VOLTIX-Design ---------- */
// Blitz-Streifen: Zickzack-Band, das diagonal über die Front läuft und hinten ausläuft
function boltPath(X, H, ox, w) {
  const p = new Path2D();
  const pts = [[-0.31, -0.02], [0.07, 0.37], [-0.07, 0.43], [0.31, 1.02]];
  const off = (x, y, d) => [X(x + ox + d), y * H];
  // obere Kante
  p.moveTo(...off(pts[0][0], pts[0][1], 0));
  for (let k = 1; k < pts.length; k++) p.lineTo(...off(pts[k][0], pts[k][1], 0));
  // untere Kante (versetzt um Bandbreite)
  for (let k = pts.length - 1; k >= 0; k--) p.lineTo(...off(pts[k][0], pts[k][1], w));
  p.closePath();
  return p;
}

function emblem(ctx, cx, cy, r, ring, fill) {
  // Kreis mit stilisiertem Blitz
  ctx.save();
  ctx.lineWidth = r * 0.14; ctx.strokeStyle = ring;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = fill;
  ctx.beginPath();
  const b = [[0.18, -0.78], [-0.42, 0.1], [-0.04, 0.1], [-0.2, 0.8], [0.44, -0.12], [0.04, -0.12], [0.22, -0.78]];
  b.forEach(([x, y], i) => (i ? ctx.lineTo(cx + x * r, cy + y * r) : ctx.moveTo(cx + x * r, cy + y * r)));
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawVoltix(ctx, W, H, f) {
  const X = x => W / 2 + x * H;
  // Grundfarbe
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, f.c1); g.addColorStop(1, f.c2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // weiche vertikale Lichtbahnen
  const lg = ctx.createLinearGradient(0, 0, W, 0);
  for (let i = 0; i <= 10; i++) lg.addColorStop(i / 10, i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)');
  ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);

  // feine Diagonal-Linien rundum (Bewegung)
  ctx.save();
  ctx.globalAlpha = f.pearl ? 0.07 : 0.09;
  ctx.strokeStyle = f.ink; ctx.lineWidth = 0.0035 * H;
  for (let x = -H; x < W + H; x += 0.045 * H) { ctx.beginPath(); ctx.moveTo(x, H); ctx.lineTo(x + 0.55 * H, 0); ctx.stroke(); }
  ctx.restore();

  // Blitz-Band: blankes Aluminium als Kante, Akzentfarbe innen
  wrap(ctx, W, () => {
    ctx.fillStyle = silverFill(ctx, 0, W, 0, H, '#f4f6f8', '#b9c0c9');
    ctx.fill(boltPath(X, H, -0.01, 0.112));
    ctx.fillStyle = f.accent;
    ctx.fill(boltPath(X, H, 0.009, 0.074));
    // zweites, schmales Band auf der Rückseite
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = silverFill(ctx, 0, W, 0, H, '#eef0f3', '#c3c8cf');
    ctx.fill(boltPath(X, H, HALF - 0.05, 0.05));
    ctx.globalAlpha = 1;
  });
  grain(ctx, W, H, 0.025);

  // Emblem oben
  emblem(ctx, X(-0.012), 0.135 * H, 0.046 * H, f.ink, f.accent);

  // Schriftzug VOLTIX – fett, kursiv (geschert), mit Kontur für Tiefe
  ctx.save();
  ctx.translate(X(0.005), 0.53 * H);
  ctx.transform(1, 0, -0.2, 1, 0, 0);
  ctx.font = `800 ${0.16 * H}px ${FONT}`;
  ctx.textAlign = 'center';
  const ww = ctx.measureText(BRAND).width;
  ctx.scale(0.41 * H / ww, 1);
  ctx.lineJoin = 'round';
  ctx.lineWidth = 0.012 * H;
  ctx.strokeStyle = f.pearl ? 'rgba(27,35,80,.18)' : 'rgba(0,0,0,.28)';
  ctx.strokeText(BRAND, 0.006 * H, 0.008 * H);
  ctx.fillStyle = f.ink;
  ctx.fillText(BRAND, 0, 0);
  ctx.restore();

  // ENERGY / ZERO
  ctx.fillStyle = f.ink;
  spaced(ctx, f.zero ? 'ZERO' : 'ENERGY', X(0.004), 0.6 * H, 0.036 * H, 600, f.zero ? 0.17 * H : 0.25 * H);

  // Sorten-Plakette
  ctx.font = `700 ${0.026 * H}px ${FONT}`;
  const t = f.flavour, tw = ctx.measureText(t).width + 0.05 * H;
  ctx.fillStyle = f.accent;
  roundRect(ctx, X(0) - tw / 2, 0.66 * H, tw, 0.045 * H, 0.0225 * H); ctx.fill();
  ctx.fillStyle = f.pearl || f.accent === '#1b2350' || f.accent === '#0f2f17' ? '#ffffff' : (f.zero ? '#0b0c0f' : f.c2);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(t, X(0), 0.6835 * H);
  ctx.textBaseline = 'alphabetic';

  // Claim + Füllmenge
  ctx.fillStyle = f.ink;
  ctx.globalAlpha = 0.92;
  ctx.font = `italic 500 ${0.026 * H}px ${FONT}`;
  ctx.fillText('Volle Ladung. Null Pause.', X(0), 0.86 * H);
  ctx.font = `700 ${0.024 * H}px ${FONT}`;
  ctx.fillText('250 ml · 80 mg Koffein', X(0), 0.905 * H);
  ctx.globalAlpha = 1;

  backPanels(ctx, W, H, X, f, !!f.pearl || f.ink !== '#ffffff');
}

/** Full wrap-around label. width = texture width in px. */
export function drawLabel(f, width = 2048) {
  const W = width, H = Math.round(width / ASPECT);
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  drawVoltix(ctx, W, H, f);
  return c;
}

/** Metal/roughness map derived from the artwork: unsaturated light areas = bare aluminium. */
export function drawMaterialMap(label, f) {
  const w = Math.min(label.width, 2048), h = Math.round(w / ASPECT);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.filter = 'blur(1.2px)';           // no speckles where photo highlights touch the thresholds
  ctx.drawImage(label, 0, 0, w, h);
  ctx.filter = 'none';
  const d = ctx.getImageData(0, 0, w, h), p = d.data;
  const paintWhite = !!f.pearl;
  for (let i = 0; i < p.length; i += 4) {
    const r = p[i], g = p[i + 1], b = p[i + 2];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx ? (mx - mn) / mx : 0, lum = (r + g + b) / 765;
    let metal = Math.max(0, 1 - sat / 0.14) * Math.min(1, Math.max(0, (lum - 0.5) / 0.2));
    if (lum > 0.965 || (paintWhite && lum > 0.86)) metal = 0;   // white ink / pearl-white paint
    const m = 0.2 + 0.68 * metal;              // printed colours keep a slight metallic sheen
    const rough = 0.34 - 0.08 * metal;   // satin aluminium, not a mirror
    p[i] = 255; p[i + 1] = Math.round(rough * 255); p[i + 2] = Math.round(m * 255); p[i + 3] = 255;
  }
  ctx.putImageData(d, 0, 0);
  return c;
}
