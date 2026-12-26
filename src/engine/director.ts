import type { StudioLook } from "@/content/studio";
import { clamp, mix, mixHex, smooth } from "./math";
import type { Frame, ShadeId, StyleId } from "./types";

/* Turns scroll progress and studio choices into frames. No Three.js and no DOM in here. */

interface Shot {
  rot: number;
  backdrop: string;
  rim: string;
  /** x, y, h for portrait and landscape screens. */
  tall: [number, number, number];
  wide: [number, number, number];
  /** Still used when there is no WebGL. */
  still: StudioLook;
}

export const shots: readonly [Shot, Shot, Shot, Shot, Shot, Shot] = [
  { rot: 0.38, backdrop: "#a3172a", rim: "#ffb3a6", tall: [0, -1.24, 5.9], wide: [1.4, -0.72, 4.7], still: { style: "long", shade: "black" } },
  { rot: 0.06, backdrop: "#a3172a", rim: "#ffb3a6", tall: [0, -1.05, 5.4], wide: [1.35, -0.52, 4.2], still: { style: "lob", shade: "black" } },
  { rot: -0.42, backdrop: "#0f4f43", rim: "#b9f0dc", tall: [0, -0.86, 4.9], wide: [1.4, -0.38, 3.8], still: { style: "lob", shade: "copper" } },
  { rot: -0.62, backdrop: "#57204f", rim: "#ffb9ea", tall: [0.05, -1.3, 6.0], wide: [1.4, -0.56, 4.3], still: { style: "waves", shade: "chocolate" } },
  { rot: -1.05, backdrop: "#3b6184", rim: "#c6e4ff", tall: [-0.12, -0.82, 5.1], wide: [1.25, -0.16, 3.6], still: { style: "crop", shade: "black" } },
  { rot: 0.52, backdrop: "#b8690c", rim: "#ffe0a0", tall: [-0.2, -0.98, 5.2], wide: [1.2, -0.24, 3.6], still: { style: "bun", shade: "black" } },
];

export const shotOf: Record<StyleId, number> = { long: 0, lob: 1, waves: 3, crop: 4, bun: 5 };

/** Framing of the pre-rendered stills in public/images/stills/, in world units. */
export const STILL = { y: -1.24, h: 5.9, w: 4.2 } as const;

const base: Frame = {
  from: "long", to: "long", mix: 0, shadeFrom: "black", shadeTo: "black", sweep: 0,
  cut: 0, fall: 0, snip: 0, scissors: 0, scissorScale: 1,
  wind: 1, time: 0, pointer: 0, rot: 0, x: 0, y: 0, h: 5, backdrop: "#a3172a", rim: "#ffffff",
};

/**
 * enter[i]: how far chapter i has scrolled into view. stay[i]: progress while it is pinned.
 * Chapter 0 is always fully entered.
 */
export function storyFrame(enter: readonly number[], stay: readonly number[], wide: boolean): Frame {
  const e = (i: number) => enter[i] ?? 0, st = (i: number) => stay[i] ?? 0, view = wide ? "wide" : "tall";
  let { rot, backdrop, rim } = shots[0], [x, y, h] = shots[0][view];
  shots.forEach((shot, i) => {
    const t = i ? smooth(0.08, 1, e(i)) : 0;
    if (!t) return;
    const [sx, sy, sh] = shot[view];
    x = mix(x, sx, t);
    y = mix(y, sy, t);
    h = mix(h, sh, t);
    rot = mix(rot, shot.rot, t);
    rim = mixHex(rim, shot.rim, t);
    backdrop = mixHex(backdrop, shot.backdrop, smooth(0.2, 0.8, e(i)));
  });
  const f: Frame = { ...base, x, y, h, rim, backdrop, rot: rot + st(5) * 0.25 };

  if (e(2) < 0.02) {
    // Chapter 1: the scissors cross from right to left and the lengths fall away.
    const s = st(1);
    if (s >= 0.995) return { ...f, from: "lob", to: "lob" };
    const cut = clamp(s / 0.68);
    return {
      ...f,
      cut,
      fall: smooth(0.62, 1, s),
      snip: cut * 7,
      scissorScale: wide ? 0.9 : 0.62,
      scissors: smooth(0.35, 0.98, e(1)) * (1 - smooth(0.7, 0.95, s)),
    };
  }
  if (e(3) < 0.02) return { ...f, from: "lob", to: "lob", shadeTo: "copper", sweep: smooth(0.45, 1, e(2)) * 0.4 + st(2) * 0.6 };
  if (e(4) < 0.02)
    return { ...f, from: "lob", to: "waves", mix: smooth(0.12, 0.95, e(3)), shadeFrom: "copper", shadeTo: "chocolate", sweep: smooth(0.2, 1, e(3)) };
  if (e(5) < 0.02)
    return { ...f, from: "waves", to: "crop", mix: smooth(0.1, 0.95, e(4)), shadeFrom: "chocolate", shadeTo: "black", sweep: smooth(0.05, 0.7, e(4)) };
  return { ...f, from: "crop", to: "bun", mix: smooth(0.12, 0.98, e(5)) };
}

/** Opacity of a chapter's text: in as it arrives, out before the next one covers it. */
export const chapterOpacity = (enter: readonly number[], i: number) =>
  (i ? smooth(0.5, 0.92, enter[i] ?? 0) : 1) * (i < shots.length - 1 ? 1 - smooth(0.12, 0.5, enter[i + 1] ?? 0) : 1);

/** Which chapter's still to show. */
export const activeShot = (enter: readonly number[]) => Math.max(0, enter.findLastIndex((v) => v > 0.5));

/** The studio head: eases between looks, spins with a little momentum and stops before profile. */
export function createStudioRig(initial: StudioLook, backdrops: Record<ShadeId, string>) {
  let style = initial.style, shade = initial.shade, styleBefore = style, shadeBefore = shade;
  let styleT = 1, shadeT = 1, turn = -0.7, speed = 0, held = false;
  let camera: [number, number, number] | undefined;
  const LIMIT = 1.3;

  return {
    setLook(next: StudioLook, instant = false) {
      if (next.style !== style) {
        styleBefore = style;
        style = next.style;
        styleT = instant ? 1 : 0;
      }
      if (next.shade !== shade) {
        shadeBefore = shade;
        shade = next.shade;
        shadeT = instant ? 1 : 0;
      }
    },
    look: (): StudioLook => ({ style, shade }),
    hold(on: boolean) {
      held = on;
    },
    turnBy(amount: number) {
      turn = clamp(turn + amount, -LIMIT, LIMIT);
      speed = held ? amount : 0;
    },
    /** True while something is still moving. */
    moving: () => styleT < 1 || shadeT < 1 || held || Math.abs(speed) > 0.0005,
    frame(dt: number, wide: boolean, instant: boolean): Frame {
      styleT = instant ? 1 : Math.min(1, styleT + dt / 1.6);
      shadeT = instant ? 1 : Math.min(1, shadeT + dt / 1.3);
      if (!held) {
        turn = clamp(turn + (instant ? 0 : speed), -LIMIT, LIMIT);
        speed = instant ? 0 : speed * Math.pow(0.94, dt * 60);
      }
      const [x, y, h] = shots[shotOf[style]]![wide ? "wide" : "tall"], zoom = wide ? 1.06 : 1.16;
      // On phones the crown sits just under the heading, whatever the zoom.
      const goal: [number, number, number] = [x, wide ? y : 1.06 - 0.255 * h * zoom, h * zoom];
      const ease = instant || !camera ? 1 : 1 - Math.exp(-dt * 3.5);
      camera = goal.map((v, i) => mix(camera?.[i] ?? v, v, ease)) as [number, number, number];
      return {
        ...base,
        from: styleBefore, to: style, mix: smooth(0, 1, styleT),
        shadeFrom: shadeBefore, shadeTo: shade, sweep: shadeT,
        rot: turn, x: camera[0], y: camera[1], h: camera[2],
        backdrop: mixHex(backdrops[shadeBefore], backdrops[shade], shadeT), rim: "#ffe3d6",
      };
    },
  };
}
export type StudioRig = ReturnType<typeof createStudioRig>;
