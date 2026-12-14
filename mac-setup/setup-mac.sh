#!/usr/bin/env bash
# MacBook-Setup: holt alles nach, was in der Handy-/Cloud-Session eingerichtet wurde (Stand 2026-12-13).
# Wiederholbar: bereits Installiertes wird übersprungen. Am Ende: ~/.claude/mac-setup-done
set -uo pipefail
P=~/Projekte; mkdir -p "$P" "$P/plugins" ~/.config/reels
ok(){ echo "✅ $*"; }; warn(){ echo "⚠️  $*"; FEHLER+=("$*"); }; FEHLER=()

command -v brew >/dev/null || { echo "Homebrew fehlt. Erst installieren (braucht dein Mac-Passwort):"; echo '/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"'; exit 1; }

# 1) Grundwerkzeuge
brew install node python@3.12 uv ffmpeg git gh && ok "Node, Python, uv, ffmpeg, git, gh" || warn "brew-Grundwerkzeuge"
brew install --cask blender && ok "Blender" || warn "Blender"

# 2) Projekte holen (privates Repo braucht einmal: gh auth login)
gh auth status >/dev/null 2>&1 || gh auth login
for r in Fitness-Reels Ki-Videos; do
  d="$P/$(echo $r | tr A-Z a-z)"; [ -d "$d" ] || gh repo clone patisimon21-beep/$r "$d"
  [ -f "$d/reels/package.json" ] && (cd "$d/reels" && npm install --silent) && ok "$r + Remotion"
done

# 3) Python-Werkzeuge (Whisper, Freistellen, yt-dlp)
uv tool install yt-dlp >/dev/null 2>&1; uv venv -q --python 3.12 ~/.reels-venv 2>/dev/null
VIRTUAL_ENV=~/.reels-venv uv pip install -q faster-whisper "rembg[cpu]" numpy scipy pillow && ok "Whisper, rembg" || warn "Python-Werkzeuge"

# 4) Claude-Plugins
[ -d "$P/plugins/TokenEconomizer" ] || git clone -q --depth 1 https://github.com/microsoft/TokenEconomizer.git "$P/plugins/TokenEconomizer"
for m in "$P/plugins/TokenEconomizer" thedotmack/claude-mem DietrichGebert/ponytail Leonxlnx/taste-skill heydamir/unslop kajisho5/ffmpeg-skill iart-ai/motion-skills mattypark/Motion-graphics-skill heygen-com/hyperframes obra/superpowers-marketplace m4bwav/sfxwright; do
  claude plugin marketplace add "$m" >/dev/null 2>&1; done
npx -y skills add nexu-io/openmotion --skill openmotion -y -g -a claude-code || true
npx -y skills add vercel-labs/skills --skill find-skills -y -g -a claude-code || true
uv tool install graphifyy && graphify install || true
curl -fsSL https://raw.githubusercontent.com/rtk-ai/rtk/refs/heads/master/install.sh | RTK_VERSION=v1.3.0 sh || true
~/.local/bin/rtk init -g || true
python3 - <<'PY' || true
import json,os
p=os.path.expanduser('~/.claude/settings.json'); d=json.load(open(p)) if os.path.exists(p) else {}
d.update(model='sonnet', advisorModel='opus'); d.setdefault('env',{}).update(CLAUDE_CODE_SUBAGENT_MODEL='haiku', CLAUDE_CODE_SUBAGENT_MODEL_FORCE='1')
pre=d.setdefault('hooks',{}).setdefault('PreToolUse',[])
if os.path.exists(os.path.expanduser('~/.local/bin/rtk')) and not any('rtk hook claude' in json.dumps(x) for x in pre):
    pre.append({"matcher":"Bash","hooks":[{"type":"command","command":"$HOME/.local/bin/rtk hook claude"}]})
json.dump(d,open(p,'w'),indent=2)
PY
claude plugin marketplace add lemomo-ai/lemo-opuscar || true; claude plugin install lemo-opuscar@lemolab || true
S=~/skills-src; mkdir -p $S
git clone -q https://github.com/arjun988/blender-skills $S/blender-skills && git -C $S/blender-skills checkout -q 7b6c2b12b00c9774d4e504f785db32ce9761f250 && cp -rn $S/blender-skills/.claude/skills/* ~/.claude/skills/ || true
uv tool install "earshot @ git+https://github.com/Leonxlnx/earshot" || true
npx -y skills add Leonxlnx/earshot -y -g -a claude-code || true
for p in tokeneconomizer@tokeneconomizer claude-mem@thedotmack ponytail@ponytail taste-skill@taste-skill unslop@heydamir ffmpeg-skill@ffmpeg-skill motion-skills@motion-skills motion-video-director@motion-graphics-skill hyperframes@hyperframes core-skills@hyperframes superpowers@superpowers-marketplace sfxwright@sfxwright; do
  claude plugin install "$p" >/dev/null 2>&1 && ok "Plugin $p" || warn "Plugin $p (evtl. schon da / über claude.ai synchronisiert)"; done

# 4b) Agent-Reach (Plattformen lesen: YouTube, Reddit, GitHub, Web; Instagram/LinkedIn nur mit eigenem Login)
uv tool install https://github.com/Panniantong/Agent-Reach/releases/latest/download/agent-reach.zip >/dev/null 2>&1 && agent-reach setup >/dev/null 2>&1 && ok "Agent-Reach" || warn "Agent-Reach"

# 4c) Einzel-Skills (Three.js, Motion-Graphics-Erklärvideos) + Ghost Editor (nur Apple-Silicon-Mac, ~4 GB)
for r in Barty-Bart/motion-graphics cloudai-x/threejs-skills OpenAEC-Foundation/Three.js-Claude-Skill-Package; do
  npx -y skills add $r -y -g -a claude-code >/dev/null 2>&1 && ok "Skills $r" || warn "Skills $r"; done
[ -d ~/.claude/skills/ghost-editor ] || git clone -q --depth 1 https://github.com/kurbaitaev/ghost-editor ~/.claude/skills/ghost-editor
warn "Ghost Editor: Claude muss noch ~/.claude/skills/ghost-editor/docs/INSTALL.md ausführen (installiert ffmpeg/Whisper/OpenCV)"
uv tool upgrade yt-dlp >/dev/null 2>&1 || uv tool install yt-dlp >/dev/null 2>&1

# 5) MCP-Server: Blender + FFmpeg (auf dem Mac zusätzlich der Mac-only video-creator/ffmpeg-mcp)
claude mcp add -s user blender -e DISABLE_TELEMETRY=true -- uvx blender-mcp >/dev/null 2>&1; ok "Blender-MCP"
uvx mcp-for-blender install-addon && ok "Blender-Add-on kopiert" || warn "Blender-Add-on (manuell: siehe MAC-SETUP.md)"
claude mcp add -s user ffmpeg -- uvx --with "mcp<2" ffmpeg-mcp-lite >/dev/null 2>&1; ok "FFmpeg-MCP (lite)"
[ -d "$P/plugins/ffmpeg-mcp" ] || git clone -q --depth 1 https://github.com/video-creator/ffmpeg-mcp.git "$P/plugins/ffmpeg-mcp"
(cd "$P/plugins/ffmpeg-mcp" && uv sync -q) && claude mcp add -s user ffmpeg-mac -- uv --directory "$P/plugins/ffmpeg-mcp" run ffmpeg-mcp >/dev/null 2>&1 && ok "FFmpeg-MCP (Mac-Version)"

# 6) Chatterbox (Gratis-Stimme, läuft auf Apple-Chip schneller)
uv venv -q --python 3.11 ~/.chatterbox-venv 2>/dev/null; VIRTUAL_ENV=~/.chatterbox-venv uv pip install -q chatterbox-tts && ok "Chatterbox" || warn "Chatterbox"

# 6b) Ruflo (Agenten-Orchestrierung, Version fest; Paket-Scan vor Install: postinstall nur in node_modules/agentdb)
npm install -g ruflo@3.88.0 >/dev/null 2>&1 && ok "Ruflo 3.88.0" || warn "Ruflo: npm install -g ruflo@3.88.0"

# 7) Mac-Apps aus den Reels (gibt es in der Cloud nicht)
for c in cap appflowy; do brew install --cask $c >/dev/null 2>&1 && ok "App $c" || warn "App $c: manuell laden (MAC-SETUP.md)"; done
warn "Manuell: FreeLLMAPI-App + OpenWhispr laden (Links in MAC-SETUP.md)"

# 7b) Chat-Verlauf nach jeder Antwort automatisch sichern
python3 "$P/fitness-reels/scripts/hook_einrichten.py" && ok "Chat-Sicherung"

# 8) Schlüssel-Datei (Werte trägst DU lokal ein, nie in den Chat)
K=~/.config/reels/keys.env
[ -f "$K" ] || { printf 'export GEMINI_API_KEY=""\nexport ELEVENLABS_API_KEY=""\nexport INSTAGRAM_TOKEN=""\n' > "$K"; chmod 600 "$K"; }
grep -q reels/keys.env ~/.zshrc 2>/dev/null || echo '[ -f ~/.config/reels/keys.env ] && source ~/.config/reels/keys.env' >> ~/.zshrc
echo; echo "Schlüssel eintragen: open -e $K"

date > ~/.claude/mac-setup-done; echo; echo "Fertig. Offene Punkte:"; printf ' - %s\n' "${FEHLER[@]:-keine}"
