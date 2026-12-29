import { defineConfig } from "@playwright/test";

export default defineConfig({
  use: {
    channel: process.env.PW_CHANNEL,
    screenshot: "only-on-failure",
  },
  // dev.sh builds both APIs and the web app, then checks each API before starting Vite.
  webServer: process.env.CI && !process.env.DOMAINQL_WASM_URL
    ? {
        command: "../dev.sh",
        url: `http://127.0.0.1:${process.env.DOMAINQL_PORT || 4310}/`,
        timeout: 15 * 60 * 1000,
        stdout: "pipe",
        reuseExistingServer: false,
      }
    : undefined,
});
