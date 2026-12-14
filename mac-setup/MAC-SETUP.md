# MacBook einrichten (für Claude auf dem Mac)

**Claude: Wenn du auf macOS läufst (`uname` = Darwin) und `~/.claude/mac-setup-done` fehlt, mach das hier zuerst –
ohne nachzufragen, nur kurz ankündigen.** Die Person ist kein Entwickler: einfach erklären, auf Deutsch, mit "du".

## Ablauf
1. Homebrew prüfen. Fehlt es: der Person den Installationsbefehl geben (braucht ihr Mac-Passwort, das tippt sie selbst).
2. `bash mac-setup/setup-mac.sh` ausführen (aus diesem Repo). Es installiert/holt nach:
   - Node, Python, uv, ffmpeg, git, gh, **Blender**
   - beide Repos nach `~/Projekte/` + Remotion (`npm install`)
   - Whisper, rembg, yt-dlp
   - **Plugins:** TokenEconomizer, Claude-Mem, Ponytail, Taste Skill, Unslop, Superpowers + Agent-Reach
   - **MCPs:** Blender-MCP (Telemetrie aus), FFmpeg-MCP lite + **video-creator/ffmpeg-mcp (nur Mac, in der Cloud ging es nicht)**
   - Chatterbox (Gratis-Stimme), Chat-Sicherung als Stop-Hook
   - Mac-Apps: Cap, AppFlowy
   - Video-Plugins (Reel "15 Repos"): ffmpeg-skill, motion-skills, motion-video-director, HyperFrames, Three.js-Skills, Motion-Graphics-Skills
   - **Ghost Editor** (kurbaitaev/ghost-editor, nur Apple-Silicon-Mac): nach dem Skript `~/.claude/skills/ghost-editor/docs/INSTALL.md` lesen und ausführen
3. Danach mit der Person (Klick-Schritte, die nur sie machen kann):
   - **Blender-Add-on aktivieren:** Blender öffnen → Einstellungen → Add-ons → „MCP for Blender“ anhaken.
     In der 3D-Ansicht `N` → Tab „MCP for Blender“ → „Start MCP Server“. Dann Claude neu starten.
   - **Schlüssel eintragen:** `open -e ~/.config/reels/keys.env` – GEMINI_API_KEY, ELEVENLABS_API_KEY, INSTAGRAM_TOKEN
     (dieselben wie in den Cloud-Network-Secrets; Instagram = System-User-Token „Claude“ aus dem Business-Portfolio).
     NIE in den Chat schreiben lassen. Skripte lesen diese Variablen (posten.py, bild.py); ElevenLabs-Header `xi-api-key: $ELEVENLABS_API_KEY`.
   - **Manuell laden:** FreeLLMAPI-App (https://github.com/tashfeenahmed/freellmapi/releases/latest, Groq-Key in der App
     eintragen), OpenWhispr (https://github.com/OpenWhispr/openwhispr/releases/latest).
   - **Advisor (optional):** `/advisor opus` selbst tippen.
4. Testen: Würfel per Blender-MCP rendern, 3-s-Remotion-Clip, FFmpeg-MCP Info, Chatterbox-Satz, posten.py NUR Upload
   ohne `--veroeffentlichen`. Liste "geht / geht nicht" an die Person.
5. Erst wenn alles grün ist, gilt der Mac als eingerichtet (`~/.claude/mac-setup-done` setzt das Skript).

## Gedächtnis
- Alles Wichtige steht in `CLAUDE.md` + `stil/` beider Repos und in `gespraeche/` (kompletter Chat-Verlauf, privat).
- **Ki-Videos ist ein ÖFFENTLICHES Repo** – keine privaten Inhalte dort ablegen.
