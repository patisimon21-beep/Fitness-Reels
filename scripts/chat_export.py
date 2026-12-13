"""Speichert den Chat-Verlauf (nur Text, Schlüssel geschwärzt) ins private Repo Fitness-Reels/gespraeche/
und lädt ihn hoch. Läuft als Stop-Hook nach jeder Antwort (Eingabe: Hook-JSON auf stdin) oder manuell:
  python3 chat_export.py <transcript.jsonl>"""
import json, os, re, subprocess, sys
from pathlib import Path

PAT = [(r'AIza[0-9A-Za-z_\-]{20,}', '[GEMINI-KEY ENTFERNT]'), (r'AQ\.[0-9A-Za-z_\-]{20,}', '[GEMINI-KEY ENTFERNT]'),
       (r'EAA[0-9A-Za-z]{20,}', '[TOKEN ENTFERNT]'), (r'IGAA[0-9A-Za-z]{20,}', '[TOKEN ENTFERNT]'),
       (r'(?:sk|gsk)_[0-9A-Za-z]{20,}', '[KEY ENTFERNT]'), (r'\b[0-9a-f]{40,}\b', '[LANGER SCHLÜSSEL ENTFERNT]'),
       (r'[\w.+-]+@gmail\.com', '[E-MAIL]')]

def repo():
    for c in [os.environ.get('FITNESS_REPO', ''), '/home/user/fitness-reels', '~/Projekte/fitness-reels',
              str(Path(__file__).resolve().parents[1])]:
        p = Path(c).expanduser()
        if c and (p / 'gespraeche').is_dir(): return p

def export(src, sid):
    out = ['# Gesprächsverlauf (Claude Code)', '', 'Automatisch exportiert. Nur Text, Schlüssel geschwärzt.', '']
    first = ''
    for line in open(src, encoding='utf-8'):
        try: e = json.loads(line)
        except ValueError: continue
        if e.get('type') not in ('user', 'assistant') or e.get('isMeta') or e.get('isCompactSummary'): continue
        c = e.get('message', {}).get('content')
        t = c if isinstance(c, str) else '\n'.join(b.get('text', '') for b in (c or []) if isinstance(b, dict) and b.get('type') == 'text')
        t = (t or '').strip()
        if not t or t.startswith(('<system-reminder>', '<command-', '[Request interrupted')) or '<task-notification>' in t: continue
        for p, r in PAT: t = re.sub(p, r, t)
        ts = e.get('timestamp', '')[:16].replace('T', ' '); first = first or ts[:10]
        out.append(f"### {'👤 Du' if e['type'] == 'user' else '🤖 Claude'} · {ts}\n\n{t}\n")
    return f"{first or 'unbekannt'}-{sid[:8]}.md", '\n'.join(out)

def main():
    if len(sys.argv) > 1: src, sid = sys.argv[1], Path(sys.argv[1]).stem
    else:
        h = json.load(sys.stdin); src, sid = h.get('transcript_path', ''), h.get('session_id', 'x')
    r = repo()
    if not r or not os.path.exists(src): return
    name, text = export(src, sid)
    f = r / 'gespraeche' / name
    if f.exists() and f.read_text(encoding='utf-8') == text: return
    f.write_text(text, encoding='utf-8')
    g = lambda *a: subprocess.run(['git', '-C', str(r), *a], capture_output=True, timeout=60)
    g('add', str(f)); g('commit', '-q', '-m', f'Chat-Verlauf gesichert ({name})', '--', str(f)); g('push', '-q', 'origin', 'HEAD')

if __name__ == '__main__':
    try: main()
    except Exception: pass  # ein Hook darf die Session nie blockieren
