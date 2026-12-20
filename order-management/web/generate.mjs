import { execFileSync } from "node:child_process";
import { writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import {
  loadFromSDL,
  minifyIntrospection,
  outputIntrospectionFile,
} from "domainql.tada/internal";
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
