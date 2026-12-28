"""Potong latar guna Robust Video Matting. Guna: python matte.py <rvm_mobilenetv3_fp32.onnx>
Hasil: remotion/public/cut4790.webm (alpha) dan remotion/public/freeze.png (sticker beroutline)."""
import sys, os, subprocess, numpy as np, onnxruntime as ort
from PIL import Image
from scipy import ndimage as nd
D = os.path.dirname(os.path.abspath(__file__)) + '/remotion/public/'
so = ort.SessionOptions(); so.intra_op_num_threads = 4
S = ort.InferenceSession(sys.argv[1], so, providers=['CPUExecutionProvider'])
w, h = 720, 1280

def frames(clip, ss, t, fps):
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', str(ss), '-i', f'{D}clips/{clip}.mp4', '-t', str(t), '-vf', f'fps={fps}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    while (b := p.stdout.read(1080 * 1920 * 3)):
        yield np.frombuffer(b, np.uint8).reshape(1920, 1080, 3)

def matte(it):
    r = [np.zeros((1, 1, 1, 1), np.float32)] * 4
    for f in it:
        x = np.asarray(Image.fromarray(f).resize((w, h), Image.BILINEAR), np.float32).transpose(2, 0, 1)[None] / 255
        o = S.run(None, {'src': x, 'r1i': r[0], 'r2i': r[1], 'r3i': r[2], 'r4i': r[3], 'downsample_ratio': np.array([.375], np.float32)})
        r = o[2:]
        a = Image.fromarray((o[1][0, 0] * 255).astype(np.uint8)).resize((1080, 1920), Image.BICUBIC)
        yield f, np.asarray(a)

# freeze: panaskan model 15 frame, ambil frame terakhir (saat 16.1)
for f, a in matte(frames('4780', 15.6, 0.52, 30)):
    pass
m = a > 128
l, n = nd.label(m); m = l == (1 + np.argmax(nd.sum(m, l, range(1, n + 1))))
a = np.where(nd.binary_dilation(m, iterations=4), a, 0)
ring = np.clip((16 - nd.distance_transform_edt(~m)) , 0, 1)          # outline 16px
al = a[..., None] / 255.
rgb = f * al + np.array([255, 246, 241]) * (1 - al)
Image.fromarray(np.dstack([rgb, np.maximum(a, ring * 255)]).astype(np.uint8)).save(D + 'freeze.png')

e = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '1080x1920', '-r', '30', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuva420p', '-c:v', 'libvpx-vp9', '-crf', '16', '-b:v', '0', '-deadline', 'realtime', '-cpu-used', '6', '-row-mt', '1', '-g', '30', '-auto-alt-ref', '0', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', D + 'cut4790.webm'], stdin=subprocess.PIPE)
for f, a in matte(frames('4790', 0, 8.2, 30)):
    e.stdin.write(np.dstack([f, a]).tobytes())
e.stdin.close(); e.wait()
