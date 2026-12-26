/*
 * Opens the 3D engine on its own, outside the website, and hands back a browser page
 * with window.lab(shots, options). Used to render the stills and to check the engine.
 */
import { chromium } from "@playwright/test";
import { createServer } from "vite";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

const html = `<!doctype html><script type="module">
import { createStage } from "/src/engine/stage.ts";
import { storyFrame, createStudioRig } from "/src/engine/director.ts";
import { STYLE_IDS } from "/src/engine/types.ts";
const stages = new Map();
async function stageFor(small) {
  if (!stages.has(small)) {
    const stage = await createStage(document.createElement("canvas"), { small });
    for (const s of STYLE_IDS) await stage.load(s);
    stages.set(small, stage);
  }
  return stages.get(small);
}
const rig = { ...Object.fromEntries(["black","chocolate","burgundy","copper","honey"].map((k) => [k, "#000000"])) };
// shot: { small, width, height, crop: [x,y,w,h] in 0..1, out: [w,h], frame, enter, stay, wide, look, backdrop }
window.lab = async (shot) => {
  const stage = await stageFor(!!shot.small);
  const wide = shot.wide ?? shot.width >= shot.height;
  let f = shot.look
    ? (() => { const r = createStudioRig(shot.look, rig); return r.frame(1, wide, true); })()
    : storyFrame(shot.enter ?? [1,0,0,0,0,0], shot.stay ?? [0,0,0,0,0,0], wide);
  f = { ...f, time: 2, wind: 0, ...shot.frame };
  stage.resize(shot.width, shot.height, shot.scale ?? 2);
  stage.draw(f);
  const c = stage.canvas, [x, y, w, h] = shot.crop ?? [0, 0, 1, 1], [ow, oh] = shot.out ?? [shot.width, shot.height];
  const o = new OffscreenCanvas(ow, oh), g = o.getContext("2d");
  if (shot.backdrop !== false && !shot.crop) { g.fillStyle = f.backdrop; g.fillRect(0, 0, ow, oh); }
  g.imageSmoothingQuality = "high";
  g.drawImage(c, x * c.width, y * c.height, w * c.width, h * c.height, 0, 0, ow, oh);
  const blob = await o.convertToBlob({ type: "image/webp", quality: shot.quality ?? 0.86 });
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let s = ""; for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(s);
};
window.ready = true;
</script>`;

export async function openLab() {
  const server = await createServer({
    root,
    configFile: false,
    logLevel: "error",
    resolve: { alias: { "@": `${root}src` } },
    optimizeDeps: { include: ["three"], entries: [] },
    server: { port: 0, watch: null },
    plugins: [
      {
        name: "lab",
        configureServer: (s) =>
          void s.middlewares.use("/lab", async (_, res) => {
            res.setHeader("content-type", "text/html");
            res.end(html);
          }),
      },
    ],
  });
  await server.listen();
  const browser = await chromium.launch({ channel: "chromium", args: ["--use-angle=metal", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.error("page:", e.message));
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && console.error("console:", m.text()));
  await page.goto(`http://localhost:${server.config.server.port || server.httpServer.address().port}/lab`);
  await page.waitForFunction(() => window.ready);
  return {
    render: async (shot) => Buffer.from(await page.evaluate((s) => window.lab(s), shot), "base64"),
    close: async () => {
      await browser.close();
      await server.close();
    },
  };
}
