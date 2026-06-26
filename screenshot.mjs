// Captures the gallery + every interactive section at several scroll positions
// so Ella can review by looking (no need to read code).
// Usage: npm run dev  (one terminal), then  npm run shot
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const URL = process.env.URL || "http://localhost:5173";

// Sections to capture and the scroll fractions worth shooting for each.
const sections = [
  { id: "", name: "gallery", positions: [{ name: "index", t: 0 }] },
  {
    id: "scroll-assemble",
    name: "scroll-assemble",
    positions: [
      { name: "01-scattered", t: 0.0 },
      { name: "02-assembling", t: 0.25 },
      { name: "03-assembled", t: 0.5 },
      { name: "04-dispersing", t: 0.85 },
    ],
  },
  {
    id: "object-spinner",
    name: "object-spinner",
    positions: [
      { name: "01-top", t: 0.0 },
      { name: "02-mid", t: 0.5 },
      { name: "03-end", t: 0.9 },
    ],
  },
  {
    id: "particle-galaxy",
    name: "particle-galaxy",
    positions: [
      { name: "01-scattered", t: 0.0 },
      { name: "02-forming", t: 0.45 },
      { name: "03-galaxy", t: 0.95 },
    ],
  },
];

mkdirSync("shots", { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

for (const section of sections) {
  await page.goto(`${URL}/#${section.id}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1600); // let the 3D scene warm up + scroll re-init

  for (const pos of section.positions) {
    await page.evaluate((t) => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const lenis = window.__lenis;
      if (lenis) lenis.scrollTo(max * t, { immediate: true });
      else window.scrollTo(0, max * t);
    }, pos.t);
    await page.waitForTimeout(1300); // let damping settle
    const file = `shots/${section.name}-${pos.name}.png`;
    await page.screenshot({ path: file });
    console.log(`saved ${file}`);
  }
}

await browser.close();
