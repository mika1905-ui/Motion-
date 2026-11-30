"""WhatsApp-Business-Katalog: ein quadratisches Bild (1200×1200) pro Artikel.
Alles wird in doppelter Größe gezeichnet und am Ende sauber verkleinert (scharfe Kanten, keine Treppchen).
Bilder:  katalog/NN-name.jpg   ·   Übersicht: katalog/_uebersicht.jpg"""
import os, sys, subprocess, tempfile
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'instagram'))
from PIL import Image, ImageDraw, ImageFilter
import make as M

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'katalog')
os.makedirs(OUT, exist_ok=True)
ROOT = M.ROOT; IMG = M.IMG
S = 2                       # Zeichen-Faktor
W = H = 1200 * S
TMP = tempfile.mkdtemp()
WHITE = (244, 244, 246); MUTED = (168, 168, 180); VIO_L = (190, 168, 255)


def img(name): return os.path.join(IMG, name)


def frame(t):
    p = os.path.join(TMP, f'f{t}.png')
    if not os.path.exists(p):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', os.path.join(ROOT, 'spots', 'final', 'scrollwerk-tiktok-dein-sound.mp4'), '-frames:v', '1', p], check=True)
    return p


def layer():
    return Image.new('RGBA', (W, H), (0, 0, 0, 0))


def paste_fit(im, lay, box):
    """Ebene beschneiden und in die Box (x0,y0,x1,y1) einpassen – Seitenverhältnis bleibt erhalten."""
    lay = lay.crop(lay.getbbox())
    bw, bh = box[2] - box[0], box[3] - box[1]
    s = min(bw / lay.width, bh / lay.height)
    lay = lay.resize((int(lay.width * s), int(lay.height * s)), Image.LANCZOS)
    im.alpha_composite(lay, (box[0] + (bw - lay.width) // 2, box[1] + (bh - lay.height) // 2))


# ───────── Motive ─────────
def v_web(desk, mob=None):
    def f(im, box):
        L = Image.new('RGBA', (2200, 1500), (0, 0, 0, 0))
        M.laptop(L, img(desk), 120, 100, 1500)
        if mob: M.phone(L, img(mob), 1560, 360, 400)
        paste_fit(im, L, box)
    return f


def v_phones(*shots):
    def f(im, box):
        n = len(shots); pw = 400; gap = 90
        L = Image.new('RGBA', (n * (pw + gap) + 200, 1200), (0, 0, 0, 0))
        for k, s in enumerate(shots):
            y = 60 + (0 if k == n // 2 else 70) if n > 1 else 60
            M.phone(L, s if s.startswith('/') else img(s), 100 + k * (pw + gap), y, pw)
        paste_fit(im, L, box)
    return f


def v_menu(im, box):
    L = Image.new('RGBA', (1900, 1300), (0, 0, 0, 0))
    q = Image.open(img('speisekarte-qr.webp')).convert('RGB'); q = q.resize((760, int(760 * q.height / q.width)), Image.LANCZOS)
    M.shadow(L, (120, 180), q.size, 40, blur=40, a=150)
    L.paste(q, (120, 180), M.round_mask(q.width, q.height, 40))
    M.phone(L, img('speisekarte-mobile.webp'), 1080, 60, 520)
    paste_fit(im, L, box)


def v_brand(im, box):
    L = Image.new('RGBA', (2000, 1200), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    d.rounded_rectangle((0, 0, 1240, 1200), 60, fill=(247, 246, 242, 255))
    lg = Image.open(os.path.join(M.BRAND, 'scrollwerk-logo-dunkel.png')).convert('RGBA'); lg = lg.crop(lg.getbbox())
    lg = lg.resize((960, int(960 * lg.height / lg.width)), Image.LANCZOS); L.alpha_composite(lg, (140, 330))
    d.text((140, 760), 'Inter Display · Black', font=M.F('semi', 54), fill=(96, 97, 106))
    d.text((140, 860), 'Aa', font=M.F('black', 190), fill=(14, 14, 22))
    cols = [((106, 59, 255), 'Violett'), ((255, 61, 139), 'Pink'), ((255, 107, 44), 'Koralle'), ((14, 14, 22), 'Ink')]
    for k, (c, n) in enumerate(cols):
        y = k * 300
        d.rounded_rectangle((1320, y, 2000, y + 270), 50, fill=c + (255,), outline=(70, 70, 80, 255) if c == (14, 14, 22) else None, width=4)
        d.text((1380, y + 100), n, font=M.F('bold', 60), fill=(255, 255, 255))
    paste_fit(im, L, box)


def v_talk(im, box):
    L = Image.new('RGBA', (2000, 1200), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    av = Image.open(os.path.join(IMG, 'team', 'mika-avatar.webp')).convert('RGB').resize((820, 820), Image.LANCZOS)
    m = Image.new('L', (820, 820), 0); ImageDraw.Draw(m).ellipse((0, 0, 819, 819), fill=255)
    ring = M.brand_grad(880, 880).convert('RGBA'); rm = Image.new('L', (880, 880), 0); ImageDraw.Draw(rm).ellipse((0, 0, 879, 879), fill=255); ring.putalpha(rm)
    L.alpha_composite(ring, (40, 190)); L.paste(av, (70, 220), m)
    bubbles = [('Hey, ich bin Mika 👋'.replace(' 👋', ''), False), ('Erzähl kurz, was du vorhast.', False), ('Du bekommst einen Festpreis –', True), ('bevor es losgeht.', True)]
    y = 230
    for t, brand in bubbles:
        f = M.F('bold', 64); w = int(f.getlength(t)) + 110; h = 150
        if brand:
            g = M.brand_grad(w, h).convert('RGBA'); g.putalpha(M.round_mask(w, h, 60)); L.alpha_composite(g, (1000, y))
        else:
            d.rounded_rectangle((1000, y, 1000 + w, y + h), 60, fill=(36, 36, 48, 255))
        d.text((1055, y + 38), t, font=f, fill=(255, 255, 255)); y += h + 40
    paste_fit(im, L, box)


def v_bot(im, box):
    L = Image.new('RGBA', (2000, 1300), (0, 0, 0, 0))
    pn = Image.open(img('chatbot-v3-panel.webp')).convert('RGB'); pw = 760; pn = pn.resize((pw, int(pw * pn.height / pn.width)), Image.LANCZOS)
    M.shadow(L, (100, 60), pn.size, 40, blur=40, a=160); L.paste(pn, (100, 60), M.round_mask(pn.width, pn.height, 40))
    M.phone(L, frame(17), 1050, 100, 520)
    paste_fit(im, L, box)


def v_check(im, box):
    L = Image.new('RGBA', (2000, 1200), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    # Tacho-Ring
    cx, cy, r = 560, 600, 470
    d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=(44, 44, 58, 255), width=70)
    g = M.brand_grad(2 * r + 70, 2 * r + 70).convert('RGBA'); gm = Image.new('L', g.size, 0)
    ImageDraw.Draw(gm).arc((35, 35, 2 * r + 35, 2 * r + 35), -90, -90 + 0.96 * 360, fill=255, width=70); g.putalpha(gm)
    L.alpha_composite(g, (cx - r - 35, cy - r - 35))
    f = M.F('black', 300); t = '96'; d.text((cx - f.getlength(t) / 2, cy - 200), t, font=f, fill=(255, 255, 255))
    f2 = M.F('semi', 60); t2 = 'von 100'; d.text((cx - f2.getlength(t2) / 2, cy + 150), t2, font=f2, fill=MUTED)
    rows = [('Ladezeit', '1,1 s'), ('Handy', 'gut'), ('Google', 'gut'), ('Sicherheit', 'https')]
    for k, (a, b) in enumerate(rows):
        y = 170 + k * 230
        d.rounded_rectangle((1160, y, 2000, y + 190), 50, fill=(30, 30, 42, 255))
        d.ellipse((1210, y + 55, 1290, y + 135), fill=(43, 179, 138, 255))
        d.line([(1228, y + 97), (1246, y + 115), (1274, y + 78)], fill=(255, 255, 255), width=12, joint='curve')
        d.text((1330, y + 60), a, font=M.F('bold', 62), fill=(255, 255, 255))
        d.text((1950 - M.F('semi', 56).getlength(b), y + 64), b, font=M.F('semi', 56), fill=MUTED)
    paste_fit(im, L, box)


def v_care(im, box):
    L = Image.new('RGBA', (2200, 1500), (0, 0, 0, 0))
    M.laptop(L, img('lindenhof-1.webp'), 120, 100, 1500)
    d = ImageDraw.Draw(L)
    for k, t in enumerate(['Updates', 'Backups', 'Hosting']):
        y = 300 + k * 270; x = 1500
        d.rounded_rectangle((x, y, x + 620, y + 210), 60, fill=(30, 30, 42, 255), outline=(70, 70, 86, 255), width=4)
        d.ellipse((x + 50, y + 60, x + 140, y + 150), fill=(43, 179, 138, 255))
        d.line([(x + 72, y + 106), (x + 90, y + 126), (x + 122, y + 84)], fill=(255, 255, 255), width=13, joint='curve')
        d.text((x + 180, y + 62), t, font=M.F('bold', 72), fill=(255, 255, 255))
    paste_fit(im, L, box)


def v_explain(im, box):
    # Bildschirm-Inhalt eines Erklärvideos: Verlauf, Titel, Play, Zeitleiste
    sw, sh = 1440, 900
    sc = M.brand_grad(sw, sh).convert('RGBA'); d = ImageDraw.Draw(sc)
    d.text((110, 150), 'So läuft dein Projekt', font=M.F('semi', 54), fill=(255, 255, 255, 220))
    d.text((110, 230), 'In 60 Sekunden\nerklärt.', font=M.F('black', 128), fill=(255, 255, 255), spacing=8)
    for k, t in enumerate(['Gespräch', 'Festpreis', 'Start']):
        x = 110 + k * 330; ov = Image.new('RGBA', sc.size, (0, 0, 0, 0)); ImageDraw.Draw(ov).rounded_rectangle((x, 600, x + 300, 690), 45, fill=(255, 255, 255, 60)); sc.alpha_composite(ov)
        d = ImageDraw.Draw(sc); d.text((x + 40, 620), f'{k + 1}  {t}', font=M.F('bold', 40), fill=(255, 255, 255))
    d.ellipse((1060, 300, 1300, 540), fill=(255, 255, 255, 235)); d.polygon([(1150, 365), (1150, 475), (1240, 420)], fill=(106, 59, 255))
    d.rounded_rectangle((110, 790, 1330, 802), 6, fill=(255, 255, 255, 90)); d.rounded_rectangle((110, 790, 560, 802), 6, fill=(255, 255, 255))
    d.text((1180, 735), '0:22 / 1:00', font=M.F('semi', 30), fill=(255, 255, 255, 220))
    p = os.path.join(TMP, 'explain.png'); sc.convert('RGB').save(p)
    L = Image.new('RGBA', (1900, 1300), (0, 0, 0, 0)); M.laptop(L, p, 120, 100, 1500); paste_fit(im, L, box)


def v_feat(icon, color, items):
    """Motiv für Pakete ohne Konzeptprojekt: großes Branchen-Symbol und drei Häkchen-Karten (kein fremdes Projektbild)."""
    def f(im, box):
        L = Image.new('RGBA', (2200, 1500), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
        d.rounded_rectangle((120, 330, 820, 1030), 150, fill=color + (255,))
        W_ = (255, 255, 255); cx, cy = 470, 680
        if icon == 'para':
            fi = M.F('black', 420); w = fi.getlength('§'); d.text((cx - w / 2, cy - 300), '§', font=fi, fill=W_)
        elif icon == 'dumbbell':
            d.rounded_rectangle((cx - 200, cy - 22, cx + 200, cy + 22), 20, fill=W_)
            for sx in (-1, 1):
                d.rounded_rectangle((cx + sx * 150 - 35, cy - 130, cx + sx * 150 + 35, cy + 130), 26, fill=W_)
                d.rounded_rectangle((cx + sx * 225 - 28, cy - 90, cx + sx * 225 + 28, cy + 90), 22, fill=W_)
        elif icon == 'car':
            d.rounded_rectangle((cx - 240, cy - 40, cx + 240, cy + 90), 50, fill=W_)
            d.polygon([(cx - 150, cy - 40), (cx - 95, cy - 150), (cx + 95, cy - 150), (cx + 160, cy - 40)], fill=W_)
            d.polygon([(cx - 115, cy - 50), (cx - 78, cy - 125), (cx - 10, cy - 125), (cx - 10, cy - 50)], fill=color + (255,))
            d.polygon([(cx + 10, cy - 50), (cx + 10, cy - 125), (cx + 80, cy - 125), (cx + 120, cy - 50)], fill=color + (255,))
            for sx in (-1, 1):
                d.ellipse((cx + sx * 140 - 62, cy + 40, cx + sx * 140 + 62, cy + 164), fill=color + (255,))
                d.ellipse((cx + sx * 140 - 44, cy + 58, cx + sx * 140 + 44, cy + 146), fill=W_)
        elif icon == 'house':
            d.polygon([(cx, cy - 210), (cx + 230, cy - 20), (cx - 230, cy - 20)], fill=W_)
            d.rectangle((cx - 170, cy - 40, cx + 170, cy + 190), fill=W_)
            d.rounded_rectangle((cx - 45, cy + 60, cx + 45, cy + 190), 18, fill=color + (255,))
        for k, t in enumerate(items):
            y = 260 + k * 330; x = 1000
            d.rounded_rectangle((x, y, x + 1080, y + 250), 70, fill=(30, 30, 42, 255), outline=(70, 70, 86, 255), width=4)
            d.ellipse((x + 60, y + 75, x + 160, y + 175), fill=(43, 179, 138, 255))
            d.line([(x + 84, y + 126), (x + 104, y + 148), (x + 140, y + 100)], fill=(255, 255, 255), width=14, joint='curve')
            d.text((x + 200, y + 82), t, font=M.F('bold', 76), fill=(255, 255, 255))
        paste_fit(im, L, box)
    return f


def v_social(im, box):
    posts = os.path.join(M.HERE, 'posts-fertig')
    names = ['01-hi-ich-bin-mika', '02-preise', '03-ablauf', '04-aurene', '09-vestier', '08-elektrotechnik-beschte']
    files = []
    for n in names:
        dd = os.path.join(posts, n)
        fs = sorted(f for f in os.listdir(dd) if f.lower().endswith(('.png', '.jpg'))) if os.path.isdir(dd) else []
        if fs: files.append(os.path.join(dd, fs[0]))
    L = Image.new('RGBA', (2100, 1300), (0, 0, 0, 0))
    tw, th, gap = 560, 700, 40
    for k, f in enumerate(files[:6]):
        t = M.fit(Image.open(f).convert('RGB'), tw, th)
        x = 80 + (k % 3) * (tw + gap); y = 40 + (k // 3) * (th + gap) - (0 if k % 3 != 1 else 60)
        L.paste(t, (x, y), M.round_mask(tw, th, 36))
    paste_fit(im, L.crop((0, 0, 2100, 1300)), box)


# ───────── Artikel ─────────
# (Nr, Kollektion-Kicker, Titel, Preiszeile, Stichpunkte, Motiv, Konzept-Hinweis)
ITEMS = [
    ('01', 'Kostenlos', 'Gratis-Erstgespräch', '0 € · 15 Min.', ['Telefon oder Video', 'Ehrliche Einschätzung', 'Festpreis-Angebot'], v_talk, ''),
    ('02', 'Kostenlos', 'Website-Sofort-Check', '0 € · 1 Minute', ['Ladezeit', 'Handy & Desktop', 'Google'], v_check, ''),
    ('03', 'Websites', 'Onepager', 'ab 690 €', ['Eine starke Seite', 'Kontaktformular', 'Handy & Desktop'], v_web('beschte-1.webp', 'beschte-mobile.webp'), 'Konzept Beschte'),
    ('04', 'Websites', 'Website', 'ab 1.290 €', ['Bis 5 Seiten', 'SEO-Basics', 'Schnell geladen'], v_web('lindenhof-1.webp', 'lindenhof-mobile.webp'), 'Konzept LINDENHOF'),
    ('05', 'Websites', 'Online-Shop', 'ab 2.490 €', ['Karte, PayPal, Apple Pay', 'Produktseiten', 'Einweisung'], v_web('aurene-1.webp', 'aurene-mobile.webp'), 'Konzept AURÈNE'),
    ('06', 'Websites', 'Website-Betreuung', 'ab 29 € / Monat', ['Hosting & Domain', 'Updates & Backups', 'Monatlich kündbar'], v_care, 'Konzept LINDENHOF'),
    ('07', 'Werbeclips', 'Social Spot', 'ab 249 €', ['10–20 Sekunden', 'Reels & TikTok', 'Eigener Sound'], v_phones(frame(7), os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets', 'scrollwerk-spot.webp')), ''),
    ('08', 'Werbeclips', 'Erklärvideo', 'ab 690 €', ['Bis 60 Sekunden', 'Skript & Animation', 'Sprecher optional'], v_explain, ''),
    ('09', 'Werbeclips', 'Reel-Abo', '690 € / Monat', ['4 Clips pro Monat', 'Gleicher Look', 'Monatlich kündbar'], v_phones(frame(7), os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets', 'scrollwerk-spot.webp'), frame(17)), ''),
    ('10', 'Chatbots & Tools', 'Chatbot für deine Website', 'ab 390 €', ['Antwortet rund um die Uhr', 'In deinem Design', 'Leitet zur Anfrage'], v_bot, ''),
    ('11', 'Chatbots & Tools', 'Digitale Speisekarte', 'ab 290 €', ['QR-Aufsteller', 'Vegan- & Allergen-Filter', 'Deutsch & Englisch'], v_menu, 'Konzept Café Weidenhof'),
    ('12', 'Branding & Social', 'Logo & Branding', 'ab 290 €', ['Logo in Hell & Dunkel', 'Farben & Schriften', 'Alle Dateien'], v_brand, ''),
    ('13', 'Branding & Social', 'Social-Media-Betreuung', 'ab 390 € / Monat', ['8 Beiträge + 2 Reels', 'Planung & Texte', 'Du gibst frei'], v_social, ''),
    ('14', 'Branchen-Paket', 'Paket Gastro', 'ab 1.090 €', ['Website + Speisekarte', 'Reservierung', 'Google-Profil'], v_web('speisekarte-1.webp', 'speisekarte-mobile.webp'), 'Konzept Café Weidenhof'),
    ('15', 'Branchen-Paket', 'Paket Handwerk', 'ab 1.490 €', ['Website bis 5 Seiten', 'Notdienst-Button', 'Chatbot'], v_web('beschte-2.webp', 'beschte-mobile.webp'), 'Konzept Beschte'),
    ('16', 'Branchen-Paket', 'Paket Praxis', 'ab 1.390 €', ['Online-Termine', 'Gut lesbar', 'Google-Profil'], v_web('lumyx-1.webp', 'lumyx-mobile.webp'), 'Konzept LUMYX'),
    ('17', 'Branchen-Paket', 'Paket Beauty & Tattoo', 'ab 990 €', ['Galerie deiner Arbeiten', 'Online-Buchung', 'Social-Kit'], v_web('schwarzstich-1.webp', 'schwarzstich-mobile.webp'), 'Konzept Schwarzstich'),
    ('18', 'Branchen-Paket', 'Paket Immobilien', 'ab 1.690 €', ['Objektliste & Exposé', 'Eigentümer-Formular', 'Premium-Look'], v_web('vestier-1.webp', 'vestier-mobile.webp'), 'Konzept VÉSTIER'),
    ('19', 'Branchen-Paket', 'Paket Shop & Marke', 'ab 2.690 €', ['Online-Shop', 'Produkt-Spot', 'Social-Kit'], v_web('aurene-2.webp', 'aurene-mobile.webp'), 'Konzept AURÈNE'),
    ('20', 'Branchen-Paket', 'Paket Dienstleister & Kanzlei', 'ab 1.490 €', ['Erstgespräch online', 'Verständliche Texte', 'SEO-Grundpaket'], v_feat('para', (61, 107, 255), ['Erstgespräch online', 'Team & Leistungen', 'Bei Google gefunden']), ''),
    ('21', 'Branchen-Paket', 'Paket Fitness & Sport', 'ab 1.590 €', ['Kursplan & Preise', 'Probetraining online', 'Reel inklusive'], v_feat('dumbbell', (18, 184, 134), ['Kursplan fürs Handy', 'Probetraining buchen', 'Reel inklusive']), ''),
    ('22', 'Branchen-Paket', 'Paket Kfz & Werkstatt', 'ab 1.590 €', ['Termine online', 'WhatsApp-Button', 'Chatbot'], v_feat('car', (224, 49, 49), ['Service & TÜV online', 'WhatsApp-Button', 'Richtpreise']), ''),
    ('23', 'Branchen-Paket', 'Paket Hotel & Ferienwohnung', 'ab 1.690 €', ['Direkt buchen', 'Zweisprachig', 'Social Spot'], v_feat('house', (12, 133, 153), ['Direkt buchen', 'Deutsch & Englisch', 'Galerie & Lage']), ''),
]


def slug(t):
    for a, b in [('ä', 'ae'), ('ö', 'oe'), ('ü', 'ue'), ('ß', 'ss'), ('&', ''), (' ', '-')]: t = t.lower().replace(a, b)
    return '-'.join(p for p in t.split('-') if p)


def grad_text(im, xy, t, f):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).text(xy, t, font=f, fill=255)
    g = M.brand_grad(im.width, im.height).convert('RGBA'); g.putalpha(m); im.alpha_composite(g)


def build(nr, kick, title, price, bullets, motif, note):
    im = Image.new('RGBA', (W, H), M.BG + (255,))
    g = layer(); d = ImageDraw.Draw(g)
    d.ellipse((W * .30, -H * .35, W * 1.15, H * .55), fill=(106, 59, 255, 95))
    d.ellipse((-W * .30, H * .20, W * .45, H * .85), fill=(255, 61, 139, 40))
    im.alpha_composite(g.filter(ImageFilter.GaussianBlur(220)))
    # Kopf: Logo + Nummer
    lg = M.LOGO.crop(M.LOGO.getbbox()); lw = 230 * S; lg = lg.resize((lw, int(lw * lg.height / lg.width)), Image.LANCZOS)
    im.alpha_composite(lg, (64 * S, 62 * S))
    dr = ImageDraw.Draw(im); fk = M.F('bold', 24 * S); tk = kick.upper()
    # Kicker als dezentes Etikett oben rechts
    kw = int(fk.getlength(tk) + 0.14 * 24 * S * len(tk)) + 48 * S
    dr.rounded_rectangle((W - 64 * S - kw, 58 * S, W - 64 * S, 58 * S + 52 * S), 26 * S, outline=(90, 90, 110, 255), width=2 * S)
    x = W - 64 * S - kw + 24 * S
    for ch in tk:
        dr.text((x, 70 * S), ch, font=fk, fill=(210, 210, 222)); x += fk.getlength(ch) + 0.14 * 24 * S
    # Motiv
    motif(im, (70 * S, 150 * S, W - 70 * S, 740 * S))
    dr = ImageDraw.Draw(im)
    if note:
        fn = M.F('semi', 20 * S); tn = note
        dr.text((W - 70 * S - fn.getlength(tn), 752 * S), tn, font=fn, fill=(120, 120, 134))
    # Titel – passt sich automatisch an die Breite an
    size = 92
    while M.F('black', size * S).getlength(title) > W - 140 * S: size -= 2
    ft = M.F('black', size * S)
    dr.text((68 * S, 800 * S), title, font=ft, fill=WHITE)
    # Preis-Pille im Markenverlauf
    fp = M.F('black', 44 * S); bb = fp.getbbox(price); pw = bb[2] - bb[0] + 64 * S; ph = 88 * S
    pg = M.brand_grad(pw, ph).convert('RGBA'); pg.putalpha(M.round_mask(pw, ph, ph // 2)); im.alpha_composite(pg, (68 * S, 948 * S))
    dr = ImageDraw.Draw(im); dr.text((68 * S + 32 * S - bb[0], 948 * S + (ph - (bb[3] - bb[1])) / 2 - bb[1]), price, font=fp, fill=(255, 255, 255))
    # Stichpunkte
    fb = M.F('semi', 30 * S); x = 68 * S; y = 1080 * S
    for k, b in enumerate(bullets):
        if k:
            dr.ellipse((x + 14 * S, y + 17 * S, x + 24 * S, y + 27 * S), fill=VIO_L + (255,)); x += 38 * S
        dr.text((x, y), b, font=fb, fill=MUTED); x += fb.getlength(b)
    # Fuß rechts
    fu = M.F('bold', 26 * S); tu = 'scrollwerk.de'
    dr.text((W - 68 * S - fu.getlength(tu), 975 * S), tu, font=fu, fill=VIO_L)
    out = im.convert('RGB').resize((1200, 1200), Image.LANCZOS)
    name = f'{nr}-{slug(title)}.jpg'
    out.save(os.path.join(OUT, name), quality=93, subsampling=0)
    return out, name


if __name__ == '__main__':
    for f in os.listdir(OUT):
        if f.endswith('.jpg'): os.remove(os.path.join(OUT, f))
    thumbs = []
    for it in ITEMS:
        o, n = build(*it); thumbs.append(o); print(n)
    # Übersicht wie im Katalog-Raster
    tw = 400; cols = 4; rows = (len(thumbs) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * (tw + 16) + 16, rows * (tw + 16) + 16), (10, 10, 14))
    for k, t in enumerate(thumbs):
        sheet.paste(t.resize((tw, tw), Image.LANCZOS), (16 + (k % cols) * (tw + 16), 16 + (k // cols) * (tw + 16)))
    sheet.save(os.path.join(OUT, '_uebersicht.jpg'), quality=90)
