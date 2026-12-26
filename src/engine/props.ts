import {
  BufferGeometry,
  CapsuleGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import { mix, seeded, smooth } from "./math";

/** One blade: a curved back, a ridge, and a flat ground edge that catches the light separately. */
function bladeGeometry() {
  const ALONG = 40, ACROSS = 7, RIDGE = 0.66;
  const position: number[] = [], index: number[] = [];
  const spine = (u: number) => mix(-0.088, 0.012, Math.pow(u, 2.1));
  const edge = (u: number) => mix(0.07, 0.012, Math.pow(u, 1.5));
  const strip = (v0: number, v1: number, height: (v: number, u: number) => number, flip: boolean) => {
    const base = position.length / 3;
    for (let i = 0; i <= ALONG; i++)
      for (let j = 0; j <= ACROSS; j++) {
        const u = i / ALONG, v = mix(v0, v1, j / ACROSS), taper = 1 - 0.72 * u;
        position.push(mix(0.16, -1.74, u), mix(spine(u), edge(u), v), height(v, u) * taper);
      }
    for (let i = 0; i < ALONG; i++)
      for (let j = 0; j < ACROSS; j++) {
        const a = base + i * (ACROSS + 1) + j, b = a + ACROSS + 1;
        if (flip) index.push(a, a + 1, b, a + 1, b + 1, b);
        else index.push(a, b, a + 1, a + 1, b, b + 1);
      }
  };
  const back = (v: number) => 0.05 * Math.sqrt(Math.max(0, 1 - Math.pow(1 - v / RIDGE, 2)));
  const ground = (v: number) => mix(0.05, 0.004, smooth(0, 1, (v - RIDGE) / (1 - RIDGE)));
  strip(0, RIDGE, back, true);
  strip(RIDGE, 1, ground, true);
  strip(0, 1, () => -0.004, false);
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(position, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

export function createScissors() {
  const blade = new MeshStandardMaterial({ color: "#e3e6e8", metalness: 1, roughness: 0.2, envMapIntensity: 1.25, side: 2 });
  const steel = new MeshStandardMaterial({ color: "#d5d6d8", metalness: 1, roughness: 0.24, envMapIntensity: 1.2 });
  const brass = new MeshStandardMaterial({ color: "#d9a866", metalness: 1, roughness: 0.22, envMapIntensity: 1.15 });
  const half = (f: 1 | -1) => {
    const g = new Group();
    const b = new Mesh(bladeGeometry(), blade);
    b.scale.y = f;
    b.position.z = f > 0 ? 0.01 : -0.03;
    g.add(b);
    const path = new CatmullRomCurve3(
      [[0.02, 0], [0.4, -0.01], [0.72, -0.09], [0.93, -0.17]].map(([x, y]) => new Vector3(x, y! * f, f * 0.02)),
    );
    g.add(new Mesh(new TubeGeometry(path, 24, 0.058, 14), steel));
    const ring = new Mesh(new TorusGeometry(0.2, 0.05, 16, 48), brass);
    ring.scale.set(1.22, 0.95, 1);
    ring.position.set(1.14, -0.25 * f, f * 0.02);
    ring.rotation.z = -0.25 * f;
    g.add(ring);
    if (f > 0) {
      const rest = new Mesh(new CapsuleGeometry(0.03, 0.2, 6, 12), brass);
      rest.position.set(1.44, -0.34, 0.02);
      rest.rotation.z = 1.1;
      g.add(rest);
    }
    return g;
  };
  const group = new Group(), upper = half(1), lower = half(-1);
  const screw = new Mesh(new CylinderGeometry(0.062, 0.066, 0.2, 28), brass);
  screw.rotation.x = Math.PI / 2;
  group.add(upper, lower, screw);
  group.visible = false;
  return {
    group,
    open(angle: number) {
      upper.rotation.z = angle;
      lower.rotation.z = -angle;
    },
  };
}

const FLOWERS = 150;

/** Jasmine strung in three rows round the bun. */
export function createGajra() {
  const petal = new SphereGeometry(1, 8, 6);
  const position: number[] = [], normal: number[] = [], index: number[] = [];
  const add = (m: Matrix4) => {
    const g = petal.clone().applyMatrix4(m), base = position.length / 3;
    position.push(...g.getAttribute("position").array);
    normal.push(...g.getAttribute("normal").array);
    for (const i of g.getIndex()!.array) index.push(i + base);
    g.dispose();
  };
  for (let i = 0; i < 5; i++)
    add(
      new Matrix4()
        .makeRotationZ(i * 1.2566)
        .multiply(new Matrix4().makeTranslation(0.036, 0, 0.012))
        .multiply(new Matrix4().makeRotationY(-0.5))
        .multiply(new Matrix4().makeScale(0.037, 0.0165, 0.006)),
    );
  add(new Matrix4().makeScale(0.013, 0.013, 0.013));
  petal.dispose();
  const flower = new BufferGeometry();
  flower.setAttribute("position", new Float32BufferAttribute(position, 3));
  flower.setAttribute("normal", new Float32BufferAttribute(normal, 3));
  flower.setIndex(index);

  const material = new MeshStandardMaterial({ color: "#efe9dc", roughness: 0.75, emissive: "#17140f", envMapIntensity: 0.16 });
  const mesh = new InstancedMesh(flower, material, FLOWERS), random = seeded(21), o = new Object3D();
  for (let i = 0; i < FLOWERS; i++) {
    const a = (i / FLOWERS) * 6.2832 * 3, row = i % 3, jitter = random() * 0.03;
    const r = 0.425 + (row - 1) * 0.034 + jitter;
    const x = r * Math.cos(a) * 1.02, y = -0.2 + r * Math.sin(a);
    const z = -1.13 - 0.05 * (row === 1 ? 1.3 : row ? 0.1 : 0.7) - jitter;
    o.position.set(x, y, z + (Math.sin(a) > 0 ? -0.02 : 0));
    o.lookAt(x * 1.9, -0.2 + (y + 0.2) * 1.9, z - 0.75);
    o.rotateZ(random() * 6);
    o.rotateX((random() - 0.5) * 0.7);
    o.scale.setScalar(1.25 + random() * 0.5);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  }
  mesh.visible = false;
  return {
    mesh,
    show(amount: number) {
      mesh.visible = amount > 0;
      mesh.count = Math.floor(FLOWERS * amount);
    },
  };
}
