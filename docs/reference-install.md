# Reference install (the machine this was set up on)

Not a requirement list — this is the exact state the setup scripts were verified against, so you
can compare when something behaves differently on yours.

## System

| Item | Value |
|---|---|
| Distro | Omarchy (Arch Linux) |
| Session | Wayland / Hyprland |
| Node | v26.13.1 |
| npm | 12.2.3 |
| ffmpeg | n9.1 |
| uv | `/usr/bin/uv` |
| Python (voice venv) | 3.12.16 (uv-managed) |
| Blender | `17:5.3.0-1` (`/usr/bin/blender`) |
| Pillow | `python-pillow 13.0.0-1` |
| Chrome headless | `chrome-headless-shell 159.0.8154.59` |

## Paths

| Thing | Path |
|---|---|
| Boris 3D plugin/skill | `~/.local/share/boris-3d` |
| Engines pack | `~/.local/share/boris-3d/pack` |
| Engines path mark | `~/.boris-3d/engines-path.txt` |
| Blender pack | `~/.local/share/boris-3d-blender-pack` |
| Blender path mark | `~/.boris-3d/blender-pack-path.txt` |
| Shared npm deps | `~/.boris-3d/node_modules` (`three`, `puppeteer`) |
| Voice venv | `~/.local/share/boris-3d/voice/venv` |
| Kokoro models | `~/.local/share/boris-3d/voice/models` (`kokoro-v1.0.onnx` 311 MB, `voices-v1.0.bin` 27 MB) |
| Skill links | `~/.agents/skills/boris-3d`, `~/.claude/skills/boris-3d` |

## Runtimes installed

- Engines pack: 11 page engines found (`flat, lowpoly, newspaper-collage, paper-editorial, pixel,
  recon, roblox, starter, stickman, stickstory, toon`).
- Blender pack: `toon-blender` engine registered; Blender + Pillow found.
- Voice: `kokoro-onnx`, `soundfile`, `numpy` in the venv; voice `am_michael`, 24 kHz mono.
- Transcriber: `whisper-ctranslate2 0.5.9` via `uv tool install` (binary in `~/.local/bin`).
- Browser: Puppeteer's `chrome-headless-shell` cached in `~/.cache/puppeteer`.

## What was actually run

```sh
# engines + skill
node skills/boris-3d/tools/engine.mjs setup ~/.local/share/boris-3d/pack
ln -s ~/.local/share/boris-3d/skills/boris-3d ~/.agents/skills/boris-3d
ln -s ~/.local/share/boris-3d/skills/boris-3d ~/.claude/skills/boris-3d

# deps (shared)
cd ~/.boris-3d && PUPPETEER_CHROME_SKIP_DOWNLOAD=true npm install three puppeteer
npx puppeteer browsers install chrome-headless-shell

# voice
uv venv --python 3.12 ~/.local/share/boris-3d/voice/venv
uv pip install --python .../venv/bin/python kokoro-onnx soundfile numpy
curl -L -o .../models/kokoro-v1.0.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
curl -L -o .../models/voices-v1.0.bin  https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin

# transcriber
uv tool install whisper-ctranslate2

# blender pack (optional)
node skills/boris-3d/tools/blender-engine.mjs setup ~/.local/share/boris-3d-blender-pack
```

On this Omarchy machine the Blender route dependencies were installed with `omarchy pkg add`
(`blender`, `python-pillow`) through `pkexec` because `sudo` had no non-interactive password. On
other systems use your package manager; the scripts only check and warn.

## Demo result

| Field | Value |
|---|---|
| Output | `examples/casino-clocks/out/final.mp4` |
| Size | 1080x1920, 30 fps, 47.1 s, ~74 MB |
| Codec | H.264 (video), AAC 48 kHz stereo (audio) |
| Voice | local Kokoro, `am_michael` |
| Timing | `whisper-ctranslate2`, 100% of script words matched |
| Layout gate | `engine.mjs check --layout` → 1374 frames, 0 problems, 0 findings |
| Loudness | −14.2 LUFS integrated, −1.5 dBTP |
| Render time | ~39 s (headless, CPU WebGL) |

## Decisions worth knowing

- The plugin was **moved out of `~/Downloads`** to `~/.local/share/boris-3d` so a Downloads cleanup
  cannot break the symlinks or the engines path mark.
- The skill is linked into **both** `~/.agents/skills` and `~/.claude/skills`: OpenCode reads both
  as global compatibility sources, and other harnesses on this machine use `~/.claude/skills`.
- The engines pack registration is persisted (`~/.boris-3d/engines-path.txt`) even though the pack
  is also discoverable relative to the plugin, so moving the plugin only needs one `setup` rerun.
- The demo uses no third-party downloads: the low-poly cast/sets come from the pack's library
  (CC0/CC-BY), and the clock/boarded window/vent are drawn in code.