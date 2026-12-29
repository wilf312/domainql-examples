#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p web/public/wasm
cargo build --manifest-path rust/Cargo.toml --target wasm32-unknown-unknown --lib --release --locked
wasm-bindgen --target web --out-dir web/public/wasm rust/target/wasm32-unknown-unknown/release/domainql_orders.wasm
(cd web && npm run build -- --mode wasm)
