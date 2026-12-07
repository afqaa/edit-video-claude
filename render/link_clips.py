#!/usr/bin/env python3
"""Link graded shots from the work dir into remotion/public/clips and write remotion/src/manifest.json."""
import json, os, sys
work, rem = sys.argv[1], sys.argv[2]
m = json.load(open(os.path.join(work, "manifest.json")))
clips = os.path.join(rem, "public", "clips"); os.makedirs(clips, exist_ok=True)
os.makedirs(os.path.join(rem, "src"), exist_ok=True)
for i, s in enumerate(m):
    dst = os.path.join(clips, f"s{i:02d}.mp4")
    if os.path.lexists(dst): os.remove(dst)
    os.link(os.path.join(work, s["file"]), dst)
    s["src"] = f"clips/s{i:02d}.mp4"
    s["frames"] = round((s["end"] - s["start"]) * 30)
json.dump(m, open(os.path.join(rem, "src", "manifest.json"), "w"), indent=1)
print(len(m), "shots,", sum(s["frames"] for s in m), "frames")
