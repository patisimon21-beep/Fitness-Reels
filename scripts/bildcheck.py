#!/usr/bin/env python3
"""Findet kaputte Render-Frames (Kachelmuster/Aussetzer) in einem Video oder PNG-Ordner.
Nutzung: python3 scripts/bildcheck.py video.mp4   |   python3 scripts/bildcheck.py ordner_mit_pngs/
Ausgabe: Liste kaputter Frame-Nummern (leer = alles sauber)."""
import sys, os, glob, subprocess, numpy as np
from PIL import Image
W, H = 270, 480

def frames(src):
    if os.path.isdir(src):
        for p in sorted(glob.glob(os.path.join(src, '*.png'))):
            yield np.asarray(Image.open(p).convert('L').resize((W, H)), np.float32)
    else:
        raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', src, '-vf', f'scale={W}:{H}', '-f', 'rawvideo',
                              '-pix_fmt', 'gray', '-'], capture_output=True).stdout
        for fr in np.frombuffer(raw, np.uint8).reshape(-1, H, W):
            yield fr.astype(np.float32)

def is_tiled(f):
    # Kachelfehler: Bild wiederholt sich senkrecht -> Zeilenblock = Block darunter
    best = 1e9
    for tile in range(40, 200, 2):
        a, b = f[30:30 + tile], f[30 + tile:30 + 2 * tile]
        if b.shape[0] < tile: break
        if a.std() < 3: continue
        best = min(best, np.abs(a - b).mean())
    return best < 1.0

def main(src):
    fs = list(frames(src)); bad = []
    for i, f in enumerate(fs):
        if is_tiled(f): bad.append(i); continue
        if 0 < i < len(fs) - 1:
            jump = np.abs(f - fs[i - 1]).mean(); back = np.abs(fs[i + 1] - fs[i - 1]).mean()
            if jump > 12 and back < jump / 3: bad.append(i)
    print(' '.join(map(str, bad)))
    return bad

if __name__ == '__main__':
    main(sys.argv[1])
