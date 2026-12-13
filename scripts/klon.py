"""Klon-Effekt fuer Stativ-Aufnahmen: mehrere Zeitpunkte desselben Clips nebeneinander.
Aufruf: python3 scripts/klon.py VIDEO OUT.mp4 DAUER BASIS_START REVEAL "START:X0:X1" ["START:X0:X1" ...]
  BASIS_START  = Startzeit (s) der Szene, die ueberall sichtbar ist (z. B. Mitte)
  REVEAL       = Sekunde im Ergebnis, ab der die Klone erscheinen (mit weissem Blitz)
  START:X0:X1  = Klon: Startzeit im Quellvideo, sichtbarer Bildbereich X0..X1 (0..1 der Breite)
"""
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

rb = reader(base_t)
rs = [(reader(s - reveal), band(a, b)) for s, a, b in clones]
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-r", str(fps),
                        "-i", "-", "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", dst], stdin=subprocess.PIPE)
n, size = 0, w * h * 3
while n < dur * fps:
    b = rb.stdout.read(size)
    if len(b) < size:
        break
    out = np.frombuffer(b, np.uint8).reshape(h, w, 3).astype(np.float32)
    t = n / fps
    for r, a in rs:
        c = r.stdout.read(size)
        if len(c) < size or t < reveal:
            continue
        out = out * (1 - a) + np.frombuffer(c, np.uint8).reshape(h, w, 3).astype(np.float32) * a
    if reveal <= t < reveal + 0.25:  # weisser Blitz beim Erscheinen
        k = 1 - (t - reveal) / 0.25
        out = out * (1 - 0.85 * k) + 255 * 0.85 * k
    enc.stdin.write(np.clip(out, 0, 255).astype(np.uint8).tobytes())
    n += 1
enc.stdin.close(); enc.wait()
print("Fertig:", dst, f"{n} Frames, {w}x{h}")
