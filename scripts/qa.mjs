// Visual QA: screenshots every home section (and one case study) at desktop and mobile
// widths, and prints console errors. Usage: node scripts/qa.mjs [baseUrl] [outDir]
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const base = process.argv[2] ?? "http://localhost:3000";
const out = process.argv[3] ?? "qa";
mkdirSync(out, { recursive: true });

const sizes = [
  { name: "1440", width: 1440, height: 900, mobile: false },
  { name: "390", width: 390, height: 844, mobile: true },
];
const sections = ["top", "about", "work", "skills", "journey", "contact"];

const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
for (const s of sizes) {
  const ctx = await browser.newContext({ viewport: { width: s.width, height: s.height }, deviceScaleFactor: 1, isMobile: s.mobile, hasTouch: s.mobile });
  const page = await ctx.newPage();
  page.setDefaultTimeout(150000);
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text().split("\n")[0]));
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  await page.goto(base, { waitUntil: "load" });
  await page.waitForTimeout(7000);
  await page.screenshot({ path: `${out}/${s.name}-00-hero.png` });
  let i = 1;
  for (const id of sections.slice(1)) {
    for (const frac of id === "work" ? [0.05, 0.5] : id === "journey" ? [0.2, 0.6] : [0.3]) {
      await page.evaluate(
        ([id, frac]) => {
          const el = document.getElementById(id);
          if (!el) return;
          const top = el.getBoundingClientRect().top + window.scrollY;
          window.scrollTo(0, top + Math.max(0, el.offsetHeight - window.innerHeight) * frac);
        },
        [id, frac],
      );
      await page.waitForTimeout(2600);
      await page.screenshot({ path: `${out}/${s.name}-${String(i++).padStart(2, "0")}-${id}.png` });
    }
  }
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(2000);
  await page.screenshot({ path: `${out}/${s.name}-${String(i++).padStart(2, "0")}-footer.png` });
  await page.goto(`${base}/work/elvara`, { waitUntil: "load" });
  await page.waitForTimeout(6000);
  await page.screenshot({ path: `${out}/${s.name}-case-hero.png` });
  await page.evaluate(() => window.scrollTo(0, window.innerHeight * 1.1));
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${out}/${s.name}-case-body.png` });
  console.log(s.name, "errors:", [...new Set(errors)].slice(0, 10));
  await ctx.close();
}
await browser.close();
