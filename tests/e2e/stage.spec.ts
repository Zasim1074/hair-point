import { expect, test, type Page } from "@playwright/test";
import { allStyles, backdrop, countDraws, drawsDuring, live, rgb, toChapter, toSection, watchErrors } from "./helpers";

const chapters = [
  ["Good hair has an address.", "#454c4f"],
  ["It starts with one clean line.", "#454c4f"],
  ["Then colour that catches the sun.", "#23292b"],
  ["Waves for the fest and the farewell.", "#4d463c"],
  ["A crop with a proper fade.", "#48535a"],
  ["Shaadi season, sorted.", "#6b5c38"],
] as const;

test("story: every chapter shows its own text and backdrop", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await live(page);
  for (const [i, [title, color]] of chapters.entries()) {
    await toChapter(page, i);
    const text = page.locator(`[data-chapter="${i}"] > div`);
    await expect(text).toHaveCSS("opacity", "1");
    await expect(text.getByRole("heading", { name: title })).toBeInViewport();
    await expect.poll(() => backdrop(page)).toBe(rgb(color));
    if (i) await expect(page.locator(`[data-chapter="${i - 1}"] > div`)).toHaveCSS("opacity", "0");
  }
  expect(errors).toEqual([]);
});

test("the first frame is complete without JavaScript", async ({ browser, baseURL }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false, baseURL })).newPage();
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const poster = page.locator("#stage .poster");
  await expect(poster).toBeVisible();
  expect(await poster.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(500);
  await expect(page.locator("#story").getByRole("link", { name: "Book a chair" })).toHaveAttribute("href", "/book");
});

test("studio: looks change and the head turns, but never past profile", async ({ page }) => {
  await page.goto("/");
  await allStyles(page);
  await toSection(page, "studio");
  const studio = page.locator("#studio");
  await studio.getByRole("button", { name: "Crop and fade" }).click();
  await studio.getByRole("button", { name: "Copper" }).click();
  await expect(studio.getByRole("button", { name: "Crop and fade" })).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => backdrop(page)).toBe(rgb("#23292b"));
  const box = (await page.getByTestId("turntable").boundingBox())!, y = box.y + box.height * 0.45;
  await page.mouse.move(box.x + 20, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width - 20, y, { steps: 8 });
  await page.mouse.up();
  await expect(studio.getByRole("link", { name: "Ask for this look" })).toHaveAttribute("href", /look=crop-copper/);
});

test("studio: a shared link restores the look", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/?look=lob-honey");
  const studio = page.locator("#studio");
  await expect(studio.getByRole("heading")).toBeInViewport();
  await expect(studio.getByRole("button", { name: "Blunt lob" })).toHaveAttribute("aria-pressed", "true");
  await expect(studio.getByRole("button", { name: "Honey" })).toHaveAttribute("aria-pressed", "true");
  await studio.getByRole("button", { name: "Soft waves" }).click();
  await studio.getByRole("button", { name: "Burgundy" }).click();
  await studio.getByRole("button", { name: "Share this look" }).click();
  await expect(studio.getByRole("status")).toContainText("Link copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/\/\?look=waves-burgundy$/);
});

test("studio: a vertical swipe on the head scrolls the page", async ({ page, isMobile }) => {
  test.skip(!isMobile, "touch only");
  await page.goto("/");
  await live(page);
  await toSection(page, "studio");
  const before = await page.evaluate(() => scrollY), cdp = await page.context().newCDPSession(page);
  await cdp.send("Input.synthesizeScrollGesture", { x: 195, y: 420, yDistance: -260, gestureSourceType: "touch", speed: 900 });
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(before + 150);
});

test("rendering stops when the stage is off screen", async ({ page }) => {
  await countDraws(page);
  await page.goto("/");
  await allStyles(page);
  expect(await drawsDuring(page, 400)).toBeGreaterThan(5);
  await toSection(page, "visit");
  await page.waitForTimeout(300);
  expect(await drawsDuring(page, 500)).toBe(0);
});

test("reduced motion: no continuous rendering, chapters switch", async ({ page }) => {
  await countDraws(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await allStyles(page);
  await page.waitForTimeout(300);
  expect(await drawsDuring(page, 700)).toBe(0);
  await toChapter(page, 5);
  await expect.poll(() => backdrop(page)).toBe(rgb("#6b5c38"));
  await toSection(page, "studio");
  await page.locator("#studio").getByRole("button", { name: "Copper" }).click();
  await expect.poll(() => backdrop(page)).toBe(rgb("#23292b"));
});

test("no WebGL: stills tell the same story and the studio still works", async ({ page }) => {
  const errors = watchErrors(page);
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.startsWith("webgl") ? null : (original as (...a: unknown[]) => unknown).call(this, type, ...rest);
    } as typeof original;
  });
  await page.goto("/");
  await expect(page.locator("#stage")).toHaveAttribute("data-mode", "stills", { timeout: 15_000 });
  const still = page.locator("#stage .still");
  for (const [i, name] of [[0, "long-black"], [2, "lob-copper"], [4, "crop-black"], [5, "bun-black"]] as const) {
    await toChapter(page, i);
    await expect(still).toHaveAttribute("src", `/images/stills/${name}.webp`);
    await expect.poll(() => still.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(300);
  }
  await toSection(page, "studio");
  await page.locator("#studio").getByRole("button", { name: "Honey" }).click();
  await expect(still).toHaveAttribute("src", "/images/stills/waves-honey.webp");
  expect(errors).toEqual([]);
});

test("data saver: stills only, Three.js is never downloaded", async ({ page }) => {
  let downloaded = 0;
  page.on("response", async (r) => {
    if (r.url().endsWith(".js") && (await r.text().catch(() => "")).includes("WebGLRenderer")) downloaded++;
  });
  await page.addInitScript(() => Object.defineProperty(navigator, "connection", { value: { saveData: true } }));
  await page.goto("/");
  await expect(page.locator("#stage")).toHaveAttribute("data-mode", "stills");
  await page.waitForLoadState("networkidle");
  expect(downloaded).toBe(0);
});

test("a lost WebGL context recovers", async ({ page }) => {
  await page.goto("/");
  await allStyles(page);
  await page.locator("#stage canvas").evaluate((c: HTMLCanvasElement) => c.getContext("webgl2")!.getExtension("WEBGL_lose_context")!.loseContext());
  await expect(page.locator("#stage")).toHaveAttribute("data-mode", "stills");
  await live(page);
});

/** Replaces the browser's frame timing. `delay` receives the current canvas width. */
const frameTiming = (page: Page, delay: string) =>
  page.addInitScript(`window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), (${delay})(document.querySelector("#stage canvas")?.width ?? 0));`);
const canvasWidth = (page: Page) => page.locator("#stage canvas").evaluate((c: HTMLCanvasElement) => c.width);

test("detail drops on a slow device", async ({ page }) => {
  await frameTiming(page, "(w) => w / 20");
  await page.goto("/");
  await live(page);
  const start = await canvasWidth(page);
  await expect.poll(() => canvasWidth(page), { timeout: 20_000 }).toBeLessThan(start * 0.9);
});

test("detail is kept when the device only caps the frame rate", async ({ page }) => {
  await frameTiming(page, "() => 32");
  await page.goto("/");
  await live(page);
  const start = await canvasWidth(page);
  await expect.poll(() => canvasWidth(page), { timeout: 10_000 }).toBeLessThan(start);
  await expect.poll(() => canvasWidth(page), { timeout: 10_000 }).toBe(start);
  await page.waitForTimeout(2500);
  expect(await canvasWidth(page)).toBe(start);
});
