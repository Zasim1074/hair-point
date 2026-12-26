// Hair Point: real-time strand hair, sculpted bust, scissors and gajra.
// Everything is generated here; no models or photographs are loaded.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

const N = 36, COLS = 4;                       // points per strand, strands per texture row
export const CUT_Y = -1.16;
export const SHADES = {
  black:     { name: 'Natural black', hex: '#0e0807', hi: '#5b4a48' },
  chocolate: { name: 'Chocolate',     hex: '#35180d', hi: '#a56a44' },
  burgundy:  { name: 'Burgundy',      hex: '#4e0715', hi: '#c73a52' },
  copper:    { name: 'Copper',        hex: '#8f3210', hi: '#ff9a4d' },
  honey:     { name: 'Honey',         hex: '#8a5522', hi: '#ffd08a' },
};
export const STYLES = ['long', 'lob', 'waves', 'crop', 'bun'];

/* ---------- seeded random, so the groom is identical on every visit ---------- */
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const mix = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

/* ---------- the bust as a signed distance field ---------- */
const ell = (x, y, z, cx, cy, cz, a, b, c) => { x -= cx; y -= cy; z -= cz;
  const k0 = Math.hypot(x / a, y / b, z / c), k1 = Math.hypot(x / (a * a), y / (b * b), z / (c * c));
  return k1 < 1e-6 ? -Math.min(a, b, c) : k0 * (k0 - 1) / k1; };
const cap = (x, y, z, ax, ay, az, bx, by, bz, r) => { const dx = bx - ax, dy = by - ay, dz = bz - az;
  const h = clamp(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz));
  return Math.hypot(x - ax - dx * h, y - ay - dy * h, z - az - dz * h) - r; };
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
function body(x, y, z) {
  const ax = Math.abs(x);
  let d = ell(x, y, z, 0, .14, -.06, .73, .84, .9);
  d = smin(d, ell(x, y, z, 0, -.4, .3, .47, .52, .5), .4);
  d = smin(d, cap(x, y, z, 0, -.45, -.16, 0, -1.4, -.24, .35), .22);
  let s = cap(ax, y, z, 0, -1.6, -.24, 1.1, -1.84, -.2, .27);
  s = smin(s, cap(ax, y, z, 1.16, -1.9, -.2, 1.34, -3.4, -.16, .27), .16);
  s = smin(s, ell(x, y, z, 0, -2.6, -.12, 1.12, 1.15, .52), .3);
  return smin(d, s, .42);
}
function bust(x, y, z) {
  const ax = Math.abs(x);
  let d = body(x, y, z);
  if (y > -1.2) {
    d = smin(d, cap(x, y, z, 0, .02, .84, 0, -.24, .98, .055), .16);        // nose
    d = smin(d, ell(x, y, z, 0, -.27, .9, .11, .06, .1), .09);
    d = smin(d, ell(x, y, z, 0, -.5, .8, .17, .05, .09), .07);              // lips
    d = smin(d, ell(x, y, z, 0, -.8, .66, .16, .12, .14), .16);             // chin
    d = smin(d, cap(ax, y, z, .1, .13, .82, .42, .12, .66, .05), .16);      // brow
    d = -smin(-d, ell(ax, y, z, .26, -.02, .92, .13, .08, .1), .14);        // eye socket
    let e = ell(ax, y, z, .765, -.1, -.02, .065, .2, .13);                   // ear
    e = -smin(-e, ell(ax, y, z, .84, -.08, .0, .05, .12, .07), .05);
    d = smin(d, e, .05);
  }
  return d;
}
function grad(f, x, y, z, o, e = .012) {
  const d = f(x, y, z); let a = f(x + e, y, z) - d, b = f(x, y + e, z) - d, c = f(x, y, z + e) - d;
  const l = Math.hypot(a, b, c) || 1; o[0] = a / l; o[1] = b / l; o[2] = c / l; return d;
}

/* ---------- naive surface nets ---------- */
function meshBust(h) {
  const x0 = -1.75, y0 = -3.7, z0 = -1.15, nx = Math.ceil(3.5 / h), ny = Math.ceil(4.85 / h), nz = Math.ceil(2.35 / h);
  const f = new Float32Array((nx + 1) * (ny + 1) * (nz + 1)), I = (i, j, k) => i + (nx + 1) * (j + (ny + 1) * k);
  for (let k = 0; k <= nz; k++) for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) f[I(i, j, k)] = bust(x0 + i * h, y0 + j * h, z0 + k * h);
  const vid = new Int32Array(f.length).fill(-1), P = [], Q = [], nrm = [], g = [0, 0, 0];
  const E = [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const c = []; let m = 0;
    for (let q = 0; q < 8; q++) { c[q] = f[I(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; if (c[q] < 0) m |= 1 << q; }
    if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, n = 0;
    for (const [a, b] of E) if ((c[a] < 0) !== (c[b] < 0)) { const t = c[a] / (c[a] - c[b]);
      x += mix(a & 1, b & 1, t); y += mix(a >> 1 & 1, b >> 1 & 1, t); z += mix(a >> 2, b >> 2, t); n++; }
    let X = x0 + (i + x / n) * h, Y = y0 + (j + y / n) * h, Z = z0 + (k + z / n) * h;
    const d = grad(bust, X, Y, Z, g); X -= g[0] * d; Y -= g[1] * d; Z -= g[2] * d;
    vid[I(i, j, k)] = P.length / 3; P.push(X, Y, Z); nrm.push(g[0], g[1], g[2]);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? Q.push(a, c, b, a, d, c) : Q.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) {
    const s = f[I(i, j, k)] < 0;
    if (s !== f[I(i + 1, j, k)] < 0) quad(vid[I(i, j - 1, k - 1)], vid[I(i, j, k - 1)], vid[I(i, j, k)], vid[I(i, j - 1, k)], !s);
    if (s !== f[I(i, j + 1, k)] < 0) quad(vid[I(i - 1, j, k - 1)], vid[I(i - 1, j, k)], vid[I(i, j, k)], vid[I(i, j, k - 1)], !s);
    if (s !== f[I(i, j, k + 1)] < 0) quad(vid[I(i - 1, j - 1, k)], vid[I(i, j - 1, k)], vid[I(i, j, k)], vid[I(i - 1, j, k)], !s);
  }
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); G.setIndex(Q);
  return G;
}

/* ---------- the groom ---------- */
const hairline = z => z < 0 ? mix(-.1, -.52, ss(0, -.8, z)) : mix(-.1, .62, ss(.1, .82, z));
function makeRoots(S) {
  const R = rng(7), roots = [], clumps = [], C = 260;
  const pick = () => { for (;;) { const u = R() * 2 - 1, a = R() * 6.2832, r = Math.sqrt(1 - u * u);
    const x = r * Math.cos(a) * .73, y = .14 + u * .84, z = -.06 + r * Math.sin(a) * .9;
    if (y > hairline(z)) return [x, y, z]; } };
  for (let i = 0; i < C; i++) clumps.push({ c: i, p: pick(), h: R(), r: [R(), R(), R(), R()] });
  for (let i = 0; i < S; i++) { const p = pick(); let b = 1e9, c = 0;
    for (let k = 0; k < C; k++) { const q = clumps[k].p, d = (p[0]-q[0])**2 + (p[1]-q[1])**2 + (p[2]-q[2])**2; if (d < b) { b = d; c = k; } }
    roots.push({ p, c, h: Math.sqrt(R()), r: [R(), R(), R(), R()] }); }
  return { roots, clumps };
}
const g3 = [0, 0, 0];
function march(style, o, lift) {
  // walk one strand from the root, combing along the scalp and draping over the body
  const [rx, ry, rz] = o.p, r = o.r, pts = []; let x = rx, y = ry, z = rz;
  grad(body, x, y, z, g3);
  const part = Math.tanh((x + .02) * 9);
  if (style === 'crop') {
    const top = ss(.18, .72, ry), back = ss(.3, -.6, rz);
    const L = mix(mix(.02, .13, ss(-.42, .25, ry)), mix(.42, .27, back), top) * (.8 + .4 * r[0]);
    const whorl = Math.atan2(rx, rz + .55);
    let dx = g3[0] * mix(.35, .5, top) + top * (.4 * Math.sin(whorl * 2 + o.c)), dy = g3[1] * mix(.1, .8, top) - .8 * (1 - top), dz = g3[2] * mix(.35, .3, top) + top * (.62 + .5 * (r[2] - .5));
    const st = L / (N - 1);
    for (let i = 0; i < N; i++) { pts.push(x, y, z); const l = Math.hypot(dx, dy, dz) || 1; x += dx / l * st; y += dy / l * st; z += dz / l * st;
      dy -= .024 * top; const m = .012 + .03 * o.h, d = body(x, y, z); if (d < m) { grad(body, x, y, z, g3); x += g3[0] * (m - d); y += g3[1] * (m - d); z += g3[2] * (m - d); } }
    return pts;
  }
  if (style === 'bun') {
    const cx = 0, cy = -.2, cz = -1.16, M = 90, a0 = Math.atan2(ry - cy, rx - cx), th0 = a0 + (r[0] - .5) * .5;
    const minor = .06 + .15 * Math.sqrt(r[1]), ph0 = r[2] * 6.283, R0 = .21;
    const ex = cx + (R0 + minor * .9) * Math.cos(th0), ey = cy + (R0 + minor * .9) * Math.sin(th0), ez = cz + .1;
    for (let i = 0; i <= M; i++) { const t = i / M;
      if (t < .52) { const u = t / .52, e = u * u * (3 - 2 * u) * .35 + u * .65; x = mix(rx, ex, e); y = mix(ry, ey, e); z = mix(rz, ez, e);
        for (let q = 0; q < 3; q++) { const m = .015 + .075 * o.h * Math.sin(Math.min(1, u * 2.4) * 1.57), d = body(x, y, z); if (d >= m) break; grad(body, x, y, z, g3); x += g3[0] * (m - d); y += g3[1] * (m - d); z += g3[2] * (m - d); } }
      else { const u = (t - .52) / .48, th = th0 + u * (4.6 + r[3] * 1.6), ph = ph0 * ss(0, .3, u) + u * 2.2, w = ss(0, .22, u);
        const rr = R0 + minor * Math.cos(ph) * mix(.9, 1, w) - .1 * u;
        const X = cx + rr * Math.cos(th), Y = cy + rr * Math.sin(th), Z = cz - minor * 1.15 * Math.sin(ph) * w + .1 * (1 - w) - .05 * u;
        x = X; y = Y; z = Z; }
      pts.push(x, y, z); }
    return pts;
  }
  const wavy = style === 'waves', end = style === 'long' ? -3.15 - .28 * r[0] * r[0] - .1 * Math.abs(rx) : wavy ? -1.95 - .25 * r[0] : CUT_Y;
  // comb direction: away from the part, down and back
  let dx = part * .9 * ss(-.2, .6, ry) + g3[0] * .5, dy = -1 + ss(.6, .95, ry) * .75, dz = -.75 * ss(-.35, .5, rz) - .1;
  { const k = dx * g3[0] + dy * g3[1] + dz * g3[2]; dx -= k * g3[0]; dy -= k * g3[1]; dz -= k * g3[2]; }
  const st = .062;
  for (let i = 0; i < 110; i++) {
    pts.push(x, y, z); if (y < end) break;
    const l = Math.hypot(dx, dy, dz) || 1, vx = dx / l, vy = dy / l, vz = dz / l, px = x, py = y, pz = z;
    x += vx * st; y += vy * st; z += vz * st;
    const s = i * st, m = .012 + (lift + (wavy ? .1 : .035)) * o.h * ss(0, .7, s) * mix(1, .35, ss(.5, .98, y)), d = body(x, y, z);
    if (d < m) { grad(body, x, y, z, g3); const q = m - d; x += g3[0] * q; y += g3[1] * q; z += g3[2] * q; }
    dx = x - px; dy = y - py; dz = z - pz; const L2 = Math.hypot(dx, dy, dz) || 1;
    const gr = .17; dx = dx / L2 * (1 - gr) ; dy = dy / L2 * (1 - gr) - gr; dz = dz / L2 * (1 - gr) - (y > -1.1 ? .02 : 0);
    if (y < -.35) { dx -= x * .034; dz -= .016; }                                       // sleek hair gathers slightly
  }
  return pts;
}
function resample(pts, out, o, h, end) {
  // even spacing along the strand, trimmed exactly on the cut line
  const n = pts.length / 3, len = [0]; let tot = 0;
  if (end !== undefined && n > 1 && pts[(n - 1) * 3 + 1] < end) { const a = (n - 2) * 3, b = a + 3, t = (end - pts[a + 1]) / (pts[b + 1] - pts[a + 1] || -1);
    for (let k = 0; k < 3; k++) pts[b + k] = mix(pts[a + k], pts[b + k], clamp(t)); }
  for (let i = 1; i < n; i++) { tot += Math.hypot(pts[i*3]-pts[i*3-3], pts[i*3+1]-pts[i*3-2], pts[i*3+2]-pts[i*3-1]); len.push(tot); }
  let j = 0;
  for (let i = 0; i < N; i++) { const s = tot * i / (N - 1); while (j < n - 2 && len[j + 1] < s) j++;
    const t = clamp((s - len[j]) / (len[j + 1] - len[j] || 1));
    for (let k = 0; k < 3; k++) out[o + i * 4 + k] = mix(pts[j * 3 + k], pts[j * 3 + 3 + k], t);
    out[o + i * 4 + 3] = h; }
}
const part2 = x => x > 0 ? 0 : 2.2;
function groom(style, G) {
  const { roots, clumps } = G, S = roots.length, W = N * COLS, H = Math.ceil(S / COLS), data = new Float32Array(W * H * 4);
  const lift = { long: .13, lob: .15, waves: .2 }[style] || 0, cl = new Float32Array(clumps.length * N * 4), free = style === 'crop' || style === 'bun';
  const endOf = o => style === 'lob' ? CUT_Y - .015 * o.r[1] : undefined;
  if (!free || style === 'crop') clumps.forEach((c, i) => resample(march(style, c, lift), cl, i * N * 4, c.h, endOf(c)));
  const amt = { long: .5, lob: .5, waves: .72, crop: .55, bun: 0 }[style];
  for (let s = 0; s < S; s++) { const r = roots[s], o = s * N * 4;
    resample(march(style, r, lift), data, o, r.h, endOf(r));
    const c = clumps[r.c], co = r.c * N * 4;
    if (amt) for (let i = 1; i < N; i++) { const t = i / (N - 1), a = amt * ss(.05, .75, t) * (.65 + .5 * r.r[3]) * (r.r[2] > .965 ? .1 : 1);
      if (style === 'crop' && r.p[1] < .3) continue;
      const e = (1 - a); for (let k = 0; k < 3; k++) { const own = data[o + i*4 + k], cp = cl[co + i*4 + k] + (r.p[k] - c.p[k]) * (k === 1 ? 0 : .5);
        if (k === 1 && style === 'lob') continue; data[o + i*4 + k] = own * e + cp * a; } }
    if (style === 'waves') for (let i = 1; i < N; i++) { const t = i / (N - 1), k = o + i * 4, y = data[k + 1];
      const am = .12 * ss(.35, -.8, y) * (1 + .5 * c.r[1]), ph = y * 5.4 + c.r[0] * 1.5 + part2(r.p[0]) + r.r[0] * .35, q = Math.hypot(data[k], data[k+2] + .15) || 1;
      const nx = data[k] / q, nz = (data[k+2] + .15) / q;
      data[k] += -nz * am * Math.sin(ph) + nx * am * .8 * (1 + Math.cos(ph)); data[k+2] += nx * am * Math.sin(ph) + nz * am * .8 * (1 + Math.cos(ph)); }
  }
  const T = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.FloatType); T.needsUpdate = true; return T;
}

const VERT = `
precision highp float; precision highp sampler2D;
uniform sampler2D uA,uB; uniform float uCrop,uMix,uTime,uWind,uW,uPx,uFall,uFront,uThin; uniform vec2 uPtr;
attribute vec4 aR; attribute float aI;
varying vec3 vT,vP,vN,vV; varying vec4 vI; varying float vR;
ivec2 at(int i){int s=int(aI);return ivec2((s%${COLS})*${N}+i,s/${COLS});}
vec4 P(int i){i=clamp(i,0,${N - 1});float d=aR.x*.35;float m=smoothstep(d,d+.65,uMix);
  vec4 a=texelFetch(uA,at(i),0),b=texelFetch(uB,at(i),0);return mix(a,b,m);}
vec3 blow(vec3 p,float t){float k=smoothstep(.15,-3.,p.y)*uWind;
  float g=sin(uTime*.7+p.y*1.3+aR.y*.7)+.5*sin(uTime*1.31+p.y*2.3+aR.z*2.);
  p.x+=k*(.11*g+uPtr.x*.3);p.z-=k*(.06+.06*sin(uTime*.9+p.x*2.+aR.y));return p;}
void main(){
  int i=int(position.y);float t=position.y/${(N - 1).toFixed(1)};
  vec4 c=P(i);vec3 r0=c.xyz;
  vec3 p=blow(c.xyz,t),q=blow(P(i+1).xyz,t),o=blow(P(i-1).xyz,t);
  vec3 T=normalize(q-o+vec3(0.,-1e-5,0.));
  #ifdef FALL
    float pas=clamp((r0.x-uFront)*.55+.02+aR.w*.1,0.,2.);float f=pas*uFall;
    p.y-=f*f*7.+f*.5;p.x+=(aR.y-.5)*f*.5;p.z-=f*.35;
  #endif
  vec4 w=modelMatrix*vec4(p,1.);vec3 V=normalize(cameraPosition-w.xyz);
  vec3 TW=normalize(mat3(modelMatrix)*T);vec3 sd=normalize(cross(TW,V));
  float dist=length(cameraPosition-w.xyz);
  float wd=max(uW*(.6+.6*aR.y)*uThin*mix(1.,mix(.5,1.,smoothstep(.1,.55,P(0).y)),uCrop),uPx*dist)*(1.-.8*pow(t,4.))*(.45+.55*smoothstep(0.,.06,t));
  w.xyz+=sd*position.x*wd;
  vec3 n=normalize(vec3(p.x,(p.y-.1)*step(-.1,p.y),p.z+.1));
  vN=normalize(mat3(modelMatrix)*n);vT=TW;vV=V;vP=r0;vI=vec4(t,c.w,aR.y,aR.z);vR=position.x;
  gl_Position=projectionMatrix*viewMatrix*w;
}`;
const FRAG = `
precision highp float;
uniform vec3 uC0,uC1,uH0,uH1,uRim; uniform float uSweep,uCut,uFront,uAO;
varying vec3 vT,vP,vN,vV; varying vec4 vI; varying float vR;
float kk(vec3 T,vec3 L,vec3 V,float e){vec3 H=normalize(L+V);float d=dot(T,H);return pow(max(0.,1.-d*d),e*.5)*smoothstep(-1.,0.,d);}
void main(){
  #ifdef FALL
    if(vP.y>uCut||vP.x<uFront)discard;
  #else
    if(vP.y<uCut&&vP.x>uFront)discard;
  #endif
  float sw=smoothstep(0.,.35,uSweep*2.0-(1.1-vP.y)*.42+(vI.z-.5)*.22);
  vec3 col=mix(uC0,uC1,sw),hi=mix(uH0,uH1,sw);
  col*=.65+.75*vI.z; col=mix(col,hi*.55,step(.86,vI.w)*.35*smoothstep(.1,.8,vI.x));
  vec3 N=normalize(vN),T=normalize(vT+N*(.05+.16*(vI.z-.5))),T2=normalize(vT-N*(.12+.2*(vI.w-.5)));
  vec3 L1=normalize(vec3(-.55,.95,.75)),L2=normalize(vec3(.95,.25,-.35)),L3=normalize(vec3(-.9,.1,-.5));
  float d1=smoothstep(-.35,1.,dot(N,L1)),d2=smoothstep(-.1,1.,dot(N,L2)),d3=smoothstep(-.1,1.,dot(N,L3));
  float ao=mix(1.,mix(.16,1.,vI.y*vI.y),uAO);
  float s1=kk(T,L1,vV,190.),s2=kk(T2,L1,vV,34.);
  vec3 c=col*(.10+1.15*d1*sqrt(max(0.,1.-pow(dot(T,L1),2.))));
  c+=(hi*.40+.025)*s2*d1; c+=(hi*.6+.36)*s1*d1*(.45+.8*vI.z);
  float fr=pow(1.-abs(dot(N,vV)),2.6);
  c+=(uRim*.55+hi*.5)*fr*(kk(T,L2,vV,70.)*d2+.7*kk(T,L3,vV,70.)*d3)*(.35+vI.z);
  c*=ao*(1.-.28*abs(vR));
  c=c/(1.+c*.35);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`;

const tick = () => new Promise(r => setTimeout(r));
const lin = h => new THREE.Color(h);

export async function createStage(canvas, opt = {}) {
  const small = opt.small, S = opt.strands || (small ? 6400 : 12000);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.keep });
  if (!renderer.capabilities.isWebGL2) throw new Error('WebGL 2 is needed');
  renderer.setClearColor(0, 0); renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .5, 60), head = new THREE.Group(); scene.add(head);

  // softboxes for the steel to reflect
  { const s = new THREE.Scene(); s.background = lin('#0c0a0b'); const box = (w, h, x, y, z, c, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: lin(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    box(5, 2.2, -3, 5, 4, '#fff6ea', 9); box(1, 7, 6, 1, 1, '#ffe2c4', 7); box(7, .6, 0, -4, 4, '#ffffff', 2); box(1.4, 6, -6, 0, -1, '#ffffff', 5); box(4, .5, 1, 2, 7, '#ffffff', 6); box(9, 3, 1, -2.4, 8, '#f4e9e2', 5); box(9, 2.6, -1, 3.4, 8, '#ffffff', 6); box(2, 9, 8, 0, 6, '#ffffff', 1.6);
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(s, .02).texture; scene.environmentIntensity = 1; pm.dispose(); }
  const key = new THREE.DirectionalLight('#fff0e2', 2.5); key.position.set(-3, 5, 4.2);
  const rim = new THREE.DirectionalLight('#ffffff', 1.7); rim.position.set(5, 1.5, -2.5);
  const rim2 = new THREE.DirectionalLight('#ffffff', .9); rim2.position.set(-5, .5, -3); scene.add(key, rim, rim2);

  const skin = new THREE.MeshStandardMaterial({ color: '#87492c', roughness: .6, envMapIntensity: .18 });
  const scalpU = { uScalp: { value: lin('#0e0807') }, uTight: { value: 0 } };
  skin.onBeforeCompile = s => { Object.assign(s.uniforms, scalpU);
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vO;\nvoid main() {\nvO=position;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vO;uniform vec3 uScalp;uniform float uTight;\nvoid main() {')
      .replace('#include <color_fragment>', `#include <color_fragment>
      float hl=vO.z<0.?mix(-.1,-.52,smoothstep(0.,1.,vO.z/-.8)):mix(-.1,.62,smoothstep(.1,.82,vO.z));
      float sc=smoothstep(hl-.02,hl+mix(.05,.42,uTight),vO.y)*step(-1.,vO.y);
      diffuseColor.rgb=mix(diffuseColor.rgb,uScalp*.55,sc*mix(.97,.9,uTight));
      float top=smoothstep(-2.02,-2.06,vO.y+.42*smoothstep(.2,.95,abs(vO.x))*0.+.1*cos(vO.x*2.2));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.008,.009),top);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,1.,max(sc,top*.6));'); };
  head.add(new THREE.Mesh(meshBust(small ? .058 : .046), skin)); await tick();

  // ribbons
  const G = makeRoots(S), tex = {}; await tick();
  const need = async s => { if (!tex[s]) { tex[s] = groom(s, G); await tick(); } return tex[s]; };
  const geo = new THREE.InstancedBufferGeometry(), v = [], ix = [];
  for (let i = 0; i < N; i++) { v.push(-1, i, 0, 1, i, 0); if (i) { const a = i * 2; ix.push(a - 2, a - 1, a, a - 1, a + 1, a); } }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setIndex(ix);
  const R = new Float32Array(S * 4), Id = new Float32Array(S); G.roots.forEach((r, i) => { R.set(r.r, i * 4); Id[i] = i; });
  geo.setAttribute('aR', new THREE.InstancedBufferAttribute(R, 4)); geo.setAttribute('aI', new THREE.InstancedBufferAttribute(Id, 1)); geo.instanceCount = S;
  const U = { uA: { value: null }, uB: { value: null }, uMix: { value: 0 }, uTime: { value: 0 }, uWind: { value: 1 }, uThin: { value: 1 }, uCrop: { value: 0 }, uW: { value: small ? .0078 : .0056 }, uPx: { value: 0 }, uPtr: { value: new THREE.Vector2() },
    uFall: { value: 1 }, uFront: { value: 9 }, uCut: { value: CUT_Y }, uAO: { value: 1 }, uSweep: { value: 0 },
    uC0: { value: lin('#000') }, uC1: { value: lin('#000') }, uH0: { value: lin('#000') }, uH1: { value: lin('#000') }, uRim: { value: lin('#fff') } };
  const mat = d => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: U, side: 2, defines: d });
  const hair = new THREE.Mesh(geo, mat({})), fall = new THREE.Mesh(geo, mat({ FALL: 1 })); hair.frustumCulled = fall.frustumCulled = false; fall.visible = false; head.add(hair, fall);

  // scissors
  const steel = new THREE.MeshStandardMaterial({ color: '#e4dfdc', metalness: .62, roughness: .24, envMapIntensity: 1.5 }), brass = new THREE.MeshStandardMaterial({ color: '#d9a866', metalness: 1, roughness: .22, envMapIntensity: 1.15 });
  const half = f => { const g = new THREE.Group(), s = new THREE.Shape();
    s.moveTo(.16, -.075); s.lineTo(-.15, -.085); s.quadraticCurveTo(-1.1, -.07, -1.72, .012); s.quadraticCurveTo(-1, .03, -.1, .062); s.lineTo(.16, .07); s.closePath();
    const b = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .022, bevelEnabled: true, bevelThickness: .016, bevelSize: .014, bevelSegments: 3, curveSegments: 20 }), steel); b.scale.y = f; b.position.z = f * .022; g.add(b);
    const c = new THREE.CatmullRomCurve3([[.1, 0], [.4, -.01], [.72, -.09], [.93, -.17]].map(p => new THREE.Vector3(p[0], p[1] * f, f * .02)));
    const sh = new THREE.Mesh(new THREE.TubeGeometry(c, 24, .058, 12), steel); g.add(sh);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.2, .05, 16, 48), brass); ring.scale.set(1.22, .95, 1); ring.position.set(1.14, -.25 * f, f * .02); ring.rotation.z = -.25 * f; g.add(ring);
    if (f > 0) { const t = new THREE.Mesh(new THREE.CapsuleGeometry(.03, .2, 6, 12), brass); t.position.set(1.44, -.34, .02); t.rotation.z = 1.1; g.add(t); }
    return g; };
  const sc = new THREE.Group(), h1 = half(1), h2 = half(-1), screw = new THREE.Mesh(new THREE.CylinderGeometry(.062, .062, .13, 28), brass); screw.rotation.x = 1.571; sc.add(h1, h2, screw); scene.add(sc); sc.visible = false;

  // gajra: jasmine strung round the bun
  const petal = new THREE.SphereGeometry(1, 8, 6), pos = [], nor = [], idx = [];
  const add = (m) => { const g = petal.clone().applyMatrix4(m), b = pos.length / 3; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); for (const i of g.index.array) idx.push(i + b); };
  for (let i = 0; i < 5; i++) { const a = i * 1.2566; add(new THREE.Matrix4().makeRotationZ(a).multiply(new THREE.Matrix4().makeTranslation(.036, 0, .012)).multiply(new THREE.Matrix4().makeRotationY(-.5)).multiply(new THREE.Matrix4().makeScale(.037, .0165, .006))); }
  add(new THREE.Matrix4().makeScale(.013, .013, .013));
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); fg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); fg.setIndex(idx);
  const FN = 150, gaj = new THREE.InstancedMesh(fg, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .7, emissive: '#1f1b18', envMapIntensity: .22 }), FN), rr = rng(21), ob = new THREE.Object3D();
  for (let i = 0; i < FN; i++) { const a = i / FN * 6.2832 * 3, row = i % 3, q = rr() * .03, rad = .425 + (row - 1) * .034 + q; const bx = rad * Math.cos(a) * 1.02, by = -.2 + rad * Math.sin(a), bz = -1.13 - .05 * (row === 1 ? 1.3 : row ? .1 : .7) - q;
    ob.position.set(bx, by, bz + (Math.sin(a) > 0 ? -.02 : .0)); ob.lookAt(bx * 1.9, -.2 + (by + .2) * 1.9, bz - .75); ob.rotateZ(rr() * 6); ob.rotateX((rr() - .5) * .7); ob.scale.setScalar(1.25 + rr() * .5); ob.updateMatrix(); gaj.setMatrixAt(i, ob.matrix); }
  gaj.visible = false; head.add(gaj);

  let dpr = 1, W = 1, H = 1;
  const api = {
    ready: {}, S,
    async load(list) { for (const s of list) { await need(s); api.ready[s] = true; } },
    size(w, h, d) { W = w; H = h; dpr = d; renderer.setPixelRatio(d); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); },
    quality(k) { geo.instanceCount = Math.floor(S * k); U.uW.value = (small ? .0078 : .0056) / Math.sqrt(k); },
    draw(s) {
      // s: {a,b,mix, c0,c1,sweep, rot,tilt, x,y,h, cut(0..1), snip, sc(0..1), wind,time,ptr, rim}
      const A = tex[s.a] || tex.long, B = tex[s.b] || A; U.uA.value = A; U.uB.value = B; U.uMix.value = s.mix;
      const c0 = SHADES[s.c0], c1 = SHADES[s.c1]; U.uC0.value.set(c0.hex); U.uC1.value.set(c1.hex); U.uH0.value.set(c0.hi); U.uH1.value.set(c1.hi); U.uSweep.value = s.sweep; U.uRim.value.set(s.rim || '#fff');
      rim.color.set(s.rim || '#fff').lerp(new THREE.Color('#fff'), .5); rim2.color.copy(rim.color);
      scalpU.uScalp.value.set(c0.hex).lerp(U.uC1.value, clamp(s.sweep * 2.4));
      const w = k => (s.a === k ? 1 - s.mix : 0) + (s.b === k ? s.mix : 0), crop = w('crop'), bun = w('bun'); scalpU.uTight.value = crop; U.uAO.value = 1 - .45 * crop - .4 * bun;
      U.uCrop.value = crop; U.uThin.value = 1 - .3 * crop; U.uTime.value = s.time; U.uWind.value = s.wind * (1 - crop) * (1 - bun); U.uPtr.value.set(s.ptr || 0, 0);
      U.uFront.value = s.cut > 0 ? mix(1.35, -1.45, s.cut) : 9; fall.visible = s.cut > 0; U.uFall.value = 1 + (s.fall || 0) * 5;
      head.rotation.set(s.tilt || 0, Math.PI + s.rot, 0);
      gaj.visible = bun > .55; gaj.scale.setScalar(1); gaj.count = Math.floor(FN * clamp((bun - .55) / .42));
      sc.visible = s.sc > .001;
      if (sc.visible) { const open = .05 + .2 * Math.abs(Math.sin(s.snip * Math.PI)); h1.rotation.z = open; h2.rotation.z = -open;
        const fx = mix(1.35, -1.45, s.cut) ; sc.position.set(mix(4.2, clamp(fx + 1.25 * (s.scs || 1), .2 , 2.4), s.sc), CUT_Y + (1 - s.sc) * .5, 1.35); sc.rotation.set(-.35, .28, (1 - s.sc) * -.5 + .05); sc.scale.setScalar(s.scs || 1); }
      const d = s.h / 2 / Math.tan(cam.fov * Math.PI / 360); cam.position.set(-s.x, s.y, d); cam.rotation.set(0, 0, 0);
      U.uPx.value = .55 * 2 * Math.tan(cam.fov * Math.PI / 360) / (H * dpr);
      renderer.render(scene, cam);
    },
    renderer,
  };
  await api.load(['long']);
  return api;
}
