"""Schnitt für die Website-Demo: Gerät/Browserfenster auf Markenverlauf, Mauszeiger bzw. Finger,
weiche Kamera mit Zoom auf Klicks, Einblendungen, Übergänge und Abschlussbild.
Aufruf: python3 compose.py desktop|tablet|phone   → out/scrollwerk-demo-<gerät>.mp4 (ohne Ton, Ton: music.py)"""
import os, sys, json, math, subprocess
import numpy as np, cv2
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
FONTS = os.path.join(ROOT, 'spots', 'fonts')
BRAND = os.path.join(ROOT, 'portfolio', 'brand')
DEV = sys.argv[1] if len(sys.argv) > 1 else 'desktop'
SS = 2                                   # Bühne in doppelter Auflösung → scharfe Kanten, scharfer Zoom
FPS = 60
INK = (14, 14, 22)

def F(w, s): return ImageFont.truetype(os.path.join(FONTS, {'black': 'Inter-Black.ttf', 'bold': 'Inter-Bold.ttf', 'semi': 'Inter-SemiBold.ttf', 'reg': 'Inter-Regular.ttf'}[w]), int(s))

META = json.load(open(os.path.join(HERE, 'frames', DEV, 'meta.json')))
VW, VH = META['viewport']['width'], META['viewport']['height']
NF = len(META['frames'])

# ───────── Layout je Gerät (Ausgabe-Pixel) ─────────
if DEV == 'desktop':
    OW, OH = 1920, 1080
    CW = 1488; k = CW / VW; CH = round(VH * k); BAR = 42
    X0 = (OW - CW) // 2; Y0 = (OH - CH - BAR) // 2 + BAR   # Inhalt (unter der Adressleiste)
    RAD = 14; STATUS = 0
elif DEV == 'tablet':
    OW, OH = 1080, 1350
    STATUS_PT = 24; SH_ = 1160; k = SH_ / (VH + STATUS_PT); CW = round(VW * k); CH = round(VH * k); STATUS = round(STATUS_PT * k); BAR = 0
    X0 = (OW - CW) // 2; Y0 = (OH - (CH + STATUS)) // 2 + STATUS - 20
    RAD = 34; BEZ = 20
else:
    OW, OH = 1080, 1920
    STATUS_PT = 47; SH_ = 1700; k = SH_ / (VH + STATUS_PT); CW = round(VW * k); CH = round(VH * k); STATUS = round(STATUS_PT * k); BAR = 0
    X0 = (OW - CW) // 2; Y0 = (OH - (CH + STATUS)) // 2 + STATUS - 30
    RAD = 58; BEZ = 17
SW, SH = OW * SS, OH * SS

def v2s(x, y):
    """Viewport-Koordinate → Bühne (doppelte Auflösung)"""
    return ((X0 + x * k) * SS, (Y0 + y * k) * SS)

def rr_mask(w, h, r, top=True, bottom=True):
    m = Image.new('L', (w, h), 0); d = ImageDraw.Draw(m); d.rounded_rectangle((0, 0, w - 1, h - 1), r, fill=255)
    if not top: d.rectangle((0, 0, w, r), fill=255)
    if not bottom: d.rectangle((0, h - r, w, h), fill=255)
    return m

# ───────── Hintergrund & Gerät (einmal vorberechnet) ─────────
def brand_grad(w, h):
    t = np.linspace(0, 1, w)[None, :, None] * np.ones((h, 1, 1))
    c1, c2, c3 = np.array([106, 59, 255.]), np.array([255, 61, 139.]), np.array([255, 107, 44.])
    a = np.where(t < .55, c1 + (c2 - c1) * (t / .55), c2 + (c3 - c2) * ((t - .55) / .45))
    return a.astype(np.uint8)

def background():
    bg = Image.new('RGB', (SW, SH), INK); g = Image.new('RGBA', (SW, SH), (0, 0, 0, 0)); d = ImageDraw.Draw(g)
    d.ellipse((SW * .45, -SH * .55, SW * 1.25, SH * .55), fill=(106, 59, 255, 150))
    d.ellipse((-SW * .35, SH * .35, SW * .45, SH * 1.35), fill=(255, 61, 139, 95))
    d.ellipse((SW * .6, SH * .6, SW * 1.2, SH * 1.3), fill=(255, 107, 44, 60))
    bg.paste(g.filter(ImageFilter.GaussianBlur(SW * .09)), (0, 0), g.filter(ImageFilter.GaussianBlur(SW * .09)))
    a = np.asarray(bg).astype(np.int16)
    a += np.random.default_rng(1).integers(-4, 5, a.shape[:2], dtype=np.int16)[..., None]   # feines Korn gegen Streifen im Verlauf
    return np.clip(a, 0, 255).astype(np.uint8)

def device_layers():
    """Schatten + Rahmen (unter dem Inhalt) und Overlay (über dem Inhalt) als RGBA in Bühnenauflösung."""
    under = Image.new('RGBA', (SW, SH), (0, 0, 0, 0)); over = Image.new('RGBA', (SW, SH), (0, 0, 0, 0))
    cx0, cy0 = X0 * SS, (Y0 - STATUS - BAR) * SS; cw, ch = CW * SS, (CH + STATUS + BAR) * SS
    if DEV == 'desktop':
        sh = Image.new('RGBA', (SW, SH), (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle((cx0, cy0 + 40 * SS, cx0 + cw, cy0 + ch + 30 * SS), RAD * SS, fill=(0, 0, 0, 170))
        under.alpha_composite(sh.filter(ImageFilter.GaussianBlur(46 * SS)))
        d = ImageDraw.Draw(under)
        d.rounded_rectangle((cx0 - 2 * SS, cy0 - 2 * SS, cx0 + cw + 2 * SS, cy0 + ch + 2 * SS), (RAD + 2) * SS, fill=(255, 255, 255, 40))
        d.rounded_rectangle((cx0, cy0, cx0 + cw, cy0 + BAR * SS + RAD * SS), RAD * SS, fill=(29, 29, 38, 255))
        for i, c in enumerate([(255, 95, 87), (254, 188, 46), (40, 200, 64)]):
            x = cx0 + (22 + i * 22) * SS; y = cy0 + BAR * SS // 2; r = 6.5 * SS; d.ellipse((x - r, y - r, x + r, y + r), fill=c + (255,))
    else:
        bz = BEZ * SS; r_out = (RAD + BEZ) * SS
        sh = Image.new('RGBA', (SW, SH), (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle((cx0 - bz, cy0 - bz + 50 * SS, cx0 + cw + bz, cy0 + ch + bz + 40 * SS), r_out, fill=(0, 0, 0, 190))
        under.alpha_composite(sh.filter(ImageFilter.GaussianBlur(50 * SS)))
        d = ImageDraw.Draw(under)
        d.rounded_rectangle((cx0 - bz - 3 * SS, cy0 - bz - 3 * SS, cx0 + cw + bz + 3 * SS, cy0 + ch + bz + 3 * SS), r_out + 3 * SS, fill=(120, 120, 132, 255))   # Metallkante
        d.rounded_rectangle((cx0 - bz, cy0 - bz, cx0 + cw + bz, cy0 + ch + bz), r_out, fill=(12, 12, 16, 255))
        do = ImageDraw.Draw(over)
        if DEV == 'phone':   # Dynamic Island
            iw, ih = 126 * k * SS, 37 * k * SS; ix = cx0 + cw / 2; iy = cy0 + 11 * k * SS
            do.rounded_rectangle((ix - iw / 2, iy, ix + iw / 2, iy + ih), ih / 2, fill=(0, 0, 0, 255))
        else:                # Kamera-Punkt
            r = 4 * SS; do.ellipse((cx0 + cw / 2 - r, cy0 - bz / 2 - r, cx0 + cw / 2 + r, cy0 - bz / 2 + r), fill=(40, 40, 48, 255))
    return np.asarray(under), np.asarray(over)

BG = background()
UNDER, OVER = device_layers()
def premul(rgba):
    a = rgba[..., 3:4].astype(np.float32) / 255
    return (rgba[..., :3].astype(np.float32) * a), a
U_RGB, U_A = premul(UNDER); O_RGB, O_A = premul(OVER)
BASE = (BG.astype(np.float32) * (1 - U_A) + U_RGB)          # Hintergrund + Gerät ohne Inhalt
CMASK = np.asarray(rr_mask(CW * SS, (CH + STATUS) * SS, RAD * SS, top=(DEV != 'desktop'), bottom=True)).astype(np.float32)[..., None] / 255
OVER_BOX = None

# Adressleiste (Desktop) je Szene
def url_bar(url):
    im = Image.new('RGBA', (CW * SS, BAR * SS), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    w = 520 * SS; x = (CW * SS - w) // 2; y = 8 * SS
    d.rounded_rectangle((x, y, x + w, (BAR - 8) * SS), 8 * SS, fill=(44, 44, 56, 255))
    f = F('semi', 14 * SS); tw = f.getlength(url); tx = x + (w - tw) / 2 + 8 * SS
    # Schloss
    lx = tx - 18 * SS; ly = y + 7 * SS
    d.rounded_rectangle((lx, ly + 5 * SS, lx + 10 * SS, ly + 13 * SS), 2 * SS, fill=(170, 170, 182, 255))
    d.arc((lx + 2 * SS, ly, lx + 8 * SS, ly + 10 * SS), 180, 360, fill=(170, 170, 182, 255), width=int(1.6 * SS))
    d.text((tx, y + 4.5 * SS), url, font=f, fill=(222, 222, 230, 255))
    return np.asarray(im)
URLS = {'start': 'scrollwerk.de', 'pakete': 'scrollwerk.de/pakete', 'chat': 'scrollwerk.de'}

# ───────── Zeiger, Finger, Einblendungen ─────────
def cursor_sprite(kind, scale=1.0):
    S = 3.1 * SS * scale; pad = int(12 * SS)
    im = Image.new('RGBA', (int(24 * S) + 2 * pad, int(28 * S) + 2 * pad), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    if kind == 'hand':
        def shape(dr, grow, col):
            g = grow
            ox, oy = pad + 3 * S, pad
            dr.rounded_rectangle((ox + 4 * S - g, oy + 0 * S - g, ox + 7.4 * S + g, oy + 13 * S + g), 1.7 * S + g, fill=col)      # Zeigefinger
            for i, (x, top) in enumerate([(7.2, 6.4), (10.2, 7.2), (13.0, 8.4)]):
                dr.rounded_rectangle((ox + x * S - g, oy + top * S - g, ox + (x + 3.2) * S + g, oy + 14.5 * S + g), 1.6 * S + g, fill=col)
            dr.rounded_rectangle((ox + 4 * S - g, oy + 10.5 * S - g, ox + 16.2 * S + g, oy + 20.5 * S + g), 4.2 * S + g, fill=col)  # Handfläche
            dr.polygon([(ox + 4.2 * S - g, oy + 12 * S), (ox + 0.2 * S - g, oy + 9.6 * S - g), (ox - 0.6 * S - g, oy + 11.6 * S), (ox + 4.4 * S, oy + 18.5 * S + g)], fill=col)  # Daumen
        shape(d, 1.1 * S, (0, 0, 0, 255)); shape(d, 0, (255, 255, 255, 255))
        for x in (8.8, 11.8, 14.6):
            d.line([(pad + 3 * S + x * S, pad + 15.2 * S), (pad + 3 * S + x * S, pad + 18.6 * S)], fill=(0, 0, 0, 255), width=max(1, int(.55 * S)))
        hot = (pad + 3 * S + 5.7 * S, pad + .3 * S)
    else:
        P = [(0, 0), (0, 17.6), (4.2, 13.6), (7.2, 20.4), (10.2, 19.2), (7.4, 12.6), (12.8, 12.6)]
        pts = [(pad + x * S, pad + y * S) for x, y in P]
        d.polygon(pts, fill=(255, 255, 255, 255), outline=(0, 0, 0, 255), width=max(2, int(1.25 * S)))
        hot = (pad, pad)
    a = im.split()[3]; sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); sh.putalpha(a.point(lambda v: v * .45))
    sh = sh.filter(ImageFilter.GaussianBlur(3 * SS)); out = Image.new('RGBA', im.size, (0, 0, 0, 0)); out.alpha_composite(sh, (int(1.5 * SS), int(3 * SS))); out.alpha_composite(im)
    return np.asarray(out), hot
SPR = {(c, p): cursor_sprite(c, .86 if p else 1.0) for c in ('arrow', 'hand') for p in (0, 1)}

def blend_sprite(img, spr, x, y, alpha=1.0):
    h, w = spr.shape[:2]; x, y = int(round(x)), int(round(y))
    x0, y0 = max(0, x), max(0, y); x1, y1 = min(img.shape[1], x + w), min(img.shape[0], y + h)
    if x1 <= x0 or y1 <= y0: return
    s = spr[y0 - y:y1 - y, x0 - x:x1 - x].astype(np.float32); a = s[..., 3:4] / 255 * alpha
    img[y0:y1, x0:x1] = img[y0:y1, x0:x1] * (1 - a) + s[..., :3] * a

def circle(img, x, y, r, col, alpha, ring=0):
    pad = int(r + 6); x0, y0 = int(x - pad), int(y - pad); x1, y1 = int(x + pad), int(y + pad)
    if x1 <= 0 or y1 <= 0 or x0 >= img.shape[1] or y0 >= img.shape[0]: return
    yy, xx = np.mgrid[y0:y1, x0:x1]; dist = np.sqrt((xx - x) ** 2 + (yy - y) ** 2)
    a = np.clip(r - dist + .5, 0, 1) if not ring else np.clip(1 - np.abs(dist - r) / ring, 0, 1)
    a = (a * alpha)[..., None]
    cy0, cx0 = max(0, y0), max(0, x0); cy1, cx1 = min(img.shape[0], y1), min(img.shape[1], x1)
    a = a[cy0 - y0:cy1 - y0, cx0 - x0:cx1 - x0]
    img[cy0:cy1, cx0:cx1] = img[cy0:cy1, cx0:cx1] * (1 - a) + np.array(col, np.float32) * a

CAP_CACHE = {}
def caption_img(text):
    if text in CAP_CACHE: return CAP_CACHE[text]
    s = 1.0 if DEV == 'desktop' else 1.15
    f = F('semi', 28 * s); tw = f.getlength(text); h = int(66 * s); w = int(tw + 92 * s)
    im = Image.new('RGBA', (w + 40, h + 40), (0, 0, 0, 0))
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle((20, 26, 20 + w, 26 + h), h // 2, fill=(0, 0, 0, 120)); im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10)))
    d = ImageDraw.Draw(im); d.rounded_rectangle((20, 20, 20 + w, 20 + h), h // 2, fill=(14, 14, 22, 232), outline=(255, 255, 255, 40), width=2)
    g = brand_grad(int(16 * s), int(16 * s)); gm = Image.new('L', g.shape[1::-1], 0); ImageDraw.Draw(gm).ellipse((0, 0, g.shape[1] - 1, g.shape[0] - 1), fill=255)
    im.paste(Image.fromarray(g), (20 + int(28 * s), 20 + (h - g.shape[0]) // 2), gm)
    d.text((20 + int(58 * s), 20 + (h - 28 * s) / 2 - 3 * s), text, font=f, fill=(255, 255, 255, 255))
    CAP_CACHE[text] = np.asarray(im); return CAP_CACHE[text]

# ───────── Kamera (weich nachgeführt) ─────────
def scene_of(i):
    sc = [s for s in META['scenes'] if s['f0'] <= i]; return sc[-1] if sc else META['scenes'][0]

def cameras():
    cam = []; s = 1.0; fx = SW / 2; fy = SH / 2; last_scene = None
    a = 1 - math.exp(-1 / (FPS * .22))
    clicks = {e['f']: e for e in META['events'] if e['type'] == 'click'}
    for i, fr in enumerate(META['frames']):
        sc = scene_of(i)['name']
        if sc != last_scene: s, fx, fy = 1.0, SW / 2, SH / 2; last_scene = sc
        z = fr['z']; ts = z['s'] or 1
        if ts > 1.001:
            px, py = (z['x'], z['y']) if z['x'] is not None else (fr['x'], fr['y'])
            zx, zy = v2s(px, py); cx, cy = v2s(fr['x'], fr['y'])
            tx, ty = zx * .55 + cx * .45, zy * .55 + cy * .45
        else:
            tx, ty = SW / 2, SH / 2
        s += (ts - s) * a; fx += (tx - fx) * a; fy += (ty - fy) * a
        cam.append((s, fx, fy))
    return cam
CAM = cameras()

# ───────── Bild rendern ─────────
FR_DIR = os.path.join(HERE, 'frames', DEV)
SCENE_STARTS = [s['f0'] for s in META['scenes']]
CLICKS = [e for e in META['events'] if e['type'] == 'click']

def caption_state(i):
    fr = META['frames'][i]; t = fr['cap']
    if not t: return None, 0
    j = i;
    while j > 0 and META['frames'][j - 1]['cap'] == t and (j not in SCENE_STARTS): j -= 1
    k2 = i
    while k2 < NF - 1 and META['frames'][k2 + 1]['cap'] == t and (k2 + 1 not in SCENE_STARTS): k2 += 1
    age, left = (i - j) / FPS, (k2 - i) / FPS
    if age > 3.2: return t, max(0, 1 - (age - 3.2) / .35)      # nach gut 3 s wieder ausblenden
    return t, min(1, age / .35, (left + .05) / .3)

def render(i):
    fr = META['frames'][i]
    img = BASE.copy()
    # Inhalt
    src = cv2.imread(os.path.join(FR_DIR, f'{i:05d}.jpg'))[..., ::-1]
    cw, chh = CW * SS, CH * SS
    content = cv2.resize(src, (cw, chh), interpolation=cv2.INTER_AREA if src.shape[1] > cw else cv2.INTER_CUBIC).astype(np.float32)
    if STATUS:
        top = content[:6].reshape(-1, 3).mean(0); sb = np.ones((STATUS * SS, cw, 3), np.float32) * top
        lum = top @ np.array([.299, .587, .114]); col = (16, 16, 20) if lum > 140 else (245, 245, 247)
        sbi = Image.fromarray(sb.astype(np.uint8)); d = ImageDraw.Draw(sbi); f = F('semi', (16 if DEV == 'phone' else 13) * k * SS)
        d.text((cw * (.12 if DEV == 'phone' else .04), STATUS * SS * (.42 if DEV == 'phone' else .3)), '9:41', font=f, fill=col)
        bx = cw * (.88 if DEV == 'phone' else .955); by = STATUS * SS * (.5 if DEV == 'phone' else .42); bw, bh = 24 * k * SS, 11.5 * k * SS
        d.rounded_rectangle((bx - bw, by, bx, by + bh), 3 * k * SS, outline=col, width=max(1, int(1 * k * SS))); d.rounded_rectangle((bx - bw + 2 * k * SS, by + 2 * k * SS, bx - 2 * k * SS - bw * .2, by + bh - 2 * k * SS), 1.5 * k * SS, fill=col)
        for j2, hh in enumerate((4, 6, 8, 10.5)):
            x = bx - bw - (32 - j2 * 4.6) * k * SS; d.rounded_rectangle((x, by + bh - hh * k * SS, x + 3 * k * SS, by + bh), 1 * k * SS, fill=col)
        content = np.concatenate([np.asarray(sbi).astype(np.float32), content], 0)
    x0, y0 = X0 * SS, (Y0 - STATUS) * SS
    reg = img[y0:y0 + content.shape[0], x0:x0 + cw]
    img[y0:y0 + content.shape[0], x0:x0 + cw] = reg * (1 - CMASK) + content * CMASK
    if DEV == 'desktop':
        ub = URL_BARS[scene_of(i)['name']]; a = ub[..., 3:4].astype(np.float32) / 255
        by0 = (Y0 - BAR) * SS; img[by0:by0 + ub.shape[0], x0:x0 + cw] = img[by0:by0 + ub.shape[0], x0:x0 + cw] * (1 - a) + ub[..., :3] * a
    img = img * (1 - O_A) + O_RGB
    # Klick-Wellen
    for e in CLICKS:
        dt = (i - e['f']) / FPS
        if 0 <= dt < .5 and scene_of(e['f'])['name'] == scene_of(i)['name']:
            cx, cy = v2s(e['x'], e['y']); t = dt / .5
            circle(img, cx, cy, (14 + 46 * (1 - (1 - t) ** 3)) * SS, (255, 255, 255), (1 - t) * .9, ring=3.2 * SS)
            circle(img, cx, cy, (10 + 26 * t) * SS, (190, 168, 255), (1 - t) * .28)
    # Zeiger / Finger
    if not META['touch']:
        spr, hot = SPR[(fr['c'] if fr['c'] in ('hand',) else 'arrow', fr['d'])]
        cx, cy = v2s(fr['x'], fr['y']); blend_sprite(img, spr, cx - hot[0], cy - hot[1])
    elif fr['t']:
        t = fr['t']; cx, cy = v2s(t['x'], t['y']); r = 23 * SS * t['p'] * (1 if DEV == 'phone' else .9)
        circle(img, cx, cy + 3 * SS, r + 4 * SS, (0, 0, 0), .18 * t['a'])
        circle(img, cx, cy, r, (255, 255, 255), .42 * t['a']); circle(img, cx, cy, r, (255, 255, 255), .95 * t['a'], ring=2.2 * SS)
    # Kamera
    s, fx, fy = CAM[i]; vw, vh = SW / s, SH / s
    fx = min(max(fx, vw / 2), SW - vw / 2); fy = min(max(fy, vh / 2), SH - vh / 2)
    M = np.float32([[OW / vw, 0, -(fx - vw / 2) * OW / vw], [0, OH / vh, -(fy - vh / 2) * OH / vh]])
    out = cv2.warpAffine(np.clip(img, 0, 255).astype(np.uint8), M, (OW, OH), flags=cv2.INTER_AREA if s < 1.9 else cv2.INTER_LINEAR)
    # Einblendung (unabhängig vom Zoom)
    t, al = caption_state(i)
    if t and al > 0:
        ci = caption_img(t); h, w = ci.shape[:2]
        x = (OW - w) // 2; y = OH - h - (34 if DEV == 'desktop' else 70) + int((1 - al) * 14)
        o = out.astype(np.float32); blend_sprite(o, ci, x, y, al); out = o.astype(np.uint8)
    return out

URL_BARS = {k2: url_bar(v) for k2, v in URLS.items()} if DEV == 'desktop' else {}

# ───────── Abschlussbild ─────────
LOGO = Image.open(os.path.join(BRAND, 'scrollwerk-logo-hell.png')).convert('RGBA'); LOGO = LOGO.crop(LOGO.getbbox())
def endcard(t):
    """t in Sekunden ab Start des Abschlussbilds"""
    bg = Image.fromarray(cv2.resize(BG, (OW, OH), interpolation=cv2.INTER_AREA)).convert('RGBA')
    ease = lambda v: 1 - (1 - min(1, max(0, v))) ** 3
    sc = 1.0 if DEV == 'desktop' else (1.25 if DEV == 'tablet' else 1.45)
    cy = OH / 2 - 40 * sc
    def put(layer, y, delay, dy=26):
        e = ease((t - delay) / .7);
        if e <= 0: return
        l = layer.copy(); l.putalpha(l.split()[3].point(lambda v: int(v * e)))
        bg.alpha_composite(l, (int((OW - l.width) / 2), int(y + (1 - e) * dy)))
    lw = int(330 * sc); lg = LOGO.resize((lw, int(lw * LOGO.height / LOGO.width)), Image.LANCZOS)
    put(lg, cy - 150 * sc, .0)
    f = F('black', 76 * sc); l1, l2a, l2b = 'Hier hört das', 'Scrollen', ' auf.'
    w1 = int(f.getlength(l1)) + 10; t1 = Image.new('RGBA', (w1, int(100 * sc)), (0, 0, 0, 0)); ImageDraw.Draw(t1).text((0, 0), l1, font=f, fill=(244, 244, 246, 255))
    w2 = int(f.getlength(l2a + l2b)) + 10; t2 = Image.new('RGBA', (w2, int(100 * sc)), (0, 0, 0, 0)); d2 = ImageDraw.Draw(t2)
    m = Image.new('L', t2.size, 0); ImageDraw.Draw(m).text((0, 0), l2a, font=f, fill=255)
    g = Image.fromarray(brand_grad(t2.width, t2.height)).convert('RGBA'); g.putalpha(m); t2.alpha_composite(g)
    d2.text((f.getlength(l2a), 0), l2b, font=f, fill=(244, 244, 246, 255))
    put(t1, cy - 30 * sc, .18); put(t2, cy + 60 * sc, .3)
    f3 = F('semi', 30 * sc); s3 = 'Websites · Werbeclips · Chatbots'; t3 = Image.new('RGBA', (int(f3.getlength(s3)) + 4, int(44 * sc)), (0, 0, 0, 0)); ImageDraw.Draw(t3).text((0, 0), s3, font=f3, fill=(190, 190, 202, 255))
    put(t3, cy + 175 * sc, .45)
    f4 = F('bold', 34 * sc); s4 = 'scrollwerk.de'; pw = int(f4.getlength(s4) + 70 * sc); ph = int(70 * sc)
    t4 = Image.new('RGBA', (pw, ph), (0, 0, 0, 0)); gm = Image.new('L', (pw, ph), 0); ImageDraw.Draw(gm).rounded_rectangle((0, 0, pw - 1, ph - 1), ph // 2, fill=255)
    gg = Image.fromarray(brand_grad(pw, ph)).convert('RGBA'); gg.putalpha(gm); t4.alpha_composite(gg); ImageDraw.Draw(t4).text((35 * sc, ph / 2 - 22 * sc), s4, font=f4, fill=(255, 255, 255, 255))
    put(t4, cy + 245 * sc, .6)
    return np.asarray(bg.convert('RGB'))

END_S = 3.6; XF = int(.3 * FPS)      # Abschlussbild-Länge, Überblendung zwischen Szenen

def job(i):
    if i < NF:
        out = render(i).astype(np.float32)
        for st in SCENE_STARTS[1:]:
            if st <= i < st + XF:                          # Überblendung vom letzten Bild der vorigen Szene
                prev = render(st - 1).astype(np.float32); a = (i - st + 1) / (XF + 1); a = a * a * (3 - 2 * a)
                out = prev * (1 - a) + out * a
        if i < 18: out *= i / 18                           # sanfter Einstieg
        return np.clip(out, 0, 255).astype(np.uint8).tobytes()
    t = (i - NF) / FPS
    e = endcard(t).astype(np.float32)
    if t < .35: e = render(NF - 1).astype(np.float32) * (1 - t / .35) + e * (t / .35)
    if t > END_S - .4: e *= max(0, (END_S - t) / .4)
    return np.clip(e, 0, 255).astype(np.uint8).tobytes()

if __name__ == '__main__':
    os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
    total = NF + int(END_S * FPS)
    only = [int(x) for x in sys.argv[2:]]
    if only:      # Vorschaubilder
        for i in only:
            Image.frombytes('RGB', (OW, OH), job(i)).save(os.path.join(HERE, 'out', f'{DEV}_{i:05d}.jpg'), quality=92)
        sys.exit()
    outp = os.path.join(HERE, 'out', f'scrollwerk-demo-{DEV}-video.mp4')
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{OW}x{OH}', '-r', str(FPS), '-i', '-',
                           '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart', outp], stdin=subprocess.PIPE)
    with Pool(4) as pool:
        for j, b in enumerate(pool.imap(job, range(total), chunksize=8)):
            ff.stdin.write(b)
            if j % 300 == 0: print(DEV, j, '/', total, flush=True)
    ff.stdin.close(); ff.wait()
    json.dump({'total': total, 'fps': FPS, 'clicks': [e['f'] / FPS for e in CLICKS], 'cuts': [s / FPS for s in SCENE_STARTS[1:]], 'end': NF / FPS}, open(os.path.join(HERE, 'out', f'{DEV}-timing.json'), 'w'))
    print('fertig', outp)
