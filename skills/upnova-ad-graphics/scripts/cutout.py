#!/usr/bin/env python3
"""Cut the presenter out of a clip, for windows style: store windows can then sit behind their head.

  python3 cutout.py clip.mp4 cutout/      about 5 seconds per second of video

Writes cutout/bg (every frame), cutout/fg (the presenter alone, see-through around them) and cutout/info.json.
Needs ffmpeg, and: pip install onnxruntime numpy. The first run downloads the matting model (Robust Video Matting,
15 MB, GPL-3.0, from its own GitHub releases). Nothing is uploaded: it all runs on this computer.
"""
import hashlib, json, os, subprocess, sys, urllib.request
from fractions import Fraction

if len(sys.argv) != 3: sys.exit(__doc__)
src, out = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
if os.path.isdir(out) and os.listdir(out): sys.exit(f"{out} is not empty. Give a new folder.")
import numpy as np, onnxruntime as ort

URL = "https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx"
SHA = "88d4531297118f595bf2fd60f6f566aec2e559393802d1f436c380f0cbbd2828"
model = os.path.join(os.path.expanduser("~/.cache/upnova-ad-graphics"), "rvm_mobilenetv3_fp32.onnx")
if not os.path.exists(model):
    os.makedirs(os.path.dirname(model), exist_ok=True)
    with urllib.request.urlopen(URL) as r: data = r.read()
    if hashlib.sha256(data).hexdigest() != SHA: sys.exit("The downloaded model is not the expected file. Stopped.")
    with open(model + ".part", "wb") as f: f.write(data)
    os.replace(model + ".part", model)

probe = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate:stream_side_data=rotation", "-of", "json", src]))["streams"][0]
w, h, fps = probe["width"], probe["height"], min(30, float(Fraction(probe["r_frame_rate"])))
if any(abs(s.get("rotation", 0)) % 180 == 90 for s in probe.get("side_data_list", [])): w, h = h, w
k = min(1, 1080 / w); W, H = round(w * k / 2) * 2, round(h * k / 2) * 2
size = f"fps={fps},scale={W}:{H}"
for d in ("bg", "fg"): os.makedirs(os.path.join(out, d))
matte = os.path.join(out, "matte.mkv")
read = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-vf", size, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
write = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "gray", "-s", f"{W}x{H}", "-r", str(fps), "-i", "-", "-c:v", "ffv1", matte], stdin=subprocess.PIPE)
net, mem, n = ort.InferenceSession(model, providers=["CPUExecutionProvider"]), [np.zeros((1, 1, 1, 1), np.float32)] * 4, 0
ratio = np.array([min(1, 512 / max(W, H))], np.float32)
while len(raw := read.stdout.read(W * H * 3)) == W * H * 3:
    x = np.frombuffer(raw, np.uint8).reshape(H, W, 3).astype(np.float32).transpose(2, 0, 1)[None] / 255
    _, a, *mem = net.run(None, {"src": x, **{f"r{i + 1}i": m for i, m in enumerate(mem)}, "downsample_ratio": ratio})
    write.stdin.write((a[0, 0] * 255).clip(0, 255).astype(np.uint8).tobytes()); n += 1
write.stdin.close()
if write.wait() or read.wait() or not n: sys.exit("ffmpeg could not read the clip.")
subprocess.check_call(["ffmpeg", "-v", "error", "-i", src, "-vf", size, "-q:v", "2", os.path.join(out, "bg", "%05d.jpg")])
subprocess.check_call(["ffmpeg", "-v", "error", "-i", src, "-i", matte, "-filter_complex", f"[0:v]{size},format=rgb24[c];[1:v]format=gray[m];[c][m]alphamerge", "-c:v", "libwebp", "-quality", "92", os.path.join(out, "fg", "%05d.webp")])
os.remove(matte)
frames = min(len(os.listdir(os.path.join(out, d))) for d in ("bg", "fg"))
with open(os.path.join(out, "info.json"), "w") as f: json.dump({"clip": src, "fps": fps, "width": W, "height": H, "frames": frames}, f)
print(f"{frames} frames, {W}x{H}, {fps:g} fps. Look at a few files in {out}/fg before you use them: hair, hands and a held mic are the hard parts.")
