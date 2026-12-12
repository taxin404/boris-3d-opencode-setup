#!/usr/bin/env bash
# Register the optional Blender cartoon pack (toon-blender). Needs Blender 5.x + Pillow.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
. "$HERE/lib.sh"

SRC="${1:-}"
[ -n "$SRC" ] || die "usage: $0 <boris-3d-blender-pack.zip | extracted-dir>"
[ -f "$SKILL_DIR/tools/blender-engine.mjs" ] || die "Boris 3D not found at $SKILL_DIR. Set BORIS_ROOT."

if [ -f "$SRC" ]; then
  parent="$(dirname "$BLENDER_PACK_DIR")"
  mkdir -p "$parent"
  say "Extracting $SRC"
  unzip -q -o "$SRC" -d "$parent"
  PACK="$BLENDER_PACK_DIR"
elif [ -d "$SRC" ]; then
  PACK="$SRC"
else
  die "not a file or directory: $SRC"
fi

[ -f "$PACK/engines/toon-blender/engine/run.py" ] || die "not the Blender pack (missing engines/toon-blender/engine/run.py): $PACK"

say "Registering Blender pack: $PACK"
node "$SKILL_DIR/tools/blender-engine.mjs" setup "$PACK"
node "$SKILL_DIR/tools/blender-engine.mjs" where

echo
have blender || warn "Blender 5.x not found. Install it (Arch/Omarchy: omarchy pkg add blender; or blender.org)."
python3 -c "import PIL" 2>/dev/null || warn "Pillow not found for python3. Install python-pillow (Arch/Omarchy) or: python3 -m pip install pillow"
echo
echo "The script never installs system packages. Re-run 'blender-engine.mjs where' after installing."