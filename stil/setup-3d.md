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

## Plugins (2026-12-13, aus Reel "5 Plugins" + TokenEconomizer)
- ✅ TokenEconomizer (microsoft, Token sparen: lernt Fakten, blendet ungenutzte Tools aus, Schleifen-Bremse). Status: `/tokeneconomizer:status`
- ✅ Claude-Mem (thedotmack, Gedächtnis über Chats). Achtung: Datenbank liegt im Container (~/.claude-mem) und ist nach dem
  Zurücksetzen weg → das echte Gedächtnis bleiben CLAUDE.md + stil/.
- ✅ Ponytail (DietrichGebert, kürzester Code, der funktioniert)
- ✅ Taste Skill (Leonxlnx, besseres Design für Websites/UI)
- ✅ Superpowers (war schon da, über claude.ai synchronisiert)
- ❌ FreeLLMAPI bewusst NICHT: kein Plugin, sondern ein Server, der Claude durch fremde Gratis-Modelle ersetzt und
  API-Keys von vielen Anbietern braucht. Code würde an diese Anbieter gehen.
- Alles steht im Setup-Skript der Cloud-Umgebung und wird pro neuer Session neu installiert.

## Nachtrag 2026-12-14 (Reel "3 Plugins")
- ✅ Unslop (heydamir/unslop, Skill: macht KI-aussehendes UI zu echtem Design)
- ✅ Agent-Reach 1.6.2 (Panniantong/Agent-Reach, nur lesen: GitHub, YouTube-Untertitel, Reddit, Web ohne Login;
  Instagram/LinkedIn/X nur mit Login der Person – Login macht sie selbst, Claude fragt nie nach Passwörtern).
  NIE das PyPI-Paket "agent-reach" installieren (fremdes Projekt). In der Cloud sind viele Seiten gesperrt.
- Ponytail war schon da.

## Nachtrag 2026-12-14: "15 Repos"-Reel (Turn Claude into a Video Editor)
Installiert (Cloud, geprüft: keine Hooks, keine versteckten Downloads):
- ✅ ffmpeg-skill (kajisho5), ✅ motion-skills (iart-ai; 19 weitere Themen-Bundles optional, z. B. tiktok-video-skills, explainer-video-skills),
  ✅ motion-video-director (mattypark/Motion-graphics-skill = das Plugin, das am Anfang gesucht wurde), ✅ HyperFrames + core-skills (heygen-com)
- ✅ Skills: Barty-Bart/motion-graphics (Erklärvideos), cloudai-x/threejs-skills, OpenAEC-Foundation/Three.js-Claude-Skill-Package (24 Skills, früher "impertio-studio")
- ✅ yt-dlp 2026.12.12; Whisper: faster-whisper ist schon da (gleiche Modelle, schneller) → openai/whisper nicht doppelt installiert
- 📥 Nur geklont (Referenz in /home/user/plugins/video15): LPengYang/MotionClone, Bujiazi/MotionClone (KI-Modell, braucht NVIDIA-Grafikkarte + große Modelle → in der Cloud nicht lauffähig),
  zhuyansen/awesome-claude-video-skills (nur eine Link-Liste)
- 🍎 Auf den MacBook verschoben: kurbaitaev/ghost-editor (Screenshot schrieb "kurbaltaev"; läuft nur auf Apple-Silicon-Mac, ~4 GB) → steht im Mac-Setup
- ✅ Später gefunden (Namen im Screenshot falsch gelesen): ychoi-kr/claude-ffmpeg-skill, AgriciDaniel/claude-shorts – siehe Nachtrag unten

## Nachtrag 2026-12-14: "10 free GitHub repos" (@maxjohnscn)
Reel: Ghost Editor, FFmpeg Skill, Claude Shorts, OpenMotion, Motion Skills, yt-dlp, Whisper, Three.js Skills, HyperFrames, Awesome Video Skills.
Von den 10 war der Rest schon installiert. Neu (Cloud, geprüft: keine Hooks):
- ✅ AgriciDaniel/claude-shorts → Skill `shorts` (langes Video → beste Momente → vertikale Clips; nutzt faster-whisper + Remotion; `bash setup.sh` für Abhängigkeiten NICHT gelaufen, Pytorch-Host gesperrt)
- ✅ ychoi-kr/claude-ffmpeg-skill → Skill `ffmpeg-usage`
- ✅ nexu-io/openmotion → nur der Skill `openmotion`. Der gehostete Cloud-MCP (OAuth, Daten gehen an deren Server) ist NICHT verbunden – nur mit ausdrücklichem OK.
- 🍎 Ghost Editor weiter nur auf dem Mac. Noch nichts an einem echten Video getestet.

## Nachtrag 2026-12-14: Sound
- ✅ earshot (Leonxlnx, MIT; Soundeffekte aus Text; nur von GitHub installieren, PyPI-Name gehört einem anderen) + sfxwright (m4bwav, Plugin)
- ✅ Cloud-Setup-Skript und Mac-Setup kennen jetzt: earshot, sfxwright, openmotion, shorts, ffmpeg-usage (ungetestet bis zu einer frischen Sitzung)
- ❌ Openverse (api.openverse.org) ist in der Cloud gesperrt → keine fertigen Sounds von dort; ginge nur nach Freigabe des Hosts.
- Regel (Wunsch der Person): alles Installierte sofort überall eintragen (Setup-Skript Cloud + Mac, stil/setup-3d.md, beide Repos).

## 2026-12-14: ZIP "Pozy – Claude Sound Effects" (pozy.ai)
Inhalt: nur Anleitungen (Install.md, Guide.md, 5 Prompts), kein Programmcode. Die 3 Werkzeuge (earshot, sfxwright, Openverse) sind schon eingerichtet.
❌ Pozy-Plugin (mcp.pozy.ai, Bezahldienst, Karte nötig, würde Posten übernehmen) bewusst NICHT verbunden: wir posten selbst über die Instagram-API, nur nach ausdrücklichem OK.
Openverse-Tipp: bei CC BY die Zeile aus dem Feld `attribution` in CREDITS.md + Caption; NC/ND-Dateien meiden.

## 2026-12-14: FreeLLMAPI getestet
Groq-Schlüssel als Network secret (api.groq.com) gespeichert. Server starten: `cd /home/user/plugins/freellmapi/server && (set -a; . /root/.freellmapi/env; set +a; PORT=3001 HOST=127.0.0.1 nohup node dist/index.js &)`.
Zugangsschlüssel: Login über /api/auth/login (Daten in /root/.freellmapi/config.json), dann GET /api/settings/api-key. Test: POST /v1/chat/completions → 200, Antwort von Groq-Modell (gpt-oss-safeguard-20b). Zugangsschlüssel NIE in ein Repo oder den Chat schreiben.
OpenRouter ist in der Cloud gesperrt (403), nur Groq läuft. Nicht im Setup-Skript.

- ✅ 2026-12-14 find-skills (vercel-labs/skills, Skill zum Suchen weiterer Skills; Suche läuft über skills.sh, in der Cloud evtl. gesperrt)

- ✅ 2026-12-14 Graphify (Graphify-Labs/graphify, PyPI-Name "graphifyy" mit zwei y; Skill `/graphify .` macht aus Ordnern einen Wissensgraph; Code lokal ohne KI, kein Tracking). `graphify install` setzt KEINE Hooks. Nicht blind andere "graphify"-Pakete installieren.

- ✅ 2026-12-14 Blender Skills (arjun988/blender-skills, MIT, Commit 7b6c2b1; 94 Markdown-Skills, kein Programmcode, nach Scan sauber). Kopiert nach ~/.claude/skills (96 Ordner, keine Namens-Kollision). Nutzen den vorhandenen Blender-MCP. Cloud-Setup + setup-mac.sh eingetragen.
- ✅ 2026-12-14 Lemo-Opuscar (lemomo-ai/lemo-opuscar, Commit 439b98a, 99 Film-Stile in Code): Code-Scan sauber (setup.sh holt nur das Repo per git, npm: playwright-core + three, pip: numpy/scipy/pillow u.a., Downloads nur von GitHub-Releases mit Prüfsumme, keine Hooks). Lizenz: Code MIT, Anleitungen CC BY-NC (Zusatzerlaubnis für eigene Filme), Filme gehören dir, Figur "Clawd" (Anthropic) NICHT verwenden. Installiert per `claude plugin marketplace add lemomo-ai/lemo-opuscar && claude plugin install lemo-opuscar@lemolab`; Bibliothek lädt beim ersten Film nach ~/lemo-opuscar. Film dauert 30-60 min, Ausgabe 1920x1080 (Hochformat extra anfordern), Claude mit /effort high.

- ✅ 2026-12-14 Modell-Setup aus Anleitung 'Claude-Setup' (Worth Making): model=sonnet, advisorModel=opus, Subagenten auf haiku (CLAUDE_CODE_SUBAGENT_MODEL + _FORCE=1) in ~/.claude/settings.json (bestehende Einträge behalten, JSON geprüft). Cloud-Setup + setup-mac.sh eingetragen. Wirkt ab Neustart. Aus: /advisor off, oder Zeilen entfernen. Autor-Messung: 46 % billiger bei 3 Läufen/1 Aufgabe, ~19 % langsamer (kleine Stichprobe).

- ✅ 2026-12-14 rtk (rtk-ai/rtk v1.3.0, 'Rust Token Killer': Kommandozeilen-Filter, kürzt Ausgaben für das Modell). Install-Skript vorher gelesen: lädt nur das Release-Binary von GitHub, SHA-256 geprüft, nach ~/.local/bin/rtk. In der Cloud ist die 'latest'-Abfrage gesperrt (403) → Version fest mit RTK_VERSION=v1.3.0. Default-Edition steht unter BUSL-1.1; Apache-Variante: RTK_EDITION=oss. NICHT aktiviert: 'rtk init' (würde Hooks in settings.json schreiben) – nur auf Wunsch. Cloud-Setup + setup-mac.sh eingetragen.

- ✅ 2026-12-14 rtk init -g ausgeführt (auf ausdrücklichen Wunsch): legt ~/.claude/RTK.md an, trägt '@RTK.md' in ~/.claude/CLAUDE.md ein und (von uns ergänzt, weil rtk im Nicht-Interaktiv-Modus nicht patcht) einen PreToolUse-Hook 'rtk hook claude' (matcher Bash) in ~/.claude/settings.json. Hook-Befehl mit $HOME/.local/bin/rtk, zusätzlich Symlink /usr/local/bin/rtk (die umgeschriebenen Befehle 'rtk git ...' brauchen rtk im PATH). Wirkt ab Neustart. Rückgängig: Hook-Eintrag + '@RTK.md' entfernen. Bei Auffälligkeiten: 'rtk bypass <befehl>'. Backups: scratchpad settings.prertk.json.

- ✅ 2026-12-14 Ruflo (npm `ruflo` 3.88.0, Agenten-Orchestrierung für Claude Code, Repo ruvnet/ruflo). Scan vorher: Paket hat kein eigenes Install-Skript. Abhängigkeit `@claude-flow/cli` 3.88.0 hat ein postinstall, das nur Dateien im eigenen `node_modules/agentdb` anpasst (Verzeichnis kopieren, `exports` ergänzen), `~/.claude` wird nicht angefasst. Installiert per `npm install -g ruflo@3.88.0` (625 Pakete, Binary `/opt/node22/bin/ruflo`). NICHT ausgeführt: `ruflo init` (würde Hooks/Konfiguration anlegen), `ruflo doctor` (vom Sicherheitscheck abgelehnt). Mac: in `mac-setup/setup-mac.sh` eingetragen.

- ✅ 2026-12-14 Ruflo eingerichtet (nur Laufzeit, Repo fitness-reels): `ruflo init --minimal --skip-claude --no-mods --no-global --no-signup --no-telemetry-prompt --no-plugin-install --no-skills-sh`. Erzeugt `.claude-flow/` (config.yaml, CAPABILITIES.md, install-manifest.json), ergänzt `.gitignore` um Ruflo-Laufzeitdaten. NICHT aktiviert: Plugins `ruflo-mods`, `ruflo-swarm`, `ruflo-console`, `ruflo-protector` aus dem GitHub-Marktplatz ruvnet/ruflo. Ohne `--no-mods` schreibt init `.claude/settings.json` mit diesen Plugins und `CLAUDE_CODE_ENABLE_FUNCTION_HOOKS=1`; sie sind unscannt und können Host-Befehle ausführen. Erst nach Code-Scan aktivieren. Kein `~/.claude`-Eintrag (`--no-global`).

- 🔎 2026-12-14 Ruflo-Plugins gescannt (nur gelesen, nichts installiert, Quellcode nur in scratchpad): ruflo-mods, ruflo-swarm, ruflo-console, ruflo-protector (GitHub ruvnet/ruflo, Commit-Stand bei Klon). Ergebnis: keine Verschleierung, keine Binärdateien, kein eval/dynamischer Code, keine Telemetrie, keine Zugriffe auf ~/.ssh/~/.aws. Externe Ziele: github.com (Marktplatz, Update-Manifest), raw.githubusercontent.com (nur Dev-Skript), openrouter.ai (nur wenn du in der Konsole etwas absendest und OPENROUTER_API_KEY gesetzt ist). Webhook-Empfänger nur auf 127.0.0.1 und nur mit Geheimnis. Risiken (Bauart, nicht Schadcode): Funktions-Hooks laufen bei jedem Tool-Aufruf und können Claude-Aktionen blockieren und Gesprächsverlauf lesen; Auto-Update (optional) zieht neue Versionen ohne erneute Prüfung; `npx @claude-flow/cli@latest` ungepinnt; Watcher aus ~/.claude-flow/watchers.json können Befehle ausführen. Nicht geprüft: Zeile für Zeile (ruflo-console hat 811 Dateien), Abhängigkeiten der Plugins, Laufzeitverhalten.
