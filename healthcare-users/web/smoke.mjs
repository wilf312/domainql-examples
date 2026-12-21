import { chromium } from "playwright";
import assert from "node:assert/strict";

const browser = await chromium.launch({
  channel: process.env.PW_CHANNEL || "chrome",
});
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 960 } });
    await page.route("**/graphql", (route) => route.abort());
    await page.goto(process.env.DEMO_URL || "http://127.0.0.1:4710/");
    await page
      .getByRole("region", { name: "利用者詳細" })
      .getByText("佐藤 美咲")
      .waitFor();
    assert.equal(await page.locator(".user-row").count(), 8);
    assert.equal(await page.evaluate(() => document.body.scrollWidth), width);
    if (process.env.SCREENSHOT)
      await page.screenshot({
        path: process.env.SCREENSHOT.replace(".png", "-" + width + ".png"),
      });
    await page.getByRole("button", { name: "要確認", exact: true }).click();
    await page.waitForFunction(
      () => document.querySelectorAll(".user-row").length === 2,
    );
    await page
      .getByRole("region", { name: "利用者詳細" })
      .getByText("鈴木 健太")
      .waitFor();
    await page.getByText("山本 大輔").click();
    await page
      .getByRole("region", { name: "利用者詳細" })
      .getByText("TEST-00006")
      .waitFor();
    await page.getByRole("button", { name: "DomainQL 実行ログ" }).click();
    await page
      .getByRole("dialog")
      .getByText("query 保険情報確認", { exact: false })
      .waitFor();
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "すべて", exact: true }).click();
    await page.getByRole("textbox", { name: "利用者検索" }).fill("田中");
    await page.waitForFunction(
      () => document.querySelectorAll(".user-row").length === 1,
    );
    await page
      .getByRole("region", { name: "利用者詳細" })
      .getByText("田中 翔")
      .waitFor();
    await page.close();
    console.log(width + "px passed");
  }
} finally {
  await browser.close();
}
