"""LinkedIn-Banner, ruhige Variante (1584x396) – hell und dunkel.
Links unten liegt das Profilbild → Text beginnt rechts davon, Geräte ganz rechts, nichts gekippt."""
import os
from PIL import Image, ImageDraw, ImageFilter
import make as M

W, H = 1584, 396
INK = (14, 14, 22); PAPER = (247, 246, 242); VIO = (91, 46, 240)
LOGO_D = Image.open(os.path.join(M.BRAND, 'scrollwerk-logo-dunkel.png')).convert('RGBA')
LOGO_H = Image.open(os.path.join(M.BRAND, 'scrollwerk-logo-hell.png')).convert('RGBA')


def devices(im, dark):
    """Laptop (VÉSTIER) + Handy (Café Weidenhof), groß gezeichnet und sauber verkleinert."""
    big = Image.new('RGBA', (1400, 1000), (0, 0, 0, 0))
    M.laptop(big, os.path.join(M.IMG, 'vestier-1.webp'), 120, 120, 900)
    M.phone(big, os.path.join(M.IMG, 'speisekarte-mobile.webp'), 900, 300, 250)
    big = big.crop(big.getbbox())
    s = 240 / big.height
    big = big.resize((int(big.width * s), int(big.height * s)), Image.LANCZOS)
    im.alpha_composite(big, (W - big.width - 56, (H - big.height) // 2 + 6))


def build(dark):
    bg = INK if dark else PAPER
    fg = (244, 244, 246) if dark else INK
    mu = (160, 160, 170) if dark else (96, 97, 106)
    im = Image.new('RGBA', (W, H), bg + (255,))
    g = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(g)
    d.ellipse((W - 760, -300, W + 120, 520), fill=(106, 59, 255, 70 if dark else 34))
    d.ellipse((W - 420, 120, W + 260, 700), fill=(255, 61, 139, 40 if dark else 18))
    im.alpha_composite(g.filter(ImageFilter.GaussianBlur(120)))
    devices(im, dark)
    x0 = 430
    lg = (LOGO_H if dark else LOGO_D); lg = lg.resize((210, int(210 * lg.height / lg.width)), Image.LANCZOS)
    im.alpha_composite(lg, (x0, 66))
    dr = ImageDraw.Draw(im)
    dr.text((x0, 128), 'Webdesign aus Bielefeld', font=M.F('black', 40), fill=fg)
    dr.text((x0, 178), 'Websites, die Anfragen bringen – plus Werbeclips & Branding.', font=M.F('semi', 27), fill=mu)
    # dünne Linie im Markenverlauf
    gl = M.brand_grad(64, 4).convert('RGBA'); im.alpha_composite(gl, (x0, 250))
    f = M.F('semi', 19); y = 272; x = x0
    for k, (t, c) in enumerate([('BWL-Student an der FHM Bielefeld', fg), ('Gründer von Scrollwerk', fg), ('scrollwerk.de', VIO if not dark else (190, 168, 255))]):
        if k:
            dr.text((x, y), '·', font=f, fill=mu); x += f.getlength('·') + 12
        dr.text((x, y), t, font=f, fill=c); x += f.getlength(t) + 12
    return im


if __name__ == '__main__':
    for dark, name in [(False, 'hell'), (True, 'dunkel')]:
        im = build(dark)
        M.save(im, f'linkedin/banner-{name}.png')
        pv = im.convert('RGB'); pd = ImageDraw.Draw(pv)
        pd.ellipse((36, 236, 336, 536), fill=(210, 210, 214), outline=(255, 255, 255), width=8)
        c = Image.new('RGB', (W, H + 180), (243, 242, 239)); c.paste(pv, (0, 0)); c.save(os.path.join(M.HERE, f'linkedin/banner-{name}-vorschau.png'))
