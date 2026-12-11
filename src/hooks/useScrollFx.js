// Scroll effects for normal sections, switched on with data attributes:
//   data-fx            fade in from below, fade out at the top
//   data-p="0.2"       parallax, the number is the speed
//   data-kb            slow zoom on a picture
//   data-zoom          grows into place
import { useEffect } from 'react';
import { calm, clamp, smooth, topOf } from '../lib/util.js';

let fx = [], H = 0;
export function refreshScrollFx() {
  H = innerHeight;
  fx = [...document.querySelectorAll('[data-fx],[data-p],[data-kb],[data-zoom]')].map((el) => ({
    el, d: el.dataset, top: topOf(el), h: el.offsetHeight,
    lag: el.matches('.card,.social-row figure') ? [...el.parentElement.children].indexOf(el) % 4 : 0,
  }));
  paint(true);
}
function paint(force) {
  const y = scrollY;
  for (const f of fx) {
    const t = f.top - y;
    if (!force && (t > H * 2.5 || t + f.h < -H * 1.5)) continue;
    const c = (t + f.h / 2 - H / 2) / H; // 0 when centred on screen
    if ('fx' in f.d) {
      const a = smooth(0, 0.2, (H - t) / H - 0.02 - f.lag * 0.035), b = smooth(-0.02, 0.13, (t + f.h) / H);
      f.el.style.opacity = a * b;
      if (!calm) f.el.style.transform = `translate3d(0,${((1 - a) * 70 - (1 - b) * 30).toFixed(1)}px,0) scale(${(0.94 + 0.06 * a).toFixed(4)})`;
    }
    if (calm) continue;
    if (f.d.p) f.el.style.transform = `translate3d(0,${(c * H * +f.d.p * 1.6).toFixed(1)}px,0)`;
    if ('kb' in f.d) f.el.style.transform = `scale(${(1.04 + 0.16 * clamp(c + 0.5)).toFixed(4)})`;
    if ('zoom' in f.d) f.el.style.transform = `scale(${(0.55 + 0.45 * smooth(0.75, 0.05, c)).toFixed(4)})`;
  }
}
export function useScrollFx() {
  useEffect(() => {
    let queued = 0, timer;
    const onScroll = () => { queued ||= requestAnimationFrame(() => { queued = 0; paint(); }); };
    const ro = new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(refreshScrollFx, 80); });
    addEventListener('scroll', onScroll, { passive: true });
    ro.observe(document.body);
    return () => { removeEventListener('scroll', onScroll); ro.disconnect(); clearTimeout(timer); };
  }, []);
}
