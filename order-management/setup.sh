#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

# Only create missing checkouts. Never switch or reset an existing checkout.
checkout() {
  local dir="../../$1" sha="$2"
  if [[ ! -e "$dir" ]]; then
    git clone --no-checkout https://github.com/wilf312/"$1".git "$dir"
    git -C "$dir" checkout --detach "$sha"
  elif [[ "$(git -C "$dir" rev-parse HEAD)" != "$sha" ]]; then
    echo "Using existing $dir at $(git -C "$dir" rev-parse --short HEAD), tested with $sha" >&2
  fi
}
checkout async-domainql a6e4f84bc6932dbf9d1a11545734c9e506d972c7
checkout domainql-kotlin ba6b6b6680d6da388d77457525d098758b8d7379
(cd web && npm ci)
