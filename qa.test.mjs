import { chromium } from "playwright";
import { preview } from "vite";
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";

const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
const origin = new URL(server.resolvedUrls.local[0]).origin;
const paths = [
  "/",
  ...readdirSync("dist")
    .filter((d) => existsSync("dist/" + d + "/index.html"))
    .map((d) => "/" + d + "/"),
];
const browser = await chromium.launch();
const issues = [],
  anchors = new Map(),
  links = [],
  titles = new Set(),
  descriptions = new Set(),
  measurements = [];
try {
  assert.equal(paths.length, 11);
  for (const path of paths) {
    const p = await browser.newPage({
      reducedMotion: "reduce",
      viewport: { width: 1440, height: 900 },
    });
    p.on("pageerror", (e) => issues.push([path, e.message]));
    p.on("response", (r) => {
      if (r.status() >= 400) issues.push([path, r.status(), r.url()]);
    });
    await p.route("**/*", (r) =>
      new URL(r.request().url()).origin === origin &&
      r.request().method() === "GET"
        ? r.continue()
        : r.abort(),
    );
    await p.goto(origin + path);
    await p.locator("main h1").first().waitFor({ timeout: 5000 });
    await p.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
    const result = await p.evaluate(async () => {
      await document.fonts.ready;
      const images = Array.from(document.images);
      await Promise.all(
        images.map((i) => {
          i.loading = "eager";
          return i.decode();
        }),
      );
      return {
        ids: Array.from(document.querySelectorAll("[id]"), (e) => e.id),
        links: Array.from(document.links, (a) => a.href),
        h1: document.querySelectorAll("h1").length,
        title: document.title,
        description: document.querySelector("meta[name=description]")?.content,
        bytes: performance
          .getEntriesByType("resource")
          .filter((e) => e.name.startsWith(location.origin))
          .reduce((n, e) => n + e.encodedBodySize, 0),
        images: images.length,
      };
    });
    for (const [set, value] of [
      [titles, result.title],
      [descriptions, result.description],
    ]) {
      if (!value || set.has(value))
        issues.push([path, "Missing or duplicate metadata", value]);
      set.add(value);
    }
    if (result.h1 !== 1 || new Set(result.ids).size !== result.ids.length)
      issues.push([path, "Heading count or duplicate IDs", result.h1]);
    anchors.set(path, new Set(result.ids));
    for (const url of result.links) links.push([path, new URL(url)]);
    measurements.push({
      path,
      images: result.images,
      resourceBytes: result.bytes,
    });
    for (const width of [1440, 390]) {
      await p.setViewportSize({ width, height: 844 });
      const errors = await p.evaluate(async () =>
        (
          await window.axe.run({
            runOnly: {
              type: "tag",
              values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
            },
          })
        ).violations.map((v) => [
          v.id,
          v.nodes.length,
          v.nodes[0].target,
          v.nodes[0].failureSummary,
        ]),
      );
      for (const e of errors) issues.push([path, width, ...e]);
    }
    await p.locator(".menu-button").click();
    await p.keyboard.press("Escape");
    if (
      (await p.locator(".menu-button").getAttribute("aria-expanded")) !==
      "false"
    )
      issues.push([path, "Escape did not close menu"]);
    for (const toggle of await p.locator("main button[aria-expanded]").all()) {
      const target = await toggle.getAttribute("aria-controls");
      if (!target || !result.ids.includes(target))
        issues.push([path, "Missing toggle target", target]);
      if ((await toggle.getAttribute("aria-expanded")) === "false") {
        await toggle.click({ timeout: 4000 });
        assert.equal(await toggle.getAttribute("aria-expanded"), "true", path);
      }
    }
    for (const slider of await p.locator('input[type="range"]').all()) {
      await slider.press("ArrowRight");
      assert.equal(await slider.inputValue(), "51", path);
      await slider.press("Home");
      assert.equal(await slider.inputValue(), "0", path);
      await slider.press("End");
      assert.equal(await slider.inputValue(), "100", path);
    }
    if (path === "/") {
      const track = p.locator(".brand-track");
      const motion = () =>
        track.evaluate((el) => getComputedStyle(el).animationName);
      assert.equal(await motion(), "none");
      await p.emulateMedia({ reducedMotion: "no-preference" });
      assert.equal(await motion(), "brand-loop");
      await p.getByRole("button", { name: "Pause logo animation" }).click();
      assert.equal(
        await track.evaluate((el) => el.style.animationPlayState),
        "paused",
      );
      await p.getByRole("button", { name: "Play logo animation" }).click();
      assert.equal(
        await track.evaluate((el) => el.style.animationPlayState),
        "running",
      );
    }
    await p.close();
  }
  for (const [path, url] of links)
    if (
      url.origin === origin &&
      ((!anchors.has(url.pathname) && !existsSync("dist" + url.pathname)) ||
        (url.hash && !anchors.get(url.pathname)?.has(url.hash.slice(1))))
    )
      issues.push([path, "Broken link", url.href]);
  console.table(measurements);
  console.log(links.length, "link instances", issues.length, "issues");
  writeFileSync(
    "qa-results.json",
    JSON.stringify({ measurements, links: links.length, issues }, null, 2),
  );
  for (const key of new Set(issues.map((x) => x[2])))
    console.log(issues.find((x) => x[2] === key));
  assert.equal(issues.length, 0);
} finally {
  await browser.close();
  await server.close();
}
