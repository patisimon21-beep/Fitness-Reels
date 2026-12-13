"""Trägt den Chat-Export als Stop-Hook in ~/.claude/settings.json ein (idempotent)."""
import json, sys
from pathlib import Path
s = Path.home() / '.claude' / 'settings.json'; s.parent.mkdir(exist_ok=True)
d = json.loads(s.read_text()) if s.exists() else {}
cmd = f'python3 "{Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).with_name("chat_export.py")).resolve()}"'
stop = d.setdefault('hooks', {}).setdefault('Stop', [])
if not any(h.get('command') == cmd for x in stop for h in x.get('hooks', [])):
    stop.append({'hooks': [{'type': 'command', 'command': cmd, 'timeout': 90}]})
    s.write_text(json.dumps(d, indent=2)); print('Hook eingetragen:', cmd)
else: print('Hook schon da')
