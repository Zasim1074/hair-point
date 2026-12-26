import { expect, type Page } from "@playwright/test";

export const live = (page: Page) => expect(page.locator("#stage")).toHaveAttribute("data-mode", "live", { timeout: 20_000 });
export const allStyles = (page: Page) => expect(page.locator("#stage")).toHaveAttribute("data-ready", "all", { timeout: 25_000 });

/** Scrolls so that a chapter has just taken over the screen. */
export const toChapter = (page: Page, i: number) =>
  page.evaluate((i) => {
    const a = document.querySelector(`[data-chapter="${i}"]`)!;
    scrollTo({ top: a.getBoundingClientRect().top + scrollY + 4, behavior: "instant" });
  }, i);
export const toSection = (page: Page, id: string) => page.evaluate((id) => document.getElementById(id)!.scrollIntoView({ behavior: "instant" }), id);

export const backdrop = (page: Page) => page.locator("#stage").evaluate((el) => getComputedStyle(el).backgroundColor);
export const rgb = (hex: string) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(", ")})`;

/** Collects anything a visitor's console would complain about. */
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  return errors;
}

/** Counts WebGL draw calls, to prove when the stage is and is not rendering. */
export const countDraws = (page: Page) =>
  page.addInitScript(() => {
    const w = window as unknown as { draws: number }, proto = WebGL2RenderingContext.prototype, draw = proto.drawElementsInstanced;
    w.draws = 0;
    proto.drawElementsInstanced = function (...a) {
      w.draws++;
      return draw.apply(this, a);
    };
  });
export async function drawsDuring(page: Page, ms: number) {
  const read = () => page.evaluate(() => (window as unknown as { draws: number }).draws);
  const before = await read();
  await page.waitForTimeout(ms);
  return (await read()) - before;
}
