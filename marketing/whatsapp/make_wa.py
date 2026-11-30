"""WhatsApp-Business: Profilbild (640×640, kreissicher) und Titelbild (1920×1080, mittig sicher)."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'instagram'))
from PIL import Image, ImageDraw, ImageFilter
import make as M
OUT = os.path.dirname(os.path.abspath(__file__))
# Profilbild: nur das Zeichen, groß und mittig
S = 640; im = M.canvas(S, S, (0.5, 0.5), ga=85)
mk = M.MARK.crop(M.MARK.getbbox()); w = 320; mk = mk.resize((w, int(w * mk.height / mk.width)), Image.LANCZOS)
im.alpha_composite(mk, ((S - mk.width) // 2 + 6, (S - mk.height) // 2)); im.convert('RGB').save(os.path.join(OUT, 'wa-profilbild.png'))
# Titelbild 1920×1080 – Inhalt im mittleren Bereich (wird je nach Gerät beschnitten)
W, H = 1920, 1080
im = Image.new('RGBA', (W, H), M.BG + (255,))
g = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(g)
d.ellipse((W * .55, -300, W * 1.1, 600), fill=(106, 59, 255, 120)); d.ellipse((-200, 500, 700, 1300), fill=(255, 61, 139, 70))
im.alpha_composite(g.filter(ImageFilter.GaussianBlur(160)))
lg = M.LOGO.resize((520, int(520 * M.LOGO.height / M.LOGO.width)), Image.LANCZOS); im.alpha_composite(lg, ((W - lg.width) // 2, 300))
dr = ImageDraw.Draw(im)
f1 = M.F('black', 86); t1 = 'Hier hört das Scrollen auf.'
x = (W - f1.getlength(t1)) / 2
m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).text((x + f1.getlength('Hier hört das '), 470), 'Scrollen', font=f1, fill=255)
dr.text((x, 470), 'Hier hört das ', font=f1, fill=(244, 244, 246)); gw = M.brand_grad(W, H).convert('RGBA'); gw.putalpha(m); im.alpha_composite(gw)
dr = ImageDraw.Draw(im); dr.text((x + f1.getlength('Hier hört das Scrollen '), 470), 'auf.', font=f1, fill=(244, 244, 246))
f2 = M.F('semi', 38); t2 = 'Webdesign · Werbeclips · Branding · aus Bielefeld, deutschlandweit'
dr.text(((W - f2.getlength(t2)) / 2, 610), t2, font=f2, fill=(190, 190, 200))
f3 = M.F('bold', 36); t3 = 'scrollwerk.de'; dr.text(((W - f3.getlength(t3)) / 2, 690), t3, font=f3, fill=M.LIME)
im.convert('RGB').save(os.path.join(OUT, 'wa-titelbild.jpg'), quality=92)
print('ok')
