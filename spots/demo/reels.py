"""Scrollwerk – Reels/TikToks (9:16, 60 fps, 120 BPM): Hook in Sekunde 0, Drop, Schnitte auf den Beat, Pop-Texte, CTA.
Aufruf: python3 reels.py 1|2|3 [vorschau-sekunden …]   → out/reel-N-video.mp4 + out/reel-N-timing.json (für reels_music.py)"""
import os, sys, json, math, subprocess
import numpy as np, cv2
cv2.setNumThreads(0)
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
IMG = os.path.join(ROOT, 'portfolio', 'img'); FONTS = os.path.join(ROOT, 'spots', 'fonts'); BRAND = os.path.join(ROOT, 'portfolio', 'brand')
OW, OH, FPS, BEAT = 1080, 1920, 60, .5
INK = np.array([14, 14, 22], np.float32)
REEL = sys.argv[1] if len(sys.argv) > 1 else '1'
def F(w, s): return ImageFont.truetype(os.path.join(FONTS, {'black': 'Inter-Black.ttf', 'bold': 'Inter-Bold.ttf', 'semi': 'Inter-SemiBold.ttf'}[w]), int(s))
def ease(t): t = min(1, max(0, t)); return t * t * (3 - 2 * t)
def eout(t): t = min(1, max(0, t)); return 1 - (1 - t) ** 3

def grad(w, h):
    t = np.linspace(0, 1, w)[None, :, None] * np.ones((h, 1, 1))
    c1, c2, c3 = np.array([106, 59, 255.]), np.array([255, 61, 139.]), np.array([255, 107, 44.])
    return np.where(t < .55, c1 + (c2 - c1) * (t / .55), c2 + (c3 - c2) * ((t - .55) / .45)).astype(np.uint8)

# ───────── Quellen ─────────
_cache = {}
def still(path):
    if path not in _cache: _cache[path] = cv2.imread(path)[..., ::-1].astype(np.float32)
    return _cache[path]
def frame(dev, i):
    p = os.path.join(HERE, 'frames', dev, f'{int(i):05d}.jpg')
    return cv2.imread(p)[..., ::-1].astype(np.float32)
def nframes(dev): return len([f for f in os.listdir(os.path.join(HERE, 'frames', dev)) if f.endswith('.jpg')])

def fullbleed(src, zoom=1.0, oy=0.0, ox=.5, cy=.42):
    """Handy-Bildschirm randlos auf 9:16 (Breite füllen), zoom um den Bildpunkt (ox, cy), oy = vertikaler Ausschnitt 0..1"""
    h, w = src.shape[:2]; s = OW / w * zoom
    ch = OH / s                                    # sichtbare Höhe in Quellpixeln
    y0 = (h - ch) * oy if ch < h else (h - ch) / 2
    M = np.float32([[s, 0, -(w * ox - OW / s / 2) * s], [0, s, -y0 * s]])
    M[0, 2] = -(w * ox * s - OW / 2)
    return cv2.warpAffine(src, M, (OW, OH), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REFLECT)

T_NOW = 0.0
BG = None
def bg():
    """Markenverlauf, der sich langsam und weich bewegt"""
    global BG
    if BG is None:
        W2, H2 = int(OW * 1.5), int(OH * 1.5)
        im = Image.new('RGB', (W2, H2), tuple(int(v) for v in INK)); g = Image.new('RGBA', (W2, H2), (0, 0, 0, 0)); d = ImageDraw.Draw(g)
        d.ellipse((W2 * .35, H2 * .02, W2 * 1.05, H2 * .5), fill=(106, 59, 255, 170)); d.ellipse((-W2 * .1, H2 * .55, W2 * .6, H2 * 1.05), fill=(255, 61, 139, 115))
        d.ellipse((W2 * .55, H2 * .62, W2 * 1.1, H2 * 1.0), fill=(255, 107, 44, 60))
        g = g.filter(ImageFilter.GaussianBlur(190)); im.paste(g, (0, 0), g); BG = np.asarray(im).astype(np.float32)
    t = T_NOW; H2, W2 = BG.shape[:2]
    dx = math.sin(t * .31) * 70; dy = math.cos(t * .23) * 110; sc = 1 + .025 * math.sin(t * .17)
    M = np.float32([[sc, 0, -(W2 * sc - OW) / 2 + dx], [0, sc, -(H2 * sc - OH) / 2 + dy]])
    return cv2.warpAffine(BG, M, (OW, OH), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)

SCR_MASK = {}
FLOAT_BASE = 1400
def place(img, rgba, cx, cy, scale=1.0, alpha=1.0):
    """RGBA-Sprite mit Sub-Pixel-Genauigkeit einsetzen (kein Zittern)"""
    if alpha <= 0.002: return
    h, w = rgba.shape[:2]; W, H = w * scale, h * scale
    x0, y0 = cx - W / 2, cy - H / 2; ix, iy = math.floor(x0), math.floor(y0); fx, fy = x0 - ix, y0 - iy
    ow, oh = int(math.ceil(W + fx)) + 1, int(math.ceil(H + fy)) + 1
    spr = cv2.warpAffine(rgba, np.float32([[scale, 0, fx], [0, scale, fy]]), (ow, oh), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
    a0, b0 = max(0, iy), max(0, ix); a1, b1 = min(OH, iy + oh), min(OW, ix + ow)
    if a1 <= a0 or b1 <= b0: return
    L = spr[a0 - iy:a1 - iy, b0 - ix:b1 - ix]; A = L[..., 3:4] / 255 * alpha
    img[a0:a1, b0:b1] = img[a0:a1, b0:b1] * (1 - A) + L[..., :3] * A

FL = {}
def floating(img, src, cx, cy, h, tilt=0.0, shadow=True, radius=52, drift=True):
    """Handy-Bildschirm schwebend: feste Grundgröße, Skalierung und Position stufenlos (Sub-Pixel), sanftes Schweben"""
    base = FLOAT_BASE; sc = h / base
    sh, sw = src.shape[:2]; w = int(round(sw * base / sh)); bz = 14
    if (w, radius) not in FL:
        W, H = w + 2 * bz, base + 2 * bz; P = 90
        fm = Image.new('L', (W, H), 0); ImageDraw.Draw(fm).rounded_rectangle((0, 0, W - 1, H - 1), radius + bz, fill=255)
        sm = Image.new('L', (w, base), 0); ImageDraw.Draw(sm).rounded_rectangle((0, 0, w - 1, base - 1), radius, fill=255)
        shd = Image.new('L', (W + 2 * P, H + 2 * P), 0); ImageDraw.Draw(shd).rounded_rectangle((P + 10, P + 40, P + W - 10, P + H + 20), radius + bz, fill=150)
        shd = np.asarray(shd.filter(ImageFilter.GaussianBlur(40))).astype(np.float32)
        FL[(w, radius)] = (np.asarray(fm).astype(np.float32)[..., None], np.asarray(sm).astype(np.float32)[..., None] / 255, np.dstack([np.zeros(shd.shape + (3,), np.float32), shd[..., None]]))
    fm, sm, shd = FL[(w, radius)]
    scr = cv2.resize(src, (w, base), interpolation=cv2.INTER_AREA)
    rgb = np.full((base + 2 * bz, w + 2 * bz, 3), 10, np.float32); rgb[bz:bz + base, bz:bz + w] = rgb[bz:bz + base, bz:bz + w] * (1 - sm) + scr * sm
    spr = np.dstack([rgb, fm])
    if drift: cy = cy + 9 * math.sin(T_NOW * 1.15); cx = cx + 3 * math.sin(T_NOW * .7)
    if shadow: place(img, shd, cx, cy + 6, sc, 1.0)
    place(img, spr, cx, cy, sc, 1.0)
    return img

# ───────── Texte ─────────
TCACHE = {}
def text_sprite(txt, size=104, style='white', maxw=940):
    key = (txt, size, style)
    if key in TCACHE: return TCACHE[key]
    f = F('black', size)
    while f.getlength(txt) > maxw and size > 40: size -= 4; f = F('black', size)
    tw = int(f.getlength(txt)); asc, desc = f.getmetrics(); th = asc + desc
    pad = 40
    if style == 'box':   # Wort auf Markenverlauf-Kasten
        bw, bh = tw + 56, th + 24
        im = Image.new('RGBA', (bw + 2 * pad, bh + 2 * pad), (0, 0, 0, 0))
        sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle((pad, pad + 14, pad + bw, pad + bh + 14), 22, fill=(0, 0, 0, 140)); im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(16)))
        g = Image.fromarray(grad(bw, bh)).convert('RGBA'); m = Image.new('L', (bw, bh), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, bw - 1, bh - 1), 22, fill=255); g.putalpha(m)
        im.alpha_composite(g, (pad, pad)); ImageDraw.Draw(im).text((pad + 28, pad + 10), txt, font=f, fill=(255, 255, 255, 255))
    elif style == 'ink':  # dunkle Schrift auf weißem Kasten
        bw, bh = tw + 56, th + 24
        im = Image.new('RGBA', (bw + 2 * pad, bh + 2 * pad), (0, 0, 0, 0))
        sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle((pad, pad + 14, pad + bw, pad + bh + 14), 22, fill=(0, 0, 0, 120)); im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(16)))
        d = ImageDraw.Draw(im); d.rounded_rectangle((pad, pad, pad + bw, pad + bh), 22, fill=(255, 255, 255, 255)); d.text((pad + 28, pad + 10), txt, font=f, fill=(14, 14, 22, 255))
    else:                 # weiße Schrift mit kräftiger Kontur (TikTok-Stil)
        sw = max(6, size // 11)
        im = Image.new('RGBA', (tw + 2 * pad, th + 2 * pad), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).text((pad, pad + 10), txt, font=f, fill=(0, 0, 0, 170), stroke_width=sw, stroke_fill=(0, 0, 0, 170)); im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10)))
        d.text((pad, pad), txt, font=f, fill=(255, 255, 255, 255), stroke_width=sw, stroke_fill=(14, 14, 22, 255))
    TCACHE[key] = np.asarray(im).astype(np.float32); return TCACHE[key]

def blend(img, spr, cx, cy, alpha=1.0, scale=1.0, rot=0.0):
    """Text/Element einblenden: stufenlos (Sub-Pixel); beim Einblenden gleitet es weich von unten herein"""
    if alpha <= 0: return
    dy = max(0.0, 1 - scale) / .06 * 46 if scale < 1 else 0.0
    if abs(rot) > .05:
        h, w = spr.shape[:2]; M = cv2.getRotationMatrix2D((w / 2, h / 2), rot, 1.0); nw, nh = int(w * 1.15), int(h * 1.6)
        M[0, 2] += (nw - w) / 2; M[1, 2] += (nh - h) / 2; spr = cv2.warpAffine(spr, M, (nw, nh), flags=cv2.INTER_LINEAR)
    place(img, spr, cx, cy + dy, min(1.0, scale), alpha)

def pop(t, t0, t1=None, out=.25):
    """Weiches Einblenden: Deckkraft + leichtes Hochgleiten (über die Skalierung kodiert, kein Überschwingen)"""
    if t < t0: return 0, .94
    u = min(1, (t - t0) / .5); e = 1 - (1 - u) ** 4
    a = min(1, u / .55); a = a * a * (3 - 2 * a); sc = .94 + .06 * e
    if t1 is not None and t > t1 - out: v = max(0, (t1 - t) / out); a *= v * v * (3 - 2 * v)
    return a, sc

def card(lines, w=880):
    """Weiße Zahlen-Karte: [(label, alt, neu)]"""
    key = ('card', tuple(lines))
    if key in TCACHE: return TCACHE[key]
    label, old, new = lines; h = 190; pad = 30
    im = Image.new('RGBA', (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle((pad, pad + 16, pad + w, pad + h + 16), 34, fill=(0, 0, 0, 120)); im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(18)))
    d = ImageDraw.Draw(im); d.rounded_rectangle((pad, pad, pad + w, pad + h), 34, fill=(255, 255, 255, 250))
    d.text((pad + 40, pad + 28), label.upper(), font=F('bold', 30), fill=(93, 94, 102, 255))
    fo = F('bold', 54); d.text((pad + 40, pad + 92), old, font=fo, fill=(224, 38, 59, 255))
    ow = fo.getlength(old); d.line([(pad + 36, pad + 125), (pad + 44 + ow, pad + 125)], fill=(224, 38, 59, 255), width=6)
    d.text((pad + 60 + ow, pad + 88), '→', font=F('black', 60), fill=(14, 14, 22, 255))
    fn = F('black', 70); nx = pad + 140 + ow
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).text((nx, pad + 76), new, font=fn, fill=255)
    g = Image.fromarray(grad(im.width, im.height)).convert('RGBA'); g.putalpha(m); im.alpha_composite(g)
    TCACHE[key] = np.asarray(im).astype(np.float32); return TCACHE[key]

LOGO = None
def logo(w):
    global LOGO
    if LOGO is None: l = Image.open(os.path.join(BRAND, 'scrollwerk-logo-hell.png')).convert('RGBA'); LOGO = l.crop(l.getbbox())
    key = ('logo', w)
    if key not in TCACHE: TCACHE[key] = np.asarray(LOGO.resize((w, int(w * LOGO.height / LOGO.width)), Image.LANCZOS)).astype(np.float32)
    return TCACHE[key]

def whip(a, b, u, direction=1):
    """Weicher Schiebe-Übergang: b gleitet herein, a weicht zurück; leichte Bewegungsunschärfe nur bei hoher Geschwindigkeit"""
    e = u * u * u * (u * (6 * u - 15) + 10) if 0 < u < 1 else (0 if u <= 0 else 1)   # smootherstep
    v = math.sin(math.pi * min(1, max(0, u)))
    xa = -e * OW * .3 * direction; xb = (1 - e) * OW * direction
    A = cv2.warpAffine(a, np.float32([[1 - .04 * e, 0, xa + OW * .02 * e], [0, 1 - .04 * e, OH * .02 * e]]), (OW, OH), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) * (1 - .45 * e)
    B = cv2.warpAffine(b, np.float32([[1, 0, xb], [0, 1, 0]]), (OW, OH), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
    k = 1 + 2 * int(14 * v)
    if k > 1: B = cv2.blur(B, (k, 1))
    edge = int(round(xb)) if direction > 0 else OW + int(round(xb))
    mask = np.zeros((1, OW, 1), np.float32)
    if direction > 0: mask[:, max(0, edge):] = 1
    else: mask[:, :max(0, min(OW, edge))] = 1
    out = A * (1 - mask) + B * mask
    # weicher Schatten an der Kante
    if 0 < edge < OW: lo = max(0, edge - 60); out[:, lo:edge] *= np.linspace(1, .6, edge - lo)[None, :, None]
    return out

GRAIN = np.random.default_rng(3).normal(0, 1.6, (OH, OW, 1)).astype(np.float32)
def finish(img, t, flashes=(), grain=True):
    """Vignette + feines, stehendes Korn (kein Flimmern)"""
    if not hasattr(finish, 'v'):
        yy, xx = np.mgrid[0:OH, 0:OW]; d = np.sqrt(((xx - OW / 2) / (OW * .75)) ** 2 + ((yy - OH / 2) / (OH * .75)) ** 2); finish.v = (1 - .25 * np.clip(d - .45, 0, 1))[..., None].astype(np.float32)
    img *= finish.v
    if grain: img += GRAIN
    return np.clip(img, 0, 255).astype(np.uint8)

def punch(t, beats_from, beats_to, amt=.05):
    """Statt Sprüngen auf dem Beat: langsames, durchgehendes Heranzoomen über den Abschnitt"""
    if not (beats_from <= t < beats_to): return 1.0
    u = (t - beats_from) / (beats_to - beats_from); return 1 + amt * 1.2 * (u * u * (3 - 2 * u))

def tap_ripple(img, x, y, dt):
    if not (0 <= dt < .45): return
    u = dt / .45; r = 30 + 70 * eout(u)
    yy, xx = np.ogrid[int(y - r - 6):int(y + r + 6), int(x - r - 6):int(x + r + 6)]
    d = np.sqrt((xx - x) ** 2 + (yy - y) ** 2); a = np.clip(1 - np.abs(d - r) / 5, 0, 1) * (1 - u) * .95
    a0, b0 = max(0, int(y - r - 6)), max(0, int(x - r - 6)); a1, b1 = min(OH, int(y + r + 6)), min(OW, int(x + r + 6))
    A = a[a0 - int(y - r - 6):a1 - int(y - r - 6), b0 - int(x - r - 6):b1 - int(x - r - 6)][..., None]
    img[a0:a1, b0:b1] = img[a0:a1, b0:b1] * (1 - A) + 255 * A

def concept_tag(img, t, text='Konzeptprojekt'):
    spr = text_sprite(text, 30, 'white', 600); blend(img, spr, OW / 2, 205, .75)

# ───────── Reel 1: Vorher / Nachher ─────────
def reel1(t):
    D = 16.0
    VOR = still(os.path.join(IMG, 'vorher-immo-m.webp'))
    def lh(tt):   # LINDENHOF-Fahrt
        n = nframes('phone-lh'); i = min(n - 1, 24 + tt * FPS * 1.15); return frame('phone-lh', i)
    def bx(tt):   # Vorher/Nachher-Regler aus der Handy-Aufnahme
        i = min(1060, 760 + tt * FPS * 1.25); return frame('phone', i)
    if t < 2.0:
        img = fullbleed(VOR, 1 + .07 * t / 2, oy=.0)
        g = img.mean(2, keepdims=True); img = img * .7 + g * .3                     # etwas fahler
        img *= .82
    elif t < 2.32:
        a = fullbleed(VOR, 1.07) * .82; b = fullbleed(lh(0), punch(2.0, 2, 6))
        img = whip(a, b, (t - 2.0) / .32)
    elif t < 6.0:
        img = fullbleed(lh(t - 2.0), punch(t, 2, 6, .045))
    elif t < 6.32:
        img = whip(fullbleed(lh(4.0)), floating(bg(), bx(0), OW / 2, 1170, 1400), (t - 6) / .32)
    elif t < 10.0:
        img = floating(bg(), bx(t - 6.0), OW / 2, 1170, 1400 * punch(t, 6, 10, .025))
    elif t < 13.0:
        b = cv2.GaussianBlur(fullbleed(lh(3.6)), (0, 0), 28) * .45; img = b
        if t < 10.32: img = whip(floating(bg(), bx(4.0), OW / 2, 1170, 1400), b, (t - 10) / .32)
    else:
        img = bg()
    # Texte & Elemente
    if t < 2.0:
        a, s = pop(t, .05, 2.0); blend(img, text_sprite('Deine Website'), OW / 2, 470, a, s)
        a, s = pop(t, .55, 2.0); blend(img, text_sprite('sieht noch so aus?', 100, 'box'), OW / 2, 610, a, s)
        a, s = pop(t, 1.25, 2.0); blend(img, text_sprite('Am Handy winzig', 58, 'ink'), OW - 300, 800, a, s, rot=-6)
    if 2.0 <= t < 6.0:
        a, s = pop(t, 2.15, 6.0); blend(img, text_sprite('Gleiches Haus.'), OW / 2, 430, a, s)
        a, s = pop(t, 3.0, 6.0); blend(img, text_sprite('Ganz anderer', 100), OW / 2, 560, a, s)
        a, s = pop(t, 3.5, 6.0); blend(img, text_sprite('Eindruck.', 104, 'box'), OW / 2, 690, a, s)
        concept_tag(img, t, 'Konzept · KI-Visualisierung')
    if 6.0 <= t < 10.0:
        a, s = pop(t, 6.2, 10.0); blend(img, text_sprite('Links alt.', 96), OW / 2, 250, a, s)
        a, s = pop(t, 6.7, 10.0); blend(img, text_sprite('Rechts neu.', 96, 'box'), OW / 2, 370, a, s)
    if 10.0 <= t < 13.0:
        for k2, (L, o, n) in enumerate([('Ladezeit', '8,4 s', '1,1 s'), ('Handy & Desktop', 'nein', 'perfekt'), ('Weg zur Anfrage', 'anrufen', '1 Klick')]):
            a, s = pop(t, 10.25 + k2 * .5, 13.0); blend(img, card((L, o, n)), OW / 2, 640 + k2 * 260, a, s)
        a, s = pop(t, 10.05, 13.0); blend(img, text_sprite('Der Unterschied:', 88), OW / 2, 420, a, s)
    if t >= 13.0:
        cta(img, t - 13.0, 'Wie wirkt deine Seite?', 'Gratis-Check', 'scrollwerk.de')
    return finish(img, t, flashes=(2.0, 6.0, 10.0, 13.0)), D

def cta(img, u, l1, l2, l3, small=None):
    a, s = pop(u, .0); blend(img, logo(330), OW / 2, 560, a, s)
    a, s = pop(u, .45); blend(img, text_sprite(l1, 92), OW / 2, 820, a, s)
    a, s = pop(u, .95); blend(img, text_sprite(l2, 100, 'box'), OW / 2, 970, a, s)
    a, s = pop(u, 1.45); blend(img, text_sprite(l3, 84, 'ink'), OW / 2, 1120, a, s)
    if small: a, s = pop(u, 1.7); blend(img, text_sprite(small, 34, 'white', 900), OW / 2, 1250, a * .8, s)

# ───────── Reel 2: 3 Uhr nachts – Chatbot ─────────
STARS = None
def night():
    global STARS
    if STARS is None:
        im = np.zeros((OH, OW, 3), np.float32) + np.array([8, 9, 20], np.float32)
        g = Image.new('RGBA', (OW, OH), (0, 0, 0, 0)); d = ImageDraw.Draw(g); d.ellipse((-OW * .3, -OH * .2, OW * 1.3, OH * .5), fill=(70, 40, 190, 120)); g = g.filter(ImageFilter.GaussianBlur(170))
        a = np.asarray(g).astype(np.float32); im = im * (1 - a[..., 3:4] / 255) + a[..., :3] * (a[..., 3:4] / 255)
        r = np.random.default_rng(5)
        for _ in range(140):
            x, y, s = r.integers(0, OW), r.integers(0, int(OH * .75)), r.uniform(.6, 2.2); cv2.circle(im, (int(x), int(y)), int(s), (255, 255, 255), -1, cv2.LINE_AA)
        STARS = im
    return STARS.copy()

def notif(txt):
    key = ('notif', txt)
    if key in TCACHE: return TCACHE[key]
    w, h, pad = 900, 170, 30
    im = Image.new('RGBA', (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle((pad, pad + 14, pad + w, pad + h + 14), 44, fill=(0, 0, 0, 130)); im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(16)))
    d = ImageDraw.Draw(im); d.rounded_rectangle((pad, pad, pad + w, pad + h), 44, fill=(245, 245, 248, 240))
    g = Image.fromarray(grad(84, 84)).convert('RGBA'); m = Image.new('L', (84, 84), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, 83, 83), 20, fill=255); g.putalpha(m); im.alpha_composite(g, (pad + 34, pad + 43))
    d.text((pad + 140, pad + 34), 'Website-Chat · jetzt', font=F('semi', 30), fill=(93, 94, 102, 255))
    d.text((pad + 140, pad + 80), txt, font=F('bold', 44), fill=(14, 14, 22, 255))
    TCACHE[key] = np.asarray(im).astype(np.float32); return TCACHE[key]

def reel2(t):
    D = 14.0
    M = json.load(open(os.path.join(HERE, 'frames', 'phone', 'meta.json')))
    taps = [e for e in M['events'] if 1486 <= e['f'] <= 1806]
    def chat(tt): return 1500 + min(305, tt * FPS)
    if t < 2.0:
        img = night()
        mm = 12 + int(t * 1.2) if False else 12
        a, s = pop(t, .0); blend(img, text_sprite('03:12', 230, 'white'), OW / 2, 520, a, s)
        a, s = pop(t, .45); blend(img, text_sprite('3 Uhr nachts.', 92), OW / 2, 760, a, s)
        a, s = pop(t, .95); blend(img, text_sprite('Ein Kunde hat eine Frage.', 74, 'box'), OW / 2, 890, a, s)
        if t > 1.2:
            u = eout((t - 1.2) / .35); blend(img, notif('Was kostet eine Website?'), OW / 2, 1180 - (1 - u) * 120, u)
    elif t < 10.4:
        tt = t - 2.0; i = chat(tt)
        img = floating(bg(), frame('phone', i), OW / 2, 1110, 1420 * punch(t, 2, 10.4, .018))
        # Tipp-Wellen auf dem Bildschirm
        sh_ = 1420 / 2532; x0 = OW / 2 - 1170 * sh_ / 2; y0 = 1110 - 1420 / 2
        for e in taps:
            dt = (i - e['f']) / FPS
            tap_ripple(img, x0 + e['x'] * 3 * sh_, y0 + e['y'] * 3 * sh_, dt)
        if t < 2.32: img = whip(night(), img, (t - 2.0) / .32)
        a, s = pop(t, 2.15, 10.4); blend(img, text_sprite('Deine Website antwortet.', 74), OW / 2, 250, a, s)
        a, s = pop(t, 4.0, 10.4); blend(img, text_sprite('Sofort.', 92, 'box'), OW / 2, 372, a, s)
        if t > 7.5:
            a, s = pop(t, 7.5, 10.4); blend(img, text_sprite('Auch nachts. 24/7.', 72, 'ink'), OW / 2, 1830 - 440, a, s, rot=-3)
    else:
        img = bg(); cta(img, t - 10.4, 'Chatbot für deine Website', 'ab 390 €', 'scrollwerk.de')
    return finish(img, t, flashes=(2.0, 10.4)), D

# ───────── Reel 3: Welche würdest du nehmen? ─────────
P3 = [('vestier', 'Immobilien'), ('lindenhof', 'Neubau'), ('beschte', 'Handwerk'), ('speisekarte', 'Café'), ('katerkit', 'Online-Shop'),
      ('aurene', 'Parfum'), ('schwarzstich', 'Tattoo'), ('lumyx', 'Praxis-Software'), ('chatbot-v3', 'Chatbot')]
def shot(k): return still(os.path.join(IMG, f'{P3[k][0]}-mobile.webp'))
COLL = None
def collage():
    global COLL
    if COLL is None:
        im = bg(); w = 330
        for k2 in range(9):
            r, c = divmod(k2, 3); s = shot(k2); h = int(w * s.shape[0] / s.shape[1]); sm = cv2.resize(s, (w, h), interpolation=cv2.INTER_AREA)
            x, y = 40 + c * (w + 20), -120 + r * (h + 30) + (60 if c == 1 else 0)
            y0, y1 = max(0, y), min(OH, y + h); im[y0:y1, x:x + w] = sm[y0 - y:y1 - y]
        COLL = cv2.GaussianBlur(im, (0, 0), 9) * .5
    return COLL.copy()

def numbadge(n):
    key = ('num', n)
    if key in TCACHE: return TCACHE[key]
    s = 170; im = Image.new('RGBA', (s + 40, s + 40), (0, 0, 0, 0))
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).ellipse((20, 32, 20 + s, 32 + s), fill=(0, 0, 0, 140)); im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(12)))
    g = Image.fromarray(grad(s, s)).convert('RGBA'); m = Image.new('L', (s, s), 0); ImageDraw.Draw(m).ellipse((0, 0, s - 1, s - 1), fill=255); g.putalpha(m); im.alpha_composite(g, (20, 20))
    f = F('black', 110); tw = f.getlength(str(n)); ImageDraw.Draw(im).text((20 + (s - tw) / 2, 20 + 14), str(n), font=f, fill=(255, 255, 255, 255))
    TCACHE[key] = np.asarray(im).astype(np.float32); return TCACHE[key]

def reel3(t):
    D = 13.0; T0 = 1.5; SEG = 2 * BEAT
    if t < T0:
        img = collage()
        a, s = pop(t, .05); blend(img, text_sprite('Welche Website'), OW / 2, 820, a, s)
        a, s = pop(t, .55); blend(img, text_sprite('würdest du nehmen?', 96, 'box'), OW / 2, 960, a, s)
    elif t < T0 + 9 * SEG:
        k2 = int((t - T0) // SEG); u = (t - T0 - k2 * SEG) / SEG
        img = bg(); TR = .32
        e = 1.0 if u >= TR else (lambda x: x * x * x * (x * (6 * x - 15) + 10))(u / TR)
        if k2 > 0 and u < TR:   # nur die Handys gleiten, Hintergrund bleibt ruhig
            floating(img, shot(k2 - 1), OW / 2 - e * OW * .95, 1130, 1330 * 1.04)
            floating(img, shot(k2), OW / 2 + (1 - e) * OW * .95, 1130, 1330)
        elif k2 == 0 and u < TR:
            c = collage(); img = c * (1 - e) + img * e
            floating(img, shot(0), OW / 2, 1130 + (1 - e) * 500, 1330)
        else:
            floating(img, shot(k2), OW / 2, 1130, 1330 * (1 + .04 * (u - TR) / (1 - TR)))
        if k2 > 0 and u < TR:   # vorige Beschriftung weich ausblenden
            blend(img, numbadge(k2), 200, 330, 1 - e); blend(img, text_sprite(P3[k2 - 1][1], 84, 'white'), OW / 2 + 70, 330, 1 - e)
        a, s = pop(t, T0 + k2 * SEG + .12); blend(img, numbadge(k2 + 1), 200, 330, a, s)
        a, s = pop(t, T0 + k2 * SEG + .18); blend(img, text_sprite(P3[k2][1], 84, 'white'), OW / 2 + 70, 330, a, s)
        blend(img, text_sprite('Konzepte', 30, 'white', 400), OW / 2, 205, .7)
    else:
        u = t - (T0 + 9 * SEG); img = bg()
        a, s = pop(u, .0); blend(img, text_sprite('Schreib die Nummer', 92), OW / 2, 760, a, s)
        a, s = pop(u, .45); blend(img, text_sprite('in die Kommentare', 92, 'box'), OW / 2, 900, a, s)
        a, s = pop(u, 1.0); blend(img, text_sprite('↓', 160), OW / 2, 1090, a, s)
        a, s = pop(u, 1.3); blend(img, text_sprite('Alle Konzepte: scrollwerk.de', 50, 'ink'), OW / 2, 1290, a, s)
    flashes = (T0,) + tuple(T0 + k * SEG for k in range(1, 9)) + (T0 + 9 * SEG,)
    return finish(img, t, flashes=(T0, T0 + 9 * SEG)), D

R = {'1': reel1, '2': reel2, '3': reel3}[REEL]
DUR = R(0.0)[1]
TIMING = {
    '1': {'drop': 2.0, 'cuts': [6.0, 10.0, 13.0], 'pops': [.05, .55, 1.25, 2.15, 3.0, 3.5, 6.2, 6.7, 10.05, 10.25, 10.75, 11.25, 13.0, 13.45, 13.95, 14.45], 'clicks': []},
    '2': {'drop': 2.0, 'cuts': [10.4], 'pops': [0, .45, .95, 1.2, 2.15, 4.0, 7.5, 10.4, 10.85, 11.35, 11.85], 'clicks': None},
    '3': {'drop': 1.5, 'cuts': [1.5 + k * 1.0 for k in range(1, 10)], 'pops': [.05, .55] + [1.5 + k + .05 for k in range(9)] + [10.5, 10.95, 11.5, 11.8], 'clicks': []},
}[REEL]
if REEL == '2':
    M = json.load(open(os.path.join(HERE, 'frames', 'phone', 'meta.json')))
    TIMING['clicks'] = [2.0 + (e['f'] - 1500) / FPS for e in M['events'] if 1500 <= e['f'] <= 1806]
TIMING['dur'] = DUR

WARP = json.load(open(os.environ['REEL_WARP'])) if os.environ.get('REEL_WARP') else None   # Zeitachse auf einen fremden Song umrechnen
def tau(t):
    if not WARP: return t
    k = WARP['knots']; return min(DUR - 1 / FPS, float(np.interp(t, [a for a, _ in k], [r for _, r in k])))
def job(i):
    global T_NOW; T_NOW = tau(i / FPS)
    return R(T_NOW)[0].tobytes()

if __name__ == '__main__':
    os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
    prev = [float(x) for x in sys.argv[2:]]
    if prev:
        for s in prev:
            T_NOW = s; Image.fromarray(R(s)[0]).save(os.path.join(HERE, 'out', f'reel{REEL}_{s:.2f}.jpg'), quality=90)
        sys.exit()
    N = int((WARP['dur'] if WARP else DUR) * FPS); out = os.path.join(HERE, 'out', f"reel-{REEL}{os.environ.get('REEL_TAG', '')}-video.mp4")
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{OW}x{OH}', '-r', str(FPS), '-i', '-',
                           '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    import multiprocessing as mp
    with mp.get_context('spawn').Pool(4) as p:
        for j, b in enumerate(p.imap(job, range(N), chunksize=6)):
            ff.stdin.write(b)
    ff.stdin.close(); ff.wait()
    if not WARP: json.dump(TIMING, open(os.path.join(HERE, 'out', f'reel-{REEL}-timing.json'), 'w'))
    print('fertig', out)
