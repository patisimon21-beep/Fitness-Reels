# Baut die drei Gym-Neu-Reels aus manifest.json. Medien liegen ausserhalb des Repos (scratchpad).
# Ablauf: normalisieren (1080x1920, 30 fps) -> Shots schneiden -> Freistellung (MediaPipe) -> Uebergaenge (xfade) -> Ton -> Mux.
import json, os, subprocess, sys, numpy as np, cv2
import mediapipe as mp
from mediapipe.tasks import python as mpt
from mediapipe.tasks.python import vision

W, H, FPS = 1080, 1920, 30
HERE = os.path.dirname(os.path.abspath(__file__))
SCR = os.environ.get('GYMNEU_WORK', '/tmp/claude-0/s/934140459272/scratchpad/gymneu')
SRC = os.path.join(SCR, '')          # Rohdaten (heruntergeladen)
NRM = os.path.join(SCR, 'norm'); OUT = os.path.join(SCR, 'out'); TMP = os.path.join(SCR, 'tmp')
for d in (NRM, OUT, TMP): os.makedirs(d, exist_ok=True)
MODEL = os.path.join(SCR, 'selfie_multiclass_256x256.tflite')
XF = {'cut': 0.04, 'fade': 0.25, 'zoom': 0.25, 'whip': 0.2}

def run(cmd): subprocess.run(cmd, check=True, capture_output=True)

def norm(name):
    """Quelle -> 1080x1920, 30 fps, ohne Ton; Drehung uebernimmt ffmpeg automatisch."""
    dst = os.path.join(NRM, os.path.splitext(name)[0] + '.mp4')
    if not os.path.exists(dst):
        run(['ffmpeg', '-y', '-v', 'error', '-i', os.path.join(SRC, name), '-an',
             '-vf', f'scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS},format=yuv420p',
             '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-g', '15', dst])
    return dst

def frames(path, t0, dur):
    """RGB-Frames (uint8) fuer [t0, t0+dur)."""
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t0:.3f}', '-t', f'{dur:.3f}', '-i', path,
                          '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)

def write_mp4(dst, frame_iter):
    p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
                          '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium',
                          '-g', '15', '-pix_fmt', 'yuv420p', dst], stdin=subprocess.PIPE)
    for f in frame_iter: p.stdin.write(np.ascontiguousarray(f).tobytes())
    p.stdin.close(); p.wait(); assert p.returncode == 0

def speed_ramp_clip(path, t_in, t_out, ramp, dst):
    """Erste `ramp` Sekunden 2x schneller, dann Echtzeit (nur Beschleunigung, kein Zeitlupen-Ruckeln)."""
    t_mid = t_in + ramp
    f = (f"[0:v]trim={t_in}:{t_mid},setpts=(PTS-STARTPTS)/2[a];"
         f"[0:v]trim={t_mid}:{t_out},setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1[v]")
    run(['ffmpeg', '-y', '-v', 'error', '-i', path, '-filter_complex', f, '-map', '[v]', '-an',
         '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-g', '15', '-pix_fmt', 'yuv420p', dst])

def trim_clip(path, t_in, t_out, dst):
    run(['ffmpeg', '-y', '-v', 'error', '-i', path, '-vf', f'trim={t_in}:{t_out},setpts=PTS-STARTPTS',
         '-an', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-g', '15', '-pix_fmt', 'yuv420p', dst])

_seg = None
def segmenter():
    global _seg
    if _seg is None:
        _seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
            base_options=mpt.BaseOptions(model_asset_path=MODEL), output_confidence_masks=True,
            running_mode=vision.RunningMode.IMAGE))
    return _seg

def cutout(person, p_in, p_out, bg, b_in, dst, debug_frames=()):
    """Person aus `person` freistellen und vor `bg` setzen. Maske: quadratisch gepolstert, geglaettet, weich."""
    n = int(round((p_out - p_in) * FPS))
    fg = frames(person, p_in, n / FPS); bgf = frames(bg, b_in, n / FPS)
    pad = (1920 - W) // 2
    prev = None
    def gen():
        nonlocal prev
        seg = segmenter()
        for i in range(min(len(fg), len(bgf))):
            sq = np.pad(fg[i], ((0, 0), (pad, pad), (0, 0)))
            res = seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(sq)))
            m = 1.0 - res.confidence_masks[0].numpy_view()[:, pad:pad + W, 0].astype(np.float32)
            m = cv2.GaussianBlur(m, (0, 0), 2.0)
            prev = m if prev is None else 0.5 * prev + 0.5 * m    # zeitliche Glaettung gegen Flackern
            a = np.clip(prev, 0, 1)[..., None]
            out = (fg[i] * a + bgf[i] * (1 - a)).astype(np.uint8)
            if i in debug_frames: cv2.imwrite(os.path.join(TMP, f'cut_dbg_{i}.png'), cv2.cvtColor(out, cv2.COLOR_RGB2BGR))
            yield out
    write_mp4(dst, gen())

def build_reel(name, reel):
    parts = []
    for i, s in enumerate(reel['shots']):
        dst = os.path.join(TMP, f'{name}_{i}.mp4')
        if 'cutout' in s:
            c = s['cutout']
            cutout(norm_f(c['person']), c['person_in'], c['out'], norm_f(c['bg']), c['bg_in'], dst,
                   debug_frames=tuple(range(0, int((c['out'] - c['person_in']) * FPS), 30)))
        elif s.get('ramp'):
            speed_ramp_clip(norm_f(s['src']), s['in'], s['out'], s['ramp'], dst)
        else:
            trim_clip(norm_f(s['src']), s['in'], s['out'], dst)
        parts.append((dst, s['into'] if i else None, probe_dur(dst)))
    return parts

def norm_f(name): return norm(name)

def probe_dur(p):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p],
                                capture_output=True, text=True).stdout)

def xfade_chain(parts, dst):
    """Alle Teile mit xfade verbinden; `into` bestimmt den Uebergang vor dem jeweiligen Teil."""
    ins = []; fc = []; last = '[0:v]'; t = parts[0][2]
    for i, (p, _, _) in enumerate(parts): ins += ['-i', p]
    for i in range(1, len(parts)):
        kind = parts[i][1]; d = XF[kind]
        tr = {'cut': 'fade', 'fade': 'fade', 'zoom': 'zoomin', 'whip': 'slideleft'}[kind]
        off = t - d
        lbl = f'[x{i}]' if i < len(parts) - 1 else '[v]'
        fc.append(f'{last}[{i}:v]xfade=transition={tr}:duration={d}:offset={off:.3f}{lbl}')
        last = lbl; t = t + parts[i][2] - d
    fc.append(f'[v]trim=duration=14.8,setpts=PTS-STARTPTS[vt]' if False else '')
    fc = [f for f in fc if f]
    # Korn und leichte Kontrastkurve (eine einheitliche Gradierung)
    fc[-1] = fc[-1].replace('[v]', '[vg]')
    fc.append('[vg]eq=contrast=1.07:saturation=1.04:brightness=0.01,noise=alls=3:allf=t[v2]')
    run(['ffmpeg', '-y', '-v', 'error'] + ins + ['-filter_complex', ';'.join(fc), '-map', '[v2]', '-an',
         '-c:v', 'libx264', '-crf', '18', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-r', str(FPS), dst])
    return t

def sound(parts, total, dst_wav):
    """Eigene Soundeffekte aus Rauschen und Sinus: Impact am Anfang, Whoosh je Uebergang. Keine Musik."""
    sr = 48000; n = int(total * sr); a = np.zeros(n, np.float32); rng = np.random.default_rng(7)
    t = parts[0][2]
    def whoosh(at, d=0.35):
        k = int(d * sr); noise = rng.standard_normal(k).astype(np.float32)
        env = np.sin(np.linspace(0, np.pi, k)) ** 2
        sweep = np.linspace(0.02, 0.45, k)  # Tiefpass wandert nach oben
        y = np.zeros(k, np.float32); acc = 0.0
        for j in range(k): acc = acc + sweep[j] * (noise[j] - acc); y[j] = acc
        return at, (y * env * 0.5).astype(np.float32)
    def impact(at):
        k = int(0.7 * sr); tt = np.arange(k) / sr
        return at, (np.sin(2 * np.pi * (60 - 30 * np.minimum(tt, 0.3) / 0.3) * tt) * np.exp(-tt * 7) * 0.9).astype(np.float32)
    evs = [impact(0.0)]
    for _, kind, dur in parts[1:]:
        t_b = t - XF[kind] / 2
        evs.append(whoosh(max(t_b - 0.1, 0)))
        t = t + dur - XF[kind]
    for at, y in evs:
        i0 = int(at * sr); i1 = min(n, i0 + len(y)); a[i0:i1] += y[:i1 - i0]
    a = np.clip(a * 0.8, -1, 1)
    pcm = (a * 32767).astype('<i2').tobytes()
    run_cmd = ['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-', dst_wav]
    subprocess.run(run_cmd, input=pcm, check=True)

def mux(video, wav, dst, total):
    run(['ffmpeg', '-y', '-v', 'error', '-i', video, '-i', wav, '-map', '0:v', '-map', '1:a',
         '-t', f'{min(total, 14.9):.3f}', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
         '-movflags', '+faststart', dst])

if __name__ == '__main__':
    man = json.load(open(os.path.join(HERE, 'manifest.json')))
    only = sys.argv[1:]  # optional: nur bestimmte Reels
    for idx, (name, reel) in enumerate(man['reels'].items(), start=1):
        if only and name not in only: continue
        parts = build_reel(name, reel)
        vid = os.path.join(TMP, f'{name}_video.mp4'); total = xfade_chain(parts, vid)
        wav = os.path.join(TMP, f'{name}.wav'); sound(parts, total, wav)
        dst = os.path.join(OUT, f'Reel_{idx:02d}.mp4'); mux(vid, wav, dst, total)
        print(name, f'{total:.2f}s ->', dst)
