#!/usr/bin/env bash
# Local Kokoro (ONNX) voice for Boris 3D. Installs into <root>/voice by default.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
. "$HERE/lib.sh"

have uv || die "uv is required: https://docs.astral.sh/uv/"
[ -f "$SKILL_DIR/tools/engine.mjs" ] || die "Boris 3D not found at $SKILL_DIR. Set BORIS_ROOT."
[ -f "$BORIS_ROOT/pack/voice-tools/tts/kokoro_tts.py" ] || die "kokoro_tts.py not found in the pack."

mkdir -p "$VOICE_DIR/models"

say "Python 3.12 venv: $VOICE_DIR/venv"
if [ ! -x "$VOICE_DIR/venv/bin/python" ]; then
  uv venv --python 3.12 "$VOICE_DIR/venv"
fi

say "Installing kokoro-onnx soundfile numpy"
uv pip install --python "$VOICE_DIR/venv/bin/python" kokoro-onnx soundfile numpy

BASE="https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0"
for f in kokoro-v1.0.onnx voices-v1.0.bin; do
  if [ -s "$VOICE_DIR/models/$f" ]; then
    echo "  have $f"
  else
    say "Downloading $f"
    curl -fL --retry 3 -o "$VOICE_DIR/models/$f" "$BASE/$f"
  fi
done

say "Smoke test"
"$VOICE_DIR/venv/bin/python" - "$VOICE_DIR/models" <<'PY'
import sys
from kokoro_onnx import Kokoro
d = sys.argv[1]
k = Kokoro(f"{d}/kokoro-v1.0.onnx", f"{d}/voices-v1.0.bin")
samples, sr = k.create("Testing the local voice.", voice="am_michael", speed=1.0, lang="en-us")
print("ok", sr, "Hz,", len(samples), "samples")
PY

cat <<EOF

Done. Generate a voice from a job file:

  $VOICE_DIR/venv/bin/python "$BORIS_ROOT/pack/voice-tools/tts/kokoro_tts.py" \\
    --model "$VOICE_DIR/models/kokoro-v1.0.onnx" \\
    --voices "$VOICE_DIR/models/voices-v1.0.bin" \\
    --job audio/tts-job.json --out audio/voice.wav
EOF