#!/usr/bin/env python3
"""Synthesise two short royalty-free instrumental beds for the Stories (48 kHz stereo WAV).

Everything here is generated from scratch (no samples), so the music is free to use in
branded content.  Both beds are 120 BPM in F major (F - C - Dm - Bb), one bar per chord,
so a beat lands every 15 frames at 30 fps and the edits can cut on the beat.

  upbeat.wav  plucks, pad, bass, soft four-on-the-floor, claps, shaker, bell motif
  soft.wav    same harmony, no kick/clap: warm pad, gentle plucks, light shaker, bell

Usage: make_music.py <out_dir> [seconds]
"""
import numpy as np, wave, sys, os

SR = 48000
OUT = sys.argv[1]
DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 16.0
BEAT = 0.5
N = int(DUR * SR)
rng = np.random.default_rng(11)

def hz(m): return 440.0 * 2 ** ((m - 69) / 12)

# chord roots (MIDI) and triads: F, C, Dm, Bb
CHORDS = [(53, [0, 4, 7]), (48, [0, 4, 7]), (50, [0, 3, 7]), (46, [0, 4, 7])]

def chord_at(bar): return CHORDS[bar % 4]

def add(buf, x, t0, gain=1.0):
    i = int(t0 * SR)
    if i >= len(buf): return
    x = x[: len(buf) - i]
    buf[i:i + len(x)] += x * gain

def tt(d): return np.arange(int(d * SR)) / SR

def pluck(f, d=0.9, bright=1.0):
    t = tt(d); y = np.zeros_like(t)
    for h in range(1, 9):
        if f * h > 9000: break
        y += np.sin(2 * np.pi * f * h * t + h) * np.exp(-t * (3.5 + 2.2 * h / bright)) / h ** 1.1
    att = np.minimum(1, t / 0.004)
    return y * att

def bell(f, d=1.4):
    t = tt(d)
    y = (np.sin(2 * np.pi * f * t) * np.exp(-t * 3.2)
         + 0.35 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 5)
         + 0.18 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 8))
    return y * np.minimum(1, t / 0.002)

def pad(freqs, d):
    t = tt(d); y = np.zeros_like(t)
    for f in freqs:
        for det in (-0.12, 0.12):
            ff = f * 2 ** (det / 12)
            for h in range(1, 7):
                y += np.sin(2 * np.pi * ff * h * t + rng.uniform(0, 6)) / h ** 1.6
    env = np.minimum(1, t / 0.35) * np.minimum(1, (d - t) / 0.3)
    return y * env / len(freqs)

def bass(f, d=0.45):
    t = tt(d)
    y = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)
    return y * np.exp(-t * 4) * np.minimum(1, t / 0.006)

def kick():
    t = tt(0.35); f = 45 + 95 * np.exp(-t * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)

def hp_noise(d, k=0.9):
    n = rng.standard_normal(int(d * SR))
    return n - k * np.concatenate([[0], n[:-1]])   # crude high-pass

def clap():
    t = tt(0.25); y = np.zeros_like(t)
    for off in (0, 0.008, 0.017):
        e = np.where(t >= off, np.exp(-(t - off) * 38), 0)
        y += hp_noise(0.25, 0.7) * e
    return y * 0.5

def shaker():
    t = tt(0.07); return hp_noise(0.07, 0.98) * np.exp(-t * 70)

def reverb(x, secs=1.6, mix=0.25):
    L = int(secs * SR); t = np.arange(L) / SR
    ir = rng.standard_normal(L) * np.exp(-t * 4.5); ir[0] = 0
    n = 1 << int(np.ceil(np.log2(len(x) + L)))
    wet = np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)[: len(x)]
    wet /= np.max(np.abs(wet)) + 1e-9
    return x + mix * wet * np.max(np.abs(x))

def build(style):
    L = np.zeros(N); R = np.zeros(N)
    plk = np.zeros(N); padb = np.zeros(N); bas = np.zeros(N); drm = np.zeros(N); bel = np.zeros(N)
    duck = np.ones(N)
    bars = int(np.ceil(DUR / (4 * BEAT)))
    arp = [0, 7, 12, 16, 12, 7, 19, 12]               # semitones over root+12, 8ths
    motif = [(0, 24), (1.5, 26), (2, 28), (3, 24)]    # (beat, semis over root) for bars 1 & 3
    for b in range(bars):
        root, tri = chord_at(b); t0 = b * 4 * BEAT
        add(padb, pad([hz(root + 12 + i) for i in tri] + [hz(root + 24)], 4 * BEAT + 0.3), t0)
        for k, s in enumerate(arp):
            semis = s if s not in (16,) else (tri[1] + 12)
            add(plk, pluck(hz(root + 12 + semis), 0.8, 1.0 if style == "upbeat" else 0.7), t0 + k * BEAT / 2, 0.55 if k % 2 else 0.75)
        if style == "upbeat":
            for q in range(4):
                add(bas, bass(hz(root - 12)), t0 + q * BEAT, 1.0 if q % 2 == 0 else 0.7)
                add(drm, kick(), t0 + q * BEAT, 1.0)
                i = int((t0 + q * BEAT) * SR); j = min(N, i + int(0.25 * SR))
                if i < N: duck[i:j] = np.minimum(duck[i:j], 0.45 + 0.55 * np.linspace(0, 1, j - i) ** 0.6)
            for q in (1, 3): add(drm, clap(), t0 + q * BEAT, 0.55)
            for e in range(8): add(drm, shaker(), t0 + e * BEAT / 2, 0.22 if e % 2 else 0.12)
        else:
            add(bas, pad([hz(root - 12)], 4 * BEAT + 0.2), t0, 0.9)
            for e in range(8): add(drm, shaker(), t0 + e * BEAT / 2, 0.08 if e % 2 else 0.04)
        if b % 2 == 0:
            for beat, s in motif:
                add(bel, bell(hz(root + s)), t0 + beat * BEAT, 0.5)
    padb *= duck; bas *= duck
    padb = reverb(padb, 2.0, 0.3); plk = reverb(plk, 1.4, 0.35); bel = reverb(bel, 1.8, 0.5)
    g = (dict(pad=0.18, plk=0.32, bas=0.42, drm=0.5, bel=0.22) if style == "upbeat"
         else dict(pad=0.3, plk=0.3, bas=0.25, drm=0.4, bel=0.26))
    norm = lambda x: x / (np.max(np.abs(x)) + 1e-9)
    mono = g["bas"] * norm(bas) + g["drm"] * norm(drm)
    wideL = g["pad"] * norm(padb) + g["plk"] * norm(plk) + g["bel"] * norm(bel)
    d = int(0.012 * SR)
    wideR = g["pad"] * norm(np.roll(padb, d)) + g["plk"] * norm(np.roll(plk, d // 2)) + g["bel"] * norm(np.roll(bel, d))
    L = mono + wideL; R = mono + wideR
    st = np.stack([L, R], 1)
    st = np.tanh(st * 1.4) / np.tanh(1.4)
    st *= 0.89 / np.max(np.abs(st))
    return st

os.makedirs(OUT, exist_ok=True)
for style in ("upbeat", "soft"):
    st = build(style)
    with wave.open(os.path.join(OUT, f"{style}.wav"), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())
    print(style, st.shape[0] / SR, "s")
