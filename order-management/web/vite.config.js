import { defineConfig } from "vite";
const port = Number(process.env.DOMAINQL_PORT || 4310);
const proxy = Object.fromEntries(
  ["rust", "kotlin"].map((name, i) => [
    "/" + name,
    { target: "http://127.0.0.1:" + (port + 1 + i), rewrite: () => "/graphql" },
  ]),
);
export default defineConfig({
  server: {
    host: "127.0.0.1",
    port,
    strictPort: true,
    proxy,
  },
  preview: { proxy },
});
