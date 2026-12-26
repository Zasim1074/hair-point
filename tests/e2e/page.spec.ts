import { expect, test } from "@playwright/test";
import { toChapter, toSection, watchErrors } from "./helpers";

test("menu opens, traps focus, closes and navigates", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phones only");
  await page.goto("/");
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

test("lookbook: filters, viewer, keys and asking", async ({ page }) => {
  await page.goto("/");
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
  await page.goto("/");
  await toSection(page, "looks");
  const rail = page.locator("#looks ul"), cards = page.locator("#looks li"), panel = page.locator(".pin-panel");
  const left = () => rail.evaluate((el) => Math.round(el.scrollLeft)), top = () => panel.evaluate((el) => Math.round(el.getBoundingClientRect().top));
  const swipe = async (xDistance: number, yDistance: number) => {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Input.synthesizeScrollGesture", { x: 195, y: 420, xDistance, yDistance, gestureSourceType: "touch", speed: 2400 });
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

  // The last card is fully in view before the panel lets go.
  await page.evaluate(() => {
    const pin = document.querySelector(".pin")!;
    scrollTo({ top: pin.getBoundingClientRect().bottom + scrollY - innerHeight, behavior: "instant" });
  });
  await expect(cards.last()).toBeInViewport({ ratio: 0.85 });
  await swipe(0, -300);
  expect(await top()).toBeLessThan(0);

  // And the same on the way back up.
  await swipe(0, 700);
  expect(await top()).toBe(64);
  await toSection(page, "looks");
  await expect.poll(left).toBe(0);

  // A filter chosen half way through starts again from its first card.
  await swipe(0, -900);
  await page.locator("#looks").getByRole("button", { name: "Men", exact: true }).click();
  await expect.poll(left).toBe(0);
  await expect(cards.first()).toBeInViewport({ ratio: 0.85 });
});

test("children: one card, no photos, and it goes into the request", async ({ page }) => {
  await page.goto("/");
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
  await page.goto("/");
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
  await page.goto("/");
  await toSection(page, "services");
  const services = page.locator("#services");
  if (isMobile) {
    const row = services.getByRole("button", { name: "Bridal and occasion" });
    await expect(row).toHaveAttribute("aria-expanded", "false");
    await row.click();
    await expect(services.getByRole("link", { name: "Ask the price of bridal and occasion" })).toBeVisible();
  } else {
    await services.getByRole("link", { name: "Ask the price of hair colour" }).focus();
    await expect(services.locator('img[data-visible="true"]')).toHaveAttribute("src", /service-colour/);
  }
});

test("phone, directions, reviews and Instagram links", async ({ page }) => {
  await page.goto("/");
  const visit = page.locator("#visit");
  await expect(visit.getByRole("link", { name: "+91 98113 32955" })).toHaveAttribute("href", "tel:+919811332955");
  await expect(visit.getByRole("link", { name: "+91 98732 16878" })).toHaveAttribute("href", "tel:+919873216878");
  await expect(visit.getByRole("link", { name: "Get directions" })).toHaveAttribute("href", /google\.com\/maps.*Kamla\+Nagar/);
  await expect(visit.getByRole("link", { name: "Instagram" })).toHaveAttribute("href", /instagram\.com\/hair_point_kamla_nagar/);
  await expect(page.getByRole("link", { name: "Read the Google reviews" })).toHaveAttribute("href", /google\.com/);
});

test("the phone bar stays out of the way", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phones only");
  await page.goto("/");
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

test("demo pages are kept out of search and claim nothing unconfirmed", async ({ page }) => {
  for (const path of ["/", "/book", "/privacy"]) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  }
  await page.goto("/");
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
  await page.goto("/");
  await page.goto("/privacy");
  await page.getByRole("link", { name: "Hair Point", exact: true }).click();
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
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      // The nav is fixed, so anything pushed out of it does not count as sideways scroll.
      const right = await page.locator("header nav").evaluate((nav) => Math.max(...[...nav.children].map((el) => el.getBoundingClientRect().right)));
      expect(right).toBeLessThanOrEqual(width);
    }
  });
