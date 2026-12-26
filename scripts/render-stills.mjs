/*
 * Renders the hero posters and the no-WebGL stills from the 3D engine.
 * Run `node scripts/render-stills.mjs` after changing anything in src/engine/ that affects the look.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { openLab } from "./engine-lab.mjs";

const out = new URL("../public/images/stills/", import.meta.url);
/** World units across every still. Must match STILL.w in src/engine/director.ts. */
const WIDTH = 4.2;

/** Cuts a 4.2 unit wide window, centred on the head, out of a wider render. */
function still({ h, x, height, aspect, ...shot }) {
  const w = WIDTH / h / aspect;
  return {
    width: Math.round(height * aspect), height, scale: 2,
    crop: [0.5 + x / h / aspect - w / 2, 0, w, 1],
    out: [Math.round((height * WIDTH) / h), height],
    ...shot,
  };
}

const lab = await openLab();
await mkdir(out, { recursive: true });
let total = 0;
const save = async (name, shot) => {
  const image = await lab.render(shot);
  total += image.length;
  await writeFile(new URL(`${name}.webp`, out), image);
};

await save("hero-tall", still({ h: 5.9, x: 0, height: 1400, aspect: 1, small: true, wide: false, quality: 0.8 }));
await save("hero-wide", still({ h: 4.7, x: 1.4, height: 1200, aspect: 2, wide: true, quality: 0.8 }));

const turn = { long: 0.38, lob: -0.3, waves: -0.62, crop: -1.05, bun: 0.6 };
for (const [style, rot] of Object.entries(turn))
  for (const shade of ["black", "chocolate", "burgundy", "copper", "honey"])
    await save(
      `${style}-${shade}`,
      still({ h: 5.9, x: 0, height: 1000, aspect: 1, small: true, wide: false, look: { style, shade }, frame: { x: 0, y: -1.24, h: 5.9, rot }, quality: 0.78 }),
    );

console.log(`27 stills, ${Math.round(total / 1024)} KB`);
await lab.close();
