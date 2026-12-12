#!/usr/bin/env bash
# One-shot health check for the Boris 3D OpenCode setup.
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
. "$HERE/lib.sh"
set +e -u -o pipefail   # a failed probe must not abort the rest of the checks

ok=0; bad=0
pass() { printf '  \033[32mOK\033[0m   %s\n' "$1"; ok=$((ok+1)); }
fail() { printf '  \033[31mFAIL\033[0m %s\n' "$1"; bad=$((bad+1)); }
probe() { local desc="$1"; shift; if "$@" >/dev/null 2>&1; then pass "$desc"; else fail "$desc"; fi; }

echo "== runtime =="
if have node; then
  NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)"
  [ "$NODE_MAJOR" -ge 18 ] && pass "node $(node --version)" || fail "node >= 18 (found $(node --version 2>/dev/null || echo none))"
else
  fail "node not installed"
fi
probe "ffmpeg" ffmpeg -version
probe "git" git --version

echo "== skill discovery =="
probe "~/.agents/skills/boris-3d/SKILL.md" test -f "$HOME/.agents/skills/boris-3d/SKILL.md"
probe "~/.claude/skills/boris-3d/SKILL.md" test -f "$HOME/.claude/skills/boris-3d/SKILL.md"
probe "skill target resolves" test -f "$(readlink -f "$HOME/.agents/skills/boris-3d" 2>/dev/null)/SKILL.md"

echo "== engines =="
probe "engine.mjs where" node "$TOOLS/engine.mjs" where
if [ -n "$(node "$TOOLS/engine.mjs" list 2>/dev/null)" ]; then pass "engines listed"; else fail "engines listed"; fi

echo "== shared deps =="
probe "three installed (~/.boris-3d)" test -d "$HOME/.boris-3d/node_modules/three"
probe "puppeteer installed (~/.boris-3d)" test -d "$HOME/.boris-3d/node_modules/puppeteer"
probe "headless chrome cached" bash -c 'ls "$HOME"/.cache/puppeteer/chrome-headless-shell/*/ >/dev/null 2>&1'

echo "== optional =="
if [ -f "$BLENDER_PACK_DIR/engines/toon-blender/engine/run.py" ]; then
  probe "blender pack registered" node "$TOOLS/blender-engine.mjs" where
else
  echo "  --   blender pack not installed (optional)"
fi
if [ -x "$VOICE_DIR/venv/bin/python" ]; then
  probe "kokoro voice importable" "$VOICE_DIR/venv/bin/python" -c "from kokoro_onnx import Kokoro"
else
  echo "  --   voice venv not installed (optional): scripts/setup-voice.sh"
fi
if [ -x "$HOME/.local/bin/whisper-ctranslate2" ] || have whisper-ctranslate2; then
  probe "whisper-ctranslate2" bash -c '"$HOME/.local/bin/whisper-ctranslate2" --help 2>/dev/null || whisper-ctranslate2 --help'
else
  echo "  --   whisper-ctranslate2 not installed (optional): scripts/setup-transcriber.sh"
fi

echo
echo "SUMMARY: $ok ok, $bad failed"
[ "$bad" -eq 0 ]