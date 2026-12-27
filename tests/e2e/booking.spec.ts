import { expect, test, type Page } from "@playwright/test";
import { open, toSection, watchErrors } from "./helpers";

// 26 December 2026, 2:10 PM in Delhi.
const NOW = new Date("2026-12-26T08:40:00Z");
const sheet = (page: Page) => page.getByTestId("booking-sheet");

test.beforeEach(({ page }) => page.clock.setFixedTime(NOW));

test("validation, message and demo mode", async ({ page, context, isMobile }) => {
  const errors = watchErrors(page), outside: string[] = [];
  page.on("request", (r) => !r.url().startsWith("http://localhost") && outside.push(r.url()));
  await open(page);
  await toSection(page, "services");
  await page.locator("#services").getByRole("link", { name: "Ask the price of haircut" }).click();
  const form = sheet(page), message = form.getByTestId("booking-message");
  await expect(form).toBeVisible();
  await expect(form.getByRole("radio", { name: "Haircut and styling" })).toBeChecked();

  await form.getByRole("button", { name: "Send on WhatsApp" }).click();
  await expect(form.getByText("Choose a time for your visit.")).toBeVisible();
  await expect(form.getByText("Enter a 10-digit Indian mobile number.")).toBeVisible();
  await expect(form.getByRole("radio", { name: "3 PM", exact: true })).toBeFocused();

  // It is ten past two, so two o'clock is gone today and back tomorrow.
  await expect(form.getByRole("radio", { name: "2 PM", exact: true })).toHaveCount(0);
  await form.getByRole("radio", { name: /Tomorrow/ }).check({ force: true });
  await form.getByRole("radio", { name: "2 PM", exact: true }).check({ force: true });
  await form.getByLabel("Which look? (optional)").selectOption({ label: "Copper lob" });
  await form.getByLabel("Your name").fill("Asha");
  await form.getByLabel("Mobile number").fill("12345");
  await form.getByRole("button", { name: "Send on WhatsApp" }).click();
  await expect(form.getByLabel("Mobile number")).toBeFocused();
  await form.getByLabel("Mobile number").fill("98765 43210");
  // Phones keep the two optional boxes behind a tap.
  if (isMobile) await form.getByRole("button", { name: "Add a stylist or a note (optional)" }).click();
  await expect(form.getByLabel("Preferred stylist (optional)")).toBeVisible();
  await form.getByLabel("Preferred stylist (optional)").fill("Ravi");
  await form.getByLabel(/Anything we should know/).fill("Bringing a photo");
  for (const line of ["Service: Haircut and styling", "Look: Copper lob", "Day: Sunday, 27 December", "Time: 2 PM", "Name: Asha", "Phone: 98765 43210", "Stylist: Ravi", "Note: Bringing a photo"])
    await expect(message).toContainText(line);

  await form.getByRole("button", { name: "Send on WhatsApp" }).click();
  await expect(form.getByRole("status")).toContainText("nothing was sent");
  // Laptops draw the message on an iPhone. Phones and tablets get plain text once it is written.
  await expect(form.getByRole("region", { name: "Message preview" })).toBeVisible({ visible: !isMobile });
  await expect(form.getByTestId("written-message")).toBeVisible({ visible: isMobile });
  await expect(form.getByTestId("written-message")).toContainText("Name: Asha");
  expect(context.pages()).toHaveLength(1);
  expect(page.url()).toMatch(/localhost:\d+\/$/);
  expect(outside).toEqual([]);
  expect(errors).toEqual([]);
});

test("days: one row, a week in view on wide screens, the picked day is never out of sight", async ({ page, isMobile }) => {
  await open(page);
  await toSection(page, "book");
  const group = page.locator("#book").getByRole("group", { name: "Which day?" }), days = group.locator("label"), last = days.last();
  await expect(days).toHaveCount(10);
  expect(new Set(await days.evaluateAll((all) => all.map((el) => Math.round(el.getBoundingClientRect().top)))).size).toBe(1);
  await expect(last).not.toBeInViewport();
  // Saturday 26 December to Monday 4 January: the green days are Monday to Wednesday.
  expect(await group.getByRole("radio", { name: /more free slots/ }).evaluateAll((all) => all.map((el) => (el as HTMLInputElement).value))).toEqual(["2026-12-28", "2026-12-29", "2026-12-30", "2027-01-04"]);
  if (!isMobile) {
    const inView = () => group.evaluate((el) => {
      const row = el.querySelector("label")!.parentElement!.getBoundingClientRect();
      return [...el.querySelectorAll("label")].filter((d) => d.getBoundingClientRect().left >= row.left && d.getBoundingClientRect().right <= row.right + 1).length;
    });
    expect(await inView()).toBe(7);
    await group.getByRole("button", { name: "Later dates" }).click();
    await expect(last).toBeInViewport({ ratio: 1 });
    await group.getByRole("button", { name: "This week" }).click();
    await expect(days.first()).toBeInViewport({ ratio: 1 });
  }
  await last.getByRole("radio").check({ force: true });
  await page.locator("#visit").getByRole("link", { name: "Book a chair" }).click();
  await expect(sheet(page).getByRole("group", { name: "Which day?" }).locator("label").last()).toBeInViewport({ ratio: 1 });
});

test("days: a day that passes while the page is open goes away, picked or not", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-26T16:00:00Z")); // 9:30 PM in Delhi
  await open(page);
  await toSection(page, "book");
  const form = page.locator("#book"), message = form.getByTestId("booking-message");
  await form.getByRole("radio", { name: "10 PM", exact: true }).check({ force: true });
  await expect(message).toContainText("Day: Saturday, 26 December");
  await page.clock.setFixedTime(new Date("2026-12-26T18:35:00Z")); // five past midnight
  await form.getByLabel("Your name").fill("Asha");
  await expect(form.getByRole("radio", { name: /26 Dec/ })).toHaveCount(0);
  await expect(form.getByRole("radio", { name: /Today\s*27 Dec/ })).toBeChecked();
  await expect(form.getByRole("radio", { name: "10 PM", exact: true })).not.toBeChecked();
  await expect(message).toContainText("Day: Sunday, 27 December");
});

test("closing the sheet keeps the draft and returns focus", async ({ page }) => {
  await open(page);
  await toSection(page, "visit");
  const opener = page.locator("#visit").getByRole("link", { name: "Book a chair" });
  await opener.click();
  await sheet(page).getByLabel("Your name").fill("Meera");
  await page.keyboard.press("Escape");
  await expect(sheet(page)).toHaveCount(0);
  await expect(opener).toBeFocused();
  await opener.click();
  await expect(sheet(page).getByLabel("Your name")).toHaveValue("Meera");
});

test("a time that passes while the form is open is refused", async ({ page }) => {
  await page.goto("/book");
  await page.getByRole("radio", { name: "3 PM", exact: true }).check({ force: true });
  await page.getByLabel("Your name").fill("Asha");
  await page.getByLabel("Mobile number").fill("9876543210");
  await page.clock.setFixedTime(new Date("2026-12-26T09:40:00Z")); // 3:10 PM
  await page.getByRole("button", { name: "Send on WhatsApp" }).click();
  await expect(page.getByRole("status")).toContainText("highlighted");
});

test("/book opens prefilled and survives a refresh", async ({ page }) => {
  await page.goto("/book?service=colour&look=waves-burgundy");
  await expect(page.getByRole("radio", { name: "Hair colour" })).toBeChecked();
  await expect(page.getByTestId("booking-message")).toContainText("Look: Soft waves, burgundy");
  await page.getByLabel("Your name").fill("Asha");
  await page.reload();
  await expect(page.getByLabel("Your name")).toHaveValue("Asha");
  await expect(page.getByRole("radio", { name: "Hair colour" })).toBeChecked();
});

test("Book on /book does not open a second form", async ({ page }) => {
  await page.goto("/book");
  await page.getByRole("banner").getByRole("link", { name: "Book", exact: true }).click();
  await page.waitForTimeout(500);
  await expect(sheet(page)).toHaveCount(0);
  await expect(page.getByLabel("Your name")).toHaveCount(1);
});

test("the studio look goes into the request", async ({ page }) => {
  await open(page, "/?look=bun-black");
  await page.locator("#studio").getByRole("link", { name: "Ask for this look" }).click();
  await expect(sheet(page).getByRole("radio", { name: "Wedding and occasion" })).toBeChecked();
  await expect(sheet(page).getByTestId("booking-message")).toContainText("Look: Bun and gajra, natural black");
});
