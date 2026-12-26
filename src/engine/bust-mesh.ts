import { mix } from "./math";
import { bust, normalAt, type Vec3 } from "./sdf";
import type { MeshData } from "./types";

const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]] as const;

/** Turns the distance field into triangles (naive surface nets). */
export function meshBust(cell: number): MeshData {
  const x0 = -1.8, y0 = -4.7, z0 = -1.15;
  const nx = Math.ceil(3.6 / cell), ny = Math.ceil(5.85 / cell), nz = Math.ceil(2.35 / cell);
  const at = (i: number, j: number, k: number) => i + (nx + 1) * (j + (ny + 1) * k);
  const field = new Float32Array((nx + 1) * (ny + 1) * (nz + 1));
  for (let k = 0; k <= nz; k++)
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++) field[at(i, j, k)] = bust(x0 + i * cell, y0 + j * cell, z0 + k * cell);

  const ids = new Int32Array(field.length).fill(-1);
  const position: number[] = [], normal: number[] = [], index: number[] = [];
  const n: Vec3 = [0, 0, 0];
  const corner = new Float64Array(8);

  for (let k = 0; k < nz; k++)
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        let mask = 0;
        for (let q = 0; q < 8; q++) {
          corner[q] = field[at(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]!;
          if (corner[q]! < 0) mask |= 1 << q;
        }
        if (mask === 0 || mask === 255) continue;
        let x = 0, y = 0, z = 0, count = 0;
        for (const [a, b] of EDGES) {
          const ca = corner[a]!, cb = corner[b]!;
          if (ca < 0 === cb < 0) continue;
          const t = ca / (ca - cb);
          x += mix(a & 1, b & 1, t);
          y += mix((a >> 1) & 1, (b >> 1) & 1, t);
          z += mix(a >> 2, b >> 2, t);
          count++;
        }
        x = x0 + (i + x / count) * cell;
        y = y0 + (j + y / count) * cell;
        z = z0 + (k + z / count) * cell;
        const d = normalAt(bust, x, y, z, n);
        ids[at(i, j, k)] = position.length / 3;
        position.push(x - n[0] * d, y - n[1] * d, z - n[2] * d);
        normal.push(...n);
      }

  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (flip) index.push(a, c, b, a, d, c);
    else index.push(a, b, c, a, c, d);
  };
  const id = (i: number, j: number, k: number) => ids[at(i, j, k)]!;
  for (let k = 1; k < nz; k++)
    for (let j = 1; j < ny; j++)
      for (let i = 1; i < nx; i++) {
        const inside = field[at(i, j, k)]! < 0;
        if (inside !== field[at(i + 1, j, k)]! < 0) quad(id(i, j - 1, k - 1), id(i, j, k - 1), id(i, j, k), id(i, j - 1, k), !inside);
        if (inside !== field[at(i, j + 1, k)]! < 0) quad(id(i - 1, j, k - 1), id(i - 1, j, k), id(i, j, k), id(i, j, k - 1), !inside);
        if (inside !== field[at(i, j, k + 1)]! < 0) quad(id(i - 1, j - 1, k), id(i, j - 1, k), id(i, j, k), id(i - 1, j, k), !inside);
      }

  return { position: new Float32Array(position), normal: new Float32Array(normal), index: new Uint32Array(index) };
}
