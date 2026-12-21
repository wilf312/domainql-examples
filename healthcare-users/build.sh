#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
cargo run --manifest-path rust/Cargo.toml --quiet --locked >web/schema.graphql
cargo build --manifest-path rust/Cargo.toml --target wasm32-unknown-unknown --lib --release --locked
mkdir -p web/public/wasm
wasm-bindgen --target web --out-dir web/public/wasm rust/target/wasm32-unknown-unknown/release/domainql_healthcare.wasm
(cd web && node generate.mjs && npm run build)
