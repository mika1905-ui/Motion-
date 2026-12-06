"""Ton für die Reels (120 BPM): Hook gefiltert + Riser → DROP (Kick, Clap, Bass, Stabs) → Ende.
Effekte: Pop auf jedem Text, Whoosh auf Schnitten, Impact auf dem Drop, Klick auf Tipps.
Ausgabe: final/scrollwerk-reel-N.mp4 (mit Musik) und final/scrollwerk-reel-N-ohne-musik.mp4 (nur Effekte – für Trend-Sounds)."""
import os, sys, json, wave, subprocess
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

HERE = os.path.dirname(os.path.abspath(__file__)); FINAL = os.path.join(HERE, '..', 'final')
N_ = sys.argv[1] if len(sys.argv) > 1 else '1'
T = json.load(open(os.path.join(HERE, 'out', f'reel-{N_}-timing.json')))
SR = 48000; BEAT = .5; DUR = T['dur']; N = int((DUR + .3) * SR); DROP = T['drop']
rng = np.random.default_rng(11)
def note(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, f, o=2): return sosfilt(butter(o, min(f, SR / 2 - 100), 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)

def track(music=True):
    L = np.zeros(N); R = np.zeros(N); duck = np.ones(N)
    def add(sig, t, g=1., pan=0.):
        i = int(t * SR)
        if i >= N or i < 0: return
        sig = sig[:N - i]; L[i:i + len(sig)] += sig * g * (1 - max(0, pan)); R[i:i + len(sig)] += sig * g * (1 + min(0, pan))
    if music:
        CH = [[45, 52, 57, 60, 64], [41, 48, 53, 57, 60], [36, 43, 48, 52, 55], [43, 50, 55, 59, 62]]   # Am – F – C – G
        nb = int(np.ceil(DUR / BEAT)) + 1
        for b in range(nb):
            t0 = b * BEAT; ch = CH[(b // 4) % 4]; post = t0 >= DROP - 1e-6
            # Akkord-Stabs auf Offbeats (vor dem Drop gedämpft)
            n = int(.42 * SR); tt = np.arange(n) / SR
            st = sum(((note(m + 12) * d * tt) % 1 * 2 - 1) for m in ch[1:] for d in (.995, 1.005)) * np.exp(-tt * 7) * .03
            st = lp(st, 4200 if post else 700)
            add(st, t0 + BEAT / 2, 1 if post else .8, -.2); add(np.roll(st, 300), t0 + BEAT / 2, 1 if post else .8, .2)
            if post:
                # Kick
                nk = int(.3 * SR); tk = np.arange(nk) / SR; fk = 50 + 90 * np.exp(-tk * 38)
                add(np.sin(2 * np.pi * np.cumsum(fk) / SR) * np.exp(-tk * 10) * .75, t0)
                i = int(t0 * SR); dn = min(int(.35 * SR), N - i)
                if dn > 0: duck[i:i + dn] = np.minimum(duck[i:i + dn], 1 - .55 * np.exp(-np.arange(dn) / SR * 8))
                # Bass auf dem Offbeat
                nbs = int(.24 * SR); tb = np.arange(nbs) / SR; f0 = note(ch[0] - 12)
                bs = lp(((f0 * tb) % 1 * 2 - 1), 600) * np.exp(-tb * 9) * .32 + np.sin(2 * np.pi * f0 * tb) * np.exp(-tb * 7) * .2
                add(bs, t0 + BEAT / 2)
                # Clap auf 2 und 4
                if b % 2 == 1:
                    nc = int(.22 * SR); cl = hp(lp(rng.standard_normal(nc), 5000), 1000) * np.exp(-np.arange(nc) / SR * 24) * .2; add(cl, t0, 1, .05)
                # Hi-Hats in Sechzehnteln
                for q in range(4):
                    nh = int(.05 * SR); hh = hp(rng.standard_normal(nh), 9000) * np.exp(-np.arange(nh) / SR * 80) * (.05 if q % 2 else .025); add(hh, t0 + q * BEAT / 4, 1, .3 if q % 2 else -.3)
            else:
                # Hook: gefilterter Puls + leiser Kick
                nk = int(.2 * SR); tk = np.arange(nk) / SR
                add(np.sin(2 * np.pi * 55 * tk) * np.exp(-tk * 14) * .25, t0)
        # Riser in den Drop
        nr = int(DROP * SR); tr = np.arange(nr) / SR
        rs = rng.standard_normal(nr); out = np.zeros(nr); seg = max(1, nr // 16)
        for j in range(16):
            a = j * seg; out[a:a + seg] = hp(rs[a:a + seg], 300 + 5000 * (j / 16) ** 2)
        add(out * (tr / max(DROP, .1)) ** 2 * .1, 0)
        L *= duck; R *= duck
    # ── Effekte ──
    def pop():
        n = int(.09 * SR); t = np.arange(n) / SR; f = 900 + 1400 * np.exp(-t * 60)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 45) * .32
    def whoosh(d=.45):
        n = int(d * SR); x = rng.standard_normal(n); o = np.zeros(n); seg = n // 10
        for j in range(10):
            f = 500 + 4500 * np.sin(np.pi * (j + .5) / 10); a = j * seg; o[a:a + seg] = hp(lp(x[a:a + seg], f * 1.7), f * .45)
        return o * np.sin(np.linspace(0, np.pi, n)) ** 2 * .22
    def impact():
        n = int(1.1 * SR); t = np.arange(n) / SR; f = 38 + 60 * np.exp(-t * 18)
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.5) * .7 + lp(rng.standard_normal(n), 2000) * np.exp(-t * 12) * .25)
    def click():
        n = int(.04 * SR); t = np.arange(n) / SR
        return np.sin(2 * np.pi * 2700 * t) * np.exp(-t * 170) * .3 + hp(rng.standard_normal(n), 2500) * np.exp(-t * 260) * .22
    for p in T['pops']: add(pop(), p + .02, .9)
    for c in T['cuts']: add(whoosh(), c - .25, 1)
    add(whoosh(.6), DROP - .4, 1.1); add(impact(), DROP, 1)
    for c in (T.get('clicks') or []): add(click(), c, 1)
    ir_n = int(1.2 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR * 4); ir = lp(ir, 6000); ir /= np.abs(ir).sum() / 5
    L = L + .18 * fftconvolve(L, ir)[:N]; R = R + .18 * fftconvolve(R, np.roll(ir, 200))[:N]
    fo = int(.5 * SR); L[-fo:] *= np.linspace(1, 0, fo); R[-fo:] *= np.linspace(1, 0, fo)
    mx = max(np.abs(L).max(), np.abs(R).max()) or 1; return np.stack([L, R], 1) * (.9 / mx)

vid = os.path.join(HERE, 'out', f'reel-{N_}-video.mp4')
for music, suffix in [(True, ''), (False, '-ohne-musik')]:
    st = track(music); wav = os.path.join(HERE, 'out', f'reel-{N_}{suffix}.wav')
    with wave.open(wav, 'w') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes())
    out = os.path.join(FINAL, f'scrollwerk-reel-{N_}{suffix}.mp4')
    af = 'loudnorm=I=-14:TP=-1.5:LRA=11' if music else 'loudnorm=I=-18:TP=-2:LRA=11'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vid, '-i', wav, '-c:v', 'copy', '-af', af, '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], check=True)
    print('fertig', out)
