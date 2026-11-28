"""LinkedIn-Banner fürs persönliche Profil (1584x396). Links unten liegt das Profilbild → Inhalte rechts."""
import os
from PIL import Image, ImageDraw, ImageFilter
import make as M
W, H = 1584, 396
im = Image.new('RGBA', (W, H), M.BG + (255,))
g = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(g)
d.ellipse((W * 0.52, -260, W * 1.02, 300), fill=(106, 59, 255, 120))
d.ellipse((W * 0.78, 120, W * 1.15, 620), fill=(255, 61, 139, 85))
d.ellipse((-200, 180, 420, 700), fill=(255, 107, 44, 45))
im.alpha_composite(g.filter(ImageFilter.GaussianBlur(110)))
# feines Punktraster
dots = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dd = ImageDraw.Draw(dots)
for x in range(0, W, 28):
    for y in range(0, H, 28): dd.ellipse((x, y, x + 2, y + 2), fill=(255, 255, 255, 14))
im.alpha_composite(dots)
# Handy-Fächer ganz rechts (dezent)
shots = ['vestier-mobile.webp', 'speisekarte-mobile.webp', 'schwarzstich-mobile.webp']
pw, big = 92, 230
for k, s in enumerate(shots):
    ph = Image.new('RGBA', (big + 200, int(big * 2.16) + 220), (0, 0, 0, 0))
    M.phone(ph, os.path.join(M.IMG, s), 100, 80, big)          # groß zeichnen (richtige Rundungen), dann verkleinern
    ph = ph.resize((int(ph.width * pw / big), int(ph.height * pw / big)), Image.LANCZOS)
    ang = (k - 1) * 8
    r = ph.rotate(-ang, resample=Image.BICUBIC, expand=True)
    im.alpha_composite(r, (int(W - 440 + k * 104), int(14 + abs(k - 1) * 26)))
# Text rechts der Mitte
x0 = 470
M.pill(im, 'BWL-STUDENT · FHM BIELEFELD', x0, 62, size=22)
M.text(im, (x0, 112), 'Hier hört das', 70, 'black')
lay = Image.new('L', (W, H), 0); ImageDraw.Draw(lay).text((x0, 186), 'Scrollen', font=M.F('black', 70), fill=255)
gw = M.brand_grad(W, H).convert('RGBA'); gw.putalpha(lay); im.alpha_composite(gw)
sw = M.F('black', 70).getlength('Scrollen ')
M.text(im, (x0 + sw, 186), 'auf.', 70, 'black')
M.text(im, (x0, 284), 'Websites · Werbeclips · Chatbots für Betriebe in OWL', 26, 'semi', (205, 205, 212))
M.text(im, (x0, 326), 'Gründer von Scrollwerk', 26, 'bold', (240, 240, 244))
M.text(im, (x0 + M.F('bold', 26).getlength('Gründer von Scrollwerk  ·  '), 326), 'scrollwerk.de', 26, 'bold', M.LIME)
M.text(im, (x0 + M.F('bold', 26).getlength('Gründer von Scrollwerk  '), 326), '·', 26, 'bold', (150, 150, 158))
M.save(im, 'linkedin/banner-profil.png')
# Vorschau mit Profilbild-Platzhalter (Desktop-Position)
pv = im.convert('RGB').copy(); pd = ImageDraw.Draw(pv)
pd.ellipse((36, 236, 36 + 300, 236 + 300), fill=(230, 230, 230), outline=(255, 255, 255), width=8)
canvas = Image.new('RGB', (W, H + 200), (243, 242, 239)); canvas.paste(pv, (0, 0))
canvas.save('linkedin/banner-vorschau.png')
