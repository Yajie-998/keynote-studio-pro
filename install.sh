#!/usr/bin/env bash
set -euo pipefail

REPO_URL=""
SCOPE="user"
INIT_RUNTIME=0
SKILL_NAME="keynote-studio-pro"

usage() {
  cat <<'EOF'
Usage: install.sh [REPO_URL] [--scope user|project] [--init-runtime]

Install keynote-studio-pro into WorkBuddy skills directory.
Without REPO_URL, copies the current directory.
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --scope)
      SCOPE="${2:-}"
      shift 2
      ;;
    --init-runtime)
      INIT_RUNTIME=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    -*)
      echo "Unknown option: $1" >&2
      usage >&2
      exit 1
      ;;
    *)
      if [[ -z "$REPO_URL" ]]; then
        REPO_URL="$1"
      else
        echo "Unexpected argument: $1" >&2
        exit 1
      fi
      shift
      ;;
  esac
done

if [[ "$SCOPE" != "user" && "$SCOPE" != "project" ]]; then
  echo "--scope must be user or project" >&2
  exit 1
fi

if [[ "$SCOPE" == "user" ]]; then
  BASE_DIR="$HOME/.workbuddy/skills"
else
  BASE_DIR="$PWD/.workbuddy/skills"
fi
TARGET_DIR="$BASE_DIR/$SKILL_NAME"
mkdir -p "$BASE_DIR"

if [[ -n "$REPO_URL" ]]; then
  if [[ -d "$TARGET_DIR/.git" ]]; then
    git -C "$TARGET_DIR" pull --ff-only
  elif [[ -e "$TARGET_DIR" ]]; then
    echo "Target exists and is not a git clone: $TARGET_DIR" >&2
    echo "Remove it manually before cloning." >&2
    exit 1
  else
    git clone "$REPO_URL" "$TARGET_DIR"
  fi
else
  SOURCE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
  if [[ "$SOURCE_DIR" == "$TARGET_DIR" ]]; then
    echo "Already installed at $TARGET_DIR"
  else
    rm -rf "$TARGET_DIR"
    mkdir -p "$TARGET_DIR"
    if command -v rsync >/dev/null 2>&1; then
      rsync -a --exclude .git "$SOURCE_DIR/" "$TARGET_DIR/"
    else
      cp -R "$SOURCE_DIR/." "$TARGET_DIR/"
      rm -rf "$TARGET_DIR/.git"
    fi
  fi
fi

if [[ ! -f "$TARGET_DIR/SKILL.md" ]]; then
  echo "SKILL.md not found in $TARGET_DIR" >&2
  exit 1
fi

if [[ -f "$TARGET_DIR/scripts/validate-skill.js" ]]; then
  (cd "$TARGET_DIR" && node scripts/validate-skill.js)
fi

echo "Installed: $TARGET_DIR"

if [[ "$INIT_RUNTIME" -eq 1 ]]; then
  (cd "$TARGET_DIR" && node scripts/setup-runtime.js --force)
fi
