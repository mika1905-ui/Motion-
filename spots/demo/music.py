"""Musik + Klickgeräusche für die Website-Demo und Zusammenführen mit dem Video.
Ruhiger, moderner Beat (100 BPM): warme Flächen, gezupfte Arpeggios, weicher Kick, leise Hi-Hats.
Klick-Sound exakt auf jedem Klick, Whoosh bei Szenenwechseln, sanfter Akkord zum Abschlussbild.
Aufruf: python3 music.py desktop|tablet|phone   → out/scrollwerk-demo-<gerät>.mp4"""
import os, sys, json, wave, subprocess
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

HERE = os.path.dirname(os.path.abspath(__file__))
DEV = sys.argv[1] if len(sys.argv) > 1 else 'desktop'
T = json.load(open(os.path.join(HERE, 'out', f'{DEV}-timing.json')))
SR = 48000; BPM = 100; BEAT = 60 / BPM; BAR = 4 * BEAT
DUR = T['total'] / T['fps']; N = int((DUR + .5) * SR)
rng = np.random.default_rng(3)

def note(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def env(n, a, r, sus=1.0):
    e = np.ones(n) * sus; na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na) * sus if sus else np.linspace(0, 1, na)
    nr = min(n, int(r * SR)); e[-nr:] *= np.linspace(1, 0, nr); return e
L = np.zeros(N); R = np.zeros(N); duck = np.ones(N)
def add(sig, t, g=1., pan=0.):
    i = int(t * SR)
    if i >= N: return
    sig = sig[:N - i]; L[i:i + len(sig)] += sig * g * (1 - max(0, pan)); R[i:i + len(sig)] += sig * g * (1 + min(0, pan))

# Akkorde (je 1 Takt): Cmaj9 – Am9 – Fmaj9 – G6/9
CH = [[48, 55, 59, 62, 64], [45, 52, 55, 59, 60], [41, 48, 52, 55, 57], [43, 50, 52, 57, 59]]
END = T['end']
bars = int(np.ceil(DUR / BAR)) + 1
for b in range(bars):
    t0 = b * BAR
    if t0 > DUR: break
    ch = CH[b % 4]; n = int(BAR * SR * 1.15)
    tt = np.arange(n) / SR
    # Fläche: leicht verstimmte Sägezähne, weich gefiltert
    pad = sum(sum(((f * d * tt) % 1 * 2 - 1) for d in (0.997, 1.003)) for f in (note(m + 12) for m in ch[1:]))
    pad = lp(pad, 1400) * env(n, .6, .7) * .028
    add(pad, t0, 1, -.15); add(np.roll(pad, 240), t0, 1, .15)
    # Bass (Sinus, Grundton) auf 1 und 3
    for k2 in (0, 2):
        nb = int(BEAT * 1.9 * SR); tb = np.arange(nb) / SR
        bs = np.sin(2 * np.pi * note(ch[0] - 12) * tb) * env(nb, .01, .3) * .16
        add(bs, t0 + k2 * BEAT)
    # Arpeggio in Achteln (ab Takt 2)
    if b >= 1:
        seq = [ch[1] + 12, ch[3] + 12, ch[4] + 12, ch[2] + 24, ch[4] + 12, ch[3] + 12, ch[2] + 12, ch[3] + 12]
        for s8, m in enumerate(seq):
            na = int(.5 * SR); ta = np.arange(na) / SR; f = note(m)
            pl = (np.sin(2 * np.pi * f * ta) + .3 * np.sin(4 * np.pi * f * ta)) * np.exp(-ta * 9) * .05
            add(pl, t0 + s8 * BEAT / 2, 1, .35 if s8 % 2 else -.35)
    # Schlagzeug (ab Takt 2): weicher Kick 1+3, Clap 2+4 (ab Takt 3), Hi-Hats auf den Offbeats
    if b >= 1:
        for k2 in range(4):
            tb = t0 + k2 * BEAT
            if k2 in (0, 2):
                nk = int(.35 * SR); tk = np.arange(nk) / SR; fk = 48 + 70 * np.exp(-tk * 30)
                kick = np.sin(2 * np.pi * np.cumsum(fk) / SR) * np.exp(-tk * 9) * .5; add(kick, tb)
                i = int(tb * SR); dn = int(.3 * SR); duck[i:i + dn] = np.minimum(duck[i:i + dn], 1 - .45 * np.exp(-np.arange(min(dn, N - i)) / SR * 9))
            if k2 in (1, 3) and b >= 2:
                nc = int(.25 * SR); cl = hp(lp(rng.standard_normal(nc), 3500), 900) * np.exp(-np.arange(nc) / SR * 22) * .07; add(cl, tb, 1, .05)
            nh = int(.06 * SR); hh = hp(rng.standard_normal(nh), 8000) * np.exp(-np.arange(nh) / SR * 70) * .03
            add(hh, tb + BEAT / 2, 1, .25)
# Musik weich unter die Klicks
L *= duck; R *= duck

# Klickgeräusch: kurzer, trockener „Tick“
def click():
    n = int(.05 * SR); t = np.arange(n) / SR
    s = (np.sin(2 * np.pi * 2600 * t) * np.exp(-t * 160) * .5 + hp(rng.standard_normal(n), 2500) * np.exp(-t * 250) * .35)
    return s * .55
for c in T['clicks']: add(click(), c - .005, 1, 0)
# Whoosh bei Szenenwechseln
def whoosh(d=.7):
    n = int(d * SR); x = rng.standard_normal(n); out = np.zeros(n); seg = n // 12
    for j in range(12):
        f = 400 + 3800 * np.sin(np.pi * (j + .5) / 12); a = j * seg; out[a:a + seg] = hp(lp(x[a:a + seg], min(f * 1.6, 20000)), f * .5)
    return out * np.sin(np.linspace(0, np.pi, n)) ** 2 * .09
for c in T['cuts'] + [END]: add(whoosh(), c - .4, 1, 0)
# Abschluss: sanfter Akkord + Glocke
ne = int(3.5 * SR); te = np.arange(ne) / SR
chime = sum(np.sin(2 * np.pi * note(m) * te) * np.exp(-te * (1.4 + i * .3)) for i, m in enumerate([72, 76, 79, 83])) * .05
add(chime, END + .05, 1, 0)

# Hall
ir_n = int(1.6 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR * 3.2); ir = lp(ir, 5000); ir /= np.abs(ir).sum() / 6
Lw = fftconvolve(L, ir)[:N]; Rw = fftconvolve(R, np.roll(ir, 300))[:N]
L = L + .22 * Lw; R = R + .22 * Rw
# Ein- und Ausblenden, Lautstärke
fade_in = int(.6 * SR); fade_out = int(1.2 * SR)
for ch_ in (L, R): ch_[:fade_in] *= np.linspace(0, 1, fade_in); ch_[-fade_out:] *= np.linspace(1, 0, fade_out)
mx = max(np.abs(L).max(), np.abs(R).max()); L *= .89 / mx; R *= .89 / mx
st = np.stack([L, R], 1)
wav = os.path.join(HERE, 'out', f'{DEV}.wav')
with wave.open(wav, 'w') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes())
vid = os.path.join(HERE, 'out', f'scrollwerk-demo-{DEV}-video.mp4'); out = os.path.join(HERE, 'out', f'scrollwerk-demo-{DEV}.mp4')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vid, '-i', wav, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], check=True)
print('fertig', out)
