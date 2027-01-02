#!/bin/bash
# Daily Instagram import, started by launchd (see install.sh and
# docs/instagram.md). Updates the Instaloader archive, imports it into a clone
# of this repository used only by this job, and pushes if something changed.

set -euo pipefail

PROFILE="tapanilanerafencing"
# The directory Instaloader is run in; it contains one directory per profile.
ARCHIVE="${INSTAGRAM_ARCHIVE:-$HOME/code/personal/instagram-pictures}"
# This clone is reset on every run, so never point it at a working copy.
CLONE="${INSTAGRAM_CLONE:-$HOME/Library/Application Support/eramiekkailu-instagram/repo}"

# Fail instead of waiting for a password or host key prompt nobody will see.
export GIT_TERMINAL_PROMPT=0
export GIT_SSH_COMMAND="ssh -o BatchMode=yes -o ConnectTimeout=30"

on_exit() {
  local status=$?
  if [ "$status" -ne 0 ]; then
    echo "FAILED (exit $status)"
    osascript -e 'display notification "See ~/Library/Logs/eramiekkailu-instagram.log" with title "Instagram import failed"' || true
  fi
}
trap on_exit EXIT

# A function, so that bash has read the whole script before git replaces it.
main() {
  echo "=== $(date '+%Y-%m-%d %H:%M:%S')"

  [ -d "$ARCHIVE/$PROFILE" ] || { echo "No archive at $ARCHIVE/$PROFILE"; exit 1; }
  cd "$ARCHIVE"
  local download_status=0
  instaloader --quiet --fast-update "$PROFILE" || download_status=$?

  cd "$CLONE"
  git fetch --quiet origin main
  git checkout --quiet --force -B main origin/main
  git clean --quiet -fd src

  node scripts/instagram/import.mjs "$ARCHIVE/$PROFILE"

  git add --all src/content/instagram/posts.json src/assets/images/instagram
  if git diff --cached --quiet; then
    echo "No changes."
  else
    git -c commit.gpgsign=false commit --quiet -m "Update Instagram posts"
    git push --quiet origin main
    echo "Pushed $(git rev-parse --short HEAD)."
  fi

  if [ "$download_status" -ne 0 ]; then
    echo "Instaloader reported errors (exit $download_status)."
    exit 1
  fi
  exit 0
}

main
