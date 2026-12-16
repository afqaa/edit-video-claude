#!/usr/bin/env python3
"""KFry mukbang ASMR edit: renders segments, captions, SFX, music and the final mix."""
import json, math, os, subprocess, sys, wave
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageDraw, ImageFont

U = "/root/.claude/uploads/a1f5df1d-f891-5013-965b-6feff3557ac6"
W = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(W, "kfry_mukbang.mp4")
FPS, SR = 30, 48000
SRC = {
    "A": f"{U}/01ea2203-IMG_2418.mp4", "B": f"{U}/07455222-IMG_2419.MOV",
    "C": f"{U}/f7324f6b-IMG_2420.mp4", "D": f"{U}/e1e85bc1-IMG_2421.mp4",
    "E": f"{U}/13320597-IMG_2423.mp4", "F": f"{U}/f74fdfe1-IMG_2424.mp4",
    "R": f"{U}/a9f7c4af-ScreenRecording_12-16-2026_23-14-35_1.mp4",
    "P": f"{U}/2ac621ee-image.jpg",
}
FONT = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"
EMOJI = "/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf"
WHITE, YEL = (255, 255, 255, 255), (255, 213, 74, 255)
for d in ("seg", "cap", "sfx"):
    os.makedirs(os.path.join(W, d), exist_ok=True)

# ---------------------------------------------------------------- timeline
# zoom: (z_start, z_end, frames_to_reach, cy)  cy = vertical focus (0..1)
# freeze: (at_seconds_in_output, hold_seconds)
# audio: nat | rec | mute ; music: dB level of the bed under this segment
SEGS = [
 # 00 HOOK
 dict(id="hook", src="D", ss=1.0, dur=3.0, zoom=(1.35, 1.05, 10, .40), music=-24, section="HOOK",
      caps=[("hook", 0.05)], sfx=[("impact", 0.0)]),
 # FOOD REVEAL
 dict(id="present", src="A", ss=2.0, dur=1.8, zoom=(1.0, 1.08, 54, .55), music=-24, section="FOOD REVEAL",
      sfx=[("whoosh", -0.15)]),
 dict(id="stir1", src="B", ss=0.0, dur=4.4, zoom=(1.0, 1.06, 132, .55), music=-24,
      caps=[("set", 0.3)], sfx=[("whoosh", -0.15), ("pop", 0.3)]),
 dict(id="stir2", src="B", ss=4.4, dur=3.9, zoom=(1.06, 1.10, 117, .5), music=-26,
      caps=[("gimmari_call", 0.4)], sfx=[("pop", 0.4)]),
 dict(id="lift_slow", src="F", ss=4.0, dur=1.9, speed=0.7, zoom=(1.10, 1.18, 80, .35), audio="mute", music=-22,
      sfx=[("whoosh", -0.15)]),
 # FIRST BITE
 dict(id="spoon", src="A", ss=8.0, dur=4.0, zoom=(1.0, 1.05, 120, .55), music=-34, section="FIRST BITE"),
 dict(id="firstbite", src="C", ss=3.0, dur=3.2, zoom=(1.0, 1.12, 20, .35), music=-36,
      caps=[("sedap", 1.0)], sfx=[("pop", 1.0)]),
 dict(id="slurp1", src="F", ss=6.0, dur=5.5, music=-40),
 # COMEDY
 dict(id="pedas", src="C", ss=15.6, dur=2.9, zoom=(1.0, 1.22, 4, .33), freeze=(1.05, 0.9), music=-30, section="COMEDY",
      caps=[("pedas", 1.05)], sfx=[("boom", 1.05)]),
 dict(id="emoji", src="R", ss=0.75, dur=3.75, audio="rec", music=-60),
 dict(id="lips", src="R", ss=12.75, dur=2.25, audio="rec", music=-60,
      caps=[("fokus", 0.15)], sfx=[("scratch", 0.0)]),
 dict(id="redface", src="R", ss=18.5, dur=2.25, audio="rec", music=-60),
 # PURE ASMR
 dict(id="asmr1", src="D", ss=12.0, dur=6.0, music=-90, section="PURE ASMR",
      caps=[("layan", 0.3)]),
 dict(id="gim1", src="E", ss=0.6, dur=3.4, zoom=(1.0, 1.06, 100, .35), music=-90,
      caps=[("gimmari", 0.4)], sfx=[("pop_soft", 0.4)]),
 dict(id="asmr2", src="D", ss=25.0, dur=6.0, music=-90),
 # MUKBANG INTENSITY
 dict(id="int1", src="C", ss=32.6, dur=1.8, zoom=(1.0, 1.08, 54, .4), music=-34, section="MUKBANG INTENSITY",
      sfx=[("whoosh", -0.15)]),
 dict(id="int2", src="F", ss=16.0, dur=2.6, zoom=(1.08, 1.0, 78, .35), music=-34),
 dict(id="int3", src="D", ss=33.4, dur=2.6, zoom=(1.0, 1.08, 78, .4), music=-34),
 dict(id="int4", src="E", ss=8.0, dur=2.2, zoom=(1.08, 1.0, 66, .35), music=-34),
 dict(id="int5", src="C", ss=12.0, dur=2.8, zoom=(1.0, 1.06, 84, .35), music=-34,
      caps=[("diet", 0.2)], sfx=[("pop", 0.2)]),
 # ENDING
 dict(id="puff", src="F", ss=18.6, dur=2.2, zoom=(1.0, 1.25, 6, .30), music=-30, section="COMEDIC ENDING",
      sfx=[("boing", 0.25)]),
 dict(id="card", src="P", dur=3.4, music=-24, caps=[("card", 0.15)], sfx=[("whoosh", -0.15), ("pop", 0.2)]),
 dict(id="grab", src="R", ss=25.0, dur=4.6, audio="rec_quiet", music=-26),
 dict(id="final", src="F", ss=28.0, dur=2.4, zoom=(1.0, 1.15, 12, .30), freeze=(2.1, 1.6), music=-60,
      caps=[("lapar", 2.1)], sfx=[("bell", 2.35)]),
]

# ---------------------------------------------------------------- captions
_font_cache = {}
def font(sz):
    if sz not in _font_cache:
        _font_cache[sz] = ImageFont.truetype(FONT, sz)
    return _font_cache[sz]
_emo = ImageFont.truetype(EMOJI, 109)

def is_emoji(ch):
    return ord(ch) > 0x2600

def render_line(runs, size, stroke):
    """runs: list of (text, rgba). returns RGBA image of the line."""
    pieces = []
    for text, col in runs:
        buf = ""
        for ch in text:
            if is_emoji(ch):
                if buf: pieces.append(("t", buf, col)); buf = ""
                pieces.append(("e", ch, col))
            else:
                buf += ch
        if buf: pieces.append(("t", buf, col))
    f = font(size)
    imgs = []
    for kind, txt, col in pieces:
        if kind == "t":
            l, t, r, b = f.getbbox(txt, stroke_width=stroke)
            asc, desc = f.getmetrics()
            im = Image.new("RGBA", (r - l + 4, asc + desc + 2 * stroke), (0, 0, 0, 0))
            d = ImageDraw.Draw(im)
            # soft shadow
            sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
            ImageDraw.Draw(sh).text((-l + 2 + 4, stroke + 6), txt, font=f, fill=(0, 0, 0, 140),
                                    stroke_width=stroke, stroke_fill=(0, 0, 0, 140))
            im.alpha_composite(sh)
            d.text((-l + 2, stroke), txt, font=f, fill=col, stroke_width=stroke, stroke_fill=(0, 0, 0, 255))
            imgs.append(im)
        else:
            e = Image.new("RGBA", (160, 160), (0, 0, 0, 0))
            ImageDraw.Draw(e).text((0, 0), txt, font=_emo, embedded_color=True)
            e = e.crop(e.getbbox())
            s = size * 1.05 / e.height
            e = e.resize((int(e.width * s), int(e.height * s)), Image.LANCZOS)
            pad = Image.new("RGBA", (e.width + 14, font(size).getmetrics()[0] + font(size).getmetrics()[1] + 2 * stroke), (0, 0, 0, 0))
            pad.alpha_composite(e, (8, max(0, (pad.height - e.height) // 2 - 4)))
            imgs.append(pad)
    wtot = sum(i.width for i in imgs)
    h = max(i.height for i in imgs)
    line = Image.new("RGBA", (wtot, h), (0, 0, 0, 0))
    x = 0
    ov = 2 * stroke
    line = Image.new("RGBA", (wtot, h), (0, 0, 0, 0))
    for i in imgs:
        line.alpha_composite(i, (x, (h - i.height) // 2)); x += i.width - ov
    line = line.crop((0, 0, max(1, x + ov), h))
    if line.width > 900:
        line = line.resize((900, int(h * 900 / line.width)), Image.LANCZOS)
    return line

def ease_back(p):
    c1 = 1.9; c3 = c1 + 1
    return 1 + c3 * (p - 1) ** 3 + c1 * (p - 1) ** 2

def caption_frames(name, lines, y, dur, size=92, stroke=9, stagger=0.12, extra=None, rot=0):
    """Writes a PNG sequence of a kinetic caption. lines: list of runs. y: top of block."""
    out = os.path.join(W, "cap", name)
    os.makedirs(out, exist_ok=True)
    limgs = [render_line(r, size if not isinstance(r, tuple) else r[1], stroke) for r in lines]
    n = int(round(dur * FPS))
    gap = int(size * 0.12)
    for fi in range(n):
        t = fi / FPS
        can = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0))
        if extra: extra(can, t)
        yy = y
        for li, im in enumerate(limgs):
            lt = t - li * stagger
            if lt < 0:
                yy += im.height + gap; continue
            p = min(1.0, lt / 0.24)
            sc = 0.55 + 0.45 * ease_back(p)
            a = min(1.0, lt / 0.07)
            fade = min(1.0, max(0.0, (dur - t) / 0.18))
            a *= fade
            iw, ih = max(1, int(im.width * sc)), max(1, int(im.height * sc))
            s = im.resize((iw, ih), Image.BILINEAR)
            if rot:
                s = s.rotate(rot, expand=True, resample=Image.BICUBIC)
            if a < 1:
                al = s.getchannel("A").point(lambda v: int(v * a)); s.putalpha(al)
            can.alpha_composite(s, (540 - s.width // 2, int(yy + im.height / 2 - s.height / 2)))
            yy += im.height + gap
        can.save(os.path.join(out, f"{fi:04d}.png"), compress_level=1)
    return out

def arrow_extra(x0, y0, x1, y1, start=0.25):
    def draw(can, t):
        p = max(0.0, min(1.0, (t - start) / 0.25))
        if p <= 0: return
        d = ImageDraw.Draw(can)
        xe, ye = x0 + (x1 - x0) * p, y0 + (y1 - y0) * p
        for wdt, col in ((16, (0, 0, 0, 200)), (9, YEL)):
            d.line([(x0, y0), (xe, ye)], fill=col, width=wdt)
            if p >= 1:
                ang = math.atan2(y1 - y0, x1 - x0)
                for s in (2.6, -2.6):
                    d.line([(x1, y1), (x1 + 40 * math.cos(ang + s), y1 + 40 * math.sin(ang + s))], fill=col, width=wdt)
    return draw

def circle_extra(cx, cy, r, start=0.3):
    def draw(can, t):
        p = max(0.0, min(1.0, (t - start) / 0.3))
        if p <= 0: return
        d = ImageDraw.Draw(can)
        for wdt, col in ((15, (0, 0, 0, 180)), (8, YEL)):
            d.arc([cx - r, cy - r * 0.8, cx + r, cy + r * 0.8], -100, -100 + 360 * p, fill=col, width=wdt)
    return draw

def card_extra(can, t):
    p = min(1.0, t / 0.2)
    box = Image.new("RGBA", (920, 860), (0, 0, 0, 0))
    ImageDraw.Draw(box).rounded_rectangle([0, 0, 919, 859], 40, fill=(12, 10, 10, int(175 * p)))
    can.alpha_composite(box, (80, 520))

CAPS = {
    "hook": lambda d: caption_frames("hook", [[("JANGAN TENGOK", WHITE)], [("KALAU TENGAH", WHITE)], [("LAPAR", YEL), (" 😭", WHITE)]], 300, d, size=100, stagger=0.2),
    "set": lambda d: caption_frames("set", [[("MINI ", WHITE), ("TTEOKBOKKI", YEL), (" SET", WHITE)]], 330, d, size=74, stroke=8),
    "gimmari_call": lambda d: caption_frames("gimmari_call", [[("GIMMARI ", YEL), ("x2", WHITE)]], 330, d, size=80, stroke=8,
                                             extra=arrow_extra(700, 450, 930, 600, 0.2)),
    "sedap": lambda d: caption_frames("sedap", [[("EH… ", WHITE), ("SEDAP", YEL), (" PULA!", WHITE)]], 1180, d, size=96),
    "pedas": lambda d: caption_frames("pedas", [[("PEDAS", YEL), ("!!", WHITE), (" 🥵", WHITE)]], 1150, d, size=150, stroke=12, rot=4),
    "fokus": lambda d: caption_frames("fokus", [[("AKU DAH HILANG", WHITE)], [("FOKUS", YEL), (" 😂", WHITE)]], 1150, d, size=96),
    "layan": lambda d: caption_frames("layan", [[("PART NI MEMANG", WHITE)], [("KENA ", WHITE), ("LAYAN", YEL), (" 🎧", WHITE)]], 330, d, size=72, stroke=8),
    "gimmari": lambda d: caption_frames("gimmari", [[("GIMMARI ", YEL), ("RANGUP", WHITE)]], 1180, d, size=80, stroke=8),
    "diet": lambda d: caption_frames("diet", [[("DIET? ", WHITE)], [("ESOK", YEL), (" KITA FIKIR.", WHITE)]], 1150, d, size=96),
    "card": lambda d: caption_frames("card", [
        [("K FRY URBAN KOREAN", (225, 225, 225, 255))], [("Mini Tteokbokki Set", WHITE)], [("RM26.90", YEL)],
        [("+ Ramyeon  RM5.30", WHITE)], [("TOTAL  RM32.20", YEL)], [("termasuk SST + SVC", (215, 215, 215, 255))]],
        585, d, size=70, stroke=6, stagger=0.08, extra=card_extra),
    "lapar": lambda d: caption_frames("lapar", [[("SIAPA TENGOK NI", WHITE)], [("TERUS ", WHITE), ("LAPAR", YEL), ("?", WHITE)]], 1150, d, size=96),
}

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

# ---------------------------------------------------------------- segment render
GRADE = ("eq=contrast=1.06:saturation=1.07:brightness=0.008:gamma=0.99,"
         "colorbalance=rm=0.025:gm=0.005:bm=-0.02:rh=0.01:bh=-0.015,unsharp=5:5:0.35")
NAT = ("highpass=f=70,afftdn=nr=6:nf=-40,equalizer=f=250:t=q:w=1:g=-1.5,equalizer=f=4500:t=q:w=1.2:g=2,"
       "equalizer=f=8500:t=q:w=2:g=-1.5,acompressor=threshold=-22dB:ratio=2.2:attack=8:release=160:makeup=2")

def seg_len(s):
    d = s["dur"] / s.get("speed", 1.0)
    if "freeze" in s: d = s["freeze"][0] + s["freeze"][1] + max(0, d - s["freeze"][0])
    return d

def render_seg(i, s):
    out = os.path.join(W, "seg", f"{i:02d}_{s['id']}.mp4")
    sp = s.get("speed", 1.0); dur = s["dur"]; vout = dur / sp
    cmd = ["ffmpeg", "-v", "error", "-y"]
    if s["src"] == "P":
        cmd += ["-loop", "1", "-framerate", str(FPS), "-t", str(dur), "-i", SRC["P"]]
    else:
        cmd += ["-ss", str(s["ss"]), "-t", str(dur), "-i", SRC[s["src"]]]
    cmd += ["-f", "lavfi", "-t", str(seg_len(s) + 0.1), "-i", f"anullsrc=r={SR}:cl=stereo"]
    caps = s.get("caps", [])
    for name, _ in caps:
        cmd += ["-framerate", str(FPS), "-i", os.path.join(W, "cap", name, "%04d.png")]
    v = f"[0:v]setpts=(PTS-STARTPTS)/{sp},fps={FPS},scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1"
    if s["src"] == "P":
        v = f"[0:v]scale=-2:2560,crop=1440:2560,fps={FPS},scale=1080:1920,setsar=1"
    if s["src"] != "R" or s["id"] != "grab":
        v += "," + GRADE
    nfr = int(round(vout * FPS))
    if "zoom" in s or s["src"] == "P":
        z0, z1, k, cy = s.get("zoom", (1.0, 1.08, nfr, .5))
        # eased zoom from z0 to z1 over k frames then hold
        p = f"min(1,on/{k})"
        e = f"(1-pow(1-{p},3))"
        v += (f",zoompan=z='{z0}+({z1}-{z0})*{e}':x='iw/2-iw/zoom/2':y='max(0,min(ih-ih/zoom,ih*{cy}-ih/zoom/2))'"
              f":d=1:s=1080x1920:fps={FPS}")
    if "freeze" in s:
        at, hold = s["freeze"]
        fidx = int(round(at * FPS)); hf = int(round(hold * FPS))
        a, b = at, at + hold
        v += (f",loop=loop={hf}:size=1:start={fidx},setpts=N/{FPS}/TB,scale=1134:2016,"
              f"crop=1080:1920:x='27+if(between(t,{a},{a}+0.35),18*sin(t*90),0)':y='48+if(between(t,{a},{a}+0.35),14*cos(t*77),0)',"
              f"eq=saturation='1':contrast=1.0")
    if s["id"] == "grab":
        v += ",fade=t=out:st=%.2f:d=0.35" % (vout - 0.35)
    if s["id"] == "final":
        v += ",fade=t=out:st=%.2f:d=0.4" % (seg_len(s) - 0.4)
    v += ",format=yuv420p[bv]"
    fg = [v]
    last = "bv"
    for j, (name, st) in enumerate(caps):
        fg.append(f"[{j+2}:v]setpts=PTS-STARTPTS+{st}/TB[c{j}]")
        fg.append(f"[{last}][c{j}]overlay=0:0:eof_action=pass:format=auto[o{j}]")
        last = f"o{j}"
    fg.append(f"[{last}]format=yuv420p[vout]")
    # audio
    mode = s.get("audio", "nat")
    total = seg_len(s)
    if s["src"] == "P" or mode == "mute":
        a = f"[1:a]atrim=0:{total:.3f}[aout]"
    else:
        chain = "aformat=sample_rates=48000:channel_layouts=stereo,asetpts=PTS-STARTPTS"
        if mode == "nat": chain += "," + NAT
        if mode == "rec_quiet": chain += ",volume=0.5"
        chain += f",afade=t=in:d=0.06,afade=t=out:st={dur-0.1:.3f}:d=0.1"
        if "freeze" in s:
            at, hold = s["freeze"]
            a = (f"[0:a]{chain},asplit[a1][a2];[a1]atrim=0:{at},afade=t=out:st={at-0.06}:d=0.06[p1];"
                 f"[1:a]atrim=0:{hold}[sil];[a2]atrim={at},asetpts=PTS-STARTPTS,afade=t=in:d=0.08[p2];"
                 f"[p1][sil][p2]concat=n=3:v=0:a=1[aout]")
        else:
            a = f"[0:a]{chain}[aout]"
    fg.append(a)
    cmd += ["-filter_complex", ";".join(fg), "-map", "[vout]", "-map", "[aout]", "-t", f"{total:.3f}",
            "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-r", str(FPS),
            "-c:a", "pcm_s16le", "-ar", str(SR), "-ac", "2", out.replace(".mp4", ".mov")]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        print("FAILED", s["id"], r.stderr[-2000:]); raise SystemExit(1)
    return out.replace(".mp4", ".mov")

def probe_dur(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))

def main():
    only = os.environ.get("ONLY")
    # captions
    jobs = []
    for s in SEGS:
        for name, st in s.get("caps", []):
            jobs.append((name, seg_len(s) - st))
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(lambda j: CAPS[j[0]](j[1]), jobs))
    print("captions done")
    with ThreadPoolExecutor(4) as ex:
        files = list(ex.map(lambda a: render_seg(*a), enumerate(SEGS)))
    print("segments done")
    # timeline
    durs = [probe_dur(f) for f in files]
    starts = np.concatenate([[0], np.cumsum(durs)[:-1]])
    total = float(sum(durs))
    timeline = []
    for s, st, d in zip(SEGS, starts, durs):
        timeline.append(dict(id=s["id"], section=s.get("section", ""), start=round(float(st), 2), end=round(float(st + d), 2),
                             src=os.path.basename(SRC[s["src"]]).split("-", 1)[-1], src_in=s.get("ss"), caps=[c for c, _ in s.get("caps", [])],
                             sfx=[x for x, _ in s.get("sfx", [])]))
    json.dump(dict(total=total, timeline=timeline), open(os.path.join(W, "timeline.json"), "w"), indent=1)
    # bed: sfx + music
    n = int(total * SR) + SR
    bed = np.zeros((n, 2))
    cache = {}
    for s, st in zip(SEGS, starts):
        for name, off in s.get("sfx", []):
            if name not in cache: cache[name] = SFX[name]()
            x = cache[name]; i0 = max(0, int((st + off) * SR))
            bed[i0:i0 + len(x)] += np.stack([x, x], 1)[: n - i0]
    mus = music_bed(total + 1)[:n]
    gain_db = np.full(n, -90.0)
    for s, st, d in zip(SEGS, starts, durs):
        gain_db[int(st * SR):int((st + d) * SR)] = s["music"]
    k = int(0.35 * SR)  # smooth ramps
    g = 10 ** (gain_db / 20)
    g = np.convolve(g, np.ones(k) / k, mode="same")
    fade_end = np.clip((total - np.arange(n) / SR) / 1.2, 0, 1)
    bed += mus * (g * fade_end)[:, None] * 1.0
    write_wav(os.path.join(W, "bed.wav"), bed[: int(total * SR)])
    with open(os.path.join(W, "list.txt"), "w") as f:
        for p in files: f.write(f"file '{p}'\n")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", os.path.join(W, "list.txt"),
                    "-i", os.path.join(W, "bed.wav"),
                    "-filter_complex", "[0:a][1:a]amix=inputs=2:normalize=0:duration=first,"
                    "loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.84:level=false,aresample=48000[a]",
                    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k",
                    "-movflags", "+faststart", OUT], check=True)
    print("done", OUT, total)

if __name__ == "__main__":
    main()
