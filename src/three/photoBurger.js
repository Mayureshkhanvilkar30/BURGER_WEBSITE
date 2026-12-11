// Turns the cut-out photo layers (made by tools/cut-layers.mjs) into 3D objects.
// Each one is wrapped on a gentle curve, so it shows real depth when the view turns.
import * as THREE from 'three';
import meta from '../assets/burger/layers.json';
import crown from '../assets/burger/crown.webp?inline';
import lettuce from '../assets/burger/lettuce.webp?inline';
import tomato from '../assets/burger/tomato.webp?inline';
import onions from '../assets/burger/onions.webp?inline';
import pickles from '../assets/burger/pickles.webp?inline';
import cheese from '../assets/burger/cheese.webp?inline';
import patty from '../assets/burger/patty.webp?inline';
import base from '../assets/burger/base.webp?inline';
import whole from '../assets/burger/whole.webp?inline';
// (?inline because browsers refuse separate image files in WebGL when the page is opened from disk)

const SRC = { crown, lettuce, tomato, onions, pickles, cheese, patty, base };
const UNIT = 1000;             // photo pixels per 3D unit
const CX = 1555, CY = 967;     // centre of the burger in the photo
const box = (m) => ({ x: (m.x + m.w / 2 - CX) / UNIT, y: (CY - m.y - m.h / 2) / UNIT, w: m.w / UNIT, h: m.h / UNIT });

export const LAYERS = Object.keys(SRC).map((id) => ({ id, ...box(meta[id]) }));
// front pieces sit slightly nearer to the viewer, as they do in the real burger
const DEPTH = { crown: 0, lettuce: 0.02, tomato: 0.03, onions: 0.05, pickles: 0.06, cheese: 0.04, patty: 0.01, base: 0 };

const R = 1.75;
function curved(b, cx) {
  const g = new THREE.PlaneGeometry(b.w, b.h, 48, 6), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + cx, y = p.getY(i) / (b.h / 2);
    p.setXYZ(i, x, p.getY(i), Math.sqrt(R * R - Math.min(x * x, R * R * 0.98)) - R + 0.62 - 0.05 * y * y);
  }
  g.computeVertexNormals();
  return g;
}
async function photo(src, renderer) {
  const img = new Image();
  img.src = src;
  await img.decode();
  const t = new THREE.Texture(img);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  t.needsUpdate = true;
  renderer.initTexture(t);
  return t;
}

export async function loadBurger(renderer, onProgress) {
  const make = async (src, b, order) => {
    const m = new THREE.Mesh(curved(b, b.x), new THREE.MeshBasicMaterial({ map: await photo(src, renderer), transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide }));
    m.renderOrder = order;
    return m;
  };
  const order = { base: 1, patty: 2, crown: 3, lettuce: 5, tomato: 4, cheese: 6, onions: 7, pickles: 8 };
  const layers = [];
  for (let i = LAYERS.length - 1; i >= 0; i--) { // base first, the loader stacks upwards
    const l = LAYERS[i], g = new THREE.Group(), m = await make(SRC[l.id], l, order[l.id]);
    m.position.z = DEPTH[l.id];
    g.add(m);
    layers[i] = g;
    onProgress(LAYERS.length - i);
    await new Promise((r) => setTimeout(r, 70));
  }
  const full = await make(whole, box(meta.whole), 10);
  full.position.y = box(meta.whole).y;
  return { layers, whole: full };
}

export function softShadowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, 'rgba(60,18,0,.85)'); r.addColorStop(0.55, 'rgba(60,18,0,.6)'); r.addColorStop(0.78, 'rgba(60,18,0,.2)'); r.addColorStop(1, 'rgba(60,18,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}
