"""Erstellt deutsche Untertitel (.srt) aus einem Video mit Whisper.
Aufruf: python3 scripts/untertitel.py video.mp4  -> video.srt
"""
import subprocess, sys
import numpy as np
from pathlib import Path
from faster_whisper import WhisperModel

def ts(s):
    h, m = int(s // 3600), int(s % 3600 // 60)
    return f"{h:02}:{m:02}:{s % 60:06.3f}".replace(".", ",")

video = Path(sys.argv[1])
# Audio mit FFmpeg lesen (16 kHz mono), unabhaengig von der PyAV-Version
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-f", "s16le", "-ac", "1", "-ar", "16000", "-"],
                     capture_output=True, check=True).stdout
audio = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
segments, _ = WhisperModel("small", device="cpu", compute_type="int8").transcribe(audio, language="de")
with open(video.with_suffix(".srt"), "w", encoding="utf-8") as f:
    for i, seg in enumerate(segments, 1):
        f.write(f"{i}\n{ts(seg.start)} --> {ts(seg.end)}\n{seg.text.strip()}\n\n")
print("Fertig:", video.with_suffix(".srt"))
