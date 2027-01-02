#!/bin/bash
# Installs the daily Instagram import as a launchd job on this Mac.
# Safe to run again, e.g. after changing the Node version.
#
#   scripts/instagram/mac/install.sh [archive-directory]
#   scripts/instagram/mac/install.sh --uninstall
#
# archive-directory is the directory Instaloader is run in (it contains the
# tapanilanerafencing directory).

set -euo pipefail

LABEL="fi.eramiekkailu.instagram"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
HOME_DIR="$HOME/Library/Application Support/eramiekkailu-instagram"
CLONE="$HOME_DIR/repo"
LOG="$HOME/Library/Logs/eramiekkailu-instagram.log"

stop_job() { launchctl bootout "gui/$UID/$LABEL" 2>/dev/null || true; }

if [ "${1:-}" = "--uninstall" ]; then
  stop_job
  rm -f "$PLIST"
  rm -rf "$HOME_DIR"
  echo "Removed the job and its clone. The archive and the log were left alone."
  exit 0
fi

ARCHIVE="$(cd "${1:-$HOME/code/personal/instagram-pictures}" && pwd)"
[ -d "$ARCHIVE/tapanilanerafencing" ] || { echo "No tapanilanerafencing directory in $ARCHIVE"; exit 1; }

# launchd does not load the shell setup, so the job gets the tools' locations.
JOB_PATH="/usr/bin:/bin:/usr/sbin:/sbin"
for tool in xz instaloader node; do
  found="$(command -v "$tool")" || { echo "$tool is not installed"; exit 1; }
  JOB_PATH="$(dirname "$found"):$JOB_PATH"
done

if [ ! -d "$CLONE/.git" ]; then
  mkdir -p "$HOME_DIR"
  git clone --quiet --branch main "$(git -C "$(dirname "$0")" remote get-url origin)" "$CLONE"
else
  git -C "$CLONE" fetch --quiet origin main
  git -C "$CLONE" checkout --quiet --force -B main origin/main
fi
[ -f "$CLONE/scripts/instagram/mac/run.sh" ] || { echo "run.sh is not on main yet; merge it first"; exit 1; }

mkdir -p "$(dirname "$PLIST")" "$(dirname "$LOG")"
stop_job
rm -f "$PLIST"
plutil -create xml1 "$PLIST"
plutil -insert Label -string "$LABEL" "$PLIST"
plutil -insert ProgramArguments -array "$PLIST"
plutil -insert ProgramArguments.0 -string /bin/bash "$PLIST"
plutil -insert ProgramArguments.1 -string "$CLONE/scripts/instagram/mac/run.sh" "$PLIST"
plutil -insert EnvironmentVariables -dictionary "$PLIST"
plutil -insert EnvironmentVariables.PATH -string "$JOB_PATH" "$PLIST"
plutil -insert EnvironmentVariables.INSTAGRAM_ARCHIVE -string "$ARCHIVE" "$PLIST"
plutil -insert EnvironmentVariables.INSTAGRAM_CLONE -string "$CLONE" "$PLIST"
plutil -insert StartCalendarInterval -dictionary "$PLIST"
plutil -insert StartCalendarInterval.Hour -integer 9 "$PLIST"
plutil -insert StartCalendarInterval.Minute -integer 0 "$PLIST"
plutil -insert StandardOutPath -string "$LOG" "$PLIST"
plutil -insert StandardErrorPath -string "$LOG" "$PLIST"
launchctl bootstrap "gui/$UID" "$PLIST"

echo "Installed: runs daily at 9:00."
echo "Run now:   launchctl kickstart gui/$UID/$LABEL"
echo "Log:       $LOG"
