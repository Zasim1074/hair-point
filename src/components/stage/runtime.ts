import { defaultStudioLook, shades, studioLookId, type StudioLook } from "@/content/studio";
import { activeShot, createStudioRig, shots, STILL, storyFrame } from "@/engine/director";
import { clamp, mix } from "@/engine/math";
import type { Stage } from "@/engine/stage";
import { SHADE_IDS, STYLE_IDS, type Frame, type ShadeId } from "@/engine/types";

/*
 * Owns the fixed backdrop behind the story and the studio: colour, live 3D, or stills.
 * It runs one frame loop, and only while the story or the studio is on screen.
 */

const backdrops = Object.fromEntries(SHADE_IDS.map((id) => [id, shades[id].backdrop])) as Record<ShadeId, string>;

/** Scroll progress, written by the story and read by the frame loop. */
export const progress = { enter: [1, 0, 0, 0, 0, 0], stay: [0, 0, 0, 0, 0, 0] };
export const studio = createStudioRig(defaultStudioLook, backdrops);

let wake = () => {};
/** Asks for a new frame after a change that did not come from the loop itself. */
export const requestFrame = () => wake();

let live: Stage | null = null;
let wanted: StudioLook = defaultStudioLook;

/** Changes the studio look, waiting for the hairstyle if it is still being made. */
export function setStudioLook(look: StudioLook, instant = false) {
  wanted = look;
  const apply = () => {
    if (wanted !== look) return;
    studio.setLook(look, instant);
    wake();
  };
  if (!live || live.has(look.style)) return apply();
  studio.setLook({ style: studio.look().style, shade: look.shade }, instant);
  wake();
  void live.load(look.style).then(apply);
}

export type StageMode = "poster" | "live" | "stills";

interface Options {
  root: HTMLElement;
  canvasHost: HTMLElement;
  still: HTMLImageElement;
  onMode: (mode: StageMode) => void;
}

const QUALITY = [
  { strands: 1, pixels: 1 },
  { strands: 0.7, pixels: 0.85 },
  { strands: 0.48, pixels: 0.7 },
  { strands: 0.32, pixels: 0.55 },
] as const;
const SLOW_FRAME = 24;

export function startRuntime({ root, canvasHost, still, onMode }: Options) {
  const calmQuery = matchMedia("(prefers-reduced-motion: reduce)");
  const saver = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData === true;
  const small = Math.min(screen.width, screen.height) < 700;
  let calm = calmQuery.matches, mode: StageMode = "poster", showing: "story" | "studio" | null = null;
  let wide = true, width = 1, height = 1, frameId = 0, last = 0, dirty = true, stopped = false, attempts = 0;
  let liveSince = 0, pointer = 0, pointerNow = 0, backdrop = "", quality = 0, spent = 0, counted = 0, slowBefore = 0, settled = false;

  const setMode = (next: StageMode) => {
    mode = next;
    dirty = true;
    onMode(next);
    schedule();
  };

  /* Size. The stage is 100lvh tall, so the phone address bar never changes it. */
  const fit = () => {
    const ratio = Math.min(devicePixelRatio || 1, small ? 2 : 1.75) * QUALITY[quality]!.pixels;
    live?.resize(width, height, ratio);
    dirty = true;
    schedule();
  };
  const resizer = new ResizeObserver(([entry]) => {
    const w = Math.round(entry!.contentRect.width), h = Math.round(entry!.contentRect.height);
    if (!w || !h || (w === width && h === height)) return;
    width = w;
    height = h;
    wide = w >= h;
    fit();
  });
  resizer.observe(root);

  /* What is on screen */
  const inView = new Set<Element>();
  const story = document.getElementById("story"), studioSection = document.getElementById("studio");
  const watcher = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) inView.add(e.target); else inView.delete(e.target);
    showing = story && inView.has(story) ? "story" : studioSection && inView.has(studioSection) ? "studio" : null;
    root.dataset.showing = showing ?? "none";
    dirty = true;
    schedule();
  });
  for (const el of [story, studioSection]) if (el) watcher.observe(el);

  function showStill(look: StudioLook, f: Frame) {
    const src = `/images/stills/${studioLookId(look)}.webp`;
    if (still.getAttribute("src") !== src) still.src = src;
    still.style.height = `${(STILL.h / f.h) * 100}%`;
    still.style.top = `${50 + ((f.y - STILL.y) / f.h) * 100}%`;
    still.style.left = `calc(50% + ${(f.x / f.h) * height}px)`;
  }

  function draw(now: number) {
    const gap = now - last, dt = Math.min(0.05, last ? gap / 1000 : 0.016);
    last = now;
    const enter = calm || mode === "stills" ? progress.enter.map((v) => (v > 0.5 ? 1 : 0)) : progress.enter;
    const f = showing === "story" ? storyFrame(enter, progress.stay, wide) : studio.frame(dt, wide, calm || mode !== "live");
    if (f.backdrop !== backdrop) root.style.backgroundColor = backdrop = f.backdrop;
    if (mode === "stills") return showStill(showing === "story" ? shots[activeShot(enter)]!.still : wanted, f);
    if (!live) return;
    pointerNow = mix(pointerNow, pointer, 0.06);
    const quiet = calm;
    live.draw({ ...f, rot: f.rot + (quiet ? 0 : pointerNow * 0.35), pointer: quiet ? 0 : pointerNow, time: quiet ? 2 : now / 1000, wind: quiet ? 0 : clamp((now - liveSince) / 2500) });
    if (gap < 200 && !calm) measure(gap);
  }

  /**
   * Steps the detail down while frames are slow. If a step did not help, the device is capping the
   * frame rate (low power mode does this), so the detail goes back up and stays there.
   */
  function measure(gap: number) {
    spent += gap;
    if (++counted < 60) return;
    const average = spent / counted;
    spent = counted = 0;
    if (settled) return;
    if (slowBefore && average > slowBefore * 0.92) {
      settled = true;
      quality--;
    } else if (average > SLOW_FRAME && quality < QUALITY.length - 1) {
      slowBefore = average;
      quality++;
    } else {
      slowBefore = 0;
      return;
    }
    live?.detail(QUALITY[quality]!.strands);
    fit();
  }

  function tick(now: number) {
    frameId = 0;
    if (stopped || !showing || document.hidden) {
      last = 0;
      return;
    }
    const continuous = mode === "live" && !calm;
    if (continuous || dirty) {
      dirty = false;
      draw(now);
    }
    if (continuous) schedule();
  }
  function schedule() {
    if (!frameId && !stopped && showing && !document.hidden) frameId = requestAnimationFrame(tick);
  }
  wake = () => {
    dirty = true;
    schedule();
  };

  const onPointer = (e: PointerEvent) => {
    if (e.pointerType === "mouse") pointer = e.clientX / innerWidth - 0.5;
  };
  const onCalm = () => {
    calm = calmQuery.matches;
    wake();
  };
  addEventListener("pointermove", onPointer, { passive: true });
  document.addEventListener("visibilitychange", wake);
  calmQuery.addEventListener("change", onCalm);

  function closeLive() {
    const closing = live;
    live = null;
    closing?.dispose();
    canvasHost.replaceChildren();
  }

  /** Loads Three.js and brings the canvas in over the poster. */
  async function goLive() {
    if (stopped || mode === "live") return;
    if (saver) return setMode("stills");
    attempts++;
    const canvas = document.createElement("canvas");
    if (!canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "high-performance" })) return setMode("stills");
    try {
      const { createStage } = await import("@/engine/stage");
      if (stopped) return;
      const weak = (navigator.hardwareConcurrency || 8) <= 4;
      const next = await createStage(canvas, { small, strands: small ? (weak ? 4800 : 6400) : 12000, onStyle: wake });
      if (stopped) return next.dispose();
      live = next;
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        if (live !== next) return;
        closeLive();
        setMode("stills");
        if (attempts < 3) setTimeout(() => void goLive(), 1500);
      });
      canvasHost.replaceChildren(canvas);
      fit();
      // The first live frame matches the poster exactly; the wind builds up from there.
      liveSince = performance.now();
      if (showing) draw(liveSince);
      last = 0;
      setMode("live");
      const order = [wanted.style, ...STYLE_IDS];
      for (const style of new Set(order)) {
        await idle();
        if (live !== next) return;
        await next.load(style);
      }
      root.dataset.ready = "all";
    } catch (error) {
      if (stopped) return;
      console.warn("3D is unavailable, using stills.", error);
      closeLive();
      setMode("stills");
    }
  }

  return {
    goLive,
    stop() {
      stopped = true;
      cancelAnimationFrame(frameId);
      resizer.disconnect();
      watcher.disconnect();
      removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", wake);
      calmQuery.removeEventListener("change", onCalm);
      wake = () => {};
      closeLive();
    },
  };
}

/** Safari has no requestIdleCallback. */
export const idle = (timeout = 1500) =>
  new Promise<void>((resolve) => {
    if ("requestIdleCallback" in window) requestIdleCallback(() => resolve(), { timeout });
    else setTimeout(resolve, 60);
  });
