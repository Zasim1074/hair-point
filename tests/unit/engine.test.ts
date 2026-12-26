import { describe, expect, it } from "vitest";
import { parseStudioLook } from "@/content/studio";
import { createStudioRig } from "@/engine/director";
import { groom, makeRoots } from "@/engine/groom";
import { body } from "@/engine/sdf";
import { CUT_Y, MAX_TURN, POINTS, STYLE_IDS } from "@/engine/types";

const roots = makeRoots(400);
const heights = (data: Float32Array, point: number) =>
  roots.strands.map((_, s) => data[(s * POINTS + point) * 4 + 1]!);

describe("hair", () => {
  it.each(STYLE_IDS)("%s has finite points that stay out of the head", (style) => {
    const data = groom(style, roots);
    expect(data.every(Number.isFinite)).toBe(true);
    let buried = 0, total = 0;
    for (let s = 0; s < 400; s++)
      for (let i = 6; i < POINTS; i++, total++) {
        const k = (s * POINTS + i) * 4;
        if (body(data[k]!, data[k + 1]!, data[k + 2]!) < -0.03) buried++;
      }
    expect(buried / total).toBeLessThan(0.02);
  });
  it("cuts the lob on the line", () => {
    for (const y of heights(groom("lob", roots), POINTS - 1)) {
      expect(y).toBeGreaterThan(CUT_Y - 0.03);
    }
  });
  it("has no spikes above the crown", () => {
    const long = groom("long", roots);
    let top = -Infinity;
    for (let k = 1; k < long.length; k += 4) top = Math.max(top, long[k]!);
    expect(top).toBeLessThan(1.09);
  });
});

it("reads shared looks", () => {
  expect(parseStudioLook("waves-burgundy")).toEqual({ style: "waves", shade: "burgundy" });
  for (const bad of [null, "", "waves", "waves-pink", "a-b-c", "long-black-x"]) expect(parseStudioLook(bad)).toBeNull();
});

it("never turns the studio head past profile, even with pointer parallax", () => {
  const rig = createStudioRig({ style: "crop", shade: "black" }, { black: "#000000", chocolate: "#000000", burgundy: "#000000", copper: "#000000", honey: "#000000" });
  const parallax = 0.5 * 0.35;
  for (const by of [9, -18]) {
    rig.hold(true);
    rig.turnBy(by);
    rig.hold(false);
    for (let i = 0; i < 60; i++) expect(Math.abs(rig.frame(1 / 60, true, false).rot) + parallax).toBeLessThanOrEqual(MAX_TURN);
  }
  expect(MAX_TURN).toBeLessThan(Math.PI / 2);
});
