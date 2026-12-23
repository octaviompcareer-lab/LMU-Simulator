// player.js: a simple character and a third-person camera.
//
// - WASD to walk (relative to where the camera looks), Shift to sprint, Space to jump. The arrow keys turn and tilt
//   the camera; or click the canvas for pointer lock and the mouse does.
// - Touch: a thumb on the left half of the screen is a joystick (push it all the way to run), a drag on the right half
//   looks around, and jump() is for an on-screen button. onStick(origin, offset) lets the page draw the joystick.
// - bounds (optional (x, z) => bool): the player can't leave where it's true (LMU: the campus; off-campus is closed for now). Pushing at
//   the edge slides along it and calls onBlocked.
// - Collision is 2D against building footprints (cheap, exact enough), plus terrain height from heightAt(), so the
//   player walks on the same surface the GPU draws.
// - The step phase advances by distance walked, not by time, so the feet never slide whatever the speed.
// - The camera sits over the shoulder at ~4.5 m and pulls in when a building or the ground is in the way (a short
//   march along the view ray against the same footprints), snapping in fast and easing back out.
// - Rides (rides.js): 1 walk, 2 skateboard, 3 e-scooter, 4 bike, or the buttons on screen. Riding keeps momentum:
//   the ride turns toward the input direction at its own turn rate, coasts when no key is held, brakes when the
//   input points back past ~125 degrees, slows on hills and loses speed when it hits a wall. The camera swings in
//   behind the rider unless the mouse moved in the last second and a bit.
// Replace the character with your own; keep the distance-driven phase.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { palette, solidMaterial, paint } from './look.js';
import { inside, closest } from './geom.js';
import { RIDES, ORDER, buildRides } from './rides.js';

const TAU = Math.PI * 2, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const R = 0.35, WALK = 4.2, SPRINT = 9, STRIDE = 1.5, DIST = 4.5, EYE = 1.55;

export function createPlayer({ camera, dom, heightAt, buildings, bounds = null, onBlocked = () => {}, onStick = () => {} }) {
  const pos = new THREE.Vector3(0, heightAt(0, 0), 0);
  const st = { yaw: 0, camYaw: 0, camPitch: -0.18, vy: 0, ground: true, phase: 0, camDist: DIST, sprint: false, mode: 'walk', speed: 0, push: 0, crank: 0, spin: 0, lastMouse: 0, lean: 0 };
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
  const man = new THREE.Group(), rig = new THREE.Group();
  man.add(body, ...legs, ...arms);
  const rides = buildRides(mat);
  rig.add(man, ...Object.values(rides).map(r => r.group));
  const listeners = [];
  function setRide(mode) {
    if (!RIDES[mode] || mode === st.mode) return;
    st.mode = mode; st.speed = Math.min(st.speed, 3);
    for (const [k, r] of Object.entries(rides)) r.group.visible = k === mode;
    listeners.forEach(f => f(mode));
  }
  for (const r of Object.values(rides)) r.group.visible = false;

  // ---- input
  addEventListener('keydown', e => {
    if (e.code.startsWith('Arrow') && (e.target === document.body || e.target === dom)) e.preventDefault(); // no page scroll
    keys.add(e.code);
    if (e.code === 'Space') jump();
    const n = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].indexOf(e.code);
    if (n >= 0) setRide(ORDER[n]);
  });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());
  // touch: the first finger on the left half walks, the first on the right half looks
  const STICK = 52, stick = { id: null, x0: 0, y0: 0, x: 0, y: 0 }, eye = { id: null, x: 0, y: 0 };
  let touched = false;
  dom.addEventListener('pointerdown', e => {
    touched = e.pointerType === 'touch';
    if (!touched) return;
    e.preventDefault();
    try { dom.setPointerCapture(e.pointerId); } catch {} // the finger may already be up
    if (e.clientX < innerWidth / 2 && stick.id === null) { Object.assign(stick, { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, y: 0 }); onStick([stick.x0, stick.y0], [0, 0]); }
    else if (eye.id === null) Object.assign(eye, { id: e.pointerId, x: e.clientX, y: e.clientY });
  });
  dom.addEventListener('pointermove', e => {
    if (e.pointerId === stick.id) {
      const dx = e.clientX - stick.x0, dy = e.clientY - stick.y0, d = Math.max(STICK, Math.hypot(dx, dy));
      stick.x = dx / d; stick.y = dy / d; onStick([stick.x0, stick.y0], [stick.x * STICK, stick.y * STICK]);
    } else if (e.pointerId === eye.id) {
      st.lastMouse = performance.now();
      st.camYaw -= (e.clientX - eye.x) * 0.006;
      st.camPitch = Math.min(0.9, Math.max(-1.2, st.camPitch - (e.clientY - eye.y) * 0.005));
      eye.x = e.clientX; eye.y = e.clientY;
    }
  });
  const lift = e => { if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; onStick(null); } if (e.pointerId === eye.id) eye.id = null; };
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) dom.addEventListener(ev, lift);
  const jump = () => { if (st.ground && st.mode !== 'fly') { st.vy = st.mode === 'walk' ? 5 : 4; st.ground = false; } };
  dom.addEventListener('click', () => { if (touched) return; try { dom.requestPointerLock?.()?.catch?.(() => {}); } catch {} });
  addEventListener('mousemove', e => {
    if (document.pointerLockElement !== dom) return;
    st.lastMouse = performance.now();
    st.camYaw -= e.movementX * 0.0025;
    st.camPitch = Math.min(0.9, Math.max(-1.2, st.camPitch - e.movementY * 0.0025));
  });

  // ---- collision: push the circle out of nearby footprint edges (only below the roof)
  const near = (x, z) => { const s = new Set(); for (const [a, b] of [[R, R], [-R, R], [R, -R], [-R, -R]]) for (const r of buildings.grid.at(x + a, z + b)) s.add(r); return s; };
  // A building that can be entered (landmarks with walls, e.g. the chapel) collides with its own wall pieces
  // instead of its footprint, and its floors count as ground; under its ceiling the camera stays inside.
  // A floor is a rectangle (x0..x1, z0..z1) or a ring with holes, at height y; a ramp is a rectangle whose height
  // runs from y at z0 to y1 at z1. Inside a building marked cut (the terrain is cut away there) only its floors count.
  const floorY = (f, x, z) => {
    if (f.ring) {
      if (!inside([f.ring], x, z) || f.holes?.some(h => inside([h], x, z))) return null;
      if (f.ground) return heightAt(x, z); // the natural ground, over a tunnel
      if (f.y1 === undefined) return f.y;
      // a sloped ring (stairs, a ramp): y at f.from, y1 at f.from + f.dir * f.len
      const t = Math.max(0, Math.min(1, ((x - f.from[0]) * f.dir[0] + (z - f.from[1]) * f.dir[1]) / f.len));
      return f.y + (f.y1 - f.y) * t;
    }
    if (x < f.x0 || x > f.x1 || z < f.z0 || z > f.z1) return null;
    return f.y1 === undefined ? f.y : f.y + (f.y1 - f.y) * (z - f.z0) / (f.z1 - f.z0);
  };
  const cutAt = (x, z) => buildings.grid.at(x, z).some(b => b.cut && inside(b.rings, x, z));
  function groundAt(x, z, y) {
    let g = cutAt(x, z) ? -Infinity : heightAt(x, z);
    for (const b of buildings.grid.at(x, z)) if (b.floors) for (const f of b.floors) {
      const fy = floorY(f, x, z);
      if (fy !== null && fy <= y + 0.65 && fy > g) g = fy;
    }
    return g === -Infinity ? heightAt(x, z) : g;
  }
  function collide() {
    for (const bb of near(pos.x, pos.z)) for (const b of bb.solids || [bb]) {
      if (pos.y > b.top - 0.2 || pos.y + 1.8 < b.base - (b.own ? 0 : 2)) continue;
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
  const solid = (x, y, z) => (!cutAt(x, z) && y < heightAt(x, z) + 0.25) || [...buildings.grid.at(x, z)].some(bb => {
    if (bb.ceiling && y > bb.ceiling && inside(bb.rings, x, z) && inside(bb.rings, pos.x, pos.z)) return true;
    if (bb.slabs && inside(bb.rings, x, z)) { // stacked floors: the camera stays on the player's side of each slab
      if (!inside(bb.rings, pos.x, pos.z) && pos.y < bb.topY - 0.3) return y < bb.topY + 0.3;
      if (bb.slabs.some(s => (pos.y < s.y0 && y > s.y0 - 0.3) || (pos.y >= s.y1 - 0.05 && y < s.y1 + 0.3))) return true;
    }
    return (bb.solids || [bb]).some(b => y < b.top + 0.7 && y > (b.own ? b.base : bb.base - 3) && inside(b.rings, x, z));
  });

  const fwd = new THREE.Vector3(), right = new THREE.Vector3(), move = new THREE.Vector3();
  function update(dt) {
    dt = Math.min(dt, 0.05);
    fwd.set(-Math.sin(st.camYaw), 0, -Math.cos(st.camYaw)); right.set(-fwd.z, 0, fwd.x);
    move.set(0, 0, 0);
    if (keys.has('KeyW')) move.add(fwd);
    if (keys.has('KeyS')) move.sub(fwd);
    if (keys.has('KeyD')) move.add(right);
    if (keys.has('KeyA')) move.sub(right);
    const push = Math.hypot(stick.x, stick.y), pushing = push > 0.15;
    if (pushing) move.addScaledVector(fwd, -stick.y).addScaledVector(right, stick.x);
    // arrow keys look around, like the mouse
    const turn = (keys.has('ArrowLeft') ? 1 : 0) - (keys.has('ArrowRight') ? 1 : 0), tilt = (keys.has('ArrowUp') ? 1 : 0) - (keys.has('ArrowDown') ? 1 : 0);
    if (turn || tilt) {
      st.lastMouse = performance.now();
      st.camYaw += turn * 2.0 * dt;
      st.camPitch = Math.min(0.9, Math.max(-1.2, st.camPitch - tilt * 1.2 * dt));
    }
    st.sprint = keys.has('ShiftLeft') || keys.has('ShiftRight') || push > 0.96;
    const x0 = pos.x, z0 = pos.z, y0 = groundAt(x0, z0, pos.y), ride = RIDES[st.mode], flying = st.mode === 'fly', riding = st.mode !== 'walk' && !flying;
    let climb = 0;
    let turned = 0;
    if (flying) {
      // fly: move where the camera faces, climb and sink with keys (or the on-screen arrows), no gravity
      const v = st.sprint ? ride.boost : ride.speed;
      climb = (keys.has('Space') || keys.has('KeyE') || st.up ? 1 : 0) - (keys.has('KeyQ') || keys.has('KeyC') || st.down ? 1 : 0);
      st.speed += ((move.lengthSq() > 0 ? v : 0) - st.speed) * Math.min(1, dt * 3);
      if (move.lengthSq() > 0) { move.normalize(); st.yaw += wrap(Math.atan2(-move.x, -move.z) - st.yaw) * Math.min(1, dt * 6); }
      pos.x -= Math.sin(st.yaw) * st.speed * dt; pos.z -= Math.cos(st.yaw) * st.speed * dt;
      pos.y = Math.min(y0 + 450, pos.y + climb * v * 0.6 * dt);
    } else if (!riding) {
      if (move.lengthSq() > 0) {
        move.normalize().multiplyScalar((st.sprint ? SPRINT : pushing ? WALK * (0.4 + 0.6 * push) : WALK) * dt);
        pos.add(move);
        const want = Math.atan2(-move.x, -move.z); // turn toward where it walks
        st.yaw += wrap(want - st.yaw) * Math.min(1, dt * 12);
      }
      st.speed = 0;
    } else {
      const top = st.sprint ? ride.boost : ride.max;
      if (move.lengthSq() > 0) {
        const diff = wrap(Math.atan2(-move.x, -move.z) - st.yaw);
        if (Math.abs(diff) > 2.2 && st.speed > 1.2) st.speed = Math.max(0, st.speed - 9 * dt);   // pulling back: brake
        else {
          const rate = ride.turn * (st.speed < 2 ? 1.6 : 1) * dt;                              // tighter when slow
          turned = Math.max(-rate, Math.min(rate, diff));
          st.yaw += turned;
          st.speed = st.speed < top ? Math.min(top, st.speed + ride.acc * dt) : Math.max(top, st.speed - ride.coast * 2 * dt);
        }
      } else st.speed = Math.max(0, st.speed - ride.coast * dt);
      pos.x -= Math.sin(st.yaw) * st.speed * dt; pos.z -= Math.cos(st.yaw) * st.speed * dt;
    }
    collide();
    if (bounds && !bounds(pos.x, pos.z) && bounds(x0, z0)) { // at the edge of the open area: slide along it, or stop
      if (bounds(pos.x, z0)) pos.z = z0; else if (bounds(x0, pos.z)) pos.x = x0; else { pos.x = x0; pos.z = z0; }
      onBlocked();
    }
    if (riding) {
      const d = Math.hypot(pos.x - x0, pos.z - z0) || 0, real = ((pos.x - x0) * -Math.sin(st.yaw) + (pos.z - z0) * -Math.cos(st.yaw)) / dt;
      if (real < st.speed - 0.6) st.speed = Math.max(0, real * 0.5);                              // hit something
      if (st.ground && d > 0.001) st.speed = Math.max(0, Math.min(ride.boost * 1.25, st.speed - 9.8 * ride.grade * (groundAt(pos.x, pos.z, pos.y) - y0) / d * dt));
    }
    const g = groundAt(pos.x, pos.z, pos.y);
    if (flying) { st.vy = 0; if (pos.y <= g) pos.y = g; st.ground = pos.y <= g + 0.05; }
    else {
      st.vy -= 14 * dt; pos.y += st.vy * dt;
      if (pos.y <= g) { pos.y = g; st.vy = 0; st.ground = true; }
      else if (st.ground && pos.y - g < 0.4 && st.vy <= 0) pos.y = g; // stick to downhill slopes
    }

    // step phase by distance: one full cycle per two strides
    const moved = Math.hypot(pos.x - x0, pos.z - z0);
    rig.position.copy(pos);
    rig.rotation.y = st.yaw;
    // lean into turns on two wheels, eased so it doesn't twitch
    st.lean += ((riding && st.mode !== 'skate' ? -turned / dt * st.speed * 0.045 : 0) - st.lean) * Math.min(1, dt * 5);
    rig.rotation.z = Math.max(-0.35, Math.min(0.35, st.lean));
    // reset the pose, then set the one for the current ride
    man.position.set(0, riding ? ride.deck : 0, 0); man.rotation.set(0, 0, 0);
    body.position.set(0, 0, 0); body.rotation.set(0, 0, 0);
    legs.forEach((l, i) => { l.position.set(i ? 0.1 : -0.1, 0.86, 0); l.rotation.set(0, 0, 0); l.scale.set(1, 1, 1); });
    arms.forEach((a, i) => { a.position.set(i ? 0.27 : -0.27, 1.43, 0); a.rotation.set(0, 0, i ? 0.08 : -0.08); });
    const air = st.ground ? 0 : 0.5;
    if (flying && !st.ground) {
      // flying pose: tip forward with speed, one fist out front, legs together; a gentle bob when hovering
      const f = Math.min(1, st.speed / ride.speed), t = performance.now() / 1000;
      man.position.y = 0.9 + Math.sin(t * 2) * 0.08 * (1 - f);
      man.rotation.x = -1.25 * f + climb * 0.25;
      arms[0].rotation.set(0.4 + 2.6 * f, 0, -0.15); arms[1].rotation.set(0.25 * f, 0, 0.12);
      legs.forEach((l, i) => { l.rotation.x = (i ? 0.12 : -0.05) * (1 - f) + 0.05; });
    } else if (!riding) {
      st.phase = (st.phase + moved / (STRIDE * (st.sprint ? 1.6 : 1) * 2)) % 1;
      const swing = Math.sin(st.phase * TAU) * Math.min(1, moved / dt / WALK);
      const bob = st.ground ? Math.abs(swing) * 0.04 : 0, k = st.sprint ? 0.75 : 0.5;
      body.position.y = bob;
      legs.forEach((l, i) => { l.rotation.x = (i ? swing : -swing) * k + air * (i ? 0.6 : -0.2); l.position.y = 0.86 + bob; });
      arms.forEach((a, i) => { a.rotation.x = (i ? -swing : swing) * k * 0.9 - air; a.position.y = 1.43 + bob; });
    } else {
      const r = rides[st.mode];
      st.spin = (st.spin + moved / r.r) % TAU;
      r.wheels.forEach(w => { w.rotation.x = -st.spin; });
      if (st.mode === 'skate') {
        // side-on stance; the back foot pushes while speeding up, arms out for balance, an ollie tips the board
        man.rotation.y = Math.PI / 2;
        const kicking = st.ground && move.lengthSq() > 0 && st.speed < (st.sprint ? ride.boost : ride.max) - 0.3;
        st.push = kicking ? (st.push + dt * 1.4) % 1 : 0;
        const kick = Math.max(0, Math.sin(st.push * TAU));
        legs[0].position.x = -0.2; legs[1].position.x = 0.2;
        legs[0].rotation.z = -0.12 - kick * 0.5; legs[0].scale.y = 1 - kick * 0.06 + (kicking ? 0.12 * kick : 0);
        legs[1].rotation.z = 0.12; legs[1].scale.y = 0.94;
        man.position.y = ride.deck - 0.05 + kick * 0.0;
        arms[0].rotation.set(0.15, 0, -0.55 - kick * 0.2); arms[1].rotation.set(-0.15, 0, 0.6);
        body.rotation.y = -0.25; // shoulders open toward the direction of travel
        r.group.rotation.x = st.ground ? 0 : Math.max(0, st.vy) * 0.08;
      } else if (st.mode === 'scooter') {
        legs[1].position.z = -0.1; legs[0].position.z = 0.16;
        legs[1].rotation.x = 0.08; legs[0].rotation.x = -0.1;
        arms.forEach((a, i) => a.rotation.set(0.74, 0, i ? -0.02 : 0.02));
        body.rotation.x = -0.06;
      } else if (st.mode === 'bike') {
        // seated and leaning in; each leg points at its pedal and shortens to reach it (a cheap knee)
        man.position.set(0, 0.1, 0.12);
        body.rotation.x = -0.3; body.position.set(0, 0.04, 0.26);
        if (move.lengthSq() > 0 || st.speed > 0.3) st.crank = (st.crank + moved / r.r * 0.55) % TAU;
        r.crank.rotation.x = -st.crank;
        legs.forEach((l, i) => {
          const a = st.crank + (i ? 0 : Math.PI), py = 0.3 + 0.17 * Math.cos(a) - 0.1, pz = 0.04 - 0.17 * Math.sin(a) - 0.12;
          const dy = 0.86 - py, dz = pz, L = Math.hypot(dy, dz);
          l.rotation.x = Math.atan2(-dz, dy); l.scale.y = Math.min(1, L / 0.84);
        });
        arms.forEach((a, i) => { a.position.set(i ? 0.25 : -0.25, 1.41, -0.16); a.rotation.set(0.68, 0, i ? 0.03 : -0.03); });
      }
    }

    // camera: orbit the pivot, pull in when blocked
    const pivot = new THREE.Vector3(pos.x, pos.y + EYE, pos.z);
    const dir = new THREE.Vector3(Math.sin(st.camYaw) * Math.cos(st.camPitch), -Math.sin(st.camPitch), Math.cos(st.camYaw) * Math.cos(st.camPitch));
    if (riding && st.speed > 1 && performance.now() - st.lastMouse > 1200) st.camYaw += wrap(st.yaw - st.camYaw) * Math.min(1, dt * 1.6);
    const want = DIST * (flying ? 1.7 : riding ? 1.18 : st.sprint ? 1.12 : 1);
    let free = want;
    for (let t = 0.3; t <= want; t += 0.25) { const p = pivot.clone().addScaledVector(dir, t); if (solid(p.x, p.y, p.z)) { free = Math.max(0.3, t - 0.3); break; } }
    st.camDist = free < st.camDist ? free : st.camDist + (free - st.camDist) * Math.min(1, dt * 3);
    camera.position.copy(pivot).addScaledVector(dir, st.camDist);
    rig.visible = st.camDist > 1.2; // pressed against a wall: don't fill the screen with the back of the character
    camera.lookAt(pivot);
    const fov = (camera.aspect < 1 ? 75 : 55) + (riding ? Math.min(9, st.speed * 0.6) : flying ? Math.min(10, st.speed * 0.15) : st.sprint && moved > 0 ? 4 : 0);
    if (Math.abs(camera.fov - fov) > 0.05) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 6); camera.updateProjectionMatrix(); }
  }

  return {
    rig, pos, state: st, update, setRide, jump, onRide: f => listeners.push(f),
    go(x, z) { pos.set(x, groundAt(x, z, 1e4), z); st.vy = 0; },
    look(yaw, pitch = st.camPitch) { st.camYaw = yaw; st.camPitch = pitch; },
  };
}
