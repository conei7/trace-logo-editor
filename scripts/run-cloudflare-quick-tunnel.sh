#!/bin/sh
set -eu

LOG_FILE="${TRACE_CLOUDFLARED_LOG:-$HOME/trace-logo-cloudflared.log}"
WEB_PORT="${TRACE_WEB_PORT:-8787}"

: > "$LOG_FILE"
cloudflared tunnel --url "http://127.0.0.1:$WEB_PORT" >> "$LOG_FILE" 2>&1 &
cloudflared_pid=$!

cleanup() {
  kill "$cloudflared_pid" 2>/dev/null || true
}
trap cleanup INT TERM EXIT

while ! "$(dirname "$0")/sync-quick-tunnel-to-cloudflare.sh"; do
  if ! kill -0 "$cloudflared_pid" 2>/dev/null; then
    wait "$cloudflared_pid"
    exit $?
  fi
  echo "Tunnel URL sync failed; retrying in 30 seconds" >&2
  sleep 30
done

# Quick Tunnels can die silently while cloudflared keeps running.
# Check the tunnel directly every 5 minutes and exit after 3 failures so systemd restarts it.
tunnel_url=$(grep -hEo 'https://[-a-zA-Z0-9.]+\.trycloudflare\.com' "$LOG_FILE" | tail -1)
failures=0
while kill -0 "$cloudflared_pid" 2>/dev/null; do
  sleep 300
  code=$(curl -s -o /dev/null -m 15 -w '%{http_code}' "$tunnel_url/api/health" || true)
  if [ "${code:-000}" -ge 200 ] 2>/dev/null && [ "$code" -lt 500 ]; then
    failures=0
  else
    failures=$((failures + 1))
  fi
  if [ "$failures" -ge 3 ]; then
    echo "Tunnel is not answering; restarting" >&2
    exit 1
  fi
done

wait "$cloudflared_pid"
