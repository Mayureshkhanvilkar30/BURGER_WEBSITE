// The scroll-driven burger: real 3D parts with photo textures. React mounts the markup, this moves it every frame
// (writing styles directly, because re-rendering React 60 times a second would be slow).
import * as THREE from 'three';
import { BOTTOM, LAYERS, closed, loadBurger } from './burger.js';
import { setupStudio, softShadowTexture } from './studio.js';
import { calm, clamp, mix, smooth } from '../lib/util.js';

// Timeline, measured in screen-heights scrolled
const N = LAYERS.length;
const T0 = 2.15;          // first layer is in focus
const S = 0.85;           // scroll per layer
const TE = T0 + N * S;    // last layer done
const TC = TE + 1.25;     // burger closed again, "Explore" showing
const GAP = 0.66, FOV = 26, TAN = 2 * Math.tan((FOV * Math.PI) / 360);

// where to scroll (in screen-heights) to land on a layer
export const stepScroll = (i) => T0 + (i + 0.5) * S;

// root: the pinned element. Returns { frame, start, resize, dispose, dive, snap }
export async function createStage(root, layerData, onProgress) {
  const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
  const renderer = new THREE.WebGLRenderer({ canvas: $('.scene'), antialias: true, alpha: true, powerPreference: 'high-performance' });
  const small = Math.min(innerWidth, innerHeight) < 600;
  const scene = new THREE.Scene();
  const studio = setupStudio(renderer, scene, small ? 1024 : 1536);
  renderer.shadowMap.autoUpdate = false;
  let tickNo = 0;
  const cam = new THREE.PerspectiveCamera(FOV, 1, 0.5, 80);
  const burger = new THREE.Group();
  scene.add(burger);
  const layers = await loadBurger(renderer, onProgress, small ? 0.6 : 0.75);
  burger.add(...layers);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 3.3), new THREE.MeshBasicMaterial({ map: softShadowTexture(), transparent: true, depthWrite: false, toneMapped: false }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = BOTTOM - 0.005; scene.add(ground);
  await document.fonts.ready;

  const st = { dive: 0, snap: false, dpr: Math.min(devicePixelRatio || 1, small ? 2 : 1.75) };
  const el = {
    pin: root, tabBar: $('.tabs'), disc: $('.disc'), title: $('.title'), t1: $('.title').children[0], t2: $('.title').children[1],
    sub: $('.hero-sub'), cta: $('.hero-cta'), hint: $('.hint'), bits: $$('.bits img'), open: $('.open-line'), explore: $('.explore'),
    leader: $('.leader'), lp: $('.leader path'), lc: $('.leader circle'), steps: $$('.step'), tabs: $$('.tabs button'),
  };
  const bgs = layerData.map((l) => new THREE.Color(l.bg)), orange = new THREE.Color('#F47C20'), bg = new THREE.Color(), tmp = new THREE.Color();
  const bgAt = (f) => { const i = Math.floor(f); return tmp.copy(bgs[i]).lerp(bgs[Math.min(N - 1, i + 1)], f - i); };
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const onMove = (e) => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; };
  if (!calm && matchMedia('(hover:hover)').matches) addEventListener('pointermove', onMove);
  // drag sideways to turn the burger; it keeps a little momentum, then drifts on by itself
  const spin = { a: 0, v: 0, id: null, x: 0 };
  const grab = (e) => { if (e.button || e.target.closest('a,button,.step-b')) return; spin.id = e.pointerId; spin.x = e.clientX; spin.v = 0; root.classList.add('grab'); };
  const drag = (e) => { if (e.pointerId !== spin.id) return; const d = (e.clientX - spin.x) * 0.008; spin.x = e.clientX; spin.a += d; spin.v = d * 60; };
  const drop = (e) => { if (e.pointerId === spin.id) { spin.id = null; root.classList.remove('grab'); } };
  root.addEventListener('pointerdown', grab); addEventListener('pointermove', drag); addEventListener('pointerup', drop); addEventListener('pointercancel', drop);

  let vw = 0, vh = 0, portrait = false, cardX = [], poses, fit;
  st.resize = () => {
    vw = el.pin.clientWidth; vh = el.pin.clientHeight;
    portrait = vw <= 820 || vw <= vh; // must match the media query in style.css
    renderer.setPixelRatio(st.dpr); renderer.setSize(vw, vh, false);
    cardX = el.steps.map((s) => s.querySelector('.step-b').offsetLeft);
    // p = pixels per burger-unit, x/y = where the burger sits on screen, tilt = how far we look down on it
    poses = portrait ? {
      hero: { p: Math.min(vw * 0.315, vh * 0.19), x: 0.5, y: 0.53, tilt: 0.13 },
      full: { p: (vh * 0.66) / 7, x: 0.5, y: 0.43, tilt: 0.2 },
      focus: { p: 0, x: 0.5, y: 0.29, tilt: 0.34 },
      end: { p: Math.min(vw * 0.3, vh * 0.19), x: 0.5, y: 0.4, tilt: 0.16 },
    } : {
      hero: { p: Math.min(vw * 0.162, vh * 0.285), x: 0.565, y: 0.56, tilt: 0.13 },
      full: { p: (vh * 0.8) / 7, x: 0.55, y: 0.555, tilt: 0.2 },
      focus: { p: 0, x: 0.487, y: 0.5, tilt: 0.34 },
      end: { p: Math.min(vw * 0.15, vh * 0.215), x: 0.5, y: 0.385, tilt: 0.16 },
    };
    // in focus, every ingredient is sized to fill the same space
    fit = LAYERS.map((l) => (portrait ? Math.min((vw * 0.86) / l.w, vh * 0.2) : Math.min((vw * 0.355) / l.w, vh * 0.36)));
  };
  st.resize();

  let cur = scrollY / innerHeight, last = performance.now(), born = 0, slow = 0, frames = 0, prevTab = -2;
  const ys = new Float32Array(N), v = new THREE.Vector3(), pose = {};
  const show = (e, o, y = 0, extra = '') => {
    e.style.opacity = o.toFixed(3);
    e.style.visibility = o < 0.01 ? 'hidden' : 'visible';
    e.style.transform = `translate3d(0,${y.toFixed(1)}px,0) ${extra}`;
  };
  st.dispose = () => { removeEventListener('pointermove', onMove); root.removeEventListener('pointerdown', grab); removeEventListener('pointermove', drag); removeEventListener('pointerup', drop); removeEventListener('pointercancel', drop); renderer.dispose(); };
  st.start = () => { born = performance.now(); };

  st.frame = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    const raw = scrollY / innerHeight;
    if (raw > TC + 2.2) return; // stage is off screen
    if (st.snap || calm) { cur = raw; st.snap = false; } else cur += (raw - cur) * (1 - Math.exp(-dt * 8));
    if (Math.abs(raw - cur) < 0.0004) cur = raw;
    const t = cur, ease5 = 1 - Math.exp(-dt * 5);
    mouse.sx += (mouse.x - mouse.sx) * ease5; mouse.sy += (mouse.y - mouse.sy) * ease5;

    // stay smooth on slower machines: lower the resolution if frames run long
    if (born && now - born > 2500 && dt < 0.09) {
      slow += dt;
      if (++frames === 45) {
        if (slow / 45 > 0.026 && st.dpr > 0.8) { st.dpr = Math.max(0.8, st.dpr * 0.82); renderer.setPixelRatio(st.dpr); }
        slow = frames = 0;
      }
    }

    const age = calm ? 9 : born ? (now - born) / 1000 : 0; // intro clock
    const spread = smooth(0.3, 1.45, t) * (1 - smooth(TE + 0.15, TC, t));
    const toFull = smooth(0.25, 1.35, t), toFocus = smooth(T0 - 0.5, T0 + 0.12, t);
    const offFocus = smooth(TE - 0.1, TE + 0.45, t), toEnd = smooth(TE + 0.35, TC + 0.05, t);
    const focusing = toFocus * (1 - offFocus);
    // f = which layer the camera is on: rests on each one, then glides to the next
    const s = clamp((t - T0) / S, 0, N - 0.001), si = Math.floor(s), sf = s - si;
    const f = clamp(si + (sf > 0.5 ? smooth(0.8, 1.2, sf) : si > 0 ? smooth(-0.2, 0.2, sf) - 1 : 0), 0, N - 1);

    closed.value = age > 1.2 ? 1 - smooth(0, 0.35, spread) : 0;

    layers.forEach((g, i) => {
      const near = Math.max(0, 1 - Math.abs(i - f)) * focusing;
      const push = clamp((f - i) * 1.4, -1, 1) * 0.5 * focusing; // clear some air around the layer in focus
      const a = age - 0.15 - (N - 1 - i) * 0.085, fall = a < 0 ? 1 : Math.exp(-a * 5.2) * Math.abs(Math.cos(a * 7.5));
      ys[i] = LAYERS[i].y + ((N - 1) / 2 - i) * GAP * spread + push;
      g.position.y = ys[i] + fall * (2.2 + (N - i) * 0.35);
      g.visible = a >= 0 || !born; // visible before start so shaders compile behind the loader
      g.scale.setScalar(1 + near * 0.06);
      g.rotation.y = near * (sf - 0.5) * 0.9;
      g.rotation.z = calm ? 0 : spread * (1 - near) * 0.035 * Math.sin(now * 0.0007 + i * 1.7);
    });

    const fi = Math.floor(f), nx = Math.min(N - 1, fi + 1);
    const focusY = mix(ys[fi] , ys[nx] , f - fi);
    poses.focus.p = mix(fit[fi], fit[nx], f - fi);
    for (const k of ['p', 'x', 'y', 'tilt']) {
      let a = mix(poses.hero[k], poses.full[k], toFull);
      a = mix(a, poses.focus[k], toFocus); a = mix(a, poses.full[k], offFocus);
      pose[k] = mix(a, poses.end[k], toEnd);
    }
    if (st.dive) pose.p *= 1 + 5 * clamp((now - st.dive) / 900) ** 3; // zoom in when "Explore the menu" is pressed
    const lookY = mix(0, focusY, focusing), dist = vh / (TAN * pose.p);
    const tilt = pose.tilt + mouse.sy * 0.1, yaw = mouse.sx * 0.55;
    cam.position.set(Math.sin(yaw) * Math.cos(tilt) * dist, lookY + Math.sin(tilt) * dist, Math.cos(yaw) * Math.cos(tilt) * dist);
    cam.lookAt(0, lookY, 0);
    cam.aspect = vw / vh; cam.near = Math.max(0.1, dist - 8); cam.far = dist + 10;
    cam.setViewOffset(vw, vh, vw * (0.5 - pose.x), vh * (0.5 - pose.y), vw, vh);
    if (spin.id === null) { spin.a += (spin.v + (calm ? 0 : 0.16)) * dt; spin.v *= Math.exp(-dt * 2.6); }
    burger.rotation.y = spin.a;
    studio.aim(mix(0, focusY, focusing), mix(2.1, focusing > 0.5 ? 2.6 : 4.3, smooth(0, 0.6, spread)));

    ground.material.opacity = 0.7 * (1 - smooth(0, 0.15, spread)) * smooth(0.2, 0.9, age);
    if ((tickNo = (tickNo + 1) % 2) === 0 || !born) renderer.shadowMap.needsUpdate = true; // shadows at half rate: not visible, much lighter
    renderer.render(scene, cam);

    // orange disc: a plate behind the burger, zooming out to fill the screen during the story
    const fill = Math.max(1 - smooth(0.1, 1.25, age), smooth(0.35, 1.3, t) * (1 - smooth(TE + 0.5, TC + 0.1, t)));
    const r = mix(pose.p * 1.2, Math.hypot(vw, vh), fill ** 1.6);
    el.disc.style.clipPath = `circle(${r.toFixed(1)}px at ${(vw * pose.x - mouse.sx * 14).toFixed(1)}px ${(vh * pose.y - mouse.sy * 10).toFixed(1)}px)`;
    bg.copy(orange).lerp(bgAt(f), smooth(T0 - 0.5, T0, t) * (1 - smooth(TE, TE + 0.5, t)));
    el.disc.style.backgroundColor = `#${bg.getHexString()}`;

    // hero: type and food move at their own speeds
    const hero = 1 - smooth(0.12, 0.55, t), inn = smooth(0.55, 1.3, age);
    show(el.title, hero * inn, 0, `scale(${1 + t * 0.25})`);
    el.t1.style.transform = `translate3d(${mouse.sx * 26 - (1 - inn) * 60}px,${mouse.sy * 18 - t * vh * 0.42}px,0)`;
    el.t2.style.transform = `translate3d(${mouse.sx * 38 - (1 - inn) * 110}px,${mouse.sy * 26 - t * vh * 0.3}px,0)`;
    show(el.sub, hero * smooth(0.9, 1.5, age), -t * vh * 0.2 + (1 - inn) * 30);
    show(el.cta, hero * smooth(1, 1.6, age), -t * vh * 0.5 + (1 - inn) * 30);
    show(el.hint, (1 - smooth(0.02, 0.2, t)) * smooth(1.4, 2, age));
    el.bits.forEach((im, i) => {
      const d = +im.dataset.d, o = (1 - smooth(0.35, 0.85, t)) * smooth(0.7 + i * 0.1, 1.2 + i * 0.1, age);
      const bob = calm ? 0 : Math.sin(now * 0.0008 + i * 2) * 9;
      show(im, o, -t * vh * 0.55 * d - mouse.sy * 46 * d + bob, `translateX(${(-mouse.sx * 60 * d).toFixed(1)}px) rotate(${(t * 70 * (i % 2 ? 1 : -1)).toFixed(1)}deg) scale(${1 + t * 0.4 * d})`);
    });
    show(el.open, smooth(0.95, 1.3, t) * (1 - smooth(T0 - 0.55, T0 - 0.25, t)), (portrait ? 0 : -el.open.offsetHeight / 2) + (1.45 - t) * 90);

    // one panel per layer
    let lead = 0, leadI = 0, leadY = 0;
    el.steps.forEach((p, i) => {
      const l = s - i;
      const inP = i === 0 ? smooth(T0 - 0.15, T0 + 0.1, t) : smooth(0.06, 0.24, l);
      const outP = i === N - 1 ? smooth(TE - 0.2, TE, t) : smooth(0.82, 0.98, l);
      const o = inP * (1 - outP);
      if (p._o === 0 && o === 0) return;
      p._o = o; p.style.opacity = o.toFixed(3);
      const dy = calm ? 0 : (0.5 - clamp(l)) * 60, base = portrait ? '0%' : '-50%';
      p.children[0].style.transform = `translate3d(0,calc(${base} + ${(dy * (portrait ? 0.4 : 1.5)).toFixed(1)}px),0)`;
      p.children[1].style.transform = `translate3d(0,calc(${base} + ${(dy * (portrait ? 0.2 : 0.6)).toFixed(1)}px),0)`;
      if (o > lead) { lead = o; leadI = i; leadY = dy * 0.6; }
    });
    el.leader.style.opacity = lead;
    if (lead > 0.01 && !portrait) { // line from the ingredient to its card
      v.set(Math.cos(yaw) * 0.8, focusY, -Math.sin(yaw) * 0.8).project(cam);
      const x = ((v.x + 1) / 2) * vw, y = ((1 - v.y) / 2) * vh, X = cardX[leadI], Y = vh / 2 + leadY - 60;
      el.lp.setAttribute('d', `M${x} ${y}L${(x + X) / 2 + 20} ${Y}L${X} ${Y}`);
      el.lc.setAttribute('cx', x); el.lc.setAttribute('cy', y);
    }
    show(el.tabBar, smooth(T0 - 0.25, T0, t) * (1 - smooth(TE, TE + 0.2, t)));
    const tab = t > T0 - 0.3 && t < TE + 0.2 ? si : -1;
    if (tab !== prevTab) {
      el.tabs.forEach((b, i) => (i === tab ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
      if (tab >= 0) { const b = el.tabs[tab]; el.tabBar.scrollTo({ left: b.offsetLeft - (el.tabBar.clientWidth - b.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' }); }
      prevTab = tab;
    }
    const ex = smooth(TC - 0.35, TC + 0.05, t);
    show(el.explore, ex * (st.dive ? 1 - clamp((now - st.dive) / 250) : 1), (1 - ex) * 60);
  };

  st.frame(performance.now()); // compile shaders while the loader is still up
  return st;
}
