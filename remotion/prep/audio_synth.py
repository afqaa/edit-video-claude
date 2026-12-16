"""Synthesised sound effects and a soft instrumental bed (numpy, no samples)."""
import wave
import numpy as np
SR = 48000
# ---------------------------------------------------------------- audio synthesis
def write_wav(path, x):
    x = np.clip(x, -1, 1)
    st = np.stack([x, x], 1) if x.ndim == 1 else x
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())

def lp(x, fc):
    """one-pole lowpass with per-sample cutoff array or scalar"""
    if np.isscalar(fc):  # fast FFT path: gentle 1st-order-like rolloff
        X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
        return np.fft.irfft(X / np.sqrt(1 + (f / fc) ** 2), len(x))
    fc = np.broadcast_to(np.asarray(fc, float), x.shape)
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.zeros_like(x); s = 0.0
    for i in range(len(x)):
        s = (1 - a[i]) * x[i] + a[i] * s; y[i] = s
    return y

rng = np.random.default_rng(7)
def tvec(d): return np.arange(int(d * SR)) / SR

def sfx_whoosh():
    t = tvec(0.5); n = rng.standard_normal(len(t))
    fc = 300 + 5000 * np.sin(np.pi * t / 0.5) ** 2
    y = lp(n, fc) - lp(n, fc * 0.25)
    env = np.sin(np.pi * np.clip(t / 0.5, 0, 1)) ** 1.5
    return 0.5 * y * env / (np.abs(y).max() + 1e-9)

def sfx_impact():
    t = tvec(1.2)
    f = 45 + 110 * np.exp(-t / 0.06)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.tanh(2.2 * np.sin(ph)) * np.exp(-t / 0.35)
    n = rng.standard_normal(len(t)); burst = lp(n, 2500) * np.exp(-t / 0.04)
    y = body + 0.6 * burst / (np.abs(burst).max() + 1e-9)
    return 0.8 * y / np.abs(y).max()

def sfx_boom():  # vine-boom style
    t = tvec(1.4)
    f = 52 + 70 * np.exp(-t / 0.05)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.tanh(3 * (np.sin(ph) + 0.4 * np.sin(2 * ph))) * np.exp(-t / 0.5)
    y *= np.clip(t / 0.004, 0, 1)
    return 0.8 * lp(y, 900) / np.abs(lp(y, 900)).max()

def sfx_pop(level=0.55):
    t = tvec(0.12)
    f = 350 + 900 * np.clip(t / 0.04, 0, 1)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.03)
    return level * y

def sfx_scratch():
    t = tvec(0.45)
    rate = 1 + 1.8 * np.sin(2 * np.pi * 7 * t)
    f = 220 * np.abs(rate) + 40
    ph = np.cumsum(f) / SR
    saw = 2 * (ph % 1) - 1
    n = rng.standard_normal(len(t))
    y = lp(saw, 3000) * 0.6 + (n - lp(n, 1500)) * 0.25 * np.abs(np.sin(2 * np.pi * 7 * t))
    env = np.clip(t / 0.01, 0, 1) * np.clip((0.45 - t) / 0.08, 0, 1)
    return 0.55 * y * env / np.abs(y).max()

def sfx_bell():
    t = tvec(1.6); y = np.zeros_like(t)
    for f, a, d in ((1568, 1, 1.1), (3136, .35, .6), (4327, .25, .35), (2350, .15, .8)):
        y += a * np.sin(2 * np.pi * f * t) * np.exp(-t / d)
    y *= np.clip(t / 0.002, 0, 1)
    return 0.32 * y / np.abs(y).max()

def sfx_boing():
    t = tvec(0.6)
    f = 160 + 260 * t / 0.6 + 60 * np.sin(2 * np.pi * 16 * t) * np.exp(-t / 0.25)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.25) * np.clip(t / 0.005, 0, 1)
    return 0.5 * y

SFX = {"whoosh": sfx_whoosh, "impact": sfx_impact, "boom": sfx_boom, "pop": sfx_pop,
       "pop_soft": lambda: sfx_pop(0.3), "scratch": sfx_scratch, "bell": sfx_bell, "boing": sfx_boing}

def music_bed(total):
    """Soft warm instrumental pad + gentle keys, 76 bpm, no vocals."""
    t = np.arange(int(total * SR)) / SR
    beat = 60 / 76; bar = 4 * beat
    chords = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 65]]  # Am7 Fmaj7 Cmaj7 G7
    m2f = lambda m: 440 * 2 ** ((m - 69) / 12)
    pad = np.zeros_like(t); keys = np.zeros_like(t); bass = np.zeros_like(t)
    nb = int(total / bar) + 1
    for b in range(nb):
        ch = chords[b % 4]; t0 = b * bar
        i0, i1 = int(t0 * SR), min(len(t), int((t0 + bar + 0.6) * SR))
        if i0 >= len(t): break
        tt = t[i0:i1] - t0
        env = np.clip(tt / 0.9, 0, 1) * np.clip((bar + 0.6 - tt) / 0.9, 0, 1)
        for m in ch:
            f = m2f(m)
            pad[i0:i1] += env * (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.003 * tt + 1)) * 0.12
        bass[i0:i1] += env * np.sin(2 * np.pi * m2f(ch[0] - 12) * tt) * 0.25
        for k in range(8):  # soft arpeggio, eighth notes
            ts = t0 + k * beat / 2
            j0, j1 = int(ts * SR), min(len(t), int((ts + 0.9) * SR))
            if j0 >= len(t): break
            ttt = t[j0:j1] - ts
            f = m2f(ch[[0, 2, 3, 1, 2, 3, 1, 2][k]] + 12)
            keys[j0:j1] += np.sin(2 * np.pi * f * ttt) * np.exp(-ttt / 0.25) * np.clip(ttt / 0.004, 0, 1) * 0.1
    y = pad + lp(keys, 2500) + bass
    y = lp(y, 2200)
    # simple stereo widening + room
    d = int(0.023 * SR)
    left = y.copy(); right = np.concatenate([np.zeros(d), y[:-d]])
    for dl, g in ((0.11, .25), (0.19, .18), (0.31, .12)):
        k = int(dl * SR)
        left[k:] += g * y[:-k]; right[k:] += g * y[:-k] * 0.9
    st = np.stack([left, right], 1)
    return st / np.abs(st).max()

