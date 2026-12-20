import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
const fork = fileURLToPath(
  new URL("../../../domainql.tada/dist", import.meta.url),
);
const port = Number(process.env.DOMAINQL_PORT || 4310);
const proxy = Object.fromEntries(
  ["rust", "kotlin"].map((name, i) => [
    "/" + name,
    { target: "http://127.0.0.1:" + (port + 1 + i), rewrite: () => "/graphql" },
  ]),
);
export default defineConfig({
  resolve: { alias: { "gql.tada": fork + "/gql-tada.mjs" } },
  server: {
    host: "127.0.0.1",
    port,
    strictPort: true,
    fs: { allow: [".", fork] },
    proxy,
  },
  preview: { proxy },
});
