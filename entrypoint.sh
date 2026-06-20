#!/usr/bin/env sh
set -e

if [ "$MODE" = "cli" ]; then
  exec python /app/cli/main.py "$@"
fi

exec nginx -g 'daemon off;'
