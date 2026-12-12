# Boris 3D for OpenCode — setup, docs and a demo short

This repo captures how to run the **Boris 3D** animation plugin/skill under **OpenCode only** (not the
Claude Code plugin marketplace), plus a complete worked example: a 47-second Moody low-poly short
about *why casinos have no clocks*.

![Why casinos have no clocks — poster](preview/poster.jpg)

It is a setup kit, not a vendored copy. The large engine packs, the Blender pack, the Kokoro voice
models and the Python/Chrome runtimes stay on the machine and are reproducible with the scripts here.

## What's inside

```
README.md
docs/
  opencode-setup.md        <- the OpenCode-only setup process (read this first)
  reference-install.md     <- exact versions/paths/decisions from the reference machine
  images/contact-sheet.png <- 12 stills from the demo
scripts/
  setup-opencode.sh        <- prereqs, register engines, link the skill for OpenCode
  setup-voice.sh           <- local Kokoro voice (uv + models)
  setup-transcriber.sh     <- whisper-ctranslate2 word timing
  setup-blender-pack.sh    <- optional Blender cartoon pack
  verify.sh                <- one-shot health check (PASS/FAIL)
  lib.sh
config/
  opencode.skills.example.jsonc  <- register the skill by path instead of symlinks
examples/casino-clocks/          <- the demo project (scenes, script, cues, captions, voice)
preview/
  casino-clocks-preview.mp4      <- 47 s, 360x640, ~1.2 MB
  poster.jpg
```

## Quick start

```sh
# 0. Prereqs: Node 18+, ffmpeg, git. Optional: uv (voice), Blender 5.x (Blender route).

# 1. Put the extracted Boris 3D plugin at a stable path, e.g.
#    ~/.local/share/boris-3d/  (must contain skills/boris-3d/SKILL.md and pack/host/host.html)

# 2. Register the engines and link the skill where OpenCode finds it
BORIS_ROOT="$HOME/.local/share/boris-3d" ./scripts/setup-opencode.sh

# 3. Check everything
./scripts/verify.sh
```

Then in OpenCode, mention the skill:

```
@boris-3d make a 45 s low poly short about why casinos have no clocks
```

> OpenCode has no `/boris-3d` slash command. That is a Claude Code command form. In OpenCode the
> skill is discovered from `SKILL.md` and loaded with `@boris-3d` (or by asking for an animated
> short and letting the model pick it). See `docs/opencode-setup.md` for the details and gotchas.

## The demo

`examples/casino-clocks/` is the full source of the short: 4 scene files, the timed script, word
timings, captions, cues and the rendered voice. With the skill installed, re-render it with:

```sh
cd examples/casino-clocks
./render.sh            # timeline -> mix -> out/final.mp4
```

The result is 1080x1920, 30 fps, 47.1 s. A small preview is in
[`preview/casino-clocks-preview.mp4`](preview/casino-clocks-preview.mp4).

![12-frame contact sheet from the demo](docs/images/contact-sheet.png)

## Credits

Boris 3D is a third-party plugin. The demo uses the low-poly library that ships with it
(Quaternius / Kenney and other CC0 / CC-BY authors; full list in the pack's
`engines/lowpoly/library/CREDITS.json`). The wall clock, boarded window and ceiling vent in the demo
were drawn in code. No real brands, logos or people.