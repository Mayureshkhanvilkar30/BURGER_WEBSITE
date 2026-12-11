// The burger as real 3D shapes. Every surface wears a texture taken from a real food photo (src/assets/skin).
import * as THREE from 'three';
import { SimplexNoise } from 'three/examples/jsm/math/SimplexNoise.js';
import crust from '../assets/skin/crust.webp?inline';
import crustTop from '../assets/skin/crust-top.webp?inline';
import crumb from '../assets/skin/crumb.webp?inline';
import crumbTop from '../assets/skin/crumb-top.webp?inline';
import pattyTop from '../assets/skin/patty-top.webp?inline';
import pattySide from '../assets/skin/patty-side.webp?inline';
import onionSide from '../assets/skin/onion-side.webp?inline';
import tomatoTop from '../assets/skin/tomato-top.webp?inline';
import tomatoSide from '../assets/skin/tomato-side.webp?inline';
import pickleSkin from '../assets/skin/pickle.webp?inline';
import leaf from '../assets/skin/leaf.webp?inline';
// (?inline because browsers refuse separate image files in WebGL when the page is opened from disk)

const SKIN = { crust, crustTop, crumb, crumbTop, pattyTop, pattySide, onionSide, tomatoTop, tomatoSide, pickleSkin, leaf };
const TAU = Math.PI * 2;
function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const simplex = new SimplexNoise({ random: rng(7) });
const n3 = (x, y, z) => simplex.noise3d(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const spow = (x, p) => Math.sign(x) * Math.abs(x) ** p;

/* ---------- helpers ---------- */
// Surface closed in u. fn(u, v, out) writes out.p (point), out.w (1 top face, 0 side, -1 underside), out.s (height on the side, 0..1)
function surface(nu, nv, fn) {
  const n = (nu + 1) * (nv + 1), pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), face = new Float32Array(n);
  const o = { p: new THREE.Vector3(), w: 0, s: 0 };
  for (let b = 0, i = 0; b <= nv; b++) for (let a = 0; a <= nu; a++, i++) {
    o.s = b / nv; fn(a === nu ? 0 : a / nu, b / nv, o);
    o.p.toArray(pos, i * 3); uv[i * 2] = a / nu; uv[i * 2 + 1] = o.s; face[i] = o.w;
  }
  const idx = [];
  for (let b = 0; b < nv; b++) for (let a = 0; a < nu; a++) { const p = b * (nu + 1) + a, q = p + nu + 1; idx.push(p, q, p + 1, q, q + 1, p + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('face', new THREE.BufferAttribute(face, 1));
  g.setIndex(idx); g.computeVertexNormals();
  const nr = g.attributes.normal, A = new THREE.Vector3(), B = new THREE.Vector3();
  for (let b = 0; b <= nv; b++) { // weld the seam so no line shows
    const s = b * (nu + 1), e = s + nu;
    A.fromBufferAttribute(nr, s).add(B.fromBufferAttribute(nr, e)).normalize();
    nr.setXYZ(s, A.x, A.y, A.z); nr.setXYZ(e, A.x, A.y, A.z);
  }
  return g;
}

export const closed = { value: 1 }; // 1 = burger closed: the hidden inner faces go dark
// side photo wraps around (mirrored, `around` times), top and bottom photos are projected straight down
function skin(T, { side, top, bottom, around = 4, R = 1, topMix = [0.25, 0.75], bump = 1, tintTop = '#fff', tintSide = '#fff', glow = 0, shade = 1, gain = 1, planar = 1, ...phys }) {
  const m = new THREE.MeshPhysicalMaterial({ map: T[side || top], ...phys });
  m.customProgramCacheKey = () => 'skin';
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, {
      tS: { value: T[side || top] }, tT: { value: T[top || side] }, tB: { value: T[bottom || top || side] }, uClosed: closed,
      uK: { value: new THREE.Vector4(around, 1 / R, bump, glow) }, uMix: { value: new THREE.Vector3(...topMix, planar) }, uShade: { value: shade },
      cT: { value: new THREE.Color(tintTop) }, cS: { value: new THREE.Color(tintSide).multiplyScalar(gain) },
    });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float face; varying float vFace; varying vec3 vP; varying vec2 vU;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFace = face; vP = position; vU = uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D tS, tT, tB; uniform vec4 uK; uniform vec3 uMix, cT, cS; uniform float uClosed, uShade;
      varying float vFace; varying vec3 vP; varying vec2 vU; vec3 skinCol;
      vec3 skinAt(vec2 u, vec3 p) {
        vec2 pl = p.xz * uK.y * 0.5 * uMix.z + 0.5;
        vec3 cap = (vFace > 0.0 ? texture2D(tT, pl).rgb : texture2D(tB, pl).rgb) * cT;
        return mix(texture2D(tS, vec2(u.x * uK.x, u.y)).rgb * cS, cap, smoothstep(uMix.x, uMix.y, abs(vFace)));
      }`)
      .replace('#include <map_fragment>', `
        skinCol = skinAt(vU, vP);
        diffuseColor.rgb *= skinCol;`)
      .replace('#include <normal_fragment_maps>', `
        { float h = dot(skinCol, vec3(1.0));
          vec2 dh = vec2(dot(skinAt(vU + dFdx(vU), vP + dFdx(vP)), vec3(1.0)) - h, dot(skinAt(vU + dFdy(vU), vP + dFdy(vP)), vec3(1.0)) - h) * uK.z * 0.008;
          vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx);
          float det = dot(sx, r1); vec3 gr = sign(det) * (dh.x * r1 + dh.y * r2);
          normal = normalize(abs(det) * normal - gr); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += skinCol * uK.w;')
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
        gl_FragColor.rgb *= 1.0 - uClosed * uShade * abs(vFace) * 0.72 * (1.0 - smoothstep(0.72, 1.04, length(vP.xz) * uK.y));`);
  };
  return m;
}
const mesh = (g, m) => { const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = true; return x; };
const plain = (o) => new THREE.MeshPhysicalMaterial(o);

// rounded disc: bottom face, round side, top face
function disc({ nu, nv, R, H, edge = H / 2, pow = 0.6, shape = () => 1, move }) {
  const nrm = new THREE.Vector3();
  return surface(nu, nv, (u, v, o) => {
    const a = u * TAU, c = Math.cos(a), s = Math.sin(a); let r, y;
    if (v < 0.3) { r = (v / 0.3) * (R - edge); y = -H / 2; nrm.set(0, -1, 0); o.w = -1; o.s = 0; }
    else if (v > 0.7) { r = ((1 - v) / 0.3) * (R - edge); y = H / 2; nrm.set(0, 1, 0); o.w = 1; o.s = 1; }
    else {
      const f = ((v - 0.3) / 0.4 - 0.5) * Math.PI;
      r = R - edge + edge * Math.cos(f) ** pow; y = (H / 2) * spow(Math.sin(f), 0.85);
      nrm.set(Math.cos(f) * c, Math.sin(f), Math.cos(f) * s); o.w = spow(Math.sin(f), 5); o.s = y / H + 0.5;
    }
    r *= shape(a);
    o.p.set(c * r, y, s * r);
    if (move) o.p.addScaledVector(nrm, move(o.p.x, y, o.p.z));
  });
}

/* ---------- bread ---------- */
const profile = (pts) => { const c = new THREE.SplineCurve(pts.map((p) => new THREE.Vector2(...p))); c.arcLengthDivisions = 400; return c; };
function crown(T, q) {
  const c = profile([[0, 0.03], [0.5, 0.015], [0.84, 0], [0.96, 0.025], [1.035, 0.1], [1.07, 0.23], [1.045, 0.4], [0.955, 0.57], [0.79, 0.71], [0.56, 0.81], [0.28, 0.865], [0, 0.88]]);
  const t = new THREE.Vector2(), RIM = 0.355; // share of the outline that is the cut face
  const at = (u, v, p) => {
    c.getPointAt(v, t);
    const a = u * TAU, x = Math.cos(a) * t.x, z = Math.sin(a) * t.x;
    const d = (0.03 * n3(x * 1.2, t.y * 1.4, z * 1.2) + 0.007 * n3(x * 4, t.y * 4, z * 4)) * smooth(0, 0.2, t.y);
    return p.set(x * (1 + d), t.y * (1 + d), z * (1 + d));
  };
  const g = surface(Math.round(150 * q), Math.round(100 * q), (u, v, o) => {
    at(u, v, o.p);
    o.s = clamp((v - RIM) / (1 - RIM)); o.w = v < RIM ? -smooth(RIM, RIM - 0.04, v) : o.s;
  });
  const group = new THREE.Group();
  group.add(mesh(g, skin(T, { side: 'crust', top: 'crustTop', bottom: 'crumbTop', around: 4, R: 1.02, topMix: [0.42, 0.72], bump: 1.1, tintSide: '#f3c08c', tintTop: '#f0b27c', roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.38, glow: 0.02 })));

  // sesame: teardrop seeds pressed into the crust
  const seed = new THREE.SphereGeometry(1, 10, 7), sp = seed.attributes.position;
  for (let i = 0; i < sp.count; i++) { const z = sp.getZ(i), k = 1 - 0.55 * smooth(-0.3, 1, z); sp.setXYZ(i, sp.getX(i) * 0.0245 * k, sp.getY(i) * 0.0125 * k, z * 0.041); }
  seed.computeVertexNormals();
  const r = rng(21), put = [], P = new THREE.Vector3(), Q = new THREE.Vector3(), R = new THREE.Vector3(), N = new THREE.Vector3();
  for (let k = 0; k < 9000 && put.length < 400; k++) {
    const u = r(), v = 0.5 + 0.495 * Math.sqrt(r());
    at(u, v, P);
    if (P.y < 0.3 || r() > smooth(0.26, 0.66, P.y) + 0.06 + 0.25 * n3(P.x * 2, 4, P.z * 2)) continue;
    if (put.some((o) => o.p.distanceToSquared(P) < 0.0042)) continue;
    at(u + 0.004, v, Q); at(u, v - 0.006, R);
    N.crossVectors(Q.sub(P), R.sub(P)).normalize(); if (N.y < 0) N.negate();
    put.push({ p: P.clone(), n: N.clone(), a: r() * TAU, s: 0.78 + r() * 0.36, t: r(), l: r() - 0.5 });
  }
  const inst = new THREE.InstancedMesh(seed, plain({ roughness: 0.38, clearcoat: 0.4, clearcoatRoughness: 0.3 }), put.length);
  const m = new THREE.Matrix4(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), side = new THREE.Vector3(1, 0, 0);
  put.forEach((s, i) => {
    qa.setFromUnitVectors(up, s.n).multiply(qb.setFromAxisAngle(up, s.a)).multiply(qb.setFromAxisAngle(side, s.l * 0.35));
    m.compose(s.p.addScaledVector(s.n, 0.005), qa, P.setScalar(s.s)); inst.setMatrixAt(i, m);
    inst.setColorAt(i, new THREE.Color('#ecc88a').lerp(new THREE.Color('#b9772f'), s.t ** 1.4));
  });
  inst.receiveShadow = true;
  group.add(inst);
  return group;
}
function base(T, q) {
  const c = profile([[0, 0], [0.5, 0], [0.86, 0.008], [0.975, 0.05], [1.035, 0.15], [1.04, 0.27], [1.01, 0.36], [0.95, 0.395], [0.5, 0.4], [0, 0.4]]), t = new THREE.Vector2();
  const g = surface(Math.round(150 * q), Math.round(80 * q), (u, v, o) => {
    c.getPointAt(v, t);
    const a = u * TAU, x = Math.cos(a) * t.x, z = Math.sin(a) * t.x, d = 0.022 * n3(x * 1.4 + 9, t.y * 2, z * 1.4);
    const top = smooth(0.375, 0.398, t.y) * (v > 0.5 ? 1 : 0);
    o.p.set(x * (1 + d), t.y + top * 0.012 * n3(x * 7, 2, z * 7), z * (1 + d));
    o.w = v < 0.4 ? -smooth(0.05, 0.005, t.y) : top; o.s = 0.7 - 0.62 * clamp(t.y / 0.4);
  });
  return mesh(g, skin(T, { side: 'crust', top: 'crumb', bottom: 'crust', around: 4, R: 1.02, topMix: [0.3, 0.9], bump: 1.3, tintTop: '#ffe9c4', tintSide: '#f6c896', roughness: 0.55, clearcoat: 0.12, clearcoatRoughness: 0.5, glow: 0.03 }));
}

/* ---------- fillings ---------- */
function patty(T, q) {
  const g = disc({
    nu: Math.round(260 * q), nv: Math.round(110 * q), R: 1.04, H: 0.34, edge: 0.15, pow: 0.55, shape: (a) => 1 + 0.02 * Math.sin(a * 3 + 1) + 0.012 * Math.sin(a * 7),
    move: (x, y, z) => { const k = 0.45 + 0.55 * smooth(0.82, 0.98, Math.hypot(x, z)); return 0.035 * n3(x * 2.4, y * 2.4, z * 2.4) + k * (0.028 * n3(x * 7, y * 7, z * 7) + 0.016 * n3(x * 17, y * 17, z * 17)); },
  });
  return mesh(g, skin(T, { side: 'pattySide', top: 'pattyTop', around: 4, R: 1.06, topMix: [0.1, 0.8], bump: 3, tintTop: '#b99a72', tintSide: '#d8b09a', roughness: 0.5, clearcoat: 0.45, clearcoatRoughness: 0.3 }));
}
function cheese(q) {
  const melt = [0.2, 0.08, 0.24, 0.13], T = 0.017;
  const bend = (rho, t, a, o) => {
    const R0 = 1.06, b = 0.09; let x = rho, y = 0, nx = 0, ny = 1;
    if (rho > R0) {
      const s = rho - R0, f = Math.min(s / b, 1.35);
      x = R0 + b * Math.sin(f); y = -b * (1 - Math.cos(f)); nx = Math.sin(f); ny = Math.cos(f);
      const rest = s - f * b; if (rest > 0) { x += rest * Math.cos(f); y -= rest * Math.sin(f); }
    }
    x += nx * t; y += ny * t + 0.014 * n3(Math.cos(a) * rho * 2 + 5, 0, Math.sin(a) * rho * 2);
    x += 0.02 * n3(Math.cos(a) * 3, y * 4, Math.sin(a) * 3) * smooth(1.06, 1.3, rho);
    o.set(Math.cos(a) * x, y, Math.sin(a) * x);
  };
  const g = surface(Math.round(240 * q), Math.round(80 * q), (u, v, o) => {
    const a = u * TAU, n = 8;
    let R = 1.07 / (Math.abs(Math.cos(a)) ** n + Math.abs(Math.sin(a)) ** n) ** (1 / n);
    R += Math.abs(Math.sin(2 * a)) ** 5 * melt[Math.floor(u * 4) % 4] + 0.04 * n3(Math.cos(a) * 2.6, 3, Math.sin(a) * 2.6);
    if (v < 0.46) bend((v / 0.46) * R, -T, a, o.p);
    else if (v > 0.54) bend(((1 - v) / 0.46) * R, T, a, o.p);
    else { const f = ((v - 0.46) / 0.08 - 0.5) * Math.PI; bend(R + T * 1.2 * Math.cos(f), T * Math.sin(f), a, o.p); }
  });
  const m = mesh(g, plain({ color: '#f5a21f', roughness: 0.36, clearcoat: 0.3, clearcoatRoughness: 0.35, emissive: '#d87500', emissiveIntensity: 0.12, side: THREE.DoubleSide }));
  m.rotation.y = 0.5;
  return m;
}
function tomatoes(T, q) {
  const g = disc({ nu: Math.round(80 * q), nv: 40, R: 0.6, H: 0.11, edge: 0.04, pow: 0.7, shape: (a) => 1 + 0.018 * Math.sin(a * 4 + 1) + 0.012 * Math.sin(a * 3), move: (x, y, z) => 0.006 * n3(x * 6, y, z * 6) });
  const m = skin(T, { side: 'tomatoSide', top: 'tomatoTop', around: 4, R: 0.6, topMix: [0.3, 0.95], bump: 1, shade: 0, tintTop: '#ffb59c', tintSide: '#ffb0a0', roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.08, glow: 0.05 });
  const grp = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const s = mesh(g, m), a = (i / 4) * TAU + 0.95;
    s.position.set(Math.cos(a) * 0.55, [0, 0.07, 0.015, 0.085][i], Math.sin(a) * 0.55);
    s.rotation.set(Math.sin(a) * 0.07, i * 1.3, -Math.cos(a) * 0.07); grp.add(s);
  }
  return grp;
}
function onions(T, q) {
  const grp = new THREE.Group(), r = rng(4);
  const mat = skin(T, { side: 'onionSide', top: 'onionSide', around: 6, R: 0.5, topMix: [2, 3], bump: 0.6, shade: 0, tintSide: '#fffdf8', roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.14, glow: 0.1 });
  const ring = (R, W, H, sd) => surface(Math.round(90 * q), 24, (u, v, o) => {
    const a = u * TAU, f = v * TAU, w = 1 + 0.025 * Math.sin(a * 2 + sd) + 0.012 * Math.sin(a * 5 + sd * 2);
    const x = (R + (W / 2) * spow(Math.cos(f), 0.5)) * w;
    o.p.set(Math.cos(a) * x, (H / 2) * spow(Math.sin(f), 0.5) + 0.012 * Math.sin(a * 2 + sd), Math.sin(a) * x);
    o.w = 0; o.s = 0.5 + 0.42 * Math.sin(f);
  });
  for (let i = 0; i < 3; i++) {
    const s = new THREE.Group(), a = (i / 3) * TAU + 0.3;
    [0.5, 0.365, 0.235].forEach((R, k) => { const m = mesh(ring(R, 0.115, 0.13 - k * 0.01, i * 3 + k), mat); m.position.y = (r() - 0.5) * 0.03; s.add(m); });
    s.position.set(Math.cos(a) * 0.56, [0, 0.06, 0.035][i], Math.sin(a) * 0.56); s.rotation.set(Math.sin(a) * 0.09, i, -Math.cos(a) * 0.09); grp.add(s);
  }
  return grp;
}
const blob = (sx, sy, sz, sd, mat) => {
  const g = new THREE.SphereGeometry(1, 40, 28), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.09 * n3(x * 1.3 + sd, y * 1.3, z * 1.3); p.setXYZ(i, x * k * sx, (y < 0 ? y * 0.6 : y) * k * sy, z * k * sz); }
  g.computeVertexNormals(); return mesh(g, mat);
};
function pickles(T, q) {
  const grp = new THREE.Group(), L = 0.98, W = 0.36, H = 0.075;
  // long crinkle-cut slices; u runs around the outline, the photo is laid straight on top
  const g = surface(Math.round(110 * q), 40, (u, v, o) => {
    const a = u * TAU, c = spow(Math.cos(a), 0.62), s = spow(Math.sin(a), 0.5);
    let k, y;
    if (v < 0.4) { k = v / 0.4; y = -H / 2; o.w = -1; } else if (v > 0.6) { k = (1 - v) / 0.4; y = H / 2; o.w = 1; }
    else { const f = ((v - 0.4) / 0.2 - 0.5) * Math.PI; k = 1 + 0.03 * Math.cos(f); y = (H / 2) * Math.sin(f); o.w = spow(Math.sin(f), 3); }
    const x = c * L * k, z = s * W * k * (1 - 0.08 * c);
    o.p.set(x, y + 0.016 * Math.cos(z * 46) * smooth(1.02, 0.85, k) + 0.02 * Math.sin(x * 2.6), z); o.s = 0.5;
  });
  const uv = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + p.getZ(i) / W / 2.06, 0.5 + p.getX(i) / L / 2.04);
  const mat = skin(T, { side: 'pickleSkin', top: 'pickleSkin', around: 1, R: 1, topMix: [3, 4], bump: 1.4, shade: 0.8, tintSide: '#d0c660', roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1, glow: 0.03 });
  [[-0.66, 0, 0.0], [0.02, 0.03, 0.05], [0.68, 0.01, -0.04]].forEach(([z, y, r], i) => { const m = mesh(g, mat); m.position.set(i === 1 ? 0.03 : 0, y, z); m.rotation.y = r + (i === 2 ? Math.PI : 0); m.scale.x = i === 1 ? 1.05 : 0.84; grp.add(m); });
  const red = plain({ color: '#b3120a', roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05, emissive: '#7a0500', emissiveIntensity: 0.25 });
  [[-0.5, 0.86, 0.14], [0.16, 0.98, 0.12], [0.66, 0.74, 0.16], [0.98, -0.1, 0.13], [-0.3, -0.92, 0.14], [0.5, -0.8, 0.13], [-0.98, 0.1, 0.12], [0.05, 0.1, 0.22], [-0.45, -0.25, 0.17], [0.5, 0.2, 0.18]].forEach(([x, z, s], i) => { const m = blob(s * 1.15, s * 0.62, s, i * 3, red); m.position.set(x, 0.06, z); m.rotation.y = i; grp.add(m); });
  grp.rotation.y = 0.35;
  return grp;
}
function lettuce(T, q) {
  const grp = new THREE.Group();
  const mat = skin(T, { side: 'leaf', top: 'leaf', around: 10, R: 1.2, topMix: [2, 3], bump: 1.6, shade: 0, gain: 1.9, tintSide: '#e6ff8a', roughness: 0.5, clearcoat: 0.22, clearcoatRoughness: 0.35, glow: 0.2 });
  mat.side = THREE.DoubleSide;
  const leafRing = (sd, R0, lift) => {
    const ph = (c, s, k) => 2.4 * n3(c * 1.7, sd + k, s * 1.7);
    return surface(Math.round(520 * q), Math.round(48 * q), (u, v, o) => {
      const a = u * TAU, c = Math.cos(a), s = Math.sin(a), e = v ** 4, f = v ** 8;
      const torn = 1 + 0.09 * n3(c * 2, sd, s * 2) + 0.05 * n3(c * 9, sd, s * 9) + 0.02 * n3(c * 26, sd, s * 26);
      const w1 = a * 7 + ph(c, s, 1), w2 = a * 19 + ph(c, s, 5) * 2, w3 = a * 43 + ph(c, s, 9) * 3;
      const tw = a + e * 0.05 * Math.cos(w1) + f * 0.055 * Math.cos(w2) + v ** 14 * 0.022 * Math.cos(w3); // frill folds over itself
      const r = v * R0 * torn + f * 0.05 * Math.sin(w2 + 1.3);
      const y = e * (0.07 * Math.sin(w1) + lift) + f * 0.07 * Math.sin(w2) + v ** 14 * 0.04 * Math.sin(w3) - 0.07 * smooth(0.86, 1.25, r) + 0.012 * n3(c * r * 5, sd, s * r * 5);
      o.p.set(Math.cos(tw) * r, y, Math.sin(tw) * r); o.w = 0; o.s = v * 1.8;
    });
  };
  [[1, 1.2, 0.0], [5, 1.17, 0.05], [9, 1.1, 0.1]].forEach(([sd, R, l], i) => { const m = mesh(leafRing(sd, R, l), mat); m.position.y = i * 0.03; m.rotation.y = i * 1.1; grp.add(m); });
  // mayo, running over the leaves in a few places
  const drips = [[1.25, 0.52, 0.2], [2.0, 0.36, 0.14], [0.5, 0.46, 0.16], [3.6, 0.48, 0.18], [5.0, 0.44, 0.16]];
  const g = surface(Math.round(220 * q), 46, (u, v, o) => {
    const a = u * TAU, c = Math.cos(a), s = Math.sin(a);
    let R = 0.66 + 0.08 * n3(c * 2, 4, s * 2), d = 0;
    for (const [at, len, w] of drips) { const k = Math.exp(-(((Math.atan2(Math.sin(a - at), Math.cos(a - at))) / w) ** 2)); R += k * len; d = Math.max(d, k); }
    const v2 = Math.min(1, v * 1.12), r = v2 * R, tip = 1 - v2 ** 5, th = 0.085 + 0.02 * d * smooth(0.5, 0.95, v2);
    o.p.set(c * r, 0.1 + th * Math.sqrt(Math.max(0, tip)) - (v > 0.893 ? (v - 0.893) * 0.25 : 0) - 0.5 * Math.max(0, r - 0.97) + 0.022 * n3(c * r * 2.2, 1, s * r * 2.2), s * r);
  });
  grp.add(mesh(g, plain({ color: '#fffaf0', roughness: 0.2, clearcoat: 0.9, clearcoatRoughness: 0.1, emissive: '#fff0d8', emissiveIntensity: 0.28, side: THREE.DoubleSide })));
  return grp;
}

/* ---------- the stack, top to bottom. y = height in the closed burger, mid = centre of the part, w/h = its size ---------- */
const MID = 1.06;
export const LAYERS = [
  { id: 'crown', y: 1.3, mid: 0.42, w: 2.15, h: 0.88, make: crown },
  { id: 'lettuce', y: 1.17, mid: 0.02, w: 2.6, h: 0.4, make: lettuce },
  { id: 'tomato', y: 1.07, mid: 0.04, w: 2.2, h: 0.26, make: tomatoes },
  { id: 'onions', y: 0.955, mid: 0.04, w: 2.1, h: 0.24, make: onions },
  { id: 'pickles', y: 0.84, mid: 0.05, w: 2.1, h: 0.24, make: pickles },
  { id: 'cheese', y: 0.785, mid: -0.06, w: 2.4, h: 0.3, make: (T, q) => cheese(q) },
  { id: 'patty', y: 0.58, mid: 0, w: 2.1, h: 0.36, make: patty },
  { id: 'base', y: 0, mid: 0.2, w: 2.1, h: 0.4, make: base },
].map((l) => ({ ...l, y: l.y + l.mid - MID }));
export const BOTTOM = -MID;

const tick = () => new Promise((r) => setTimeout(r, 20));
export async function loadBurger(renderer, onProgress = () => {}, q = 1) {
  const T = {};
  await Promise.all(Object.entries(SKIN).map(async ([k, src]) => {
    const img = new Image(); img.src = src; await img.decode();
    const t = new THREE.Texture(img);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true; T[k] = t;
  }));
  const layers = [];
  for (let i = LAYERS.length - 1; i >= 0; i--) { // base first, the loader stacks upwards
    const l = LAYERS[i], g = new THREE.Group(), m = l.make(T, q);
    m.position.y = -l.mid; g.add(m); layers[i] = g;
    onProgress(LAYERS.length - i); await tick();
  }
  return layers;
}
