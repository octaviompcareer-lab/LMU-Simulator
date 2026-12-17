// bigmap.js: the full-screen map, a tilted 3D overview of the live world. M (or a click on the minimap) opens it:
// the camera lifts off the player and settles high over the area, with place names floating over the buildings.
// Drag to pan, right-drag (or Shift-drag, the arrow keys, or the turn buttons) to turn and tilt, scroll or +/- to
// zoom, and click any spot on campus to go there. Off campus is closed for now: the map shows it but won't send you.
//
// main.js asks it each frame whether it's open; when it is, the map owns the camera (apply()) and the player waits.
import * as THREE from 'three';
import { toPts } from './geom.js';
import { U } from './look.js';

const ease = t => t * t * (3 - 2 * t);

export function createBigMap({ data, player, camera, scene, heightAt, bounds, onPick }) {
  const root = document.createElement('div'); root.id = 'bigmap'; root.hidden = true;
  root.innerHTML = `<div class="labels"></div><div class="cloud c1"></div><div class="cloud c2"></div><div class="cloud c3"></div>
    <div class="bar panel"><span>Click a spot on campus to go there · drag to move · right-drag to turn · scroll to zoom</span>
      <button data-turn="1" aria-label="Turn left">⟲</button><button data-turn="-1" aria-label="Turn right">⟳</button>
      <button data-z="0.7" aria-label="Zoom in">+</button><button data-z="1.43" aria-label="Zoom out">−</button>
      <button data-close aria-label="Close map">✕</button></div>
    <div class="tip panel" hidden></div>`;
  document.body.append(root);
  const layer = root.querySelector('.labels'), tip = root.querySelector('.tip');

  // labels: named buildings and places on campus, biggest first; each gets an element once, shown when it fits
  const centre = pts => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, z] of pts) { a = Math.min(a, x); b = Math.min(b, z); c = Math.max(c, x); d = Math.max(d, z); } return [(a + c) / 2, (b + d) / 2, Math.max(c - a, d - b)]; };
  const labels = [
    ...data.buildings.filter(b => b.name && !b.noMap).map(b => { const [x, z, size] = centre(toPts(b.rings[0])); return { name: b.name, x, z, size, y: (b.h || 10) + 4, b: true }; }),
    ...data.areas.filter(a => a.name && !['campus', 'water', 'wood'].includes(a.k)).map(a => { const [x, z, size] = centre(toPts(a.rings[0])); return { name: a.name, x, z, size, y: 4 }; }),
    { name: 'Drollinger Field', x: 1330, z: -400, size: 140, y: 12 },
  ].filter(l => l.size < 600 && (!bounds || bounds.test(l.x, l.z)))
    .sort((a, b) => b.size - a.size);
  const seen = new Set();
  for (const l of labels) {
    if (seen.has(l.name)) { l.skip = true; continue; } seen.add(l.name);
    l.el = document.createElement('div'); l.el.className = l.b ? 'lab b' : 'lab'; l.el.textContent = l.name; layer.append(l.el);
    l.y += heightAt(l.x, l.z);
  }
  const you = document.createElement('div'); you.className = 'lab you'; you.textContent = 'You'; layer.append(you);

  // the "you are here" pin: a crimson cone and ball over the player, scaled with the view
  const pin = new THREE.Group();
  const red = new THREE.MeshBasicMaterial({ color: '#c8323c', fog: false }), cream = new THREE.MeshBasicMaterial({ color: '#fff4e2', fog: false });
  pin.add(new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.6, 16).rotateX(Math.PI).translate(0, 0.8, 0), red));
  pin.add(new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 12).translate(0, 1.9, 0), red));
  pin.add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8).translate(0, 1.95, 0.45), cream));
  pin.visible = false; scene.add(pin);

  // view: a target on the ground, a distance, a heading and a tilt
  const v = { x: 0, z: 0, d: 700, yaw: 0, tilt: 0.95 };
  let anim = null, fog0 = null, near0 = 0.3; // the lift-off: from the player's camera to the map view
  const B = bounds ? bounds.box : [-3000, -3000, 3000, 3000];
  const clamp = () => {
    v.x = Math.min(B[2] + 250, Math.max(B[0] - 250, v.x)); v.z = Math.min(B[3] + 250, Math.max(B[1] - 250, v.z));
    v.d = Math.min(1300, Math.max(90, v.d)); v.tilt = Math.min(1.45, Math.max(0.45, v.tilt));
  };
  const eye = (x, z, d, yaw, tilt) => new THREE.Vector3(x + Math.sin(yaw) * Math.cos(tilt) * d, heightAt(x, z) + Math.sin(tilt) * d, z + Math.cos(yaw) * Math.cos(tilt) * d);

  function apply(dt) {
    let p, at;
    const gy = heightAt(v.x, v.z);
    if (anim) {
      anim.t = Math.min(1, anim.t + dt / 0.9);
      const k = ease(anim.t);
      p = anim.from.clone().lerp(eye(v.x, v.z, v.d, v.yaw, v.tilt), k);
      at = anim.at.clone().lerp(new THREE.Vector3(v.x, gy, v.z), k);
      if (anim.t >= 1) anim = null;
    } else { p = eye(v.x, v.z, v.d, v.yaw, v.tilt); at = new THREE.Vector3(v.x, gy, v.z); }
    camera.position.copy(p); camera.lookAt(at);
    if (Math.abs(camera.fov - 42) > 0.05) { camera.fov += (42 - camera.fov) * Math.min(1, dt * 5); camera.updateProjectionMatrix(); }
    const s = Math.max(1, camera.position.distanceTo(player.pos) / 40);
    pin.position.set(player.pos.x, player.pos.y + 2, player.pos.z); pin.scale.setScalar(s); pin.rotation.y += dt * 1.5;
    place();
    return at;
  }

  // labels follow the camera: project each, show it if its place is big enough at this zoom and it doesn't collide
  const tmp = new THREE.Vector3();
  function place() {
    const w = innerWidth, h = innerHeight, boxes = [];
    const put = (el, x, y, z, force) => {
      tmp.set(x, y, z).project(camera);
      if (tmp.z > 1 || Math.abs(tmp.x) > 1.1 || Math.abs(tmp.y) > 1.1) { el.style.display = 'none'; return false; }
      const sx = (tmp.x + 1) / 2 * w, sy = (1 - tmp.y) / 2 * h, bw = el.textContent.length * 7.2 + 16;
      const box = [sx - bw / 2, sy - 12, sx + bw / 2, sy + 12];
      if (!force && boxes.some(b => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1])) { el.style.display = 'none'; return false; }
      boxes.push(box); el.style.display = ''; el.style.transform = `translate(${sx}px, ${sy}px) translate(-50%, -100%)`; return true;
    };
    put(you, player.pos.x, player.pos.y + 2 + 4.6 * pin.scale.x, player.pos.z, true);
    const px = h / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    for (const l of labels) {
      if (l.skip) continue;
      const dist = camera.position.distanceTo(tmp.set(l.x, l.y, l.z));
      if (l.size * px / dist < (l.b ? 34 : 60)) { l.el.style.display = 'none'; continue; }
      put(l.el, l.x, l.y, l.z, false);
    }
  }

  // picking: march the view ray until it meets the ground
  const ray = new THREE.Raycaster();
  function groundAt(cx, cy) {
    ray.setFromCamera({ x: cx / innerWidth * 2 - 1, y: -(cy / innerHeight) * 2 + 1 }, camera);
    const o = ray.ray.origin, d = ray.ray.direction;
    for (let t = 0, step = 4; t < 9000; t += step) {
      const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t;
      if (y < heightAt(x, z)) return [x, z];
      step = Math.max(2, (y - heightAt(x, z)) * 0.5);
    }
    return null;
  }
  const nameAt = (x, z) => labels.find(l => !l.skip && Math.hypot(l.x - x, l.z - z) < Math.max(12, l.size * 0.35))?.name || '';

  function open() {
    if (!root.hidden) return;
    try { document.exitPointerLock?.(); } catch {}
    root.hidden = false; pin.visible = true;
    v.x = player.pos.x; v.z = player.pos.z; v.yaw = player.state.camYaw; v.tilt = 0.9; v.d = 800; clamp();
    anim = { t: 0, from: camera.position.clone(), at: new THREE.Vector3(player.pos.x, player.pos.y + 1.5, player.pos.z) };
    fog0 = U.uFog.value.clone(); U.uFog.value.x *= 0.3; U.uFog.value.y *= 0.3; // clear the air for the overview
    U.uOffDim.value = 0.6; near0 = camera.near; camera.near = 4; camera.updateProjectionMatrix(); // grey out off campus; depth precision from up high
  }
  function close() {
    if (root.hidden) return;
    root.hidden = true; tip.hidden = true; pin.visible = false;
    if (fog0) U.uFog.value.copy(fog0);
    U.uOffDim.value = 0; camera.near = near0; camera.updateProjectionMatrix();
  }

  // input
  let down = null;
  root.addEventListener('contextmenu', e => e.preventDefault());
  root.addEventListener('pointerdown', e => {
    if (e.target.closest('.bar')) return;
    down = { x: e.clientX, y: e.clientY, vx: v.x, vz: v.z, yaw: v.yaw, tilt: v.tilt, turn: e.button === 2 || e.shiftKey, moved: 0 };
    root.setPointerCapture(e.pointerId);
  });
  root.addEventListener('pointermove', e => {
    if (down) {
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      down.moved = Math.max(down.moved, Math.hypot(dx, dy));
      if (down.moved > 5) {
        anim = null;
        if (down.turn) { v.yaw = down.yaw - dx * 0.006; v.tilt = down.tilt + dy * 0.004; }
        else { // move the ground under the cursor: screen pixels to metres at the target's distance
          const m = v.d * 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / innerHeight;
          const c = Math.cos(v.yaw), s = Math.sin(v.yaw), k = 1 / Math.max(0.5, Math.sin(v.tilt));
          v.x = down.vx - (dx * c + dy * s * k) * m; v.z = down.vz - (-dx * s + dy * c * k) * m;
        }
        clamp();
      }
    }
    if (e.pointerType === 'mouse' && !(down && down.moved > 5)) {
      const g = groundAt(e.clientX, e.clientY);
      const n = !g ? '' : bounds && !bounds.test(...g) ? 'Off campus · closed for now' : nameAt(...g);
      tip.hidden = !n; tip.textContent = n; tip.style.left = `${e.clientX + 14}px`; tip.style.top = `${e.clientY + 14}px`;
    }
  });
  root.addEventListener('pointerup', e => {
    if (down && down.moved <= 5 && !down.turn && !e.target.closest('.bar')) {
      const g = groundAt(e.clientX, e.clientY);
      if (g && (!bounds || bounds.test(...g))) { close(); onPick(...g); }
      else if (g) { tip.hidden = false; tip.textContent = 'Off campus · closed for now'; }
    }
    down = null;
  });
  root.addEventListener('wheel', e => { e.preventDefault(); anim = null; v.d *= Math.exp(e.deltaY * 0.0012); clamp(); }, { passive: false });
  root.querySelectorAll('[data-z]').forEach(b => b.addEventListener('click', () => { anim = null; v.d *= +b.dataset.z; clamp(); }));
  root.querySelectorAll('[data-turn]').forEach(b => b.addEventListener('click', () => { anim = null; v.yaw += +b.dataset.turn * Math.PI / 4; }));
  root.querySelector('[data-close]').addEventListener('click', close);
  const held = new Set();
  addEventListener('keydown', e => {
    if (e.code === 'KeyM' && !document.body.classList.contains('title')) root.hidden ? open() : close();
    else if (e.code === 'Escape') close();
    if (!root.hidden) held.add(e.code);
  });
  addEventListener('keyup', e => held.delete(e.code));
  // keys while the map is open: arrows turn and tilt, WASD pans, - and = zoom
  function keys(dt) {
    const h = c => held.has(c) ? 1 : 0;
    const turn = h('ArrowLeft') - h('ArrowRight'), tilt = h('ArrowUp') - h('ArrowDown');
    const f = h('KeyW') - h('KeyS'), r = h('KeyD') - h('KeyA'), z = h('Minus') - h('Equal');
    if (!(turn || tilt || f || r || z)) return;
    anim = null;
    v.yaw += turn * 1.4 * dt; v.tilt += tilt * 0.8 * dt; v.d *= Math.exp(z * 1.2 * dt);
    const sp = v.d * 0.9 * dt, c = Math.cos(v.yaw), s = Math.sin(v.yaw);
    v.x += (-s * f + c * r) * sp; v.z += (-c * f - s * r) * sp;
    clamp();
  }
  return {
    open, close, get isOpen() { return !root.hidden; },
    frame(dt) { keys(dt); return apply(dt); },
  };
}
