#!/usr/bin/env python3
"""Synthesise royalty-free sound effects (48 kHz stereo WAV). Usage: make_sfx.py <out_dir>"""
import numpy as np, wave, sys, os
SR = 48000; OUT = sys.argv[1]; rng = np.random.default_rng(7)
def save(name, x, width=0.0):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.89
    l = x; r = np.roll(x, int(width * SR / 1000)) if width else x
    st = (np.stack([l, r], 1) * 32767).astype(np.int16)
    with wave.open(os.path.join(OUT, name + ".wav"), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
def t(d): return np.arange(int(d * SR)) / SR
def onepole(x, a):  # simple low-pass with time-varying coefficient a (0..1)
    y = np.zeros_like(x); acc = 0.0
    a = np.broadcast_to(a, x.shape)
    for i in range(len(x)): acc += a[i] * (x[i] - acc); y[i] = acc
    return y
def bandsweep(d, f0, f1, env, q=2.2):
    """Noise through a resonant band-pass (RBJ biquad) whose centre sweeps f0 -> f1."""
    n = rng.standard_normal(len(t(d))); f = np.geomspace(f0, f1, len(n)); y = np.zeros_like(n)
    x1 = x2 = y1 = y2 = 0.0
    for i in range(len(n)):
        w = 2 * np.pi * f[i] / SR; al = np.sin(w) / (2 * q); c = np.cos(w); a0 = 1 + al
        b0, b2, a1, a2 = al / a0, -al / a0, -2 * c / a0, (1 - al) / a0
        yi = b0 * n[i] + b2 * x2 - a1 * y1 - a2 * y2
        x2, x1, y2, y1 = x1, n[i], y1, yi; y[i] = yi
    return y * env

# whoosh: noise band sweeping up then down, smooth swell
d = 0.5; tt = t(d); env = np.sin(np.pi * tt / d) ** 2
save("whoosh", bandsweep(d, 400, 3500, env) * 0.9, 0.6)
# riser into the offer section
d = 0.9; tt = t(d); env = (tt / d) ** 2 * (1 - np.exp(-(d - tt) * 40))
save("riser", bandsweep(d, 200, 6000, env) + 0.25 * np.sin(2 * np.pi * np.geomspace(300, 900, len(tt)).cumsum() / SR) * env, 0.8)
# pop: quick pitch-drop blip for label pop-ins
d = 0.14; tt = t(d); f = 950 * np.exp(-tt * 14) + 260
save("pop", np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 38))
# tick: tiny click for the counter
d = 0.035; tt = t(d)
save("tick", (np.sin(2 * np.pi * 2400 * tt) + 0.4 * rng.standard_normal(len(tt))) * np.exp(-tt * 260))
# ding: bell (E6) with inharmonic partials
d = 1.6; tt = t(d); x = 0
for k, (m, a, dec) in enumerate([(1, 1, 3), (2.01, .45, 4.5), (3.0, .25, 6), (4.17, .15, 8), (5.43, .08, 10)]):
    x = x + a * np.sin(2 * np.pi * 1318.5 * m * tt) * np.exp(-tt * dec)
save("ding", x * (1 - np.exp(-tt * 900)), 0.4)
# sparkle: cascade of random high pings
d = 1.1; tt = t(d); x = np.zeros_like(tt)
for i in range(14):
    st = rng.uniform(0, 0.55); f = rng.uniform(2500, 6500); idx = tt >= st; u = tt[idx] - st
    x[idx] += np.sin(2 * np.pi * f * u) * np.exp(-u * rng.uniform(9, 16)) * rng.uniform(.3, 1)
save("sparkle", x, 1.2)
# impact: soft sub thump + air, for the hook landing
d = 0.6; tt = t(d); f = 110 * np.exp(-tt * 9) + 42
thump = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 7)
air = bandsweep(d, 3000, 600, np.exp(-tt * 14)) * 0.5
save("impact", thump + air)
# shutter: two short mechanical clicks
d = 0.22; tt = t(d); x = np.zeros_like(tt)
for st, a in [(0.0, 1), (0.085, .7)]:
    idx = tt >= st; u = tt[idx] - st
    x[idx] += a * (rng.standard_normal(idx.sum()) * np.exp(-u * 160) + 0.6 * np.sin(2 * np.pi * 1800 * u) * np.exp(-u * 220))
save("shutter", x)
print("ok")
