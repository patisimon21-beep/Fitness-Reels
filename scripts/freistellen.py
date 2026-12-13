"""Stellt die Person in einem Video frei (KI, rembg) und erzeugt ein Masken-Video.
Weiß = Person, Schwarz = Hintergrund. Grundlage für Text-hinter-Person, Silhouetten-Flash, Klon.

Aufruf:  python3 scripts/freistellen.py input.mp4 maske.mp4
Danach z. B. Silhouetten-Flash:
  ffmpeg -i input.mp4 -i maske.mp4 -filter_complex "[1]format=gray[m];[0][m]blend=all_mode=lighten" out.mp4
"""
import subprocess, sys, json
import numpy as np
from rembg import new_session, remove

src, dst = sys.argv[1], sys.argv[2]
info = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
    "stream=width,height,r_frame_rate", "-of", "json", src], capture_output=True, check=True).stdout)["streams"][0]
w, h, fps = info["width"], info["height"], info["r_frame_rate"]
session = new_session("u2net_human_seg")
dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "gray", "-s", f"{w}x{h}",
    "-r", fps, "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", dst], stdin=subprocess.PIPE)
n = 0
while True:
    buf = dec.stdout.read(w * h * 3)
    if len(buf) < w * h * 3:
        break
    frame = np.frombuffer(buf, np.uint8).reshape(h, w, 3)
    mask = remove(frame, session=session, only_mask=True)
    enc.stdin.write(np.asarray(mask, np.uint8).tobytes())
    n += 1
    if n % 30 == 0:
        print(f"{n} Frames", flush=True)
enc.stdin.close(); enc.wait(); dec.wait()
print("Fertig:", dst, f"({n} Frames)")
