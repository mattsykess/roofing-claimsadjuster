import { createServer } from "vite";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
  for (const configured of [false, true]) {
    const server = await createServer({
      define: {
        "import.meta.env.VITE_TURNSTILE_SITE_KEY": JSON.stringify(
          configured ? "mock-key" : "",
        ),
        "import.meta.env.VITE_FORMSPREE_ENDPOINT": JSON.stringify(
          configured ? "https://formspree.io/f/mock" : "",
        ),
        "import.meta.env.VITE_BOOKING_URL": JSON.stringify(
          configured ? "https://example.org" : "",
        ),
      },
    });
    await server.listen();
    try {
      const p = await browser.newPage({ reducedMotion: "reduce" });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("console", (m) => {
        if (m.type() === "error" && !/503|429/.test(m.text()))
          errors.push(m.text());
      });
      let status = 503;
      const sources = [];
      const tokens = [];
      await p.route("https://challenges.cloudflare.com/**", (route) =>
        route.fulfill({
          contentType: "application/javascript",
          body: `window.turnstile={render(el,options){window.verify=options;return 'mock'},remove(){delete window.verify}}`,
        }),
      );
      if (configured) await p.clock.install();
      await p.route("https://formspree.io/**", (r) => {
        tokens.push(r.request().postDataJSON()["cf-turnstile-response"]);
        sources.push(r.request().postDataJSON().source);
        return r.fulfill({ status, json: {} });
      });
      await p.goto(server.resolvedUrls.local[0] + "increase-my-claim/");
      await p.waitForSelector("h1");
      assert.equal(await p.locator("form").count(), 1);
      assert.equal(await p.locator("#contact form").count(), 1);
      assert.equal(await p.locator('.hero a[href="#contact"]').count(), 1);
      await p.evaluate(() => document.fonts.ready);
      if (!configured) {
        for (const width of [
          192, 246, 280, 320, 375, 390, 768, 850, 980, 1024, 1280, 1440, 1920,
        ]) {
          await p.setViewportSize({ width, height: 900 });
          assert(
            await p.evaluate(
              () =>
                document.documentElement.scrollWidth <= innerWidth &&
                [
                  ...document.querySelectorAll(
                    ".action,input:not([hidden]),.logo",
                  ),
                ].every((el) => {
                  const r = el.getBoundingClientRect();
                  return r.left >= 0 && r.right <= innerWidth + 1;
                }),
            ),
            String(width),
          );
          assert.equal(await p.locator(".mobile").isVisible(), width <= 800);
          console.log(width);
          if (width === 1440)
            await p.screenshot({ path: "reference/desktop.png" });
        }
        assert(
          await p.evaluate(() =>
            [...document.links].every(
              (a) =>
                a.origin !== location.origin ||
                !a.hash ||
                document.querySelector(a.hash),
            ),
          ),
        );
        assert.equal(
          await p.locator(".mobile").getAttribute("href"),
          "tel:+18478078668",
        );
        assert.equal(await p.getByText("$5,400", { exact: true }).count(), 1);
        const q = p.locator("#faq h3 button");
        assert.equal(await q.count(), 2);
        assert.equal(
          await p
            .locator("#faq")
            .getByText(/under review/)
            .count(),
          2,
        );
        await q.first().press("Enter");
        await q.nth(1).press("Space");
        assert.equal(await q.first().getAttribute("aria-expanded"), "false");
        assert.equal(await q.nth(1).getAttribute("aria-expanded"), "true");
      }
      for (const container of await p.locator(".form").all()) {
        const form = container.locator("form");
        const send = form.locator("button[type=submit]");
        if (configured) {
          await p.waitForFunction(() => !!window.verify);
          assert(await send.isDisabled());
          await p.evaluate(() => window.verify.callback("expired"));
          await p.evaluate(() => window.verify["expired-callback"]());
          assert(await send.isDisabled());
          await p.evaluate(() => window.verify.callback("first"));
        }
        const name = form.locator("[name=name]");
        for (const [key, limit] of Object.entries({
          name: 100,
          email: 254,
          phone: 20,
          details: 2000,
        })) {
          const input = form.locator('[name="' + key + '"]');
          await input.fill("2".repeat(limit + 1));
          assert.equal((await input.inputValue()).length, limit);
          await input.fill("");
        }
        await name.fill("123");
        await name.blur();
        assert.equal(await name.getAttribute("aria-invalid"), "true");
        await name.fill("María O’Neill");
        assert.equal(await name.getAttribute("aria-invalid"), "false");
        await name.fill("   ");
        await send.click();
        assert.equal(await form.locator("[aria-invalid=true]").count(), 3);
        assert(await name.evaluate((el) => el === document.activeElement));
        await form.locator("[name=name]").fill(" Test ");
        await form.locator("[name=email]").fill("test@example..org");
        const phone = form.locator("[name=phone]");
        await phone.pressSequentially("abc(312)+ 555-01@23!");
        assert.equal(await phone.inputValue(), "(312) 555-0123");
        await phone.fill("");
        await p
          .context()
          .grantPermissions(["clipboard-read", "clipboard-write"]);
        await p.evaluate(() =>
          navigator.clipboard.writeText("+1 (312) 555-0123 123456"),
        );
        await phone.press("ControlOrMeta+v");
        assert.equal(await phone.inputValue(), "");
        await p.evaluate(() =>
          navigator.clipboard.writeText("Call: +1 (312) 555-0123!"),
        );
        await phone.press("ControlOrMeta+v");
        assert.equal(await phone.inputValue(), "+1 (312) 555-0123");
        await phone.fill("312-123-4567");
        await send.click();
        assert.equal(await form.locator("[aria-invalid=true]").count(), 2);
        assert(
          await form
            .locator("[name=phone]")
            .evaluate((el) => el === document.activeElement),
        );
        await form.locator("[name=email]").fill("test@example.org");
        await form.locator("[name=phone]").fill("+1 (312) 555-0123");
        assert.equal(await form.locator("[aria-invalid=true]").count(), 0);
        status = 503;
        await send.click();
        const result = form.locator("..").locator("[role=status]");
        await result
          .filter({ hasText: configured ? "try again" : "unavailable" })
          .waitFor({ timeout: 3500 });
        assert.equal(await form.locator("[name=name]").inputValue(), " Test ");
        if (configured) {
          assert(await send.isDisabled());
          await p.evaluate(() => window.verify.callback("second"));
          status = 429;
          await send.click();
          await result
            .filter({ hasText: "Too many requests" })
            .waitFor({ timeout: 3000 });
          assert.equal(await name.inputValue(), " Test ");
          await p.evaluate(() => window.verify.callback("third"));
          assert(await send.isDisabled());
          await p.clock.fastForward(61000);
          status = 200;
          await send.click();
          await container
            .getByText("Schedule a call")
            .waitFor({ timeout: 3000 });
        }
      }
      if (configured) {
        await p.reload();
        await p.waitForFunction(() => !!window.verify);
        await p.evaluate(() => window.verify.callback("new"));
        assert(await p.locator("button[type=submit]").isDisabled());
        await p.getByText(/Please wait/).waitFor({ timeout: 2000 });
      }
      assert.deepEqual(tokens, configured ? ["first", "second", "third"] : []);
      assert.deepEqual(sources, configured ? ["main", "main", "main"] : []);
      assert.deepEqual(errors, []);
      if (!configured) {
        await p.locator('.hero a[href="#homeowners"]').click();
        assert.equal(new URL(p.url()).hash, "#homeowners");
        assert.equal(await p.locator("main h1").count(), 1);
        await p.waitForSelector("#inspection");
        const steps = p.locator(".claim-steps button");
        assert.equal(await steps.count(), 4);
        for (const width of [375, 1440]) {
          await p.setViewportSize({ width, height: 900 });
          const first = await steps.first().boundingBox();
          const last = await steps.last().boundingBox();
          assert.equal(first.y === last.y, width === 1440);
          for (let i = 0; i < 4; i++) {
            if ((await steps.nth(i).getAttribute("aria-expanded")) === "false")
              await steps.nth(i).click();
            assert(await p.locator("#step-" + i).isVisible());
            assert.equal(await p.locator(".claim-steps p:visible").count(), 1);
          }
          const info = p.locator(".claim-info summary");
          await info.press("Enter");
          assert(await p.locator(".claim-info p").first().isVisible());
          await info.press("Enter");
          assert(await p.locator(".claim-info p").first().isHidden());
        }
        assert.equal(await p.locator(".hero").count(), 1);
        assert.equal(await p.locator("#projects figure img").count(), 12);
        assert.equal(await p.locator("#reviews figure").count(), 6);
        assert.equal(
          await p.locator('a[href*="infiniterestorations.com"]').count(),
          0,
        );
        const readMore = p.locator("#reviews button").first();
        await readMore.click();
        assert.equal(await readMore.getAttribute("aria-expanded"), "true");
        await readMore.click();
        assert.equal(await readMore.getAttribute("aria-expanded"), "false");
        await p.locator("figure img").evaluateAll((images) =>
          Promise.all(
            images.map((img) => {
              img.loading = "eager";
              return img.decode();
            }),
          ),
        );
        for (const width of [320, 390, 768, 1024, 1440]) {
          await p.setViewportSize({ width, height: 900 });
          assert(
            await p.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            "Homeowner width " + width,
          );
        }
        const sliders = p.locator("#projects input[type=range]");
        assert.equal(await sliders.count(), 6);
        const slider = sliders.first();
        await slider.scrollIntoViewIfNeeded();
        const box = await slider.boundingBox();
        await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await p.mouse.down();
        await p.mouse.move(box.x + box.width * 0.8, box.y + box.height / 2, {
          steps: 10,
        });
        await p.mouse.up();
        assert(Math.abs(Number(await slider.inputValue()) - 80) <= 1);
        assert.equal(await sliders.nth(1).inputValue(), "50");
        await slider.press("Home");
        assert.equal(await slider.inputValue(), "0");
        await slider.press("End");
        assert.equal(await slider.inputValue(), "100");
        const question = p.locator("#homeowner-faq button").first();
        await question.click();
        assert.equal(await question.getAttribute("aria-expanded"), "true");
        await p.locator('#homeowners a[href="#inspection"]').click();
        assert.equal(
          await p.locator("#inspection .action").getAttribute("href"),
          "tel:+18478078668",
        );
        await p.locator('.hero a[href="#contact"]').click();
        assert.equal(new URL(p.url()).hash, "#contact");
        assert.equal(
          await p.locator("#contact input[name=name]").inputValue(),
          " Test ",
        );
        assert.deepEqual(errors, []);
      }
      if (!configured) {
        const titles = new Set([await p.title()]);
        const routes = await p
          .locator("nav a")
          .evaluateAll((links) => links.map((a) => a.href));
        assert.equal(routes.length, 9);
        for (const url of routes) {
          const response = await p.goto(url);
          assert.equal(response.status(), 200);
          await p.waitForSelector("main h1");
          assert.equal(await p.locator("h1").count(), 1);
          assert.equal(await p.locator("nav [aria-current]").count(), 1);
          assert.equal(
            await p.locator('footer a[href="/increase-my-claim/"]').count(),
            0,
          );
          const path = new URL(url).pathname;
          assert.equal(
            await p
              .getByText("Get my free claim audit", { exact: true })
              .count(),
            ["/", "/contractors/", "/contact/"].includes(path) ? 1 : 0,
            path,
          );
          assert.equal(
            await p.locator(".brand-strip").count(),
            path === "/" ? 1 : 0,
          );
          if (path === "/") {
            const track = p.locator(".brand-track");
            assert.equal(
              await track.evaluate((el) => getComputedStyle(el).animationName),
              "none",
            );
            await p.emulateMedia({ reducedMotion: "no-preference" });
            const button = p.locator(".brand-strip button");
            await button.click();
            assert.equal(
              await track.evaluate(
                (el) => getComputedStyle(el).animationPlayState,
              ),
              "paused",
            );
            await button.click();
            assert.equal(
              await track.evaluate((el) => getComputedStyle(el).animationName),
              "brand-loop",
            );
            await track.evaluate((el) =>
              Promise.all(
                [...el.querySelectorAll("img")].map((img) => img.decode()),
              ),
            );
            await p.emulateMedia({ reducedMotion: "reduce" });
          }
          titles.add(await p.title());
          await p.evaluate(() => document.fonts.ready);
          for (const width of [
            192, 246, 280, 320, 375, 768, 1024, 1241, 1361, 1440,
          ]) {
            await p.setViewportSize({ width, height: 800 });
            assert(
              await p.evaluate(
                () =>
                  document.documentElement.scrollWidth <= innerWidth &&
                  [
                    ...document.querySelectorAll(".review-card, .view-all"),
                  ].every((el) => {
                    const box = el.getBoundingClientRect();
                    const parent = el.parentElement.getBoundingClientRect();
                    return (
                      box.left >= parent.left - 1 &&
                      box.right <= parent.right + 1
                    );
                  }),
              ),
              url + " at " + width,
            );
          }
        }
        assert.equal(titles.size, 10);
        await p.setViewportSize({ width: 375, height: 800 });
        await p.locator(".menu-button").click();
        await p.locator('nav a[href="/homeowners/"]').click();
        await p.waitForSelector("#homeowners");
        assert.equal(new URL(p.url()).pathname, "/homeowners/");
        assert.deepEqual(errors, []);
      }
      await p.close();
    } finally {
      await server.close();
    }
  }
} finally {
  await browser.close();
}
