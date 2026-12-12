#!/usr/bin/env bash
# Re-render the demo from its existing timeline + voice. Needs the Boris 3D skill installed.
set -euo pipefail
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BORIS_ROOT="${BORIS_ROOT:-$HOME/.local/share/boris-3d}"
T="$BORIS_ROOT/skills/boris-3d/tools"

[ -f "$T/engine.mjs" ] || { echo "Boris 3D not found at $BORIS_ROOT (set BORIS_ROOT)" >&2; exit 1; }
cd "$DIR"
mkdir -p out

echo "timeline"; node "$T/engine.mjs" timeline .
echo "mix";      node "$T/mix.mjs" . --voice audio/voice.wav --cues cues.json --dur 47.1
echo "render";   node "$T/engine.mjs" render . --audio out/mix.m4a
echo "done: $DIR/out/final.mp4"