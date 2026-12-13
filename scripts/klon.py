"""Klon-Effekt fuer Stativ-Aufnahmen: mehrere Zeitpunkte desselben Clips nebeneinander.
Aufruf: python3 scripts/klon.py VIDEO OUT.mp4 DAUER BASIS_START REVEAL "START:X0:X1" ["START:X0:X1" ...]
  BASIS_START  = Startzeit (s) der Szene, die ueberall sichtbar ist (z. B. Mitte)
  REVEAL       = Sekunde im Ergebnis, ab der die Klone erscheinen (mit weissem Blitz)
  START:X0:X1  = Klon: Startzeit im Quellvideo, sichtbarer Bildbereich X0..X1 (0..1 der Breite)
Mit KLON_MASKEN=1 (Standard) wird jede Person per KI (rembg) freigestellt: Klone werden nicht an
der Bereichsgrenze abgeschnitten und die Person der Basis-Szene liegt immer vorne.
"""
import os
import subprocess, sys, json
import numpy as np

src, dst, dur, base_t, reveal = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])
clones = [tuple(map(float, c.split(":"))) for c in sys.argv[6:]]
info = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
    "stream=r_frame_rate", "-of", "json", src], capture_output=True, check=True).stdout)["streams"][0]
fps = eval(info["r_frame_rate"])
# Bildgroesse nach automatischer Drehung ermitteln (showinfo des dekodierten Frames)
log = subprocess.run(["ffmpeg", "-v", "info", "-i", src, "-frames:v", "1", "-vf", "showinfo", "-f", "null", "-"],
                     capture_output=True, text=True).stderr
import re
w, h = map(int, re.search(r" s:(\d+)x(\d+)", log).groups())

def reader(t):
    start = max(t, 0)
    return subprocess.Popen(["ffmpeg", "-v", "error", "-ss", str(start), "-i", src, "-t", str(dur), "-f", "rawvideo",
                             "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)

x = np.arange(w) / w
def band(a, b, f=0.03):
    return np.clip(np.minimum((x - a) / f + 0.5, (b - x) / f + 0.5), 0, 1)[None, :, None]

use_masks = os.environ.get("KLON_MASKEN", "1") == "1"
if use_masks:
    from rembg import new_session, remove
    from PIL import Image, ImageFilter
    sess = new_session("u2net_human_seg")
    def person(img, grow=9, blur=5):
        m = remove(Image.fromarray(img), session=sess, only_mask=True)
        m = m.filter(ImageFilter.MaxFilter(grow)).filter(ImageFilter.GaussianBlur(blur))
        return (np.asarray(m, np.float32) / 255)[:, :, None]
    def wide(a, b, extra=0.15):
        return band(a - extra, b + extra, 0.08)

rb = reader(base_t)
rs = [(reader(s - reveal), band(a, b), wide(a, b) if use_masks else None) for s, a, b in clones]
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-r", str(fps),
                        "-i", "-", "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", dst], stdin=subprocess.PIPE)
n, size = 0, w * h * 3
while n < dur * fps:
    b = rb.stdout.read(size)
    if len(b) < size:
        break
    out = np.frombuffer(b, np.uint8).reshape(h, w, 3).astype(np.float32)
    t = n / fps
    base_img = np.frombuffer(b, np.uint8).reshape(h, w, 3)
    protect = person(base_img, grow=15) * band(0.2, 0.8, 0.1) if (use_masks and t >= reveal) else 0
    for r, a, wd in rs:
        c = r.stdout.read(size)
        if len(c) < size or t < reveal:
            continue
        img = np.frombuffer(c, np.uint8).reshape(h, w, 3)
        if use_masks:
            a = np.maximum(a, person(img) * wd) * (1 - protect)
        out = out * (1 - a) + img.astype(np.float32) * a
    if reveal <= t < reveal + 0.25:  # weisser Blitz beim Erscheinen
        k = 1 - (t - reveal) / 0.25
        out = out * (1 - 0.85 * k) + 255 * 0.85 * k
    enc.stdin.write(np.clip(out, 0, 255).astype(np.uint8).tobytes())
    n += 1
enc.stdin.close(); enc.wait()
print("Fertig:", dst, f"{n} Frames, {w}x{h}")
