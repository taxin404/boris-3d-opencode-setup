#!/usr/bin/env bash
# Shared defaults for the Boris 3D (OpenCode) setup scripts.
set -euo pipefail

BORIS_ROOT="${BORIS_ROOT:-$HOME/.local/share/boris-3d}"
SKILL_DIR="$BORIS_ROOT/skills/boris-3d"
TOOLS="$SKILL_DIR/tools"
PACK_DIR="${BORIS_PACK:-$BORIS_ROOT/pack}"
BLENDER_PACK_DIR="${BORIS_BLENDER_PACK:-$HOME/.local/share/boris-3d-blender-pack}"
VOICE_DIR="${BORIS_VOICE:-$BORIS_ROOT/voice}"

say()  { printf '\033[1m%s\033[0m\n' "$*"; }
warn() { printf '\033[33mwarning: %s\033[0m\n' "$*" >&2; }
die()  { printf '\033[31merror: %s\033[0m\n' "$*" >&2; exit 1; }
have() { command -v "$1" >/dev/null 2>&1; }