import { clamp, mix, seeded, smooth } from "./math";
import { body, hairline, normalAt, type Vec3 } from "./sdf";
import { COLS, CUT_Y, POINTS, type StyleId } from "./types";

type Random4 = [number, number, number, number];
interface Root {
  p: Vec3;
  /** Index of the lock this strand belongs to. */
  clump: number;
  /** Depth in the hair: 0 against the scalp, 1 on the outside. */
  depth: number;
  r: Random4;
}
export interface Roots {
  strands: Root[];
  clumps: Root[];
}

const CLUMPS = 260;
/** The parting runs along the top of the head, from front to crown. */
const PART_X = -0.02, PART_FRONT = 0.55, PART_BACK = -0.28;
const BUN: Vec3 = [0, -0.2, -1.16];

const sideOfPart = (p: Vec3) => (p[1] > 0.35 && p[2] > PART_BACK ? Math.sign(p[0] - PART_X) : 0);

export function makeRoots(count: number): Roots {
  const random = seeded(7);
  const four = (): Random4 => [random(), random(), random(), random()];
  const pick = (): Vec3 => {
    for (;;) {
      const u = random() * 2 - 1, a = random() * 6.2832, r = Math.sqrt(1 - u * u);
      const x = r * Math.cos(a) * 0.73, y = 0.14 + u * 0.84, z = -0.06 + r * Math.sin(a) * 0.9;
      if (y > hairline(z)) return [x, y, z];
    }
  };
  const clumps: Root[] = [];
  for (let i = 0; i < CLUMPS; i++) clumps.push({ clump: i, p: pick(), depth: random(), r: four() });
  const strands: Root[] = [];
  for (let i = 0; i < count; i++) {
    const p = pick(), side = sideOfPart(p);
    let best = Infinity, clump = 0;
    for (let k = 0; k < CLUMPS; k++) {
      const q = clumps[k]!.p;
      // A lock on the other side of the parting would drag this strand across it and make a spike.
      if (side * sideOfPart(q) < 0) continue;
      const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2;
      if (d < best) {
        best = d;
        clump = k;
      }
    }
    strands.push({ p, clump, depth: Math.sqrt(random()), r: four() });
  }
  return { strands, clumps };
}

const n: Vec3 = [0, 0, 0];

/** Pushes a point out to at least `gap` above the skin. */
function lift(p: Vec3, gap: number) {
  const d = body(p[0], p[1], p[2]);
  if (d >= gap) return false;
  normalAt(body, p[0], p[1], p[2], n);
  for (let k = 0; k < 3; k++) p[k] = p[k]! + n[k]! * (gap - d);
  return true;
}

function marchCrop(o: Root): number[] {
  const p: Vec3 = [...o.p], [rx, ry, rz] = o.p, r = o.r, out: number[] = [];
  normalAt(body, rx, ry, rz, n);
  const top = smooth(0.2, 0.7, ry), back = smooth(0.3, -0.6, rz);
  const above = ry - hairline(rz);
  const length = mix(mix(0.022, 0.15, smooth(0.12, 0.72, above)), mix(0.42, 0.27, back), top) * (0.8 + 0.4 * r[0]);
  const whorl = Math.atan2(rx, rz + 0.55);
  // Sides lie flat and point down; the top is pushed forward with some texture.
  let dx = mix(n[0] * n[1] + n[0] * 0.1, n[0] * 0.5 + 0.4 * Math.sin(whorl * 2 + o.clump), top);
  let dy = mix(-(1 - n[1] * n[1]), n[1] * 0.8, top);
  const dz = mix(n[2] * n[1] + n[2] * 0.1 - 0.12, n[2] * 0.3 + 0.62 + 0.5 * (r[2] - 0.5), top);
  const step = length / (POINTS - 1), gap = 0.006 + mix(0.008, 0.034, top) * o.depth;
  for (let i = 0; i < POINTS; i++) {
    out.push(...p);
    const l = Math.hypot(dx, dy, dz) || 1;
    p[0] += (dx / l) * step;
    p[1] += (dy / l) * step;
    p[2] += (dz / l) * step;
    dy -= 0.024 * top;
    dx *= 0.998;
    lift(p, gap * smooth(0, 5, i));
  }
  return out;
}

function marchBun(o: Root): number[] {
  const [cx, cy, cz] = BUN, [rx, ry, rz] = o.p, r = o.r, out: number[] = [];
  const steps = 90, ring = 0.21;
  const start = Math.atan2(ry - cy, rx - cx) + (r[0] - 0.5) * 0.5;
  const minor = 0.06 + 0.15 * Math.sqrt(r[1]), twist = r[2] * 6.283;
  const reach = ring + minor * 0.9;
  const end: Vec3 = [cx + reach * Math.cos(start), cy + reach * Math.sin(start), cz + 0.1];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    if (t < 0.52) {
      // Combed back along the scalp.
      const u = t / 0.52, e = smooth(0, 1, u) * 0.35 + u * 0.65;
      const p: Vec3 = [mix(rx, end[0], e), mix(ry, end[1], e), mix(rz, end[2], e)];
      const gap = 0.015 + 0.06 * o.depth * Math.sin(Math.min(1, u * 2.4) * 1.57);
      for (let q = 0; q < 3 && lift(p, gap); q++);
      out.push(...p);
    } else {
      // Wound round the bun.
      const u = (t - 0.52) / 0.48, w = smooth(0, 0.22, u);
      const th = start + u * (4.6 + r[3] * 1.6), ph = twist * smooth(0, 0.3, u) + u * 2.2;
      const rad = ring + minor * Math.cos(ph) * mix(0.9, 1, w) - 0.1 * u;
      out.push(
        cx + rad * Math.cos(th),
        cy + rad * Math.sin(th),
        cz - minor * 1.15 * Math.sin(ph) * w + 0.1 * (1 - w) - 0.05 * u,
      );
    }
  }
  return out;
}

/** Combs a strand over the scalp and lets it fall over the shoulders. */
function marchFalling(o: Root, wavy: boolean): number[] {
  const p: Vec3 = [...o.p], [rx, ry, rz] = o.p, r = o.r, out: number[] = [];
  const end = wavy ? -1.95 - 0.25 * r[0] : -3.15 - 0.28 * r[0] * r[0] - 0.1 * Math.abs(rx);
  normalAt(body, rx, ry, rz, n);
  // Fan away from the nearest point of the parting, so nothing stands up at the crown.
  let ax = rx - PART_X, az = rz - clamp(rz, PART_BACK, PART_FRONT);
  const al = Math.hypot(ax, az) || 1;
  ax /= al;
  az /= al;
  const crown = smooth(-0.2, 0.6, ry);
  let dx = ax * 0.9 * crown + n[0] * 0.5;
  let dy = -1 + smooth(0.6, 0.95, ry) * 0.75;
  let dz = az * 0.7 * crown - 0.75 * smooth(-0.35, 0.5, rz) - 0.1;
  const along = dx * n[0] + dy * n[1] + dz * n[2];
  dx -= along * n[0];
  dy -= along * n[1];
  dz -= along * n[2];
  const step = 0.062, volume = wavy ? 0.3 : 0.175, pull = 0.17;
  for (let i = 0; i < 110; i++) {
    out.push(...p);
    if (p[1] < end) break;
    const l = Math.hypot(dx, dy, dz) || 1, px = p[0], py = p[1], pz = p[2];
    p[0] += (dx / l) * step;
    p[1] += (dy / l) * step;
    p[2] += (dz / l) * step;
    lift(p, 0.012 + volume * o.depth * smooth(0, 0.7, i * step) * mix(1, 0.3, smooth(0.45, 0.95, p[1])));
    dx = p[0] - px;
    dy = p[1] - py;
    dz = p[2] - pz;
    const l2 = Math.hypot(dx, dy, dz) || 1;
    dx = (dx / l2) * (1 - pull);
    dy = (dy / l2) * (1 - pull) - pull;
    dz = (dz / l2) * (1 - pull) - (p[1] > -1.1 ? 0.02 : 0);
    if (p[1] < -0.35) {
      dx -= p[0] * 0.034;
      dz -= 0.016;
    }
  }
  return out;
}

const march = (style: StyleId, o: Root) =>
  style === "crop" ? marchCrop(o) : style === "bun" ? marchBun(o) : marchFalling(o, style === "waves");

/**
 * Writes POINTS samples of a path at `offset`. Points are packed closer at the root,
 * where the head curves most, and the path is trimmed exactly at `cutAt` if given.
 */
function resample(path: ArrayLike<number>, stride: number, count: number, out: Float32Array, offset: number, depth: number, bias: number, cutAt?: number) {
  const at = (i: number, k: number) => path[i * stride + k]!;
  let last = count - 1;
  const tip: Vec3 = [at(last, 0), at(last, 1), at(last, 2)];
  if (cutAt !== undefined) {
    let i = 1;
    while (i < last && at(i, 1) >= cutAt) i++;
    if (at(i, 1) < cutAt) {
      const t = clamp((cutAt - at(i - 1, 1)) / (at(i, 1) - at(i - 1, 1) || -1));
      for (let k = 0; k < 3; k++) tip[k] = mix(at(i - 1, k), at(i, k), t);
      last = i;
    }
  }
  const get = (i: number, k: number) => (i === last ? tip[k]! : at(i, k));
  const length = [0];
  for (let i = 1; i <= last; i++)
    length.push(length[i - 1]! + Math.hypot(get(i, 0) - get(i - 1, 0), get(i, 1) - get(i - 1, 1), get(i, 2) - get(i - 1, 2)));
  const total = length[last]!;
  let j = 0;
  for (let i = 0; i < POINTS; i++) {
    const s = total * Math.pow(i / (POINTS - 1), bias);
    while (j < last - 1 && length[j + 1]! < s) j++;
    const t = clamp((s - length[j]!) / (length[j + 1]! - length[j]! || 1));
    for (let k = 0; k < 3; k++) out[offset + i * 4 + k] = mix(get(j, k), get(j + 1, k), t);
    out[offset + i * 4 + 3] = depth;
  }
}

function soften(data: Float32Array, offset: number, passes: number) {
  for (let pass = 0; pass < passes; pass++)
    for (let k = 0; k < 3; k++) {
      let before = data[offset + k]!;
      for (let i = 1; i < POINTS - 1; i++) {
        const at = offset + i * 4 + k, here = data[at]!;
        data[at] = (before + 2 * here + data[at + 4]!) / 4;
        before = here;
      }
    }
}

const STRIDE = POINTS * 4;
const BIAS: Record<StyleId, number> = { long: 1.3, lob: 1.2, waves: 1.2, crop: 1, bun: 1.1 };
/** How tightly strands gather into locks. */
const GATHER: Record<StyleId, number> = { long: 0.5, lob: 0, waves: 0.72, crop: 0.55, bun: 0 };

export const textureSize = (strands: number) => ({ width: POINTS * COLS, height: Math.ceil(strands / COLS) });

/** Strand positions for one hairstyle, laid out for a floating point texture. */
export function groom(style: StyleId, roots: Roots, long?: Float32Array): Float32Array {
  const { strands, clumps } = roots, { width, height } = textureSize(strands.length);
  const data = new Float32Array(width * height * 4);

  if (style === "lob") {
    // The lob is the long hair trimmed on the cut line, so the scissors leave exactly this shape.
    const source = long ?? groom("long", roots);
    strands.forEach((o, s) =>
      resample(source.subarray(s * STRIDE, (s + 1) * STRIDE), 4, POINTS, data, s * STRIDE, o.depth, BIAS.lob, CUT_Y - 0.015 * o.r[1]),
    );
    return data;
  }

  const gather = GATHER[style], locks = new Float32Array(clumps.length * STRIDE);
  if (gather)
    clumps.forEach((c, i) => {
      const path = march(style, c);
      resample(path, 3, path.length / 3, locks, i * STRIDE, c.depth, BIAS[style]);
    });

  strands.forEach((o, s) => {
    const at = s * STRIDE, path = march(style, o), lock = clumps[o.clump]!, lockAt = o.clump * STRIDE;
    resample(path, 3, path.length / 3, data, at, o.depth, BIAS[style]);
    const loose = o.r[2] > 0.965 ? 0.1 : 1;
    if (gather && !(style === "crop" && o.p[1] < 0.4))
      for (let i = 1; i < POINTS; i++) {
        const a = gather * smooth(0.05, 0.75, i / (POINTS - 1)) * (0.65 + 0.5 * o.r[3]) * loose;
        for (let k = 0; k < 3; k++) {
          const own = data[at + i * 4 + k]!, shared = locks[lockAt + i * 4 + k]! + (o.p[k]! - lock.p[k]!) * (k === 1 ? 0 : 0.5);
          data[at + i * 4 + k] = own * (1 - a) + shared * a;
        }
      }
    if (style === "waves")
      for (let i = 1; i < POINTS; i++) {
        const k = at + i * 4, x = data[k]!, y = data[k + 1]!, z = data[k + 2]! + 0.15;
        const size = 0.12 * smooth(0.35, -0.8, y) * (1 + 0.5 * lock.r[1]);
        const phase = y * 5.4 + lock.r[0] * 1.5 + 2.2 * smooth(0.4, -0.4, o.p[0]) + o.r[0] * 0.35;
        const q = Math.hypot(x, z) || 1, ox = x / q, oz = z / q, out = 0.8 * (1 + Math.cos(phase));
        data[k] = x + size * (-oz * Math.sin(phase) + ox * out);
        data[k + 2] = z - 0.15 + size * (ox * Math.sin(phase) + oz * out);
      }
    if (style !== "crop") soften(data, at, 2);
  });
  return data;
}
