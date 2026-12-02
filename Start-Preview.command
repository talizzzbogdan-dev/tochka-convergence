#!/bin/zsh
cd -- "${0:A:h}"
python3 preview.py --port 8766 &
preview_pid=$!
trap 'kill "$preview_pid" 2>/dev/null' EXIT INT TERM
sleep 1
open 'http://127.0.0.1:8766'
wait "$preview_pid"
