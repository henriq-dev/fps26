#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
node tests/core.test.js
for file in *.js; do node --check "$file"; done
printf 'syntax checks: OK\n'
if python3 - <<'PY'
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    raise SystemExit(0 if Path(p.chromium.executable_path).exists() else 1)
PY
then
  python3 -I tests/e2e-smoke.py | tail -1
else
  printf 'e2e: ignorado (navegador Playwright não instalado; boot Chromium do sistema é validado separadamente)\n'
fi
