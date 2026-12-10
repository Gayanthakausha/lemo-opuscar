# score + narration + foley + breeze -> mix.wav (48 kHz stereo, 15 s)
# usage (repo root): .venv/bin/python styles/storybook-diorama/demo/mix.py [out.wav]
# inputs: voices/v*.wav + dur.json; voice start times from VO in timeline.js; cue times mirror T in timeline.js
import json, os, re, sys
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.path.abspath(os.path.join(HERE, '../../..'))
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
import sfx as S, pluck as P
SR = S.SR; DUR = 15.0; N = int(DUR * SR); BEAT = 60 / 96
OUT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(HERE, 'mix.wav')
rng = np.random.default_rng(11)

def mono(x): return np.asarray(x, dtype=np.float64)
def bus(): return np.zeros((N, 2))
def at(t): return int(t * SR)

# ---- score: nylon guitar, C major pentatonic, 96 bpm. (beat, note, velocity). Rests: beat 11 and beat 17 (silences) ----
SCORE = [(0, 'C3', .55), (1, 'G3', .45), (1.5, 'C4', .4), (2, 'E4', .45), (3, 'G3', .4), (3.5, 'D4', .4),
         (4, 'A2', .5), (5, 'E3', .42), (5.5, 'A3', .4), (6, 'C4', .45), (7, 'E3', .4), (7.5, 'C4', .38),
         (8, 'G2', .5), (9, 'D3', .42), (9.5, 'G3', .4), (10, 'E4', .4),
         (14, 'G3', .3), (14.5, 'C4', .32), (15, 'E4', .36),
         (16, 'C3', .45), (16.5, 'G3', .38),
         (18, 'C3', .5), (18.5, 'G3', .42), (19, 'E4', .45), (20, 'A3', .42), (21, 'E4', .4), (22, 'C3', .45), (22, 'G3', .4), (22.05, 'E4', .38)]
music = bus()
for b, note, v in SCORE:
    x = mono(P.pluck('nylon_guitar', note, 2.8, vel=v))
    S.add(music, x, b * BEAT, 1.0, pan=-.15 + .3 * ((hash(note) % 5) / 4))
music = np.stack([S.lp(music[:, 0], 5200), S.lp(music[:, 1], 5200)], 1)
# silences: music out 6.85-7.6 and 10.65-11.3, with short ramps
g = np.ones(N)
for a, b in [(6.78, 7.6), (10.6, 11.3)]:
    i, j = at(a), at(b); g[i:j] = 0; g[i - 3000:i] = np.linspace(1, 0, 3000); g[j:j + 3000] = np.linspace(0, 1, 3000)
g[at(14.2):] *= np.linspace(1, 0, N - at(14.2)) ** 1.5          # last chord fades by 15.0
music *= g[:, None]

# ---- narration ----
dur = json.load(open(os.path.join(HERE, 'voices', 'dur.json')))
VO = re.findall(r"\['(v\d+)',\s*([\d.]+)\]", open(os.path.join(HERE, 'timeline.js')).read().split('export const VO')[1])
vo = bus(); voice_spans = []
for vid, t0 in [(a, float(b)) for a, b in VO]:
    w, sr = sf.read(os.path.join(HERE, 'voices', vid + '.wav'));  w = w if w.ndim == 1 else w[:, 0]
    w = resample_poly(w, SR, sr) if sr != SR else w
    w = S.compress(S.hp(w, 90), thr=.3, ratio=2.5)
    S.add(vo, w * .9, t0, 1.0, 0.0); voice_spans.append((t0, t0 + dur[vid]))
# duck the music about 10 dB under the voice
duck = np.ones(N)
for a, b in voice_spans:
    i, j = at(a - .1), at(b + .25); duck[i:j] = .32
duck = np.convolve(duck, np.ones(2400) / 2400, 'same')
music *= duck[:, None] * .75

# ---- foley (small, round) ----
fx = bus()
def roll(t0, t1, v=.16):
    d = t1 - t0; n = int(d * SR); x = S.bp(rng.standard_normal(n), 120, 600) * (.6 + .4 * np.sin(np.arange(n) / SR * 2 * np.pi * 7))
    e = np.minimum(1, np.arange(n) / (.25 * SR)) * np.minimum(1, (n - np.arange(n)) / (.45 * SR))
    S.add(fx, x * e * v / (np.abs(x).max() + 1e-9), t0, 1.0, 0.0)
    for t in np.arange(t0 + .2, t1 - .3, .36): S.add(fx, mono(S.click(.55, .12)), t, 1.0, 0.0)      # soft rail-joint ticks
roll(0.0, 3.2); roll(10.3, 11.1, .12); roll(12.2, 15.0, .2)
S.add(fx, mono(S.clack(.8, .35)), 3.2); S.add(fx, mono(S.thump(.2, 120)), 3.22)                      # wooden click when the train stops
for t, n in [(5.45, 'G5'), (6.85, 'C6')]: S.add(fx, mono(P.pluck('kalimba', n, 1.2, vel=.5)), t, .5, .3)    # light pluck as a strip finishes
S.add(fx, mono(S.whoosh(.55, .45)), 7.6, 1.0, -.1); S.add(fx, mono(S.thump(.25, 140)), 8.5)         # lid lifts / settles
S.add(fx, mono(S.whoosh(1.0, .16)), 8.8, 1.0, .2)                                                    # axle slides
S.add(fx, mono(S.click(1.1, .35)), 9.9); S.add(fx, mono(S.click(1.7, .35)), 10.5, 1.0, .3)          # ring ticks (red lower, blue higher)
S.add(fx, mono(S.pop(.3)), 10.3)                                                                      # lime stripes
S.add(fx, mono(S.whoosh(.6, .3)), 11.3, 1.0, .1); S.add(fx, mono(S.thump(.55, 80)), 12.0)           # lid lowers / lands
def chirp(t0, f0, f1, d=.09, v=.12, pan=.5):
    n = int(d * SR); tt = np.arange(n) / SR; ph = 2 * np.pi * (f0 * tt + (f1 - f0) * tt ** 2 / (2 * d))
    S.add(fx, np.sin(ph) * np.hanning(n) * v, t0, 1.0, pan)
for k in range(3): chirp(13.55 + k * .16, 3600, 4700, pan=.5 + .1 * k)                              # bird crosses
for k in range(2): chirp(1.35 + k * .19, 3000, 3900, v=.05, pan=-.7)                                # far bird, shot 1

# ---- breeze ----
n = N; br = S.bp(rng.standard_normal(n), 250, 1400); br *= .55 + .45 * np.sin(np.arange(n) / SR * 2 * np.pi * .23 + 1.3)
breeze = np.stack([br, np.roll(br, 900)], 1) * .05 / (np.abs(br).max() + 1e-9) * 6
fade = np.minimum(1, np.arange(N) / (.6 * SR)) * np.minimum(1, (N - np.arange(N)) / (.4 * SR)); breeze *= fade[:, None]

mix = music + vo + fx + breeze
mix = np.stack([S.limit(mix[:, 0], .9), S.limit(mix[:, 1], .9)], 1)
sf.write(OUT, mix.astype(np.float32), SR, subtype='FLOAT')
print('wrote', OUT, f'{len(mix)/SR:.2f}s', 'peak', round(float(np.abs(mix).max()), 3))
