import { writeFile } from "node:fs/promises";
import {
  loadFromSDL,
  minifyIntrospection,
  outputIntrospectionFile,
} from "domainql.tada/internal";
const { introspection } = await loadFromSDL({ file: "schema.graphql" }).load();
await writeFile(
  "src/schema.d.ts",
  outputIntrospectionFile(minifyIntrospection(introspection), {
    fileType: ".d.ts",
    shouldPreprocess: true,
  }),
);
