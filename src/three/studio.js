// Food-photography style lighting
import * as THREE from 'three';

export function setupStudio(renderer, scene, shadow = 2048) {
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // what the food reflects: a dim warm room with big softboxes
  const env = new THREE.Scene();
  env.background = new THREE.Color(0.3, 0.27, 0.25);
  const box = (w, h, x, y, z, i, col) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(i), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  };
  box(6, 4, -5, 5, 4, 6, '#fff4e6'); box(2.5, 7, 7, 2, 2, 4, '#ffffff'); box(9, 3, 0, 8, -5, 3.5, '#ffe3c2'); box(14, 14, 0, -6, 0, 0.5, '#ffb27a');
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(env, 0.03).texture;
  scene.environmentIntensity = 0.7;
  pm.dispose();

  const key = new THREE.DirectionalLight('#fff1dd', 2.6);
  key.castShadow = true; key.shadow.mapSize.set(shadow, shadow);
  key.shadow.radius = 4; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.018;
  const rim = new THREE.DirectionalLight('#ffd2a0', 1.4); rim.position.set(4, 3, -5);
  scene.add(key, key.target, rim);
  // keep the shadow sharp: light only the part of the stack that is on screen
  const aim = (y, half) => {
    key.target.position.y = y; key.position.set(-3.2, y + 5.6, 4.8);
    const c = key.shadow.camera;
    if (Math.abs(c.top - half) > 0.02) { c.left = -1.9; c.right = 1.9; c.top = half; c.bottom = -half; c.near = 0.5; c.far = 16; c.updateProjectionMatrix(); }
  };
  aim(0, 2);
  return { aim };
}
export function softShadowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, 'rgba(60,18,0,.85)'); r.addColorStop(0.55, 'rgba(60,18,0,.6)'); r.addColorStop(0.78, 'rgba(60,18,0,.2)'); r.addColorStop(1, 'rgba(60,18,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}
