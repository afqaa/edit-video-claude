import re, subprocess, sys
def shots(src):
    return [(c, float(a), float(b)) for c, a, b in re.findall(r'\("(\d{4})",\s*([\d.]+),\s*([\d.]+)', src)]
prev = []
prev += shots(open('render/build_reel.py').read())                         # ffmpeg draft
prev += shots(open('render/shots_vo.py').read())                           # Remotion reel
prev += shots(subprocess.run(['git','show','25054ab:render/stories.py'],capture_output=True,text=True).stdout)  # Stories v1
prev += shots(subprocess.run(['git','show','25054ab~0:render/stories.py'],capture_output=True,text=True).stdout)
cur = shots(open('render/stories.py').read())
bad = 0
for i, (c, a, b) in enumerate(cur):
    for (pc, pa, pb) in prev:
        if pc == c and a < pb and pa < b: print('vs earlier render:', c, a, b, 'overlaps', pa, pb); bad += 1
    for (qc, qa, qb) in cur[i+1:]:
        if qc == c and a < qb and qa < b: print('within new set:', c, a, b, 'overlaps', qa, qb); bad += 1
print('overlaps:', bad)
