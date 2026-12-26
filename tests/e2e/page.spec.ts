import { expect, test, type Page } from "@playwright/test";
import { open, toChapter, toSection, watchErrors } from "./helpers";

test("menu opens, traps focus, closes and navigates", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phones only");
  await open(page);
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole("dialog");
  await expect(menu.getByRole("link", { name: "Lookbook" })).toBeVisible();
  for (let i = 0; i < 12; i++) await page.keyboard.press("Tab");
  expect(await menu.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await page.getByRole("button", { name: "Open menu" }).click();
  await menu.getByRole("link", { name: "Visit" }).click();
  await expect(menu).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /D-30, Bhatia Chowk/ })).toBeInViewport();
});

test("header: hides on the way down, returns on the way up, stays for the Tab key", async ({ page }) => {
  await open(page);
  const header = page.getByRole("banner"), book = header.getByRole("link", { name: "Book", exact: true });
  const by = (px: number) => page.evaluate((px) => scrollBy({ top: px, behavior: "instant" }), px);
  await expect(header).toBeInViewport({ ratio: 1 });
  await by(900);
  await expect(header).not.toBeInViewport();
  await by(-3);
  await expect(header).toHaveAttribute("data-hidden", "true");
  await by(-60);
  await expect(header).toBeInViewport({ ratio: 1 });
  await by(400);
  await expect(header).not.toBeInViewport();
  await page.keyboard.press("Tab");
  await book.focus();
  await expect(header).toBeInViewport({ ratio: 1 });
  await book.blur();
  await expect(header).not.toBeInViewport();
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect(header).toBeInViewport({ ratio: 1 });
});

test("lookbook: filters, viewer, keys and asking", async ({ page }) => {
  await open(page);
  await toSection(page, "looks");
  const looks = page.locator("#looks"), cards = looks.getByRole("listitem");
  await expect(cards).toHaveCount(12);
  for (const [name, count] of [["Men", 5], ["Colour", 4], ["Occasion", 3], ["Women", 7]] as const) {
    await looks.getByRole("button", { name, exact: true }).click();
    await expect(cards).toHaveCount(count);
  }
  await looks.getByRole("button", { name: "Men", exact: true }).click();
  const first = cards.first().getByRole("button");
  await first.click();
  const viewer = page.getByTestId("viewer");
  await expect(viewer.getByRole("heading", { name: "Textured crop, mid fade" })).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(viewer.getByRole("heading", { name: "Groom, swept back" })).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);
  await expect(first).toBeFocused();
  await first.click();
  await viewer.getByRole("link", { name: "Ask for this look" }).click();
  await expect(page.getByTestId("booking-sheet").getByTestId("booking-message")).toContainText("Look: Textured crop, mid fade");
});

test("lookbook on phones: scrolling moves the cards sideways, then the page goes on, and back", async ({ page, isMobile }) => {
  await open(page);
  await toSection(page, "looks");
  const rail = page.locator("#looks ul"), cards = page.locator("#looks li"), panel = page.locator(".pin-panel");
  const left = () => rail.evaluate((el) => Math.round(el.scrollLeft)), top = () => panel.evaluate((el) => Math.round(el.getBoundingClientRect().top));
  const swipe = async (xDistance: number, yDistance: number) => {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Input.synthesizeScrollGesture", { x: 195, y: 420, xDistance, yDistance, gestureSourceType: "touch", speed: 2400, preventFling: true });
  };
  if (!isMobile) {
    await page.mouse.wheel(0, 500);
    await page.waitForTimeout(300);
    expect(await left()).toBe(0);
    return;
  }
  await swipe(0, -700);
  expect(await top()).toBe(64);
  const some = await left();
  expect(some).toBeGreaterThan(200);

  // A sideways swipe moves the page by the same amount, so the two stay in step.
  const y = await page.evaluate(() => scrollY);
  await swipe(-200, 0);
  await expect.poll(left).toBeGreaterThan(some + 120);
  const moved = (await left()) - some;
  await expect.poll(async () => Math.abs((await page.evaluate(() => scrollY)) - y - moved)).toBeLessThan(25);
  expect(await top()).toBe(64);

  // Keep swiping down: the last card is fully in view before the panel lets go.
  const end = await rail.evaluate((el) => el.scrollWidth - el.clientWidth);
  for (let i = 0; i < 12 && (await left()) < end - 1; i++) await swipe(0, -400);
  expect(await left()).toBeGreaterThanOrEqual(end - 1);
  await expect(cards.last()).toBeInViewport({ ratio: 0.5 });
  await swipe(0, -400);
  expect(await top()).toBeLessThan(0);

  // And the same on the way back up.
  for (let i = 0; i < 14 && (await left()) > 0; i++) await swipe(0, 400);
  await expect.poll(left).toBe(0);

  // A filter chosen half way through starts again from its first card.
  await swipe(0, -900);
  await page.locator("#looks").getByRole("button", { name: "Men", exact: true }).click();
  await expect.poll(left).toBe(0);
  await expect(cards.first()).toBeInViewport({ ratio: 0.85 });
});

test("lookbook on a phone held sideways: every swipe over the photos moves the page", async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.setViewportSize({ width: 844, height: 390 });
  await open(page);
  await page.locator("#looks ul").evaluate((el) => scrollTo({ top: el.getBoundingClientRect().top + scrollY - 80, behavior: "instant" }));
  const cdp = await page.context().newCDPSession(page), y = () => page.evaluate(() => scrollY);
  for (const yDistance of [-120, 120]) {
    const before = await y();
    await cdp.send("Input.synthesizeScrollGesture", { x: 420, y: 200, yDistance, gestureSourceType: "touch", speed: 1600, preventFling: true });
    expect(Math.abs((await y()) - before)).toBeGreaterThan(60);
  }
});

test("children: one card, no photos, and it goes into the request", async ({ page }) => {
  await open(page);
  await expect(page.locator("#services").getByRole("heading", { name: "Children’s haircut" })).toBeVisible();
  const looks = page.locator("#looks");
  await looks.getByRole("button", { name: "Children", exact: true }).click();
  await expect(looks.getByRole("listitem")).toHaveCount(1);
  await expect(looks.locator("li img")).toHaveCount(0);
  await looks.getByRole("link", { name: "Ask about a child’s haircut" }).click();
  await expect(page.getByTestId("booking-sheet").getByTestId("booking-message")).toContainText("Service: Children’s haircut");
});

test("lookbook: swiping changes the photo", async ({ page, isMobile }) => {
  test.skip(!isMobile, "touch only");
  await open(page);
  await toSection(page, "looks");
  await page.locator("#looks li button").first().click();
  const viewer = page.getByTestId("viewer");
  await expect(viewer.getByRole("heading", { name: "Low bun with gajra" })).toBeVisible();
  const cdp = await page.context().newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", x?: number) =>
    cdp.send("Input.dispatchTouchEvent", { type, touchPoints: x === undefined ? [] : [{ x, y: 400 }] });
  await touch("touchStart", 300);
  await touch("touchMove", 200);
  await touch("touchMove", 120);
  await touch("touchEnd");
  await expect(viewer.getByRole("heading", { name: "Textured crop, mid fade" })).toBeVisible();
});

test("services: hover changes the photo on desktop, tap expands on phones", async ({ page, isMobile }) => {
  await open(page);
  await toSection(page, "services");
  const services = page.locator("#services");
  if (isMobile) {
    const row = services.getByRole("button", { name: "Wedding and occasion" });
    await expect(row).toHaveAttribute("aria-expanded", "false");
    await row.click();
    await expect(services.getByRole("link", { name: "Ask the price of wedding and occasion" })).toBeVisible();
  } else {
    await services.getByRole("heading", { name: "Hair colour" }).hover();
    await expect(services.locator('img[data-visible="true"]')).toHaveAttribute("src", /service-colour/);
  }
});

test("phone, directions, reviews and Instagram links", async ({ page }) => {
  await open(page);
  const visit = page.locator("#visit");
  await expect(visit.getByRole("link", { name: "+91 98113 32955" })).toHaveAttribute("href", "tel:+919811332955");
  await expect(visit.getByRole("link", { name: "+91 98732 16878" })).toHaveAttribute("href", "tel:+919873216878");
  await expect(visit.getByRole("link", { name: "Get directions" })).toHaveAttribute("href", /google\.com\/maps.*Kamla\+Nagar/);
  await expect(visit.getByRole("link", { name: "Instagram" })).toHaveAttribute("href", /instagram\.com\/hair_point_kamla_nagar/);
  await expect(page.getByRole("link", { name: "Read the Google reviews" })).toHaveAttribute("href", /google\.com/);
});

test("the last screen: address, questions and the concept note together, one question open at a time", async ({ page, isMobile }) => {
  await open(page);
  const visit = page.locator("#visit");
  await visit.getByText("How much will it cost?").click();
  await expect(visit.getByText(/ask for the price before you start/)).toBeVisible();
  await expect(visit.getByText(/It is a request until the salon replies/)).toBeHidden();
  await expect(visit.getByText(/^Design concept for HP Hair Point/)).toBeVisible();
  await expect(page.getByRole("contentinfo")).toHaveCount(0);
  if (isMobile) return;
  for (const [width, height] of [[1366, 768], [1440, 900], [1920, 1080]] as const) {
    await page.setViewportSize({ width, height });
    // From the top of the section to the end of the page.
    expect(await visit.evaluate((el) => document.documentElement.scrollHeight - el.getBoundingClientRect().top - scrollY)).toBeLessThanOrEqual(height + 1);
  }
});

test("the phone bar stays out of the way", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phones only");
  await open(page);
  const bar = page.getByTestId("action-bar");
  await expect(bar).toBeHidden();
  await toChapter(page, 3);
  await expect(bar).toBeHidden();
  await toSection(page, "services");
  await expect(bar).toBeVisible();
  await toSection(page, "studio");
  await expect(bar).toBeHidden();
  await toSection(page, "looks");
  await expect(bar).toBeVisible();
  await page.locator("#looks li button").first().click();
  await expect(bar).toBeHidden();
  await page.keyboard.press("Escape");
  await toSection(page, "book");
  await expect(bar).toBeHidden();
});

const popup = (page: Page) => page.getByRole("dialog", { name: "Who is the haircut for?" });

test("popup: Men and Women change the whole page, the header changes it back, a refresh remembers it", async ({ page }) => {
  const errors = watchErrors(page), stagePhotos = page.locator("#stage .layer img"), services = page.locator("#services"), styles = page.getByRole("group", { name: "Style" }), cards = page.locator("#looks li");
  await open(page, "/", "Men");
  await expect(stagePhotos.first()).toHaveAttribute("src", /story-natural-black/);
  await expect(page.locator("#story [data-chapter]")).toHaveCount(4);
  await expect(services.getByRole("heading", { level: 2 })).toHaveText("Cuts, fades and a clean beard");
  await expect(styles.getByRole("button")).toHaveText(["Crop and fade", "Wavy flow", "Classic", "Side part", "Quiff", "Swept back", "Slick undercut", "Tousled waves"]);
  await expect(page.getByTestId("try-on")).toHaveAttribute("data-look", "crop-chestnut");
  await expect(cards).toHaveCount(5);
  // The story still works after it was swapped.
  await toChapter(page, 3);
  await expect(page.locator("#stage")).toHaveAttribute("data-shown", "3");
  await expect(stagePhotos.nth(3)).toHaveAttribute("src", /story-slick-chestnut/);

  // The header comes back on the way up.
  await page.evaluate(() => scrollBy({ top: -60, behavior: "instant" }));
  await page.getByRole("banner").getByRole("button", { name: /^Showing: Men/ }).click();
  await popup(page).getByRole("button", { name: "Women", exact: true }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(page.locator("#story [data-chapter]")).toHaveCount(5);
  await expect(styles.getByRole("button")).toHaveText(["Long and sleek", "Blunt lob", "Soft waves", "Bun and gajra"]);
  await expect(cards).toHaveCount(7);
  await expect(services.getByText("Fade and beard")).toHaveCount(0);

  await toSection(page, "visit");
  await page.reload();
  await expect(page.locator("#story [data-chapter]")).toHaveCount(5);
  await expect(popup(page)).toBeHidden();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await page.getByRole("banner").getByRole("button", { name: /^Showing: Women/ }).click();
  await popup(page).getByRole("button", { name: "Unisex (show both)" }).click();
  await expect(page.locator("#story [data-chapter]")).toHaveCount(6);
  await expect(cards).toHaveCount(12);
  expect(errors).toEqual([]);
});

for (const [width, height] of [[320, 568], [844, 390]] as const)
  test(`popup: every choice fits at ${width}x${height}`, async ({ page, isMobile }) => {
    test.skip(isMobile, "sizes are set here");
    await page.setViewportSize({ width, height });
    await page.goto("/");
    for (const name of ["Women", "Men", "Unisex (show both)", "Skip"]) await expect(popup(page).getByRole("button", { name, exact: true })).toBeInViewport({ ratio: 1 });
  });

test("popup: closes with Escape or a click outside, not with a click inside", async ({ page }) => {
  await page.goto("/");
  await popup(page).getByText("Tap Women or Men").click();
  await expect(popup(page)).toBeVisible();
  await page.mouse.click(8, 300);
  await expect(popup(page)).toBeHidden();
  const button = page.getByRole("banner").getByRole("button", { name: /^Showing: Unisex/ });
  await button.click();
  await expect(popup(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(popup(page)).toBeHidden();
  await expect(button).toBeFocused();
  // Closing it without an answer counts too.
  await page.reload();
  await expect(page.locator("dialog.audience")).toHaveAttribute("data-answered", "true");
  await expect(popup(page)).toBeHidden();
});

test("only the photos near the visitor are loaded", async ({ page }) => {
  const photos: string[] = [];
  page.on("request", (r) => r.resourceType() === "image" && photos.push(decodeURIComponent(r.url())));
  await open(page);
  await page.waitForLoadState("networkidle");
  // Two story photos, plus the man in the popup. Nothing from further down.
  expect(new Set(photos.map((u) => /story-[a-z-]+/.exec(u)?.[0]).filter(Boolean)).size).toBeLessThanOrEqual(3);
  expect(photos.filter((u) => /studio-|look-|service-|craft/.test(u))).toEqual([]);
  await toChapter(page, 1);
  await expect.poll(() => photos.some((u) => u.includes("story-lob-copper"))).toBe(true);
});

test("demo pages are kept out of search and claim nothing unconfirmed", async ({ page }) => {
  for (const path of ["/", "/book", "/privacy"]) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  }
  await open(page);
  const data = await page.locator('script[type="application/ld+json"]').textContent();
  expect(JSON.parse(data!)["@type"]).toBe("HairSalon");
  expect(data).not.toMatch(/rating|openingHours/i);
  await expect(page.locator("#stylists")).toHaveCount(0);
});

test("unknown pages get the designed 404", async ({ page }) => {
  const response = await page.goto("/nope");
  expect(response!.status()).toBe(404);
  await page.getByRole("link", { name: "Go to the home page" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Good hair has an address.");
});

test("coming back from another page restarts the story", async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await page.goto("/privacy");
  await page.getByRole("link", { name: "Hair Point", exact: true }).click();
  await expect(page.locator("dialog.audience")).toHaveAttribute("data-answered", "true");
  await expect(popup(page)).toBeHidden();
  await toChapter(page, 2);
  await expect(page.locator('[data-chapter="2"] > div')).toHaveCSS("opacity", "1");
  expect(errors).toEqual([]);
});

const sizes = [[320, 568], [360, 740], [390, 844], [412, 915], [430, 932], [768, 1024], [820, 1180], [1024, 768], [1366, 768], [1440, 900], [1920, 1080], [844, 390]] as const;
for (const [width, height] of sizes)
  test(`no sideways scroll at ${width}x${height}`, async ({ page, isMobile }) => {
    test.skip(isMobile, "sizes are set here");
    await page.setViewportSize({ width, height });
    for (const path of ["/", "/book"]) {
      if (path === "/") await open(page);
      else await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      // The nav is fixed, so anything pushed out of it does not count as sideways scroll.
      const right = await page.locator("header nav").evaluate((nav) => Math.max(...[...nav.children].map((el) => el.getBoundingClientRect().right)));
      expect(right).toBeLessThanOrEqual(width);
    }
  });
