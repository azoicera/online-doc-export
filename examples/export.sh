#!/usr/bin/env bash
set -euo pipefail

export QQDOCS_URL="${QQDOCS_URL:-https://docs.qq.com/doc/DPLACEHOLDERDOCID}"

npm run auth
npm run export
