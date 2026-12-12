#!/usr/bin/env bash
# Install whisper-ctranslate2 for word timing used by captions.mjs.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
. "$HERE/lib.sh"

have uv || die "uv is required: https://docs.astral.sh/uv/"

if have whisper-ctranslate2; then
  say "whisper-ctranslate2 already installed"
else
  say "Installing whisper-ctranslate2 (uv tool)"
  uv tool install whisper-ctranslate2
fi

export PATH="$HOME/.local/bin:$PATH"
if have whisper-ctranslate2; then
  whisper-ctranslate2 --help >/dev/null 2>&1 && say "ok: $(command -v whisper-ctranslate2)"
else
  warn "installed but not on PATH; add \$HOME/.local/bin to PATH"
fi

cat <<'EOF'

captions.mjs only finds it on PATH. Run caption timing like this:

  PATH="$HOME/.local/bin:$PATH" node "$BORIS_ROOT/skills/boris-3d/tools/captions.mjs" \
    my-video --audio audio/voice.wav --script script.txt --engine whisper-ctranslate2

The Whisper model downloads on first use. No transcriber: use --estimate (draft timing).
EOF