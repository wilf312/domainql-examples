import { test, expect } from "@playwright/test";
for (const width of [1360, 390])
  test("Rust and Kotlin orders at " + width, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`http://127.0.0.1:${process.env.DOMAINQL_PORT || 4310}/`);
    const rows = page.locator(".item");
    await expect(rows).toHaveCount(6);
    await expect(page.locator("aside")).toContainText("青木 美咲");
    await page.screenshot({
      path: info.outputPath("orders.png"),
      fullPage: true,
    });
    expect(
      await page.evaluate(() => document.body.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.getByRole("button", { name: "次のページ" }).click();
    await expect(page.locator("aside")).toContainText("王 小雨");
    await page.getByRole("searchbox").fill("桜");
    await expect(rows).toHaveCount(2);
    await rows.nth(1).click();
    await expect(page.locator("aside")).toContainText("WK-1042");
    const pending = page.waitForResponse((resp) =>
      resp.url().endsWith("/kotlin/graphql"),
    );
    await page.getByRole("button", { name: "Kotlin" }).click();
    const response = await pending;
    expect(response.ok()).toBeTruthy();
    expect(response.request().postDataJSON().variables).toEqual({ 検索: "桜" });
    await expect(rows).toHaveCount(2);
    await expect(page.locator("aside")).toContainText("WK-1042");
    await page.getByRole("button", { name: "クエリを表示" }).click();
    await expect(page.getByRole("dialog")).toContainText("注文検索");
    await expect(page.getByRole("dialog")).toContainText("王 小雨");
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: /発送済/ }).click();
    await expect(rows).toHaveCount(0);
    await page.getByText("条件をクリア").click();
    await expect(rows).toHaveCount(6);
  });
