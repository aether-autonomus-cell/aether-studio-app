#!/bin/sh
# KathaRift Studio restart contract: bring the dev server back on 0.0.0.0:8080.
# Fixture database is ephemeral. MCP and agent queue endpoints remain disabled.
set -eu
ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT_DIR"
if curl -sf -o /dev/null --max-time 2 http://127.0.0.1:8080/; then
  exit 0
fi
npm run dev:fixture >>/tmp/app-startup.log 2>&1 &
