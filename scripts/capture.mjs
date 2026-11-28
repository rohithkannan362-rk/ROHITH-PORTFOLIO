// Captures screenshots of each live project for the gallery and case studies.
// Usage: node scripts/capture.mjs
import { chromium } from "playwright";

const sites = {
  elvara: "https://elvara007.vercel.app/",
  nutritamil: "https://nutri-ai-lemon.vercel.app",
  "adolescent-health": "https://adolescent-health-ai-lgwf.vercel.app",
  oliva: "https://gymapp-two-kohl.vercel.app",
  fitzone: "https://fit-zone-7d3n.vercel.app",
};

const browser = await chromium.launch();
for (const [slug, url] of Object.entries(sites)) {
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
  try {
    await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `public/media/${slug}-1.jpg`, type: "jpeg", quality: 84, clip: { x: 0, y: 96, width: 1600, height: 904 } });
    for (const [i, y] of [[2, 1.2], [3, 2.6]]) {
      await page.evaluate((f) => window.scrollTo(0, window.innerHeight * f), y);
      await page.waitForTimeout(1800);
      await page.screenshot({ path: `public/media/${slug}-${i}.jpg`, type: "jpeg", quality: 84 });
    }
    const m = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    await m.goto(url, { waitUntil: "networkidle", timeout: 45000 });
    await m.waitForTimeout(2000);
    await m.screenshot({ path: `public/media/${slug}-mobile.jpg`, type: "jpeg", quality: 84 });
    await m.close();
    console.log("ok", slug);
  } catch (e) {
    console.log("fail", slug, e.message);
  }
  await page.close();
}
await browser.close();
