"""LinkedIn-Projektbilder (1080x1350) für ausgewählte Konzeptprojekte."""
import os, json, subprocess
import make as M
W, H = 1080, 1350
D = json.loads(subprocess.check_output(['node', '-e', "global.window={};require(process.argv[1]);console.log(JSON.stringify(window.PROJECTS))", os.path.join(M.ROOT, 'portfolio', 'data.js')]))
P = {p['id']: p for p in D}
PICK = [('vestier', 'KONZEPT · IMMOBILIEN', 'Website für Luxus-Immobilien'),
        ('speisekarte', 'KONZEPT · GASTRONOMIE', 'Digitale Speisekarte mit QR-Code'),
        ('schwarzstich', 'KONZEPT · TATTOO-STUDIO', 'Website mit eigenem Branding')]
img = lambda s: os.path.join(M.ROOT, 'portfolio', s)
for n, (pid, kick, sub) in enumerate(PICK, 1):
    p = P[pid]
    im = M.canvas(W, H, (0.5, 0.55), ga=75)
    M.pill(im, kick, 64, 70)
    ts = 92
    while M.F('black', ts).getlength(p['title']) > W - 128: ts -= 2
    M.text(im, (64, 150 + (92 - ts) // 2), p['title'], ts, 'black')
    M.text(im, (64, 260), sub, 36, 'semi', M.MUTED)
    M.laptop(im, img(p['images'][0]), 110, 420, 760)
    M.phone(im, img(p['mobile']), 760, 560, 230)
    M.text(im, (64, H - 165), 'Konzeptprojekt mit fiktiver Marke', 24, 'semi', (130, 130, 140))
    M.footer(im, 'scrollwerk.de')
    M.save(im, f'linkedin/{n}-{pid}.jpg')
