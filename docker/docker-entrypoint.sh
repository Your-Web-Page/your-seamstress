#!/bin/bash
set -euo pipefail

cleanup() {
  if [ -n "${clamd_pid:-}" ]; then
    kill "$clamd_pid" 2>/dev/null || true
  fi
}

if [ "${CLAMAV_EMBEDDED:-true}" = "true" ]; then
  mkdir -p /run/clamav /var/lib/clamav /var/log/clamav
  touch /var/log/clamav/clamd.log
  chown -R clamav:clamav /run/clamav /var/lib/clamav /var/log/clamav

  if [ ! -s /var/lib/clamav/main.cvd ] && [ ! -s /var/lib/clamav/main.cld ]; then
    echo "[clamav] signature database is missing; downloading it now."
    freshclam --stdout || echo "[clamav] database download failed; uploads will remain unavailable until clamd is ready."
    chown -R clamav:clamav /var/lib/clamav
  fi

  echo "[clamav] starting clamd on 127.0.0.1:3310."
  /usr/sbin/clamd --config-file=/etc/clamav/clamd.conf &
  clamd_pid=$!

  for _ in $(seq 1 30); do
    if (exec 3<>/dev/tcp/127.0.0.1/3310) 2>/dev/null; then
      exec 3>&- 3<&-
      echo "[clamav] ready."
      break
    fi

    if ! kill -0 "$clamd_pid" 2>/dev/null; then
      echo "[clamav] clamd exited before becoming ready."
      break
    fi
    sleep 1
  done
fi

if [ "$#" -eq 0 ]; then
  set -- node server.js
fi

"$@" &
node_pid=$!

forward_signal() {
  kill "$node_pid" 2>/dev/null || true
  if [ -n "${clamd_pid:-}" ]; then
    kill "$clamd_pid" 2>/dev/null || true
  fi
}
trap forward_signal TERM INT
trap cleanup EXIT

wait "$node_pid"
