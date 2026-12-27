import { expect, test, type Page } from "@playwright/test";
import { open, toChapter, toSection, watchErrors } from "./helpers";

const chapters = [
  ["Good hair has an address.", "story-long-black"],
  ["It starts with one clean line.", "story-lob-black"],
  ["Then colour that catches the sun.", "story-lob-copper"],
  ["Waves for the fest and the farewell.", "story-waves-chocolate"],
  ["A crop with a proper fade.", "story-crop-black"],
  ["Shaadi season, sorted.", "story-bun-black"],
] as const;

const stage = (page: Page) => page.locator("#stage");
/** How far the light has crossed for a chapter, 0 to 1. */
const light = (page: Page, i: number) => stage(page).locator(".sweep").nth(i - 1).evaluate((el) => Number(el.style.getPropertyValue("--at")));
const photo = (page: Page) => page.getByTestId("try-on");

test("story: every chapter shows its own text and photo", async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  for (const [i, [title, image]] of chapters.entries()) {
    await toChapter(page, i);
    const text = page.locator(`[data-chapter="${i}"] > div`), img = stage(page).locator(".layer img").nth(i);
    await expect(text).toHaveCSS("opacity", "1");
    await expect(text.getByRole("heading", { name: title })).toBeInViewport();
    await expect(stage(page)).toHaveAttribute("data-shown", String(i));
    await expect(img).toHaveAttribute("src", new RegExp(image));
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(300);
    // The light has crossed completely, so only this photo is showing.
    if (i) expect(await light(page, i)).toBe(1);
    if (i < 5) expect(await light(page, i + 1)).toBeLessThan(0.05);
    if (i) await expect(stage(page).locator(".layer").nth(i - 1)).toHaveCSS("visibility", "hidden");
    await expect(img).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("story: the text leaves to the left below desktop size, and upwards on desktop", async ({ page, isMobile }) => {
  await open(page);
  const text = page.locator('[data-chapter="0"] > div'), place = () => text.evaluate((el) => (({ left, top }) => ({ left: Math.round(left), top: Math.round(top) }))(el.getBoundingClientRect()));
  await expect(page.locator('[data-chapter="1"] > div')).toHaveCSS("opacity", "0");
  // A fifth of the way into the second chapter.
  await page.evaluate(() => scrollTo({ top: document.querySelector('[data-chapter="1"]')!.getBoundingClientRect().top + scrollY - innerHeight * 0.8, behavior: "instant" }));
  if (isMobile) {
    await expect.poll(async () => (await place()).left).toBeLessThan(-100);
    expect((await place()).top).toBe(0);
  } else {
    await expect.poll(async () => (await place()).top).toBeLessThan(-100);
    expect((await place()).left).toBe(0);
  }
  // Tabbing back to a button that has left brings its chapter back.
  await toChapter(page, 2);
  await page.locator("#story").getByRole("link", { name: "See services" }).focus();
  await expect.poll(place).toEqual({ left: 0, top: 0 });
});

test("the first screen is complete without JavaScript", async ({ browser, baseURL }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false, baseURL })).newPage();
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const first = stage(page).locator(".layer img");
  await expect(first).toHaveCount(1);
  expect(await first.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(300);
  await expect(page.locator("#story").getByRole("link", { name: "Book a chair" })).toHaveAttribute("href", "/book");
});

test("studio: every style and colour has its own photo", async ({ page, request }) => {
  await open(page);
  await toSection(page, "studio");
  const studio = page.locator("#studio");
  for (const [button, id] of [["Crop and fade", "crop-chestnut"], ["Ash brown", "crop-ash"], ["Bun and gajra", "bun-burgundy"], ["Dusky", "bun-burgundy"], ["Natural black", "bun-black"]] as const) {
    await studio.getByRole("button", { name: button }).click();
    await expect(studio.getByRole("button", { name: button })).toHaveAttribute("aria-pressed", "true");
    await expect(photo(page)).toHaveAttribute("data-look", id);
  }
  await expect(studio.getByRole("link", { name: "Ask for this look" })).toHaveAttribute("href", /look=bun-black/);
  for (const [styles, shades] of [
    ["long lob waves bun", "black chocolate mahogany burgundy copper honey ash"],
    ["crop side slick tousled quiff flow classic undercut", "black espresso chestnut ash burgundy"],
  ] as const)
    for (const style of styles.split(" "))
      for (const shade of shades.split(" ")) for (const skin of ["", "-fair", "-dusky"]) expect((await request.head(`/images/models/studio-${style}-${shade}${skin}.webp`)).status()).toBe(200);
});

test("studio: colours follow the skin tone and the gender", async ({ page }) => {
  const studio = page.locator("#studio"), offered = () => studio.getByRole("group", { name: "Colour" }).getByRole("button").evaluateAll((all) => all.map((b) => b.getAttribute("aria-label")));
  const pick = (name: string) => studio.getByRole("button", { name, exact: true }).click();
  await open(page, "/", "Women");
  await toSection(page, "studio");
  expect(await offered()).toEqual(["Burgundy", "Mahogany", "Chocolate", "Honey"]);
  await expect(studio.getByText("Suits wheatish skin.")).toBeVisible();
  await pick("Fair");
  expect(await offered()).toEqual(["Honey", "Copper", "Ash brown", "Chocolate"]);
  await expect(photo(page)).toHaveAttribute("data-look", "waves-honey");
  // The model has the chosen skin tone too.
  await expect(photo(page)).toHaveAttribute("data-photo", "waves-honey-fair");
  await pick("Dusky");
  await expect(photo(page)).toHaveAttribute("data-photo", /-dusky$/);
  await expect(photo(page).getByRole("img", { name: /^The model/ })).toHaveAttribute("src", /-dusky\.webp/);
  await pick("All");
  await expect(photo(page)).toHaveAttribute("data-photo", /^waves-[a-z]+$/);
  expect(await offered()).toHaveLength(7);
  await expect(studio.getByText(/^Suits/)).toHaveCount(0);

  await page.evaluate(() => localStorage.clear());
  await open(page, "/", "Men");
  await toSection(page, "studio");
  expect(await offered()).toEqual(["Chestnut", "Espresso", "Ash brown"]);
  await pick("Dusky");
  expect(await offered()).toEqual(["Espresso", "Natural black", "Chestnut"]);
  await expect(photo(page)).toHaveAttribute("data-look", "crop-chestnut");
});

test("studio: tapping quickly ends on the last look", async ({ page }) => {
  await open(page);
  await toSection(page, "studio");
  for (const name of ["Mahogany", "Honey", "Burgundy", "Chocolate"]) await page.locator("#studio").getByRole("button", { name }).click();
  await expect(photo(page)).toHaveAttribute("data-look", "waves-chocolate");
  await expect(photo(page).getByRole("img", { name: "Soft waves, chocolate" })).toBeVisible();
});

test("studio: the tools work on a new cut, not on a new colour, and then leave", async ({ page, request }) => {
  // The file itself, because the image cache keeps a deleted picture alive.
  for (const tool of ["scissors", "comb", "clipper"]) expect((await request.head(`/images/cutouts/cutout-${tool}.webp`)).status()).toBe(200);
  await open(page);
  await toSection(page, "studio");
  const tools = page.locator("[data-tools]"), pick = (name: string) => page.locator("#studio").getByRole("button", { name }).click();
  await pick("Mahogany");
  await expect(photo(page)).toHaveAttribute("data-look", "waves-mahogany");
  await expect(tools).toHaveAttribute("data-tools", "idle");
  await pick("Blunt lob");
  await expect(tools).toHaveAttribute("data-tools", "work");
  // The old cut stays up while they work.
  await expect(photo(page)).toHaveAttribute("data-look", "waves-mahogany");
  await expect(photo(page)).toHaveAttribute("data-look", "lob-mahogany");
  await expect(tools).toHaveAttribute("data-tools", "idle");
  await expect(tools).toBeHidden();
  // From the woman to the man and back is not a haircut: the tools never come.
  await tools.evaluate((el) => new MutationObserver(() => (el.dataset.came = "yes")).observe(el, { attributeFilter: ["data-tools"] }));
  for (const [name, look] of [["Crop and fade", /^crop-/], ["Soft waves", /^waves-/]] as const) {
    await pick(name);
    await expect(photo(page)).toHaveAttribute("data-look", look);
  }
  await expect(tools).not.toHaveAttribute("data-came");
});

test("studio: a drag or the arrow keys compare with the hair before, and the line shows only then", async ({ page }) => {
  await open(page);
  await toSection(page, "studio");
  const light = page.getByRole("slider", { name: "Compare with the hair before" }), box = (await light.boundingBox())!, y = box.y + box.height / 2;
  const line = photo(page).locator(".sweep");
  await expect(line).toHaveCount(0);
  await page.mouse.move(box.x + box.width * 0.2, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.6, y, { steps: 6 });
  await expect(line).toHaveCount(1);
  const value = Number(await light.inputValue());
  expect(value).toBeGreaterThan(50);
  expect(value).toBeLessThan(70);
  await page.mouse.up();
  await expect(light).toHaveValue("0");
  await expect(line).toHaveCount(0);
  await light.press("ArrowRight");
  await expect(light).toHaveValue("1");
});

test("a shared men's look opens as that look for a visitor who skips the popup", async ({ page }) => {
  await open(page, "/?look=side-burgundy");
  const studio = page.locator("#studio");
  await expect(studio.getByRole("button", { name: "Side part" })).toHaveAttribute("aria-pressed", "true");
  await expect(studio.getByRole("link", { name: "Ask for this look" })).toHaveAttribute("href", /look=side-burgundy/);
});

test("studio: the photo is never too short for the face", async ({ page, isMobile }) => {
  test.skip(isMobile, "sets its own sizes");
  await open(page);
  for (const [width, height] of [[390, 844], [622, 714], [768, 1024], [820, 1180], [1024, 768]] as const) {
    await page.setViewportSize({ width, height });
    const box = (await photo(page).boundingBox())!;
    expect(box.height / box.width, `${width}x${height}`).toBeGreaterThan(0.7);
  }
});

test("studio: a shared link restores the look", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await open(page, "/?look=lob-honey");
  const studio = page.locator("#studio");
  await expect(studio.getByRole("heading")).toBeInViewport();
  await expect(studio.getByRole("button", { name: "Blunt lob" })).toHaveAttribute("aria-pressed", "true");
  await expect(studio.getByRole("button", { name: "Honey" })).toHaveAttribute("aria-pressed", "true");
  await expect(photo(page)).toHaveAttribute("data-look", "lob-honey");
  await studio.getByRole("button", { name: "Soft waves" }).click();
  await studio.getByRole("button", { name: "Wheatish" }).click();
  await studio.getByRole("button", { name: "Burgundy" }).click();
  await studio.getByRole("button", { name: "Share this look" }).click();
  await expect(studio.getByRole("status")).toContainText("Link copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/\/\?look=waves-burgundy$/);
});

test("studio: a vertical swipe on the photo scrolls the page", async ({ page, isMobile }) => {
  test.skip(!isMobile, "touch only");
  await open(page);
  await toSection(page, "studio");
  const before = await page.evaluate(() => scrollY), cdp = await page.context().newCDPSession(page);
  await cdp.send("Input.synthesizeScrollGesture", { x: 195, y: 420, yDistance: -260, gestureSourceType: "touch", speed: 900 });
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(before + 150);
});

test("reduced motion: photos switch without the light crossing", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  await toChapter(page, 5);
  await expect(stage(page)).toHaveAttribute("data-shown", "5");
  await expect(stage(page).locator(".sweep").first()).toBeHidden();
  await page.evaluate(() => scrollBy({ top: -innerHeight * 0.45, behavior: "instant" }));
  await expect.poll(async () => [0, 1].includes(await light(page, 5))).toBe(true);
});
