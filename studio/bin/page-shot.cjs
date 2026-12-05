// Serves the current folder on a local port, opens a page in headless Chromium (software WebGL) and saves a screenshot.
// Usage, from studio/: node bin/page-shot.cjs smoke/three/index.html out.png   (the page sets window.__done when ready)
const { createServer } = require("node:http");
const { readFile } = require("node:fs/promises");
const { extname, join, normalize } = require("node:path");
const { chromium } = require("playwright");

const root = process.cwd();
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript" };

(async () => {
  const server = createServer(async (req, res) => {
    try {
      const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
      const body = await readFile(join(root, path));
      res.writeHead(200, { "content-type": types[extname(path)] ?? "application/octet-stream" });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end();
    }
  }).listen(0);
  const port = server.address().port;
  const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
  page.on("pageerror", (e) => console.log("page error:", e.message));
  await page.goto(`http://127.0.0.1:${port}/${process.argv[2]}`);
  await page.waitForFunction(() => window.__done, null, { timeout: 30000 });
  console.log(JSON.stringify(await page.evaluate(() => window.__done)));
  await page.screenshot({ path: process.argv[3] });
  await browser.close();
  server.close();
})();
