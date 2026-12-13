# Setup für 3D-Reels (eingerichtet 2026-12-13)

## In der Cloud-Umgebung (läuft automatisch über das Setup-Skript der Umgebung)
- Blender 4.0.2 (Ubuntu-Paket). Ohne OpenImageDenoise: in Cycles `scene.cycles.use_denoising = False` setzen.
- Blender-MCP (ahujasid/blender-mcp, Add-on gepinnt auf Commit 7bb4106), Telemetrie aus (`DISABLE_TELEMETRY=true`).
  Blender muss laufen, damit der MCP etwas tun kann: `xvfb-run -a -s "-screen 0 1280x800x24" blender &`
  → Add-on startet den Server auf localhost:9876 automatisch.
- FFmpeg-MCP: `ffmpeg-mcp-lite` (kevinwatt, MIT, läuft auf Linux/Mac/Windows), braucht `uvx --with "mcp<2"`.
  Ausgaben landen in ~/Downloads. Der vorgeschlagene video-creator/ffmpeg-mcp läuft nur auf macOS ("Not Support Platform").
- Remotion-Skills: offizielles Paket `remotion-dev/skills` in `.claude/skills/` (der Kurzname `remotion` ging nicht).
- Motion Video Director (Miftahul-Islam-Efaz/Motion-graphics-skill): Repo existiert nicht (mehr) auf GitHub → nicht installiert.

## Test 2026-12-13
- Blender-MCP: Würfel per MCP gebaut + in 1080x1920 gerendert ✅
- Remotion: 3-s-Clip 1080x1920 exportiert ✅
- FFmpeg-MCP: Info, Trimmen (2 s), Skalieren ✅

## Auf dem eigenen Computer (falls gewünscht)
1. Blender installieren (blender.org), Claude Code installiert haben.
2. Terminal: `uvx mcp-for-blender setup` → richtet Claude Code + Add-on ein (oder manuell:
   `claude mcp add blender -- uvx blender-mcp`, dann in Blender: Bearbeiten → Einstellungen → Add-ons →
   Installieren → addon.py wählen → Haken bei „MCP for Blender“; in der 3D-Ansicht `N` drücken → Tab
   „MCP for Blender“ → „Start MCP Server“).
3. `claude mcp add ffmpeg -- uvx --with "mcp<2" ffmpeg-mcp-lite`
4. Im Projektordner: `npx skills add remotion-dev/skills`
