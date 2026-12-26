import { expect, type Page } from "@playwright/test";

/** Scrolls so that a chapter has just taken over the screen. */
export const toChapter = (page: Page, i: number) =>
  page.evaluate((i) => {
    const a = document.querySelector(`[data-chapter="${i}"]`)!;
    scrollTo({ top: a.getBoundingClientRect().top + scrollY + 4, behavior: "instant" });
  }, i);
export const toSection = (page: Page, id: string) => page.evaluate((id) => document.getElementById(id)!.scrollIntoView({ behavior: "instant" }), id);

/** Collects anything a visitor's console would complain about. */
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  return errors;
}

/** Opens the home page and skips the "Who is the haircut for?" popup, or answers it. */
export async function open(page: Page, path = "/", answer = "Skip") {
  await page.goto(path);
  const popup = page.getByRole("dialog", { name: "Who is the haircut for?" });
  await popup.getByRole("button", { name: answer, exact: true }).click();
  await expect(popup).toBeHidden();
}
