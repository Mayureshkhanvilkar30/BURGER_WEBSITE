// Moving between sections. Short hops scroll smoothly, far jumps use an orange zoom wipe.
import { calm, topOf } from './util.js';

export function sectionTop(id) {
  if (id === 'home') return 0;
  return topOf(document.getElementById(id)) - (id === 'reviews' ? 60 : 0);
}

let travelling = false;
export async function travelTo(id, { from: [x0, y0], dive, stage }) {
  if (travelling) return;
  const y = sectionTop(id), W = innerWidth, H = innerHeight;
  if (calm || (!dive && Math.abs(y - scrollY) < H * 1.6)) return scrollTo({ top: y, behavior: calm ? 'instant' : 'smooth' });
  travelling = true;
  const wipe = document.getElementById('wipe');
  const R = Math.hypot(Math.max(x0, W - x0), Math.max(y0, H - y0)) + 20;
  const at = (r) => `circle(${r}px at ${x0}px ${y0}px)`;
  if (dive && stage) stage.dive = performance.now(); // the burger rushes towards the camera
  await wipe.animate({ clipPath: [at(0), at(R)] }, { duration: 620, delay: dive ? 260 : 0, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' }).finished;
  scrollTo({ top: y, behavior: 'instant' });
  if (stage) { stage.dive = 0; stage.snap = true; }
  await new Promise((r) => setTimeout(r, 120));
  await wipe.animate({ clipPath: [`circle(${Math.hypot(W, H)}px at 50% 0px)`, 'circle(0px at 50% 0px)'] }, { duration: 760, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' }).finished;
  travelling = false;
}
