#!/usr/bin/env python3
"""Transcribe every clip (word timestamps) with faster-whisper. Usage: transcribe.py <footage_dir> <out_json>"""
import sys, json, glob, os, subprocess
import numpy as np
from faster_whisper import WhisperModel
foot, out = sys.argv[1], sys.argv[2]
m = WhisperModel("small", device="cpu", compute_type="int8")
res = {}
for f in sorted(glob.glob(os.path.join(foot, "IMG_*.MOV"))):
    pcm = subprocess.run(['ffmpeg','-v','error','-i',f,'-vn','-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout
    audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768.0
    segs, info = m.transcribe(audio, vad_filter=True, word_timestamps=True, beam_size=5,
                              vad_parameters={"min_silence_duration_ms": 300})
    segs = [{"start": round(s.start, 2), "end": round(s.end, 2), "text": s.text.strip(),
             "no_speech": round(s.no_speech_prob, 2), "logprob": round(s.avg_logprob, 2),
             "words": [{"w": w.word, "s": round(w.start, 2), "e": round(w.end, 2), "p": round(w.probability, 2)} for w in s.words]}
            for s in segs]
    res[os.path.basename(f)] = {"lang": info.language, "lang_p": round(info.language_probability, 2), "segments": segs}
    print(os.path.basename(f), info.language, [s["text"] for s in segs], flush=True)
json.dump(res, open(out, "w"), ensure_ascii=False, indent=1)
