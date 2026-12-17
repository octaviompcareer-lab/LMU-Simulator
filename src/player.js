// player.js: a simple character and a third-person camera.
//
// - WASD / arrows to walk (relative to where the camera looks), Shift to sprint, Space to jump. Click the canvas for
//   pointer lock, then the mouse turns the camera.
// - Collision is 2D against building footprints (cheap, exact enough), plus terrain height from heightAt(), so the
//   player walks on the same surface the GPU draws.
// - The step phase advances by distance walked, not by time, so the feet never slide whatever the speed.
// - The camera sits over the shoulder at ~4.5 m and pulls in when a building or the ground is in the way (a short
//   march along the view ray against the same footprints), snapping in fast and easing back out.
// Replace the capsule with your own character; keep the distance-driven phase.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { palette, solidMaterial, paint } from './look.js';
import { inside, closest } from './geom.js';

const R = 0.35, WALK = 4.2, SPRINT = 9, STRIDE = 1.5, DIST = 4.5, EYE = 1.55;

export function createPlayer({ camera, dom, heightAt, buildings }) {
  const pos = new THREE.Vector3(0, heightAt(0, 0), 0);
  const st = { yaw: 0, camYaw: 0, camPitch: -0.18, vy: 0, ground: true, phase: 0, camDist: DIST, sprint: false };
  const keys = new Set();

  // character: a student in an LMU-crimson tee, khaki shorts and white sneakers. Torso, head and hair are one merged
  // mesh; each arm and leg is its own small mesh hung from its joint so it can swing with the step phase.
  const mat = solidMaterial();
  const C = { skin: '#c99a76', hair: '#3a2a22', tee: palette.accent, shorts: '#c9b48a', shoe: '#f2efe8', pack: '#2f3d5c' };
  const P = (geo, col) => paint(geo.index ? geo.toNonIndexed() : geo, col);
  const body = new THREE.Mesh(mergeGeometries([
    P(new THREE.CapsuleGeometry(0.2, 0.36, 3, 10).scale(1.1, 1, 0.75).translate(0, 1.2, 0), C.tee),            // torso
    P(new THREE.CylinderGeometry(0.2, 0.19, 0.2, 10).scale(1.1, 1, 0.8).translate(0, 0.88, 0), C.shorts),      // hips
    P(new THREE.CylinderGeometry(0.06, 0.07, 0.12, 8).translate(0, 1.52, 0), C.skin),                         // neck
    P(new THREE.SphereGeometry(0.15, 12, 9).scale(0.95, 1.08, 1).translate(0, 1.7, 0), C.skin),                // head
    P(new THREE.SphereGeometry(0.158, 12, 9, 0, Math.PI * 2, 0, Math.PI * 0.55).scale(0.98, 1.05, 1.04).translate(0, 1.72, 0.012), C.hair),
    P(new THREE.BoxGeometry(0.32, 0.36, 0.14).translate(0, 1.2, 0.2), C.pack),                                 // backpack (shows facing)
  ].map(g => { g.deleteAttribute('uv'); return g; })), mat);
  const limb = (parts) => { const g = new THREE.Group(); g.add(new THREE.Mesh(mergeGeometries(parts.map(([geo, col]) => { const x = P(geo, col); x.deleteAttribute('uv'); return x; })), mat)); return g; };
  const leg = () => limb([[new THREE.CylinderGeometry(0.085, 0.08, 0.3, 8).translate(0, -0.15, 0), C.shorts],
    [new THREE.CylinderGeometry(0.065, 0.055, 0.5, 8).translate(0, -0.52, 0), C.skin],
    [new THREE.BoxGeometry(0.12, 0.09, 0.26).translate(0, -0.8, -0.04), C.shoe]]);
  const arm = () => limb([[new THREE.CylinderGeometry(0.06, 0.055, 0.22, 8).translate(0, -0.11, 0), C.tee],
    [new THREE.CylinderGeometry(0.045, 0.04, 0.42, 8).translate(0, -0.43, 0), C.skin]]);
  const legs = [leg(), leg()], arms = [arm(), arm()];
  legs.forEach((l, i) => l.position.set(i ? 0.1 : -0.1, 0.86, 0));
  arms.forEach((a, i) => { a.position.set(i ? 0.27 : -0.27, 1.43, 0); a.rotation.z = i ? 0.08 : -0.08; });
  const rig = new THREE.Group();
  rig.add(body, ...legs, ...arms);

  // ---- input
  addEventListener('keydown', e => { keys.add(e.code); if (e.code === 'Space' && st.ground) { st.vy = 5; st.ground = false; } });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());
  dom.addEventListener('click', () => { try { dom.requestPointerLock?.()?.catch?.(() => {}); } catch {} });
  addEventListener('mousemove', e => {
    if (document.pointerLockElement !== dom) return;
    st.camYaw -= e.movementX * 0.0025;
    st.camPitch = Math.min(0.9, Math.max(-1.2, st.camPitch - e.movementY * 0.0025));
  });

  // ---- collision: push the circle out of nearby footprint edges (only below the roof)
  const near = (x, z) => { const s = new Set(); for (const [a, b] of [[R, R], [-R, R], [R, -R], [-R, -R]]) for (const r of buildings.grid.at(x + a, z + b)) s.add(r); return s; };
  function collide() {
    for (const b of near(pos.x, pos.z)) {
      if (pos.y > b.top - 0.2 || pos.y + 1.8 < b.base - 2) continue;
      let best = null;
      for (const r of b.rings) for (let i = 0; i < r.length; i++) {
        const c = closest(pos.x, pos.z, ...r[i], ...r[(i + 1) % r.length]);
        if (!best || c[2] < best[2]) best = c;
      }
      if (!best) continue;
      const d = Math.sqrt(best[2]), into = inside(b.rings, pos.x, pos.z);
      if (!into && d >= R) continue;
      const nx = (pos.x - best[0]) / (d || 1), nz = (pos.z - best[1]) / (d || 1), s = into ? -1 : 1; // inside: out past the nearest edge
      pos.x = best[0] + nx * s * R; pos.z = best[1] + nz * s * R;
    }
  }
  const solid = (x, y, z) => y < heightAt(x, z) + 0.25 || [...buildings.grid.at(x, z)].some(b => y < b.top + 0.7 && y > b.base - 3 && inside(b.rings, x, z));

  const fwd = new THREE.Vector3(), right = new THREE.Vector3(), move = new THREE.Vector3();
  function update(dt) {
    dt = Math.min(dt, 0.05);
    fwd.set(-Math.sin(st.camYaw), 0, -Math.cos(st.camYaw)); right.set(-fwd.z, 0, fwd.x);
    move.set(0, 0, 0);
    if (keys.has('KeyW') || keys.has('ArrowUp')) move.add(fwd);
    if (keys.has('KeyS') || keys.has('ArrowDown')) move.sub(fwd);
    if (keys.has('KeyD') || keys.has('ArrowRight')) move.add(right);
    if (keys.has('KeyA') || keys.has('ArrowLeft')) move.sub(right);
    st.sprint = keys.has('ShiftLeft') || keys.has('ShiftRight');
    const x0 = pos.x, z0 = pos.z;
    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar((st.sprint ? SPRINT : WALK) * dt);
      pos.add(move);
      const want = Math.atan2(-move.x, -move.z); // turn toward where it walks
      st.yaw += Math.atan2(Math.sin(want - st.yaw), Math.cos(want - st.yaw)) * Math.min(1, dt * 12);
    }
    collide();
    const g = heightAt(pos.x, pos.z);
    st.vy -= 14 * dt; pos.y += st.vy * dt;
    if (pos.y <= g) { pos.y = g; st.vy = 0; st.ground = true; }
    else if (st.ground && pos.y - g < 0.4 && st.vy <= 0) pos.y = g; // stick to downhill slopes

    // step phase by distance: one full cycle per two strides
    const moved = Math.hypot(pos.x - x0, pos.z - z0);
    st.phase = (st.phase + moved / (STRIDE * (st.sprint ? 1.6 : 1) * 2)) % 1;
    const swing = Math.sin(st.phase * Math.PI * 2) * Math.min(1, moved / dt / WALK);
    rig.position.copy(pos);
    rig.rotation.y = st.yaw;
    const bob = st.ground ? Math.abs(swing) * 0.04 : 0;
    body.position.y = bob;
    const k = st.sprint ? 0.75 : 0.5, air = st.ground ? 0 : 0.5;
    legs.forEach((l, i) => { l.rotation.x = (i ? swing : -swing) * k + air * (i ? 0.6 : -0.2); l.position.y = 0.86 + bob; });
    arms.forEach((a, i) => { a.rotation.x = (i ? -swing : swing) * k * 0.9 - air; a.position.y = 1.43 + bob; });

    // camera: orbit the pivot, pull in when blocked
    const pivot = new THREE.Vector3(pos.x, pos.y + EYE, pos.z);
    const dir = new THREE.Vector3(Math.sin(st.camYaw) * Math.cos(st.camPitch), -Math.sin(st.camPitch), Math.cos(st.camYaw) * Math.cos(st.camPitch));
    const want = DIST * (st.sprint ? 1.12 : 1);
    let free = want;
    for (let t = 0.3; t <= want; t += 0.25) { const p = pivot.clone().addScaledVector(dir, t); if (solid(p.x, p.y, p.z)) { free = Math.max(0.3, t - 0.3); break; } }
    st.camDist = free < st.camDist ? free : st.camDist + (free - st.camDist) * Math.min(1, dt * 3);
    camera.position.copy(pivot).addScaledVector(dir, st.camDist);
    rig.visible = st.camDist > 1.2; // pressed against a wall: don't fill the screen with the back of the character
    camera.lookAt(pivot);
    const fov = (camera.aspect < 1 ? 75 : 55) + (st.sprint && moved > 0 ? 4 : 0);
    if (Math.abs(camera.fov - fov) > 0.05) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 6); camera.updateProjectionMatrix(); }
  }

  return {
    rig, pos, state: st, update,
    go(x, z) { pos.set(x, heightAt(x, z), z); st.vy = 0; },
    look(yaw, pitch = st.camPitch) { st.camYaw = yaw; st.camPitch = pitch; },
  };
}
