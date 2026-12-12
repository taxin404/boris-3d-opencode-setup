# Setting up Boris 3D for OpenCode (OpenCode only)

This guide is deliberately **OpenCode-specific**. It does not use the Claude Code plugin
marketplace, `.claude-plugin/plugin.json`, or the `/boris-3d` slash command. In OpenCode, Boris 3D is
a **skill**: a directory with a `SKILL.md` that OpenCode advertises and the agent loads on demand.

Reference: <https://opencode.ai/docs/skills/>

---

## 1. How OpenCode finds skills

OpenCode searches these locations automatically (global first):

| Scope | Sources |
|---|---|
| Global | `~/.config/opencode/skills` |
| Global compatibility | `~/.claude/skills`, `~/.agents/skills` |
| Project | `.opencode/skills`, `.claude/skills`, `.agents/skills` |

Rules that matter for this setup:

- A directory containing `SKILL.md` **is one skill**. OpenCode does not search inside it for more.
- The skill **ID is the directory name**, lowercase and exact: `.../skills/boris-3d/SKILL.md` → id
  `boris-3d`. The frontmatter `name` is only a display label.
- Discovery is live; edits and new links are picked up without a restart. `/reload` forces a full
  reload if something looks stale.
- The skill is offered to the model only if it has a `description` and is not hidden with
  `metadata.opencode/autoinvoke: false` (or `disable-model-invocation: true`).
- Load it with the `skill` tool / by mentioning `@boris-3d`, not with a slash command.

Boris 3D ships as a Claude-format plugin, but that only changes where the files come from. Once
`skills/boris-3d/SKILL.md` is on one of the paths above, OpenCode treats it as a normal skill.

---

## 2. Prerequisites

Required:

- **Node 18+** (`node --version`)
- **ffmpeg** on `PATH` (`ffmpeg -version`)
- **git** (only if you want this repo under version control)

Optional, by route:

- **uv** — for the local Kokoro voice and the whisper transcriber
  (<https://docs.astral.sh/uv/>)
- **Python 3.12** — `uv` can fetch/manage it
- **Blender 5.x** + Python **Pillow** — only for the Blender cartoon engine

Check:

```sh
node --version
ffmpeg -version | head -1
uv --version        # optional
```

---

## 3. Lay out the plugin

You need the extracted Boris 3D plugin **directory** (the one that contains `skills/`, `pack/`,
`.claude-plugin/`, `README.md`). Put it somewhere stable, for example:

```sh
mkdir -p ~/.local/share
# unzip the plugin zip so the folder becomes ~/.local/share/boris-3d
unzip boris-3d.zip -d ~/.local/share
ls ~/.local/share/boris-3d
```

The resulting layout must include:

```
~/.local/share/boris-3d/
  skills/boris-3d/SKILL.md
  pack/host/host.html
  pack/engines/<engine>/engine.js
  .claude-plugin/plugin.json     # ignored by OpenCode
```

Set this once for the rest of the guide:

```sh
export BORIS_ROOT="$HOME/.local/share/boris-3d"
```

---

## 4. Register the engines pack

The engines live at `$BORIS_ROOT/pack`. Register the path so the tools find it in every session:

```sh
node "$BORIS_ROOT/skills/boris-3d/tools/engine.mjs" setup "$BORIS_ROOT/pack"
node "$BORIS_ROOT/skills/boris-3d/tools/engine.mjs" where
node "$BORIS_ROOT/skills/boris-3d/tools/engine.mjs" list
```

This writes `~/.boris-3d/engines-path.txt`. `where` should print the pack folder and `list` should
show the shipped engines (`flat`, `lowpoly`, `pixel`, `recon`, `roblox`, `toon`, ...).

If the plugin is not inside `~/.local/share/boris-3d`, either pass the real path or set
`BORIS_ENGINES=/path/to/pack`.

---

## 5. Link the skill where OpenCode looks

OpenCode reads global compatibility dirs `~/.agents/skills` and `~/.claude/skills`. Linking into
both is the simplest robust setup (and matches how other skills on this machine are installed):

```sh
mkdir -p ~/.agents/skills ~/.claude/skills
ln -sfn "$BORIS_ROOT/skills/boris-3d" ~/.agents/skills/boris-3d
ln -sfn "$BORIS_ROOT/skills/boris-3d" ~/.claude/skills/boris-3d
```

Why a symlink and not a copy: the skill's tools resolve the engines pack relative to the real skill
folder, and a symlink keeps one source of truth.

**Alternative (no symlinks).** Register the skills directory in `opencode.json`:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "skills": ["~/.local/share/boris-3d/skills"]
}
```

See `config/opencode.skills.example.jsonc`. Precedence: a later source wins for the same ID, so an
explicit `skills` entry can override a compatibility-dir copy.

The one-shot script does steps 4–5, with checks:

```sh
BORIS_ROOT="$HOME/.local/share/boris-3d" ./scripts/setup-opencode.sh
```

---

## 6. Verify it is discoverable

```sh
./scripts/verify.sh
```

Then in OpenCode type:

```
@boris-3d
```

or just ask for an animated short; the model should offer the skill. If the list does not show it:

- confirm `~/.agents/skills/boris-3d/SKILL.md` resolves (`readlink -f`);
- the ID is the directory name, `boris-3d`;
- `description` must be present in the frontmatter;
- no `opencode/autoinvoke: false`;
- check the `skill` permission for the active agent;
- `/reload`.

---

## 7. Optional: local voice (Kokoro)

The pack ships `voice-tools/tts/kokoro_tts.py`. It needs `kokoro-onnx`, `numpy`, the Kokoro model
and the voices file (~340 MB total). The script installs into `~/.local/share/boris-3d/voice/`:

```sh
./scripts/setup-voice.sh
```

It creates a Python 3.12 venv with `uv`, installs `kokoro-onnx soundfile numpy`, downloads
`kokoro-v1.0.onnx` and `voices-v1.0.bin`, and runs a smoke test. Use it directly:

```sh
V="$HOME/.local/share/boris-3d/voice"
"$V/venv/bin/python" "$BORIS_ROOT/pack/voice-tools/tts/kokoro_tts.py" \
  --model "$V/models/kokoro-v1.0.onnx" --voices "$V/models/voices-v1.0.bin" \
  --job audio/tts-job.json --out audio/voice.wav
```

`tts-job.json` is `{ "voice": "am_michael", "lang": "en-us", "speed": 1.0, "items": [...] }`; each
item is a sentence with a `gap` (seconds) after it.

## 8. Optional: word timing (whisper-ctranslate2)

`captions.mjs` shells out to a local transcriber it finds on `PATH` (`whisper-cli`, `whisper-cpp`,
`whisper-ctranslate2`, `mlx_whisper`, `whisper`). Install one with `uv`:

```sh
./scripts/setup-transcriber.sh
```

Then:

```sh
PATH="$HOME/.local/bin:$PATH" node "$BORIS_ROOT/skills/boris-3d/tools/captions.mjs" \
  my-video --audio audio/voice.wav --script script.txt --engine whisper-ctranslate2
```

The Whisper model downloads on first use. With no transcriber, `captions.mjs --estimate` still
works for a draft (say so in the report).

## 9. Optional: Blender cartoon pack

Only for the `toon-blender` route. You need Blender 5.x and a Python 3 with Pillow.

```sh
./scripts/setup-blender-pack.sh ~/Downloads/boris-3d-blender-pack.zip
```

It extracts to `~/.local/share/boris-3d-blender-pack`, registers it with
`blender-engine.mjs setup` (writes `~/.boris-3d/blender-pack-path.txt`), and prints a warning if
Blender or Pillow is missing. On Arch/Omarchy the packages are `blender` and `python-pillow`; use
your own package manager elsewhere. Install them yourself (the script never calls `sudo`).

---

## 10. Run the demo

```sh
cd examples/casino-clocks
./render.sh
```

That runs, in order:

```sh
node "$BORIS_ROOT/skills/boris-3d/tools/engine.mjs" timeline .
node "$BORIS_ROOT/skills/boris-3d/tools/mix.mjs" . --voice audio/voice.wav --cues cues.json --dur 47.1
node "$BORIS_ROOT/skills/boris-3d/tools/engine.mjs" render . --audio out/mix.m4a
```

Output: `examples/casino-clocks/out/final.mp4` (1080x1920, 30 fps, 47.1 s).

---

## 11. OpenCode-specific gotchas

- **No `/boris-3d` command.** Slash commands are a Claude Code feature. In OpenCode use
  `@boris-3d`, or ask in natural language.
- **`.claude-plugin/plugin.json` is inert here.** Do not use Claude's "upload plugin" flow for
  OpenCode. The skill directory is all OpenCode needs.
- **`${CLAUDE_SKILL_DIR}` in `SKILL.md` is a Claude variable.** OpenCode supplies the skill's base
  directory and the agent reads the file. The tools locate the engines pack through
  `~/.boris-3d/engines-path.txt` (set with `engine.mjs setup`), not through that variable.
- **A directory containing `SKILL.md` is one skill.** Do not point a `skills` source at the
  `boris-3d` skill folder expecting the sub-skills in `pack/engine-skills/` to appear as separate
  top-level skills; they are read by the router, on purpose.
- **Symlink vs config path.** Both work. Symlinks follow the same pattern as other installed skills;
  the `skills` array is more explicit and survives a moved home directory differently.
- **Live reload.** Config and skills reload without restarting OpenCode. If in doubt, `/reload`.

---

## 12. Troubleshooting

| Symptom | Fix |
|---|---|
| Skill not in the list | Check symlink target, `SKILL.md` presence, `description`, permissions, `/reload` |
| `engine.mjs where` says not found | `engine.mjs setup <pack>`; check `~/.boris-3d/engines-path.txt`; or set `BORIS_ENGINES` |
| `three is not installed` | Run a tool once; it installs into `~/.boris-3d`; or `npm install three puppeteer` there |
| Headless browser will not start | `cd ~/.boris-3d && npx puppeteer browsers install chrome-headless-shell`; or set `BORIS_CHROME` |
| `captions.mjs` finds no transcriber | Put `~/.local/bin` on `PATH` (uv tools live there), or use `--estimate` |
| Voice script: `kokoro_onnx` missing | `./scripts/setup-voice.sh`; pass the real model/voices paths |
| Blender route: engine not found | `blender-engine.mjs setup <pack>`; check `~/.boris-3d/blender-pack-path.txt` |
| Blender route: faces missing | Install Pillow for the outside Python: `python3 -c "import PIL"` |
| Pack was moved/deleted | Re-run `setup-opencode.sh` with the new path; symlinks break if the target moves |
| Two skills with the same id | A later source wins; remove the duplicate symlink or reorder `skills` |

---

## 13. Uninstall

```sh
rm -f ~/.agents/skills/boris-3d ~/.claude/skills/boris-3d
rm -rf ~/.boris-3d                 # shared npm deps + engines/blender path marks
rm -rf ~/.local/share/boris-3d     # the plugin/skill (if you put it there)
rm -rf ~/.local/share/boris-3d-blender-pack
rm -rf ~/.cache/puppeteer          # headless Chrome (optional)
```

If you added a `skills` entry to `opencode.json`, remove that line too.

---

## 14. Manual command reference

All paths are relative to `$BORIS_ROOT/skills/boris-3d`:

```sh
node tools/engine.mjs where | list | setup <pack>          # engines
node tools/engine.mjs new <engine> <folder> [--format vertical|landscape]
node tools/engine.mjs timeline <folder>                    # words.json -> audio/timeline.json
node tools/engine.mjs frame <folder> --t 1.5 [--scale 0.5]
node tools/engine.mjs sheet <folder> --n 12
node tools/engine.mjs check <folder> [--layout]
node tools/engine.mjs events <folder>                      # draft sound cues
node tools/engine.mjs render <folder> [--audio out/mix.m4a]

node tools/captions.mjs <folder> --audio audio/voice.wav --script script.txt [--estimate] [--engine whisper-ctranslate2]
node tools/mix.mjs <folder> --voice audio/voice.wav [--cues cues.json] [--dur s] [--mux video.mp4]

node tools/blender-engine.mjs setup <pack> | where | frame <folder> --t 1 [--scale .5] | check | render
```

Every tool prints its options with `--help`.