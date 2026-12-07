#!/usr/bin/env python3
"""Trim voiceover mp3s to WAV, apply per-line tempo, and write durations + word timings
for Remotion. Usage: prep_vo.py <vo_dir> <remotion_src_dir>"""
import json, os, re, subprocess, sys
vo, src = sys.argv[1], sys.argv[2]
TEMPO = {"v12": 1.12, "v16": 1.1}
raw = json.load(open(os.path.join(vo, "words_raw.json")))
script = dict(l.rstrip("\n").split("\t", 1) for l in open(os.path.join(vo, "lines.tsv"), encoding="utf-8") if l.strip())
dur, words = {}, {}
for i, txt in script.items():
    mp3, wav = os.path.join(vo, f"{i}.mp3"), os.path.join(vo, f"{i}.wav")
    det = subprocess.run(["ffmpeg", "-i", mp3, "-af", "silencedetect=n=-45dB:d=0.02", "-f", "null", "-"], capture_output=True, text=True).stderr
    lead = float(re.search(r"silence_end: ([0-9.]+)", det).group(1))
    tempo = TEMPO.get(i, 1.0)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-af",
                    f"atrim=start={lead},asetpts=PTS-STARTPTS,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,"
                    f"atempo={tempo},aresample=48000,aformat=channel_layouts=stereo", wav], check=True)
    dur[i] = round(float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav], capture_output=True, text=True).stdout), 3)
    w = raw[i]; s0 = w[0]["s"]
    tokens = txt.split()  # script spelling and punctuation
    if len(tokens) != len(w):
        print(f"{i}: {len(tokens)} script tokens vs {len(w)} spoken words; using spoken words")
        tokens = [x["w"] for x in w]
    words[i] = [{"w": t, "s": round((x["s"] - s0) / tempo, 3), "e": round(min((x["e"] - s0) / tempo, dur[i]), 3)} for t, x in zip(tokens, w)]
json.dump(dur, open(os.path.join(src, "vo_durations.json"), "w"), indent=1)
json.dump(words, open(os.path.join(src, "vo_words.json"), "w"), ensure_ascii=False, indent=1)
print(dur)
