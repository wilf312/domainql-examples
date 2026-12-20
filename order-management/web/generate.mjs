import { execFileSync } from "node:child_process";
import { writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const { loadFromSDL, minifyIntrospection, outputIntrospectionFile } =
  createRequire(import.meta.url)(
    "../../../domainql.tada/packages/internal/dist/gql-tada-internal.js",
  );
async function read(server, bin) {
  const file = new URL("./" + server + ".graphql", import.meta.url);
  await writeFile(file, execFileSync(bin, ["--sdl"]));
  const { introspection } = await loadFromSDL({
    file: decodeURIComponent(file.pathname),
  }).load();
  return outputIntrospectionFile(minifyIntrospection(introspection), {
    fileType: ".d.ts",
    shouldPreprocess: true,
  });
}
const rust = await read("rust", "../rust/target/debug/domainql-orders");
const kotlin = await read(
  "kotlin",
  "../kotlin/build/install/domainql-orders-kotlin/bin/domainql-orders-kotlin",
);
assert.equal(rust, kotlin, "Rust and Kotlin types differ");
await writeFile("src/schema.d.ts", rust);
