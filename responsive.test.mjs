import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";

const widths = [
  192, 210, 246, 280, 310, 311, 320, 360, 361, 375, 390, 412, 430, 480, 499,
  500, 600, 601, 639, 640, 650, 651, 767, 768, 800, 801, 850, 851, 980, 981,
  1023, 1024, 1241, 1280, 1360, 1361, 1366, 1440, 1441, 1536, 1920, 2560,
];
const sizes = widths.map((width) => [width, width < 600 ? 844 : 900]);
sizes.push([568, 320], [667, 375], [844, 390], [1024, 768], [1366, 768]);

function checkLayout() {
  const errors = [];
  const rect = (el) => el.getBoundingClientRect();
  if (document.documentElement.scrollWidth > innerWidth)
    errors.push("horizontal scrolling");
  const controls = [...document.querySelectorAll("header a, header button")]
    .map(rect)
    .filter((r) => r.width)
    .sort((a, b) => a.x - b.x);
  if (
    controls.some(
      (r, i) =>
        r.left < 0 ||
        r.right > innerWidth ||
        (i && r.left < controls[i - 1].right),
    )
  )
    errors.push("header controls overlap or leave screen");
  for (const button of document.querySelectorAll(".action")) {
    const icon = button.querySelector("span");
    if (
      icon &&
      rect(icon).width > parseFloat(getComputedStyle(button).paddingLeft)
    )
      errors.push("icon covers button text");
  }
  for (const el of document.querySelectorAll(
    ".grid > *, .grid4 > *, .split > *, .view-all, .form, .review-card, .comparison",
  )) {
    const r = rect(el),
      parent = rect(el.parentElement);
    if (
      r.width &&
      parent.width &&
      (r.left < parent.left - 1 || r.right > parent.right + 1)
    )
      errors.push("outside container: " + el.className);
  }
  for (const slider of document.querySelectorAll(".comparison")) {
    const handle = rect(slider.querySelector("div.rounded-full"));
    if (
      [...slider.querySelectorAll(".comparison-label")].some(
        (label) => rect(label).bottom > handle.top,
      )
    )
      errors.push("slider handle can cover label");
  }
  return errors;
}

const browser = await chromium.launch();
const server = await preview();
try {
  const base = server.resolvedUrls.local[0];
  const page = await browser.newPage({ reducedMotion: "reduce" });
  await page.route("**/*", (route) =>
    route.request().url().startsWith(base) ? route.continue() : route.abort(),
  );
  const pages = readdirSync("dist", { recursive: true }).filter((path) =>
    /(^|[\\/])index\.html$/.test(path),
  );
  assert(pages.length >= 10);
  for (const file of pages) {
    const path = file.replaceAll("\\", "/").replace(/index\.html$/, "");
    await page.goto(base + path);
    await page.waitForSelector("main h1");
    await page.evaluate(() => document.fonts.ready);
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      assert.deepEqual(
        await page.evaluate(checkLayout),
        [],
        file + " " + width + "x" + height,
      );
    }
    await page.setViewportSize({ width: 568, height: 320 });
    await page.locator(".menu-button").click();
    const last = page.locator("nav a").last();
    await last.scrollIntoViewIfNeeded();
    await last.click({ trial: true });
    await page.keyboard.press("Escape");
    await page.locator("nav").waitFor({ state: "hidden" });
    await page.evaluate(() => {
      document.querySelectorAll("details").forEach((d) => (d.open = true));
      document
        .querySelectorAll("main button[aria-expanded=false]")
        .forEach((b) => b.click());
    });
    for (const width of [192, 320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      assert.deepEqual(
        await page.evaluate(checkLayout),
        [],
        file + " expanded at " + width,
      );
    }
    console.log(
      file,
      sizes.length + " viewports + landscape menu + 6 expanded layouts passed",
    );
  }
} finally {
  await browser.close();
  await server.close();
}
