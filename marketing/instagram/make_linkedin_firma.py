"""LinkedIn-Unternehmensseite: Logo (400x400) und Titelbild (1128x191)."""
import os
from PIL import Image, ImageDraw, ImageFilter
import make as M
INK = (14, 14, 22); PAPER = (247, 246, 242)
# Logo: Bildmarke auf hellem Grund
mk = Image.open(os.path.join(M.BRAND, 'scrollwerk-mark-1024.png')).convert('RGBA')
lo = Image.new('RGBA', (400, 400), PAPER + (255,)); m = mk.resize((300, 300), Image.LANCZOS); lo.alpha_composite(m, (50, 50))
lo.convert('RGB').save(os.path.join(M.HERE, 'linkedin/firma-logo.png'))
# Titelbild
W, H = 1128, 191
im = Image.new('RGBA', (W, H), PAPER + (255,))
g = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(g)
d.ellipse((W - 520, -260, W + 80, 300), fill=(106, 59, 255, 40)); d.ellipse((W - 300, 40, W + 200, 460), fill=(255, 61, 139, 26))
im.alpha_composite(g.filter(ImageFilter.GaussianBlur(70)))
dr = ImageDraw.Draw(im)
x0 = 300   # links liegt das Logo der Unternehmensseite
dr.text((x0, 46), 'Hier hört das Scrollen auf.', font=M.F('black', 40), fill=INK)
dr.text((x0, 102), 'Webdesign aus Bielefeld – Websites, Werbeclips & Branding.', font=M.F('semi', 21), fill=(93, 94, 102))
im.alpha_composite(M.brand_grad(56, 4).convert('RGBA'), (x0, 146))
dr.text((x0 + 72, 137), 'scrollwerk.de', font=M.F('semi', 18), fill=(91, 46, 240))
im.convert('RGB').save(os.path.join(M.HERE, 'linkedin/firma-titelbild.png'))
print('ok')
