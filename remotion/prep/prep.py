#!/usr/bin/env python3
"""Prepare assets for the Remotion KFry edit.

- defines the 60 s timeline (shared with Remotion via src/timeline.json)
- makes graded 1080x1920/30fps proxies of the source clips in public/src
- builds the mastered soundtrack (natural ASMR audio + SFX + music) in public/audio.wav

Usage: python3 prep/prep.py <uploads_dir>
"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import audio_synth as A

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
U = sys.argv[1] if len(sys.argv) > 1 else "/root/.claude/uploads/a1f5df1d-f891-5013-965b-6feff3557ac6"
FPS, SR = 30, 48000
SRC = {
    "A": "01ea2203-IMG_2418.mp4", "B": "07455222-IMG_2419.MOV", "C": "f7324f6b-IMG_2420.mp4",
    "D": "e1e85bc1-IMG_2421.mp4", "E": "13320597-IMG_2423.mp4", "F": "f74fdfe1-IMG_2424.mp4",
    "R": "a9f7c4af-ScreenRecording_12-16-2026_23-14-35_1.mp4", "P": "2ac621ee-image.jpg",
}

# zoom = [z_start, z_end, frames_to_reach, focus_y]; freeze = [at_s, hold_s] (output time)
# whip = whip-pan entrance; audio = nat | rec | rec_quiet | mute; music = bed level in dB
SEGS = [
 dict(id="hook", src="D", ss=1.0, dur=3.0, zoom=[1.35, 1.05, 10, .40], music=-24, section="HOOK",
      sfx=[["impact", 0.6]]),
 dict(id="present", src="A", ss=2.0, dur=1.5, zoom=[1.0, 1.08, 45, .55], whip=True, music=-24, section="FOOD REVEAL",
      sfx=[["whoosh", -0.15]]),
 dict(id="stir", src="B", ss=0.6, dur=4.0, whip=True, music=-24,
      sfx=[["whoosh", -0.15], ["pop_soft", 0.25], ["pop_soft", 1.25], ["pop_soft", 2.25]]),
 dict(id="lift_slow", src="F", ss=4.0, dur=1.6, speed=0.7, zoom=[1.10, 1.18, 69, .35], whip=True, audio="mute", music=-22,
      sfx=[["whoosh", -0.15]]),
 dict(id="firstbite", src="C", ss=3.0, dur=3.2, zoom=[1.0, 1.12, 20, .35], music=-36, section="FIRST BITE",
      sfx=[["pop_soft", 0.9]]),
 dict(id="slurp1", src="F", ss=6.0, dur=4.5, music=-40),
 dict(id="pedas", src="C", ss=15.6, dur=2.4, zoom=[1.0, 1.22, 4, .33], freeze=[1.05, 1.5], music=-30, section="COMEDY",
      sfx=[["boom", 1.05]]),
 dict(id="emoji", src="R", ss=1.1, dur=3.5, audio="rec", music=-60),
 dict(id="lips", src="R", ss=12.75, dur=2.25, audio="rec", music=-60, sfx=[["scratch", 0.0]]),
 dict(id="redface", src="R", ss=18.5, dur=2.25, audio="rec", music=-60),
 dict(id="asmr1", src="D", ss=12.0, dur=5.3, music=-90, section="PURE ASMR"),
 dict(id="gim1", src="E", ss=0.6, dur=3.2, music=-90, sfx=[["pop_soft", 0.4]]),
 dict(id="int1", src="C", ss=32.6, dur=1.6, zoom=[1.0, 1.08, 48, .4], whip=True, music=-34, section="MUKBANG INTENSITY",
      sfx=[["whoosh", -0.15]]),
 dict(id="int2", src="F", ss=16.0, dur=2.2, zoom=[1.08, 1.0, 66, .35], music=-34),
 dict(id="int3", src="D", ss=33.4, dur=1.4, zoom=[1.0, 1.08, 42, .4], music=-34),
 dict(id="int5", src="C", ss=12.0, dur=2.6, zoom=[1.0, 1.06, 78, .35], music=-34, sfx=[["pop_soft", 0.2]]),
 dict(id="puff", src="F", ss=18.6, dur=2.0, zoom=[1.0, 1.25, 6, .30], music=-30, section="COMEDIC ENDING", sfx=[["boing", 0.25]]),
 dict(id="card", src="P", dur=3.2, whip=True, music=-24, sfx=[["whoosh", -0.15]]),
 dict(id="grab", src="R", ss=25.0, dur=4.0, audio="rec_quiet", fadeOut=0.35, music=-26),
 dict(id="final", src="F", ss=28.0, dur=2.1, zoom=[1.0, 1.15, 12, .30], freeze=[2.1, 2.0], fadeOut=0.5, music=-60,
      sfx=[["bell", 2.35]]),
]

GRADE = ("eq=contrast=1.06:saturation=1.07:brightness=0.008:gamma=0.99,"
         "colorbalance=rm=0.025:gm=0.005:bm=-0.02:rh=0.01:bh=-0.015,unsharp=5:5:0.35")
NAT = ("highpass=f=70,afftdn=nr=6:nf=-40,equalizer=f=250:t=q:w=1:g=-1.5,equalizer=f=4500:t=q:w=1.2:g=2,"
       "equalizer=f=8500:t=q:w=2:g=-1.5,acompressor=threshold=-22dB:ratio=2.2:attack=8:release=160:makeup=2")

def frames(s):
    """returns (pre, hold, post) frame counts in output time"""
    total_src = int(round(s["dur"] / s.get("speed", 1.0) * FPS))
    if "freeze" not in s: return total_src, 0, 0
    pre = int(round(s["freeze"][0] * FPS)); hold = int(round(s["freeze"][1] * FPS))
    return pre, hold, max(0, total_src - pre)

def proxy(key):
    out = os.path.join(ROOT, "public", "src", f"{key}.mp4")
    if os.path.exists(out): return
    vf = "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1"
    if key != "R": vf += "," + GRADE
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(U, SRC[key]), "-vf", vf, "-an",
                    "-c:v", "libx264", "-preset", "fast", "-crf", "15", "-g", "15", "-pix_fmt", "yuv420p", out], check=True)

def seg_audio(s, nsamp):
    mode = s.get("audio", "nat")
    if s["src"] == "P" or mode == "mute": return np.zeros((nsamp, 2))
    chain = "aformat=sample_rates=48000:channel_layouts=stereo"
    if mode == "nat": chain += "," + NAT
    if mode == "rec_quiet": chain += ",volume=0.5"
    chain += f",afade=t=in:d=0.06,afade=t=out:st={s['dur']-0.1:.3f}:d=0.1"
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(s["ss"]), "-t", str(s["dur"]), "-i", os.path.join(U, SRC[s["src"]]),
                          "-af", chain, "-f", "s16le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.int16).reshape(-1, 2) / 32768.0
    if "freeze" in s:
        pre, hold, _ = frames(s)
        i = pre * SR // FPS
        f = np.linspace(1, 0, 300)[:, None]
        a = x[:i].copy(); a[-300:] *= f
        b = x[i:].copy(); m = min(400, len(b)); b[:m] *= np.linspace(0, 1, m)[:, None]
        x = np.concatenate([a, np.zeros((hold * SR // FPS, 2)), b])
    if len(x) < nsamp: x = np.concatenate([x, np.zeros((nsamp - len(x), 2))])
    return x[:nsamp]

def main():
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(proxy, sorted({s["src"] for s in SEGS if s["src"] != "P"})))
    import shutil
    shutil.copy(os.path.join(U, SRC["P"]), os.path.join(ROOT, "public", "photo.jpg"))
    # timeline
    t = 0; tl = []
    for s in SEGS:
        pre, hold, post = frames(s)
        n = pre + hold + post
        tl.append(dict(s, start=t, frames=n, pre=pre, hold=hold, post=post))
        t += n
    total = t
    json.dump(dict(fps=FPS, total=total, segs=tl), open(os.path.join(ROOT, "src", "timeline.json"), "w"), indent=1)
    # soundtrack
    nat = np.concatenate([seg_audio(s, s["frames"] * SR // FPS) for s in tl])
    n = len(nat)
    bed = np.zeros((n, 2)); cache = {}
    for s in tl:
        for name, off in s.get("sfx", []):
            if name not in cache: cache[name] = A.SFX[name]()
            x = cache[name]; i0 = max(0, int((s["start"] / FPS + off) * SR))
            seg = np.stack([x, x], 1)[: n - i0]; bed[i0:i0 + len(seg)] += seg
    # per-frame loudness of the natural eating audio, for ASMR visual sync
    fr = SR // FPS
    rms = np.sqrt(np.mean(nat[: (n // fr) * fr, 0].reshape(-1, fr) ** 2, axis=1))
    env = rms / (np.percentile(rms, 98) + 1e-9)
    env = np.clip(env, 0, 1)
    onsets = [int(i) for i in range(2, len(env) - 1)
              if env[i] > 0.45 and env[i] > 1.6 * np.mean(env[max(0, i - 8):i]) and env[i] >= env[i - 1] and env[i] >= env[i + 1]]
    json.dump(dict(env=[round(float(v), 3) for v in env], onsets=onsets),
              open(os.path.join(ROOT, "src", "audio_env.json"), "w"))
    mus = A.music_bed(n / SR + 1)[:n]
    g_db = np.full(n, -90.0)
    for s in tl:
        g_db[s["start"] * SR // FPS:(s["start"] + s["frames"]) * SR // FPS] = s["music"]
    k = int(0.35 * SR)
    g = np.convolve(10 ** (g_db / 20), np.ones(k) / k, mode="same")
    g *= np.clip((n / SR - np.arange(n) / SR) / 1.2, 0, 1)
    mix = nat + bed + mus * g[:, None]
    tmp = os.path.join(ROOT, "prep", "mix_raw.wav")
    A.write_wav(tmp, mix / max(1.0, np.abs(mix).max()))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af",
                    "loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.84:level=false,aresample=48000",
                    "-ar", "48000", os.path.join(ROOT, "public", "audio.wav")], check=True)
    os.remove(tmp)
    print("total frames", total, "=", total / FPS, "s")

if __name__ == "__main__":
    main()
