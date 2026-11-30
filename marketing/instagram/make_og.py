"""Vorschaubild für geteilte Links (Open Graph), 1200×630 – wird in 2× gezeichnet und verkleinert."""
import os
from PIL import Image, ImageDraw, ImageFilter
import make as M
S = 2; W, H = 1200 * S, 630 * S
im = Image.new('RGBA', (W, H), M.BG + (255,))
g = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(g)
d.ellipse((W * .55, -H * .55, W * 1.15, H * .65), fill=(106, 59, 255, 130)); d.ellipse((-W * .2, H * .45, W * .4, H * 1.4), fill=(255, 61, 139, 70))
im.alpha_composite(g.filter(ImageFilter.GaussianBlur(170 * S)))
lg = M.LOGO.crop(M.LOGO.getbbox()); lw = 300 * S; lg = lg.resize((lw, int(lw * lg.height / lg.width)), Image.LANCZOS); im.alpha_composite(lg, (90 * S, 92 * S))
f1 = M.F('black', 92 * S); x, y = 86 * S, 210 * S
dr = ImageDraw.Draw(im); dr.text((x, y), 'Hier hört das', font=f1, fill=(244, 244, 246))
y2 = y + 104 * S
m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).text((x, y2), 'Scrollen', font=f1, fill=255)
gw = M.brand_grad(W, H).convert('RGBA'); gw.putalpha(m); im.alpha_composite(gw)
dr = ImageDraw.Draw(im); dr.text((x + f1.getlength('Scrollen '), y2), 'auf.', font=f1, fill=(244, 244, 246))
f2 = M.F('semi', 32 * S); dr.text((90 * S, 470 * S), 'Websites · Werbeclips · Branding · Chatbots', font=f2, fill=(200, 200, 210))
f3 = M.F('bold', 28 * S); t3 = 'scrollwerk.de'; dr.text((90 * S, 530 * S), t3, font=f3, fill=M.LIME)
f4 = M.F('semi', 26 * S); t4 = 'Bielefeld · OWL · remote'; dr.text((90 * S + f3.getlength(t3) + 26 * S, 532 * S), t4, font=f4, fill=(150, 150, 162))
out = im.convert('RGB').resize((1200, 630), Image.LANCZOS)
out.save(os.path.join(M.ROOT, 'portfolio', 'img', 'og.jpg'), quality=90, subsampling=0)
print('ok')
