// Opens the Motion Canvas editor in headless Chromium, presses Render and waits for the MP4.
const { chromium } = require("playwright");
const fs = require("node:fs");

(async () => {
  const url = process.argv[2] ?? "http://127.0.0.1:9000/";
  const out = process.argv[3] ?? "output/project.mp4";
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  page.on("pageerror", (e) => console.log("page error:", e.message));
  await page.goto(url);
  const button = page.locator("#render");
  await button.waitFor({ timeout: 60000 });
  await button.click();
  const started = Date.now();
  while (Date.now() - started < 180000) {
    await page.waitForTimeout(1500);
    const label = (await button.textContent())?.trim().toLowerCase();
    if (label === "render" && fs.existsSync(out) && fs.statSync(out).size > 0) break;
  }
  await browser.close();
  console.log(fs.existsSync(out) ? `rendered ${out}` : "no output");
})();
