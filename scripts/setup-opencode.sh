#!/usr/bin/env bash
# Register the engines pack and make the Boris 3D skill discoverable by OpenCode.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
. "$HERE/lib.sh"

usage() {
  cat <<EOF
usage: $0 [--root PATH] [--pack PATH]

  --root  the extracted Boris 3D plugin folder (default: \$BORIS_ROOT or ~/.local/share/boris-3d)
  --pack  the engines pack folder (default: <root>/pack)

It writes ~/.boris-3d/engines-path.txt and links the skill into
~/.agents/skills/boris-3d and ~/.claude/skills/boris-3d.
EOF
}

while [ $# -gt 0 ]; do
  case "$1" in
    --root) BORIS_ROOT="$2"; SKILL_DIR="$BORIS_ROOT/skills/boris-3d"; TOOLS="$SKILL_DIR/tools"; PACK_DIR="${BORIS_PACK:-$BORIS_ROOT/pack}"; shift 2 ;;
    --pack) PACK_DIR="$2"; shift 2 ;;
    -h|--help) usage; exit 0 ;;
    *) die "unknown option: $1 (try --help)" ;;
  esac
done

have node || die "Node is required (18+)."
NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)"
[ "$NODE_MAJOR" -ge 18 ] || die "Node 18+ required (found $(node --version 2>/dev/null || echo none))."
have ffmpeg || warn "ffmpeg not found; previews and renders need it."

[ -f "$SKILL_DIR/SKILL.md" ] || die "not found: $SKILL_DIR/SKILL.md. Pass --root <plugin-dir> or set BORIS_ROOT."
[ -f "$PACK_DIR/host/host.html" ] || die "engines pack not found at $PACK_DIR (expected host/host.html)."

say "Registering engines pack: $PACK_DIR"
node "$TOOLS/engine.mjs" setup "$PACK_DIR"

say "Linking the skill for OpenCode"
mkdir -p "$HOME/.agents/skills" "$HOME/.claude/skills"
for dir in "$HOME/.agents/skills" "$HOME/.claude/skills"; do
  target="$dir/boris-3d"
  if [ -e "$target" ] && [ ! -L "$target" ]; then
    warn "$target exists and is not a symlink; skipped. Move/remove it and rerun."
  else
    ln -sfn "$SKILL_DIR" "$target"
    echo "  $target -> $SKILL_DIR"
  fi
done

say "Engine discovery"
node "$TOOLS/engine.mjs" where
node "$TOOLS/engine.mjs" list | sed 's/^/  /'

cat <<EOF

Done. In OpenCode, mention the skill:

  @boris-3d make a 45 s low poly short about <topic>

There is no /boris-3d slash command in OpenCode. If the skill is not listed, run
scripts/verify.sh and read docs/opencode-setup.md.
EOF