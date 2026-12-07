#!/usr/bin/env python3
"""Build the MyToday KOC Instagram Reel from the raw iPhone clips.

Usage: python3 build_reel.py <footage_dir> <text_png_dir> <work_dir> <output.mp4>

Step 1 cuts every shot to 1080x1920 / 30fps with a shared warm grade.
Step 2 joins them, then lays the text overlays (rendered by text.js) on top.
Original camera audio is kept (music is added later in CapCut).
"""
import subprocess, sys, os, hashlib

FOOT, TXT, WORK, OUT = sys.argv[1:5]
os.makedirs(WORK, exist_ok=True)

BASE = ("eq=contrast=1.05:brightness=0.015:saturation=1.10,"
        "colorbalance=rs=0.02:bs=-0.03:rm=0.03:bm=-0.03:rh=0.02:bh=-0.02,"
        "curves=all='0/0.02 0.25/0.27 0.75/0.74 1/0.97',unsharp=5:5:0.4,vignette=PI/6")
GREEN = "colorbalance=gs=-0.03:gm=-0.07:rm=0.03:bm=0.02:gh=-0.03"     # lime playground light
YELLOW = "colorbalance=rm=-0.02:gm=-0.03:bm=0.07:bh=0.04"              # yellow trampoline light
DARK = "eq=brightness=0.05:gamma=1.18:contrast=1.06,hqdn3d=2:2:4:4"    # theatre

# (clip, start, end, options)  options: speed, fix, push (slow push-in), mute
SHOTS = [
    ("3804", 1.9, 3.1, {}),                       # HOOK slide into ball pit (starts mid-slide)
    ("3808", 9.0, 10.6, {"fix": YELLOW}),         # HOOK runs to camera laughing
    ("3760", 0.0, 1.5, {"push": True}),           # MyToday signage
    ("3762", 0.0, 1.4, {}),                       # wristband
    ("3764", 3.2, 5.0, {}),                       # walking in, low angle
    ("3775", 0.5, 1.7, {}),                       # door opens to playground
    ("3797", 1.6, 2.4, {"fix": GREEN}),           # jump: run-up
    ("3797", 2.4, 3.3, {"fix": GREEN, "speed": 0.5, "mute": True}),  # jump slow-mo
    ("3797", 3.3, 3.8, {"fix": GREEN}),           # landing
    ("3798", 3.5, 6.0, {}),                       # mum + son ball pit laughing
    ("3782", 42.0, 44.4, {}),                     # slide together
    ("3806", 4.6, 6.1, {}),                       # mum selfie on slide
    ("3779", 4.0, 5.8, {"fix": GREEN}),           # trampoline together
    ("3786", 0.5, 2.0, {}),                       # walking into LEGO room
    ("3792", 0.0, 1.0, {}),                       # tiny hand on bricks
    ("3787", 2.0, 4.5, {}),                       # building LEGO together
    ("3814", 0.6, 1.8, {}),                       # at the art table
    ("3818", 0.0, 1.2, {}),                       # pencil close-up
    ("3820", 6.5, 8.5, {}),                       # colouring with teacher
    ("3821", 0.0, 1.3, {"push": True}),           # proud of his art
    ("3842", 0.0, 1.5, {}),                       # baking studio
    ("3843", 2.0, 3.6, {}),                       # baking class in action
    ("3767", 0.0, 1.5, {"fix": DARK}),            # walking into Kids Theatre
    ("3827", 0.0, 1.2, {"fix": DARK}),            # movie screen
    ("3828", 0.0, 1.4, {"fix": DARK}),            # popcorn
    ("3829", 0.0, 1.5, {"fix": DARK}),            # selfie in theatre
    ("3835", 3.2, 4.8, {}),                       # two drinks at counter
    ("3837", 0.0, 1.6, {}),                       # son sipping
    ("3770", 0.8, 4.3, {}),                       # consultation
    ("3771", 2.0, 6.0, {"push": True}),           # mum portrait, points counter
    ("3774", 0.5, 1.3, {}),                       # library
    ("3813", 0.5, 1.3, {}),                       # cafe
    ("3769", 0.8, 1.6, {}),                       # VIP lounge
    ("3841", 3.0, 6.3, {}),                       # son dancing by window
    ("3804", 10.1, 10.9, {}),                     # cheering face
]
FREEZE = ("3804", 10.9, 2.6)  # clip, time, seconds held under the end card

# an alternative cut (e.g. the voiceover version) can replace SHOTS / FREEZE
if os.environ.get("SHOTS_FILE"):
    exec(open(os.environ["SHOTS_FILE"]).read())

def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        sys.exit(f"FAILED: {' '.join(cmd)}\n{r.stderr[-2000:]}")

def vchain(opts, dur):
    f = []
    if opts.get("speed"):
        f.append(f"setpts=PTS/{opts['speed']}")
    f.append("fps=30")
    if opts.get("push"):  # 100% -> 106% slow push-in, centred
        f.append(f"scale=w='trunc(1080*(1+0.06*t/{dur})/2)*2':h='trunc(1920*(1+0.06*t/{dur})/2)*2':eval=frame,crop=1080:1920")
    else:
        f.append("scale=1080:1920:flags=lanczos")
    if opts.get("fix"):
        f.append(opts["fix"])
    f.append(BASE)
    if opts.get("blur"):  # soft background under the end card
        f.append("gblur=sigma=14")
    f.append("format=yuv420p,setsar=1")
    return ",".join(f)

segs, times, t = [], [], 0.0
for i, (clip, a, b, o) in enumerate(SHOTS):
    src = os.path.join(FOOT, f"IMG_{clip}.MOV")
    dur = (b - a) / o.get("speed", 1)
    out = os.path.join(WORK, f"seg_{clip}_{a}_{b}_{hashlib.md5(vchain(o, dur).encode()).hexdigest()[:8]}.mp4")
    fade = min(0.04, dur / 4)
    if o.get("mute"):
        aud = ["-f", "lavfi", "-t", f"{dur}", "-i", "anullsrc=r=48000:cl=stereo"]
        amap = ["-map", "1:a"]
        af = []
    else:
        aud, amap = [], ["-map", "0:a:0"]
        af = ["-af", f"aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d={fade},afade=t=out:st={dur - fade}:d={fade}"]
    if not os.path.exists(out): run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a}", "-t", f"{b - a}", "-i", src, *aud,
         "-vf", vchain(o, dur), "-map", "0:v:0", *amap, *af, "-t", f"{dur}",
         "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-r", "30",
         "-c:a", "aac", "-b:a", "192k", "-ar", "48000", out])
    segs.append(out); times.append((clip, t, t + dur)); t += dur
    print(f"{i:02d} IMG_{clip} {a:5.1f}-{b:5.1f} -> {times[-1][1]:5.2f}-{times[-1][2]:5.2f}")

# freeze frame for the end card (slightly blurred, silent)
clip, ft, hold = FREEZE if FREEZE else (None, 0, 0)
if FREEZE:
    out = os.path.join(WORK, f"seg{len(segs):02d}.mp4")
    run(["ffmpeg", "-v", "error", "-y", "-ss", f"{ft}", "-i", os.path.join(FOOT, f"IMG_{clip}.MOV"),
         "-f", "lavfi", "-t", f"{hold}", "-i", "anullsrc=r=48000:cl=stereo",
         "-filter_complex", f"[0:v]trim=end_frame=1,scale=1080:1920,{BASE},gblur=sigma=6,loop=loop=-1:size=1,fps=30,trim=duration={hold},format=yuv420p,setsar=1[v]",
         "-map", "[v]", "-map", "1:a", "-t", f"{hold}", "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-r", "30",
         "-c:a", "aac", "-b:a", "192k", out])
    segs.append(out); times.append(("freeze", t, t + hold)); t += hold
TOTAL = t
print(f"TOTAL {TOTAL:.2f}s")

# manifest of graded shots, used by the Remotion project
import json
json.dump([{"file": os.path.basename(s), "clip": c, "start": round(a, 3), "end": round(b, 3)}
           for s, (c, a, b) in zip(segs, times)],
          open(os.path.join(WORK, "manifest.json"), "w"), indent=1)
if os.environ.get("SEGMENTS_ONLY"):
    sys.exit(0)

lst = os.path.join(WORK, "list.txt")
open(lst, "w").write("".join(f"file '{s}'\n" for s in segs))
joined = os.path.join(WORK, "joined.mp4")
run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", joined])

# shot start/end by index, for timing overlays
st = lambda i: times[i][1]
en = lambda i: times[i][2]

# (png, start, end)
OV = [
    ("hook", 0.0, en(1)),
    ("loc", st(2), en(2)),
    ("tease", st(3), en(4)),
    ("play", st(6), en(9) - 0.6),
    ("tramp", st(12), en(12)),
    ("lego", st(13), en(15) - 1.0),
    ("art", st(16), en(18)),
    ("master", st(19), en(19)),
    ("bake", st(20), en(21)),
    ("movie", st(22), en(23)),
    ("popcorn", st(24), en(25)),
    ("drink", st(26), en(27)),
    ("consult", st(28) + 0.1, en(28)),
    ("pts_lbl", st(29) + 0.9, en(29)),
    ("redeem", st(30), en(32)),
    ("sorted", st(33) + 0.3, en(34)),
    ("end", st(35), TOTAL),
]
inputs, fc, last = [], [], "0:v"
for k, (name, a, b) in enumerate(OV, start=1):
    inputs += ["-loop", "1", "-t", f"{b + 0.5:.3f}", "-i", os.path.join(TXT, f"{name}.png")]
    fi = 0.25 if name != "hook" else 0.0   # hook is on screen from frame 1
    fo = "" if name == "end" else f",fade=t=out:st={b - 0.2:.3f}:d=0.2:alpha=1"
    fc.append(f"[{k}:v]format=rgba,fade=t=in:st={a:.3f}:d={fi if fi else 0.01}:alpha=1{fo}[o{k}]")
    fc.append(f"[{last}][o{k}]overlay=enable='between(t,{a:.3f},{b:.3f})':eof_action=pass[v{k}]")
    last = f"v{k}"
# animated 0 -> 1,000 counter (31 frames at 30fps) then hold
n = len(OV) + 1
ca = st(29) + 0.2
inputs += ["-framerate", "30", "-i", os.path.join(TXT, "cnt_%02d.png")]
fc.append(f"[{n}:v]format=rgba,tpad=stop_mode=clone:stop_duration=5,setpts=PTS+{ca:.3f}/TB[cnt]")
fc.append(f"[{last}][cnt]overlay=enable='between(t,{ca:.3f},{en(29):.3f})':eof_action=pass,format=yuv420p[vout]")

run(["ffmpeg", "-v", "error", "-y", "-i", joined, *inputs, "-filter_complex", ";".join(fc),
     "-map", "[vout]", "-map", "0:a", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
     "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-profile:v", "high", "-pix_fmt", "yuv420p",
     "-r", "30", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", OUT])
print("WROTE", OUT)
