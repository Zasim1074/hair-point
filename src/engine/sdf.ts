import { clamp, mix, smooth } from "./math";

/* The bust as a signed distance field: negative inside, positive outside. */

export type Vec3 = [number, number, number];
export type Field = (x: number, y: number, z: number) => number;

function ellipsoid(x: number, y: number, z: number, cx: number, cy: number, cz: number, a: number, b: number, c: number) {
  x -= cx;
  y -= cy;
  z -= cz;
  const k0 = Math.hypot(x / a, y / b, z / c);
  const k1 = Math.hypot(x / (a * a), y / (b * b), z / (c * c));
  return k1 < 1e-6 ? -Math.min(a, b, c) : (k0 * (k0 - 1)) / k1;
}

function capsule(x: number, y: number, z: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number, r: number) {
  const dx = bx - ax, dy = by - ay, dz = bz - az;
  const h = clamp(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz));
  return Math.hypot(x - ax - dx * h, y - ay - dy * h, z - az - dz * h) - r;
}

/** Smooth union of two distances. */
function join(a: number, b: number, k: number) {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

/** Skull, neck and shoulders. Hair drapes over this simpler shape. */
export const body: Field = (x, y, z) => {
  const ax = Math.abs(x);
  let d = ellipsoid(x, y, z, 0, 0.14, -0.06, 0.73, 0.84, 0.9);
  d = join(d, ellipsoid(x, y, z, 0, -0.4, 0.3, 0.47, 0.52, 0.5), 0.4);
  d = join(d, capsule(x, y, z, 0, -0.45, -0.16, 0, -1.4, -0.24, 0.35), 0.22);
  let s = capsule(ax, y, z, 0, -1.6, -0.24, 1.1, -1.84, -0.2, 0.27);
  s = join(s, capsule(ax, y, z, 1.16, -1.9, -0.2, 1.4, -6, -0.12, 0.27), 0.16);
  // Below its widest point the torso carries straight on, so it never ends inside the frame.
  s = join(s, ellipsoid(x, Math.max(y, -2.6), z, 0, -2.6, -0.12, 1.12, 1.15, 0.52), 0.3);
  return join(d, s, 0.42);
};

/** The body plus nose, lips, chin, brow and ears. */
export const bust: Field = (x, y, z) => {
  const ax = Math.abs(x);
  let d = body(x, y, z);
  if (y > -1.2) {
    d = join(d, capsule(x, y, z, 0, 0.02, 0.84, 0, -0.24, 0.98, 0.055), 0.16);
    d = join(d, ellipsoid(x, y, z, 0, -0.27, 0.9, 0.11, 0.06, 0.1), 0.09);
    d = join(d, ellipsoid(x, y, z, 0, -0.5, 0.8, 0.17, 0.05, 0.09), 0.07);
    d = join(d, ellipsoid(x, y, z, 0, -0.8, 0.66, 0.16, 0.12, 0.14), 0.16);
    d = join(d, capsule(ax, y, z, 0.1, 0.13, 0.82, 0.42, 0.12, 0.66, 0.05), 0.16);
    d = -join(-d, ellipsoid(ax, y, z, 0.26, -0.02, 0.92, 0.13, 0.08, 0.1), 0.14);
    let ear = ellipsoid(ax, y, z, 0.765, -0.1, -0.02, 0.065, 0.2, 0.13);
    ear = -join(-ear, ellipsoid(ax, y, z, 0.84, -0.08, 0, 0.05, 0.12, 0.07), 0.05);
    d = join(d, ear, 0.05);
  }
  return d;
};

/** Writes the surface normal into `out` and returns the distance. */
export function normalAt(f: Field, x: number, y: number, z: number, out: Vec3, e = 0.012) {
  const d = f(x, y, z);
  const a = f(x + e, y, z) - d, b = f(x, y + e, z) - d, c = f(x, y, z + e) - d;
  const l = Math.hypot(a, b, c) || 1;
  out[0] = a / l;
  out[1] = b / l;
  out[2] = c / l;
  return d;
}

/** Lowest height at which hair grows, front to back. The shaders repeat this formula. */
export const hairline = (z: number) =>
  z < 0 ? mix(-0.1, -0.52, smooth(0, -0.8, z)) : mix(-0.1, 0.62, smooth(0.1, 0.82, z));
