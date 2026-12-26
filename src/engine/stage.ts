import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DataTexture,
  DirectionalLight,
  DoubleSide,
  Float32BufferAttribute,
  FloatType,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NoToneMapping,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
  type Texture,
} from "three";
import { textureSize } from "./groom";
import { clamp, mix } from "./math";
import { createGajra, createScissors } from "./props";
import * as glsl from "./shaders";
import { CUT_Y, MAX_TURN, POINTS, SHADES, type Frame, type StyleId, type WorkerReply, type WorkerRequest } from "./types";

/** Average strand length per style, used to shorten or grow hair along its own length. */
const LENGTH: Record<StyleId, number> = { long: 3.7, lob: 1.75, waves: 2.6, crop: 0.3, bun: 2.9 };

export interface StageOptions {
  /** Fewer strands and a coarser bust for phones. */
  small: boolean;
  strands?: number;
  /** Called whenever another hairstyle is ready to draw. */
  onStyle?: (style: StyleId) => void;
}

/** Studio softboxes for the steel and brass to reflect. */
function studioLight(renderer: WebGLRenderer): Texture {
  const scene = new Scene();
  scene.background = new Color("#0c0a0b");
  const box = (w: number, h: number, x: number, y: number, z: number, color: string, power: number) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power), side: DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    scene.add(m);
  };
  box(5, 2.2, -3, 5, 4, "#fff6ea", 9);
  box(1, 7, 6, 1, 1, "#ffe2c4", 7);
  box(7, 0.6, 0, -4, 4, "#ffffff", 2);
  box(1.4, 6, -6, 0, -1, "#ffffff", 5);
  box(4, 0.5, 1, 2, 7, "#ffffff", 6);
  box(9, 1.6, 1, -2.4, 8, "#f4e9e2", 4);
  box(9, 1.8, -1, 3.4, 8, "#ffffff", 6);
  box(2, 9, 8, 0, 6, "#ffffff", 1.6);
  const generator = new PMREMGenerator(renderer);
  const texture = generator.fromScene(scene, 0.02).texture;
  generator.dispose();
  release(scene);
  return texture;
}

function release(root: Object3D) {
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    (o.geometry as BufferGeometry).dispose();
    for (const m of [o.material].flat() as Material[]) m.dispose();
  });
}

/** Lets the browser handle taps and paint between the heavier setup steps. */
const breathe = () => new Promise<void>((resolve) => setTimeout(resolve));

export async function createStage(canvas: HTMLCanvasElement, options: StageOptions) {
  await breathe();
  const { small } = options, strands = options.strands ?? (small ? 6400 : 12000);
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(0, 0);
  renderer.toneMapping = NoToneMapping;

  const worker = new Worker(new URL("./groom.worker.ts", import.meta.url), { type: "module" });
  const send = (message: WorkerRequest) => worker.postMessage(message);
  const styles = new Map<StyleId, DataTexture>(), size = textureSize(strands);
  let failed: (reason: Error) => void = () => {};
  const waiting = new Map<StyleId, () => void>();
  const started = new Promise<Extract<WorkerReply, { kind: "init" }>>((resolve, reject) => {
    failed = reject;
    worker.onerror = (e) => reject(new Error(e.message || "The hair worker failed"));
    worker.onmessage = ({ data: reply }: MessageEvent<WorkerReply>) => {
      if (reply.kind === "init") return resolve(reply);
      const texture = new DataTexture(reply.data as Float32Array<ArrayBuffer>, size.width, size.height, RGBAFormat, FloatType);
      texture.needsUpdate = true;
      if (styles.size) renderer.initTexture(texture);
      styles.set(reply.style, texture);
      waiting.get(reply.style)?.();
      waiting.delete(reply.style);
      options.onStyle?.(reply.style);
    };
  });
  /** Resolves once a hairstyle can be drawn. */
  const load = (style: StyleId) =>
    styles.has(style)
      ? Promise.resolve()
      : new Promise<void>((resolve) => {
          const earlier = waiting.get(style);
          waiting.set(style, () => (earlier?.(), resolve()));
          if (!earlier) send({ kind: "style", style });
        });

  send({ kind: "init", strands, cell: small ? 0.058 : 0.046 });
  const first = load("long");
  let model: Extract<WorkerReply, { kind: "init" }>;
  try {
    model = await started;
    await first;
  } catch (error) {
    worker.terminate();
    renderer.dispose();
    throw error;
  }

  await breathe();
  const scene = new Scene(), camera = new PerspectiveCamera(24, 1, 0.5, 60), head = new Group();
  scene.add(head);
  scene.environment = studioLight(renderer);
  await breathe();
  const key = new DirectionalLight("#fff0e2", 2.5), rim = new DirectionalLight("#ffffff", 1.7), rim2 = new DirectionalLight("#ffffff", 0.9);
  key.position.set(-3, 5, 4.2);
  rim.position.set(5, 1.5, -2.5);
  rim2.position.set(-5, 0.5, -3);
  scene.add(key, rim, rim2);

  /* Bust */
  const skinUniforms = { uScalp: { value: new Color("#0e0807") }, uFade: { value: 0 } };
  const skin = new MeshStandardMaterial({ color: "#87492c", roughness: 0.6, envMapIntensity: 0.18 });
  skin.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, skinUniforms);
    shader.vertexShader = shader.vertexShader.replace("void main() {", glsl.SKIN_VERTEX_HEAD);
    shader.fragmentShader = shader.fragmentShader
      .replace("void main() {", glsl.SKIN_FRAGMENT_HEAD)
      .replace("#include <color_fragment>", glsl.SKIN_COLOR)
      .replace("#include <roughnessmap_fragment>", glsl.SKIN_ROUGHNESS)
      .replace("#include <opaque_fragment>", glsl.SKIN_OUTPUT);
  };
  const bust = new BufferGeometry();
  bust.setAttribute("position", new BufferAttribute(model.bust.position, 3));
  bust.setAttribute("normal", new BufferAttribute(model.bust.normal, 3));
  bust.setIndex(new BufferAttribute(model.bust.index, 1));
  head.add(new Mesh(bust, skin));

  /* Hair: one ribbon, drawn once per strand */
  const ribbon = new InstancedBufferGeometry(), corners: number[] = [], faces: number[] = [];
  for (let i = 0; i < POINTS; i++) {
    corners.push(-1, i, 0, 1, i, 0);
    if (i) faces.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
  }
  ribbon.setAttribute("position", new Float32BufferAttribute(corners, 3));
  ribbon.setIndex(faces);
  ribbon.setAttribute("aRandom", new InstancedBufferAttribute(model.random, 4));
  ribbon.setAttribute("aStrand", new InstancedBufferAttribute(Float32Array.from({ length: strands }, (_, i) => i), 1));
  ribbon.instanceCount = strands;

  const width = small ? 0.0078 : 0.0056;
  const color = () => ({ value: new Color() }), number = (value: number) => ({ value });
  const u = {
    uA: { value: null as Texture | null }, uB: { value: null as Texture | null }, uPointer: { value: new Vector2() },
    uMix: number(0), uLate: number(0), uSpread: number(0.35), uKeepA: number(1), uKeepB: number(1),
    uTime: number(0), uWind: number(1), uThin: number(1), uCrop: number(0), uTied: number(0), uWidth: number(width), uPixel: number(0),
    uFall: number(1), uFront: number(9), uCut: number(CUT_Y), uDepth: number(1), uSweep: number(0),
    uColorA: color(), uColorB: color(), uHighA: color(), uHighB: color(), uRim: color(),
  };
  const material = (defines: Record<string, number>) =>
    new ShaderMaterial({ vertexShader: glsl.HAIR_VERTEX, fragmentShader: glsl.HAIR_FRAGMENT, uniforms: u, side: DoubleSide, defines });
  const hair = new Mesh(ribbon, material({})), falling = new Mesh(ribbon, material({ FALL: 1 }));
  hair.frustumCulled = falling.frustumCulled = false;
  falling.visible = false;
  head.add(hair, falling);

  await breathe();
  const scissors = createScissors(), gajra = createGajra();
  scene.add(scissors.group);
  head.add(gajra.mesh);
  await breathe();
  // Compile every shader now, so nothing stalls the first time the scissors or the gajra appear.
  scissors.group.visible = falling.visible = gajra.mesh.visible = true;
  u.uA.value = u.uB.value = styles.get("long")!;
  await renderer.compileAsync(scene, camera);
  // Upload the first hairstyle on its own, before the frame that uses it.
  renderer.initTexture(u.uA.value);
  await breathe();
  scissors.group.visible = falling.visible = gajra.mesh.visible = false;

  let pixelRatio = 1, viewHeight = 1, disposed = false;
  const white = new Color("#fff");

  return {
    canvas,
    load,
    has: (style: StyleId) => styles.has(style),
    resize(w: number, h: number, ratio: number) {
      viewHeight = h;
      pixelRatio = ratio;
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    /** Draws a share of the strands, widened to keep the same coverage. */
    detail(share: number) {
      ribbon.instanceCount = Math.floor(strands * share);
      u.uWidth.value = width / Math.sqrt(share);
    },
    draw(f: Frame) {
      const a = styles.get(f.from) ?? styles.get("long")!, b = styles.get(f.to) ?? a;
      u.uA.value = a;
      u.uB.value = b;
      u.uMix.value = f.mix;
      const ratio = LENGTH[f.to] / LENGTH[f.from], shorter = ratio < 0.6, longer = ratio > 1.7;
      u.uKeepA.value = shorter ? mix(1, ratio, clamp(f.mix / 0.62)) : 1;
      u.uKeepB.value = longer ? mix(1 / ratio, 1, clamp((f.mix - 0.18) / 0.82)) : 1;
      u.uLate.value = shorter ? 0.42 : 0;
      u.uSpread.value = shorter || longer ? 0.12 : 0.35;

      const from = SHADES[f.shadeFrom], to = SHADES[f.shadeTo];
      u.uColorA.value.set(from.hex);
      u.uColorB.value.set(to.hex);
      u.uHighA.value.set(from.hi);
      u.uHighB.value.set(to.hi);
      u.uSweep.value = f.sweep;
      u.uRim.value.set(f.rim);
      rim.color.set(f.rim).lerp(white, 0.5);
      rim2.color.copy(rim.color);
      skinUniforms.uScalp.value.set(from.hex).lerp(u.uColorB.value, clamp(f.sweep * 2.4));

      const share = (s: StyleId) => (f.from === s ? 1 - f.mix : 0) + (f.to === s ? f.mix : 0);
      const crop = share("crop"), bun = share("bun");
      skinUniforms.uFade.value = u.uCrop.value = crop;
      u.uTied.value = bun;
      u.uDepth.value = 1 - 0.45 * crop - 0.4 * bun;
      u.uThin.value = 1 - 0.3 * crop;
      u.uTime.value = f.time;
      u.uWind.value = f.wind * (1 - crop) * (1 - bun);
      u.uPointer.value.set(f.pointer, 0);
      u.uFront.value = f.cut > 0 ? mix(1.35, -1.45, f.cut) : 9;
      falling.visible = f.cut > 0;
      u.uFall.value = 1 + f.fall * 5;
      head.rotation.y = Math.PI + clamp(f.rot, -MAX_TURN, MAX_TURN);
      gajra.show(clamp((bun - 0.55) / 0.42));

      scissors.group.visible = f.scissors > 0.001;
      if (scissors.group.visible) {
        const s = f.scissorScale, out = 1 - f.scissors;
        scissors.open(0.05 + 0.2 * Math.abs(Math.sin(f.snip * Math.PI)));
        scissors.group.position.set(mix(4.2, clamp(mix(1.35, -1.45, f.cut) + 1.25 * s, 0.2, 2.4), f.scissors), CUT_Y + out * 0.5, 1.35);
        scissors.group.rotation.set(-0.35, 0.28, out * -0.5 + 0.05);
        scissors.group.scale.setScalar(s);
      }

      const lens = 2 * Math.tan((camera.fov * Math.PI) / 360);
      camera.position.set(-f.x, f.y, f.h / lens);
      u.uPixel.value = (0.55 * lens) / (viewHeight * pixelRatio);
      renderer.render(scene, camera);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      failed(new Error("Stage closed"));
      worker.terminate();
      release(scene);
      scene.environment?.dispose();
      for (const texture of styles.values()) texture.dispose();
      styles.clear();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

export type Stage = Awaited<ReturnType<typeof createStage>>;
