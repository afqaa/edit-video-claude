#!/usr/bin/env python3
"""Cut + grade the shots of each Story (via build_reel.py) and link them into the Remotion project.

Usage: build_stories.py <footage_dir> <work_root> <remotion_dir>
Writes remotion/public/stories/<n>/sNN.mp4 and remotion/src/stories/manifest<n>.json
"""
import json, os, subprocess, sys
FOOT, ROOT, REM = sys.argv[1:4]
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, "stories.py")).read()
ns = {"GREEN": "GREEN", "YELLOW": "YELLOW", "DARK": "DARK"}
exec(src, ns)
for n in ns["STORIES"]:
    work = os.path.join(ROOT, f"story{n}")
    os.makedirs(work, exist_ok=True)
    shots_file = os.path.join(work, "shots.py")
    open(shots_file, "w").write(src + f"\nSHOTS = STORIES[{n}]\nFREEZE = None\n")
    env = dict(os.environ, SHOTS_FILE=shots_file, SEGMENTS_ONLY="1")
    r = subprocess.run([sys.executable, os.path.join(HERE, "build_reel.py"), FOOT, work, work, os.path.join(work, "x.mp4")],
                       env=env, capture_output=True, text=True)
    if r.returncode: sys.exit(r.stdout + r.stderr)
    m = json.load(open(os.path.join(work, "manifest.json")))
    pub = os.path.join(REM, "public", "stories", str(n)); os.makedirs(pub, exist_ok=True)
    for i, s in enumerate(m):
        dst = os.path.join(pub, f"s{i:02d}.mp4")
        if os.path.lexists(dst): os.remove(dst)
        os.link(os.path.join(work, s["file"]), dst)
        s["src"] = f"stories/{n}/s{i:02d}.mp4"
        s["frames"] = round((s["end"] - s["start"]) * 30)
    os.makedirs(os.path.join(REM, "src", "stories"), exist_ok=True)
    json.dump(m, open(os.path.join(REM, "src", "stories", f"manifest{n}.json"), "w"), indent=1)
    print(f"story {n}: {len(m)} shots, {sum(s['frames'] for s in m)} frames")
