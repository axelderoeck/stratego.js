#!/bin/sh
# Starts as root, hands /data to PUID:PGID, then runs the app as that user.
# A bind-mounted /data keeps its host ownership (often root when Docker created
# the folder), so the image's own chown never reaches it.
set -e

PUID="${PUID:-1000}"
PGID="${PGID:-1000}"
DATA_DIR="${DATA_DIR:-/data}"

# Already non-root (e.g. `user:` set in compose): nothing to fix, just run.
if [ "$(id -u)" != "0" ]; then
  exec "$@"
fi

mkdir -p "$DATA_DIR"
if [ "$(stat -c '%u:%g' "$DATA_DIR")" != "$PUID:$PGID" ]; then
  chown -R "$PUID:$PGID" "$DATA_DIR"
fi

exec su-exec "$PUID:$PGID" "$@"
