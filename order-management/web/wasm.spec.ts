import { test, expect } from "@playwright/test";

test.skip(!process.env.DOMAINQL_WASM_URL, "Requires a static Wasm build");

test("executes DomainQL in the browser without an API server", async ({ page }) => {
  await page.route("**/graphql", (route) => route.abort());
  await page.goto(process.env.DOMAINQL_WASM_URL!);
  await expect(page.locator(".item")).toHaveCount(6);
  await page.getByRole("searchbox").fill("桜");
  await expect(page.locator(".item")).toHaveCount(2);
  await expect(page.locator("aside")).toContainText("桜もち");
  await page.getByRole("button", { name: "クエリを表示" }).click();
  await expect(page.getByRole("dialog")).toContainText("Wasm execute()");
  await expect(page.getByRole("dialog")).toContainText("青木 美咲");
});
