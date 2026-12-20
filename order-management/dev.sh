#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

if [[ -z "${JAVA_HOME:-}" && -d /opt/homebrew/opt/openjdk@17 ]]; then
  export JAVA_HOME=/opt/homebrew/opt/openjdk@17
fi
if ! cargo --version >/dev/null 2>&1 && [[ -d "$HOME/.rustup/toolchains/1.99.1-aarch64-apple-darwin/bin" ]]; then
  export PATH="$HOME/.rustup/toolchains/1.99.1-aarch64-apple-darwin/bin:$PATH"
fi
if [[ ! -x web/node_modules/.bin/vite || ! -f web/node_modules/domainql.tada/package.json ]]; then
  echo 'Run ./setup.sh first.' >&2
  exit 1
fi
(cd rust && cargo build --locked)
../../domainql-kotlin/gradlew -p kotlin installDist
(cd web && npm run generate && npm run build)
if [[ "${1:-}" == --build-only ]]; then exit 0; fi
export DOMAINQL_PORT="${DOMAINQL_PORT:-4310}"
[[ "$DOMAINQL_PORT" =~ ^[1-9][0-9]{0,4}$ ]] && (( DOMAINQL_PORT <= 65533 )) || exit 2
export RUST_PORT=$((DOMAINQL_PORT+1)) KOTLIN_PORT=$((DOMAINQL_PORT+2))
pids=()
stop() {
  for pid in "${pids[@]}"; do kill "$pid" 2>/dev/null || true; done
}
trap stop EXIT
trap 'exit 130' INT TERM
rust/target/debug/domainql-orders & pids+=("$!")
kotlin/build/install/domainql-orders-kotlin/bin/domainql-orders-kotlin & pids+=("$!")
for port in "$RUST_PORT" "$KOTLIN_PORT"; do
  for attempt in {1..60}; do
    if curl -fs -H 'Content-Type: application/json' -d '{"query":"{ 注文一覧(検索: \"桜\") { 番号 } }"}' "http://127.0.0.1:$port/graphql" | grep -q WK-1048; then break; fi
    if [[ "$attempt" == 60 ]]; then echo "API startup failed on $port" >&2; exit 1; fi
    sleep 0.3
  done
done
cd web
node_modules/.bin/vite
