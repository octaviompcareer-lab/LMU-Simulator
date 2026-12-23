// drollinger.js: Drollinger Field and the three-level parking structure under it (Drollinger Parking Plaza).
//
// The field's OSM outline is the structure's footprint. The turf deck sits at the grade of LMU Drive on the east
// side; three parking levels (P1-P3) stack below it. The terrain is cut away inside the footprint (terrain.js
// draws a hole there and the player ignores the ground), so the structure is a real space you can walk or ride
// into: in through the entrance at the north end of the field, down the switchback
// ramps along the east wall, and up again. Layout, stall counts and colours are approximate.
//
// The world has no building for it in OSM, so main.js adds DROLLINGER to data.buildings and registers the landmark.
import * as THREE from 'three';
import { kit } from './landmarks/kit.js';
import { inside, toPts } from './geom.js';

const FIELD = [1368.2, -487.0, 1393.3, -486.8, 1393.0, -477.5, 1397.0, -474.1, 1396.4, -353.7, 1392.7, -351.7, 1372.6, -354.2,
  1360.7, -353.7, 1324.7, -342.2, 1298.9, -340.5, 1282.9, -337.3, 1275.9, -339.7, 1268.5, -348.9, 1250.8, -348.0, 1251.5, -368.6];
export const DROLLINGER = { id: 'x_drollinger', name: 'Drollinger Parking Plaza', h: 1, rings: [FIELD], noMap: true };

// The curved road from Leavey ends at (1387.9, -486.8) in data/lmu.json.
// Project its endpoint onto the short north wall. Local d points out to the road.
const outline = toPts(FIELD), [west, east] = outline;
const ang = Math.atan2(east[1] - west[1], east[0] - west[0]);
const ux = Math.cos(ang), uz = Math.sin(ang), nx = uz, nz = -ux;
const offset = (1387.9 - west[0]) * ux + (-486.8 - west[1]) * uz;
const ex = west[0] + ux * offset, ez = west[1] + uz * offset;
const half = 4.5, mouth = 2 * half, run = 10;
const at = (u, d) => [ex + ux * u + nx * d, ez + uz * u + nz * d];
const entryLevel = heightAt => heightAt(1402, -420) + 0.05 - 3.8;

// The coarse terrain rises almost two metres over P1. Extend the existing
// terrain cut to the driveway and blend the last four metres into the road.
export function prepareDriveway(field) {
  const original = field.heightAt, y = entryLevel(original);
  field.heightAt = (x, z) => {
    const d = (x - ex) * nx + (z - ez) * nz;
    if (d < -0.001 || d > run || Math.abs((x - ex) * ux + (z - ez) * uz) > half + 0.001) return original(x, z);
    return y + (original(x, z) - y) * Math.max(0, 1 - (run - d) / 4);
  };
  return [west, at(-half, 0), at(-half, run), at(half, run), at(half, 0), ...outline.slice(1)];
}

const C = { concrete: '#c6bba8', panel: ['#c2b7a3', '#cbc1ae', '#bcb19c', '#c7bca7'], joint: '#a89e8b', slab: '#bdb5a8', under: '#a49d92', floor: '#8a857e', line: '#f1ede4', wall: '#d8cdb8',
  cap: '#efe6d4', lamp: '#fff2cc', rail: '#2d3a33', net: '#e8e8e8', sign: '#2f3d5c',
  level: ['#3d6fb0', '#3f8f5a', '#d9822b'], car: ['#e9e7e2', '#2b2f36', '#8d939a', '#3d5a80', '#9a2a2a', '#c9c4b8', '#5d6b4f'] };

// the turf: stripes, a full-size pitch in white along Leavey Rd and a second one in yellow north-south, as in the
// aerial photo; drawn in world metres onto one canvas that spans the footprint's bounding box
function turf(B) {
  const [X0, Z0, X1, Z1] = B, ppm = 7, c = document.createElement('canvas');
  c.width = Math.ceil((X1 - X0) * ppm); c.height = Math.ceil((Z1 - Z0) * ppm);
  const g = c.getContext('2d');
  g.scale(ppm, ppm); g.translate(-X0, -Z0);
  g.fillStyle = '#3f7d3a'; g.fillRect(X0, Z0, X1 - X0, Z1 - Z0);
  const pitch = (cx, cz, a, L, W, col, lw, stripes) => {
    g.save(); g.translate(cx, cz); g.rotate(a);
    if (stripes) for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'; g.fillRect(-L / 2 + i * L / 12, -W / 2, L / 12, W); }
    g.strokeStyle = col; g.lineWidth = lw;
    g.strokeRect(-L / 2, -W / 2, L, W);
    g.beginPath(); g.moveTo(0, -W / 2); g.lineTo(0, W / 2); g.stroke();
    g.beginPath(); g.arc(0, 0, 9.15, 0, Math.PI * 2); g.stroke();
    for (const s of [-1, 1]) {
      g.strokeRect(s > 0 ? L / 2 - 16.5 : -L / 2, -20.15, 16.5, 40.3);
      g.strokeRect(s > 0 ? L / 2 - 5.5 : -L / 2, -9.16, 5.5, 18.32);
      g.beginPath(); g.arc(s * (L / 2 - 11), 0, 9.15, s > 0 ? Math.PI - 0.93 : -0.93, s > 0 ? Math.PI + 0.93 : 0.93); g.stroke();
    }
    g.restore();
  };
  pitch(1334, -402, -Math.PI / 4, 98, 62, 'rgba(255,255,255,.9)', 0.15, true);
  pitch(1373, -416, Math.PI / 2, 92, 40, 'rgba(240,210,80,.75)', 0.12, false);
  g.fillStyle = 'rgba(255,255,255,.75)'; g.font = '700 4px sans-serif'; g.textAlign = 'center';
  g.save(); g.translate(1330, -360); g.rotate(-Math.PI / 4); g.fillText('DROLLINGER FIELD', 0, 0); g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// the dark header over the garage mouth: name on the left, then Exit, the clearance and Entrance
function headerTexture() {
  const c = document.createElement('canvas'); c.width = 1536; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#20262a'; g.fillRect(0, 0, 1536, 128);
  g.fillStyle = '#efe9dc'; g.textBaseline = 'middle'; g.font = '600 34px Georgia, serif'; g.textAlign = 'left';
  g.fillText('DROLLINGER', 40, 46); g.fillText('PARKING PLAZA', 40, 88);
  g.font = '600 38px Helvetica, Arial, sans-serif'; g.textAlign = 'center';
  g.fillText('Exit', 560, 66); g.fillText("Clearance 8'2\"", 880, 66); g.fillText('Entrance', 1240, 66);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function signTexture(text) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 160;
  const g = c.getContext('2d');
  g.fillStyle = C.sign; g.fillRect(0, 0, 1024, 160);
  g.fillStyle = '#f4ead8'; g.font = '600 72px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 512, 84);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export default function drollinger({ building, material, heightAt }) {
  const k = kit(), { box, add } = k, ring = building.rings[0];
  const walls = [], floors = [], slabs = [];
  const solid = (r, base, top) => walls.push({ ring: r, base, top });
  let X0 = 1e9, Z0 = 1e9, X1 = -1e9, Z1 = -1e9;
  for (const [x, z] of ring) { X0 = Math.min(X0, x); Z0 = Math.min(Z0, z); X1 = Math.max(X1, x); Z1 = Math.max(Z1, z); }
  const n = ring.length, edge = i => { // an edge with its outward normal (checked, whichever way the ring winds)
    const p = ring[i], q = ring[(i + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L;
    const s = inside([ring], (p[0] + q[0]) / 2 + uz * 0.5, (p[1] + q[1]) / 2 - ux * 0.5) ? -1 : 1;
    return { p, q, L, ux, uz, nx: s * uz, nz: -s * ux };
  };

  const YF = heightAt(1402, -420) + 0.05;
  const P1 = entryLevel(heightAt), P2 = P1 - 3.4, P3 = P2 - 3.4, LEV = [P1, P2, P3], T = 0.45;

  // ramps along the east wall: A from P1 down to P2 (heading north), B from P2 down to P3 (heading south)
  const RZ0 = -426, RZ1 = -384, A = [1389.6, 1395.6], Bx = [1382.6, 1388.6];
  const rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const inRamp = (x, z, m = 0) => z > RZ0 - m && z < RZ1 + m && x > Bx[0] - m && x < A[1] + m;

  // slabs: deck, P1 (hole over ramp A), P2 (hole over ramp B), P3
  const slab = (y, hole, col) => {
    const sh = new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, -z)));
    if (hole) sh.holes.push(new THREE.Path(hole.map(([x, z]) => new THREE.Vector2(x, -z)).reverse()));
    add(new THREE.ExtrudeGeometry(sh, { depth: T, bevelEnabled: false, curveSegments: 1 }).rotateX(-Math.PI / 2).translate(0, y - T, 0), col);
    slabs.push({ y0: y - T, y1: y });
    floors.push({ ring, holes: hole ? [hole] : [], y });
  };
  slab(YF, null, C.slab);
  slab(P1, rect(A[0], A[1], RZ0, RZ1), C.floor);
  slab(P2, rect(Bx[0], Bx[1], RZ0, RZ1), C.floor);
  slab(P3, null, C.floor);
  // ramps: sloped plates, with floors that rise along z
  const ramp = (x0, x1, yN, yS) => {
    const L = RZ1 - RZ0, a = Math.atan2(yN - yS, L);
    add(new THREE.BoxGeometry(x1 - x0, T, Math.hypot(L, yN - yS)).rotateX(a).translate((x0 + x1) / 2, (yN + yS) / 2 - T / 2, (RZ0 + RZ1) / 2), C.floor);
    floors.push({ x0, x1, z0: RZ0, z1: RZ1, y: yN, y1: yS });
  };
  ramp(A[0], A[1], P2, P1);   // north end at P2, south end at P1
  ramp(Bx[0], Bx[1], P2, P3); // north end at P2, south end at P3
  // ramp walls: the divider between the two, the west side of B, and the ends you can't walk under
  const dividerX = (Bx[1] + A[0]) / 2;
  box(dividerX, (RZ0 + RZ1) / 2, 0.3, RZ1 - RZ0, P3, P1 + 1.0, C.wall); solid(rect(dividerX - 0.15, dividerX + 0.15, RZ0, RZ1), P3, P1 + 1.0);
  box(Bx[0] - 0.15, (RZ0 + RZ1) / 2, 0.3, RZ1 - RZ0, P3, P2 + 1.0, C.wall); solid(rect(Bx[0] - 0.3, Bx[0], RZ0, RZ1), P3, P2 + 1.0);
  box((A[0] + A[1]) / 2, RZ1 + 0.15, A[1] - A[0], 0.3, P2, P1 - 0.1, C.wall); solid(rect(A[0], A[1], RZ1, RZ1 + 0.3), P2, P1 - 0.3);
  box((Bx[0] + Bx[1]) / 2, RZ0 - 0.15, Bx[1] - Bx[0], 0.3, P3, P2 - 0.1, C.wall); solid(rect(Bx[0], Bx[1], RZ0 - 0.3, RZ0), P3, P2 - 0.3);
  box((A[0] + A[1]) / 2, RZ0 - 0.15, A[1] - A[0], 0.3, P1, P1 + 1.0, C.wall); solid(rect(A[0], A[1], RZ0 - 0.3, RZ0), P1, P1 + 1.0);   // P1 railing at the drop

  box((Bx[0] + Bx[1]) / 2, RZ1 + 0.15, Bx[1] - Bx[0], 0.3, P2, P2 + 1.0, C.wall); solid(rect(Bx[0], Bx[1], RZ1, RZ1 + 0.3), P2, P2 + 1.0); // P2 railing at the drop onto ramp B
  // arrows up and down the ramps, yellow edge lines, a light strip on the divider and a sign over each way in
  { const G1 = -Math.atan2(P1 - P2, RZ1 - RZ0), onRamp = (x, z, w, l, col, turn = 0, yN = P2, yS = P1) => { const t = (z - RZ0) / (RZ1 - RZ0); add(new THREE.BoxGeometry(w, 0.02, l).rotateY(turn).rotateX(yS > yN ? G1 : -G1).translate(x, yN + (yS - yN) * t + 0.03, z), col); };
    for (const [R, yS, down] of [[A, P1, -1], [Bx, P3, 1]]) { const m = (R[0] + R[1]) / 2;
      for (const x of [R[0] + 0.35, R[1] - 0.35]) onRamp(x, (RZ0 + RZ1) / 2, 0.12, RZ1 - RZ0 - 0.6, '#e8c04a', 0, P2, yS);
      onRamp(m, (RZ0 + RZ1) / 2, 0.1, RZ1 - RZ0 - 0.6, C.line, 0, P2, yS);
      for (const z of [-417, -405, -393]) for (const [x, d] of [[m - 1.45, down], [m + 1.45, -down]]) { onRamp(x, z, 0.16, 2.2, C.line, 0, P2, yS); for (const s of [-1, 1]) onRamp(x + s * 0.32, z + d * 0.8, 0.16, 1.0, C.line, -s * d * Math.PI / 4, P2, yS); } }
    for (let z = RZ0 + 3; z < RZ1; z += 6) { box(dividerX - 0.2, z, 0.08, 2.4, P2 + 1.7, P2 + 1.85, C.lamp); box(dividerX + 0.2, z, 0.08, 2.4, P1 + 0.55, P1 + 0.7, C.lamp); } }

  // perimeter walls, outside the footprint, up to the deck (or to the ground where the ground is higher), with the
  // vehicle entrance cut into the Leavey Rd wall at P1
  const northLength = edge(0).L;
  const E0 = (offset - half) / northLength, E1 = (offset + half) / northLength;
  let slotSpan = null;
  for (let i = 0; i < n; i++) {
    const e = edge(i), entrance = i === 0;
    let gy = YF;
    for (let t = 0; t <= 1; t += 0.1) gy = Math.max(gy, heightAt(e.p[0] + e.ux * e.L * t + e.nx, e.p[1] + e.uz * e.L * t + e.nz) + 0.15);
    const seg = (t0, t1, y0, y1) => {
      const a = [e.p[0] + e.ux * e.L * t0, e.p[1] + e.uz * e.L * t0], b = [e.p[0] + e.ux * e.L * t1, e.p[1] + e.uz * e.L * t1];
      const q = [a, b, [b[0] + e.nx * 0.6, b[1] + e.nz * 0.6], [a[0] + e.nx * 0.6, a[1] + e.nz * 0.6]];
      k.prism(q, y0, y1, C.concrete); solid(q, y0, Math.min(y1, YF - 0.2));
    };
    if (entrance) {
      seg(0, E0, P3 - T, gy); seg(E0, E1, P3 - T, P1 - 0.05); seg(E0, E1, P1 + 3.3, gy);
      seg(E1, 1, P3 - T, gy);
    } else if (i !== n - 1) seg(0, 1, P3 - T, gy);
    else {
      // a long open slot into the P1 level where the ground outside is low enough to look in (as from the road)
      let s0 = null, s1 = null;
      for (let t = 0.45; t < 0.97; t += 0.01) {
        const low = heightAt(e.p[0] + e.ux * e.L * t + e.nx * 2, e.p[1] + e.uz * e.L * t + e.nz * 2) < P1 + 1.9;
        if (low && s0 === null) s0 = t; if (low) s1 = t; else if (s0 !== null) break;
      }
      if (s0 !== null && (s1 - s0) * e.L < 8) s0 = null;
      if (s0 === null) seg(0, 1, P3 - T, gy);
      else {
        if ((s1 - s0) * e.L > 32) s1 = s0 + 32 / e.L;
        let sill = P1 + 1.0; for (let t = s0; t <= s1; t += 0.01) sill = Math.max(sill, heightAt(e.p[0] + e.ux * e.L * t + e.nx * 1.2, e.p[1] + e.uz * e.L * t + e.nz * 1.2) + 1.0);
        seg(s0, s1, P3 - T, sill); seg(s0, s1, YF - 0.9, gy);
        for (let t = s0 + 7 / e.L; t < s1; t += 8.5 / e.L) { const a = [e.p[0] + e.ux * e.L * t + e.nx * 0.3, e.p[1] + e.uz * e.L * t + e.nz * 0.3]; box(a[0], a[1], 0.5, 0.5, sill, YF - 0.9, C.concrete, Math.atan2(e.uz, e.ux)); }
        seg(0, s0, P3 - T, gy); seg(s1, 1, P3 - T, gy);
        slotSpan = [s0, s1];
      }
    }
    // board-formed panels on the outer face: slightly varied lifts and vertical joints every 3.6 m
    { const ground = t => heightAt(e.p[0] + e.ux * e.L * t + e.nx * 1.2, e.p[1] + e.uz * e.L * t + e.nz * 1.2);
      const a = Math.atan2(e.uz, e.ux), np = Math.max(1, Math.round(e.L / 3.6));
      for (let j = 0; j < np; j++) {
        const t0 = j / np, t1 = (j + 1) / np, tm = (t0 + t1) / 2;
        if ((entrance && t1 > E0 && t0 < E1) || (slotSpan && tm > slotSpan[0] && tm < slotSpan[1])) continue;
        const g0 = Math.max(P3, Math.min(ground(t0), ground(t1)) - 0.3);
        if (g0 > gy - 0.6) continue;
        const x = e.p[0] + e.ux * e.L * tm + e.nx * 0.62, z = e.p[1] + e.uz * e.L * tm + e.nz * 0.62;
        box(x, z, e.L / np - 0.06, 0.04, g0, gy, C.panel[(j * 7 + i) % 4], a);
        for (let y = g0 + 1.2; y < gy - 0.3; y += 1.5) box(x, z, e.L / np - 0.06, 0.06, y, y + 0.03, C.joint, a); // lift lines
      }
    }
    k.prism([[e.p[0], e.p[1]], [e.q[0], e.q[1]], [e.q[0] + e.nx * 0.7, e.q[1] + e.nz * 0.7], [e.p[0] + e.nx * 0.7, e.p[1] + e.nz * 0.7]], gy, gy + 0.15, C.cap);
    if (i === n - 1) { // tall ball-stop netting along Leavey Rd, and a railing (the field is above the road here)
      solid([[e.p[0], e.p[1]], [e.q[0], e.q[1]], [e.q[0] + e.nx * 0.6, e.q[1] + e.nz * 0.6], [e.p[0] + e.nx * 0.6, e.p[1] + e.nz * 0.6]], YF - 0.3, YF + 1.2);
      for (let t = 0; t <= e.L; t += 6) box(e.p[0] + e.ux * t + e.nx * 0.3, e.p[1] + e.uz * t + e.nz * 0.3, 0.12, 0.12, YF, YF + 7, C.rail);
      add(new THREE.BoxGeometry(e.L, 0.06, 0.05).rotateY(-Math.atan2(e.uz, e.ux)).translate((e.p[0] + e.q[0]) / 2 + e.nx * 0.3, YF + 1.1, (e.p[1] + e.q[1]) / 2 + e.nz * 0.3), C.rail);
      add(new THREE.BoxGeometry(e.L, 0.06, 0.05).rotateY(-Math.atan2(e.uz, e.ux)).translate((e.p[0] + e.q[0]) / 2 + e.nx * 0.3, YF + 7, (e.p[1] + e.q[1]) / 2 + e.nz * 0.3), C.rail);
    }
  }
  // the entrance: a canopy, a sign, a driveway apron down to the road and a striped barrier arm (raised)
  box(ex + nx * 0.75, ez + nz * 0.75, mouth + 1.0, 0.3, P1 + 2.75, P1 + 3.4, '#20262a', ang); // header band
  // the concrete stair tower beside the mouth (on its west side), with dark slot windows and a rail on top
  { const tx = ex - ux * (mouth / 2 + 2.6) + nx * 2.4, tz = ez - uz * (mouth / 2 + 2.6) + nz * 2.4, ty = Math.min(P1, heightAt(tx, tz)) - 0.3;
    box(tx, tz, 4.2, 4.2, ty, YF + 3.6, C.concrete, ang);
    for (const y of [P1 + 1.2, YF + 1.4]) box(tx + nx * 2.12, tz + nz * 2.12, 0.9, 0.05, y, y + 1.0, '#1f2428', ang);
    box(tx + nx * 2.12 + ux * 1.0, tz + nz * 2.12 + uz * 1.0, 1.0, 0.05, P1, P1 + 2.2, '#2f5a55', ang); // door
    solid([at(-half - 4.7, 0.3), at(-half - 0.5, 0.3), at(-half - 0.5, 4.5), at(-half - 4.7, 4.5)], ty, YF + 3.6);
  }
  // light masts at the field's corners
  for (const [mx, mz] of [[1372, -480], [1390, -360], [1300, -404]]) if (inside([ring], mx, mz)) {
    add(new THREE.CylinderGeometry(0.22, 0.3, 18, 8).translate(mx, YF + 9, mz), '#9aa0a5');
    box(mx, mz, 2.4, 0.5, YF + 17.6, YF + 18.6, '#d9dde0'); box(mx, mz, 2.2, 0.1, YF + 17.7, YF + 18.5, C.lamp);
  }
  // Keep planting beside the driveway and off the road.
  { const r = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    const grass = (x, z, sc) => { const y = heightAt(x, z); for (let j = 0; j < 7; j++) add(new THREE.ConeGeometry(0.05, 1.1 * sc, 3).translate(0, 0.55 * sc, 0).rotateZ(0.25 + r() * 0.3).rotateY(j * 0.9 + r()).translate(x, y, z), j % 2 ? '#a7a36a' : '#8f8f5a'); };
    const lowShrub = (x, z) => { const y = heightAt(x, z); add(new THREE.IcosahedronGeometry(0.55, 0).scale(1.3, 0.55, 1.3).translate(x, y + 0.2, z), r() < 0.5 ? '#6f7f66' : '#5f7358'); if (r() < 0.6) add(new THREE.IcosahedronGeometry(0.22, 0).translate(x, y + 0.5, z), r() < 0.5 ? '#8a6bb8' : '#a47fcf'); };
    const pine = (x, z) => { const y = heightAt(x, z), H = 7 + r() * 4, lean = (r() - 0.5) * 0.25;
      add(new THREE.CylinderGeometry(0.18, 0.3, H, 6).rotateZ(lean).translate(x - lean * H / 2, y + H / 2, z), '#6a5444');
      for (let j = 0; j < 7; j++) { const t = r() * 6.3, d = 0.8 + r() * 1.8; add(new THREE.IcosahedronGeometry(1.1 + r() * 0.7, 0).scale(1.4, 0.55, 1.4).translate(x - lean * H + Math.cos(t) * d, y + H - 1.5 + r() * 2.5, z + Math.sin(t) * d), r() < 0.3 ? '#7a6a3d' : '#3f5a35'); } };
    const wall = edge(n - 1);
    for (let along = 12; along < wall.L - 10; along += 2.2) {
      const out = 1.6 + r() * 3, x = wall.p[0] + wall.ux * along + wall.nx * out, z = wall.p[1] + wall.uz * along + wall.nz * out;
      grass(x, z, 0.8 + r() * 0.6); if (r() < 0.5) lowShrub(x + wall.nx * 1.2, z + wall.nz * 1.2);
      if (r() < 0.15) pine(x + wall.nx * 3.5, z + wall.nz * 3.5);
    }
  }
  // Sample the same surface as the player. Retaining walls close the cut on both sides.
  const apron = new THREE.PlaneGeometry(mouth, run, 18, 20).rotateX(-Math.PI / 2);
  const vertices = apron.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const [x, z] = at(vertices.getX(i), run / 2 - vertices.getZ(i));
    vertices.setXYZ(i, x, heightAt(x, z), z);
  }
  add(apron, C.floor);
  for (const side of [-1, 1]) {
    const u = side * half;
    for (let j = 0; j < run; j++) {
      const q = [at(u, j), at(u + side * 0.25, j), at(u + side * 0.25, j + 1), at(u, j + 1)];
      const top = Math.max(P1, ...q.map(p => heightAt(...p))) + 0.18;
      k.prism(q, P1 - 1, top, C.concrete);
      solid(q, P1 - 1, top);
    }
  }
  // Lane markings on the level section. Facing the garage, the entrance is on the right (-u).
  const stripe = (u, d, w, length, angle = 0) => {
    const geo = new THREE.BoxGeometry(w, 0.015, length).rotateY(angle).translate(u, 0.01, -d);
    add(geo.rotateY(-ang).translate(ex, P1, ez), C.line);
  };
  stripe(0, 3, 0.14, 6);
  for (const side of [-1, 1]) {
    const u = side * half / 2;
    stripe(u, 4, 0.18, 2.4);
    for (const wing of [-1, 1]) stripe(u + wing * 0.34, 4 + side * 0.84, 0.18, 1.05, side * wing * Math.PI / 4);
  }
  // Raised gate at the outside jamb, clear of the inbound lane and header.
  const [gx, gz] = at(-half + 0.28, 1.25);
  box(gx, gz, 0.3, 0.3, P1 - 0.05, P1 + 1.1, C.rail, ang);
  for (let j = 0; j < 8; j++) box(gx, gz, 0.1, 0.1, P1 + 1.1 + j * 0.4, P1 + 1.5 + j * 0.4, j % 2 ? C.line : '#d8322c', ang);

  // columns (one tall pier per bay, through every level) with a band in each level's colour, ceiling lights, stalls
  // and parked cars on every level
  const inner = (x, z, m) => inside([ring], x, z) && [[m, 0], [-m, 0], [0, m], [0, -m]].every(([a, b]) => inside([ring], x + a, z + b));
  const approach = (x, z) => x > Bx[0] - 1.5 && ((z > RZ0 - 13 && z <= RZ0) || (z >= RZ1 && z < RZ1 + 13)); // turning space at both ends of the ramps
  const cols = [];
  for (let x = 1258; x < 1396; x += 9.5) for (let z = -482; z < -340; z += 16) {
    if (!inner(x, z, 3) || inRamp(x, z, 1.5) || approach(x, z)) continue;
    if (Math.abs(x - ex) < half + 0.5 && z < ez + 10) continue; // turning space inside the portal
    cols.push([x, z]);
    box(x, z, 0.6, 0.6, P3, YF - T, C.concrete);
    LEV.forEach((y, i) => box(x, z, 0.64, 0.64, y + 0.9, y + 1.6, C.level[i]));
    solid(rect(x - 0.3, x + 0.3, z - 0.3, z + 0.3), P3, YF - 0.5);
  }
  let seed = 11; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let cars = 0;
  LEV.forEach((y, li) => {
    const top = li === 0 ? YF - T : LEV[li - 1] - T;
    for (let x = 1262; x < 1394; x += 9.5) for (let z = -478; z < -342; z += 16) if (inner(x, z, 2) && !inRamp(x, z, 3)) {
      box(x, z, 1.4, 0.25, top - 0.18, top, C.under); box(x, z, 1.2, 0.18, top - 0.22, top - 0.16, C.lamp);
    }
    // stall rows: pairs of rows facing an aisle, 16 m apart, stalls 2.7 m wide along x
    for (let zr = -470; zr < -346; zr += 16) for (const side of [-1, 1]) for (let x = 1256; x < 1395; x += 2.7) {
      const zc = zr + side * 5.4, zs = zc;
      if (!inner(x, zs, 3.2) || inRamp(x, zs, 3) || approach(x, zs) || cols.some(([cx, cz]) => Math.abs(cx - x) < 1.6 && Math.abs(cz - zs) < 3)) continue;
      if (li === 0 && Math.hypot(x - ex, zs - ez) < 14) continue; // keep the entrance clear
      box(x - 1.35, zs, 0.1, 5.2, y + 0.005, y + 0.02, C.line);
      if (r() < 0.6) {
        const c = C.car[Math.floor(r() * C.car.length)], a = side > 0 ? 0 : Math.PI;
        add(new THREE.BoxGeometry(1.78, 0.62, 4.4).translate(0, 0.62, 0).rotateY(a).translate(x, y, zs), c);
        add(new THREE.BoxGeometry(1.6, 0.52, 2.3).translate(0, 1.18, 0.15).rotateY(a).translate(x, y, zs), '#2a3342');
        add(new THREE.BoxGeometry(1.62, 0.06, 2.1).translate(0, 1.46, 0.15).rotateY(a).translate(x, y, zs), c);
        cars++;
      }
    }
  });

  // goals on the main pitch (white frames with a back bar) and small goals on the yellow one
  const goal = (x, z, a, w, h) => {
    const ux = Math.cos(a), uz = -Math.sin(a), bx = Math.sin(a), bz = Math.cos(a); // across the goal, and backwards
    for (const s of [-1, 1]) { box(x + ux * s * w / 2, z + uz * s * w / 2, 0.12, 0.12, YF, YF + h, C.net); box(x + ux * s * w / 2 + bx * 1.8, z + uz * s * w / 2 + bz * 1.8, 0.08, 0.08, YF, YF + h * 0.6, C.net); }
    add(new THREE.BoxGeometry(w, 0.12, 0.12).rotateY(a).translate(x, YF + h, z), C.net);
    add(new THREE.BoxGeometry(w, h * 0.6, 0.03).rotateY(a).translate(x + bx * 1.8, YF + h * 0.3, z + bz * 1.8), '#dfe3e2');
  };
  const d = 49 / Math.SQRT2;
  goal(1334 + d, -402 - d, Math.PI / 4, 7.32, 2.44); goal(1334 - d, -402 + d, Math.PI / 4 + Math.PI, 7.32, 2.44);
  goal(1373, -462, 0, 5, 2); goal(1373, -370, Math.PI, 5, 2);
  // team benches and a scoreboard
  for (const s of [-1, 1]) box(1300 + s * 9, -370 + s * 9, 6, 1.2, YF, YF + 1.6, '#2f3d5c', -Math.PI / 4);
  box(1390, -452, 6, 0.4, YF + 3, YF + 6, '#1f2a24'); box(1390, -452, 0.3, 0.3, YF, YF + 3, C.rail);

  // the facade sign on Leavey Rd, above the entrance
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(mouth + 0.9, 0.62), new THREE.MeshBasicMaterial({ map: headerTexture(), toneMapped: false, fog: true }));
  sign.position.set(ex + nx * 0.92, P1 + 3.07, ez + nz * 0.92); sign.rotation.y = Math.atan2(nx, nz);

  // the turf on top: the footprint shape with world-mapped UVs
  const sh = new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, -z)));
  const tg = new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2).translate(0, YF + 0.06, 0);
  const pos = tg.attributes.position, uv = tg.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - X0) / (X1 - X0), 1 - (pos.getZ(i) - Z0) / (Z1 - Z0));
  const field = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ map: turf([X0, Z0, X1, Z1]), color: '#c9d2bf', toneMapped: false, fog: true }));

  const g = new THREE.Group();
  g.add(k.mesh(material, 0), field, sign);
  const over = (text, x, y, z, south) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.72), new THREE.MeshBasicMaterial({ map: signTexture(text), toneMapped: false, fog: true })); m.position.set(x, y, z); if (!south) m.rotation.y = Math.PI; g.add(m); };
  over('DOWN TO P2  P3', (A[0] + A[1]) / 2, YF - T - 0.42, RZ1 + 0.4, true); over('UP TO P1  EXIT', (A[0] + A[1]) / 2, P1 - T - 0.42, RZ0 - 0.4, false);
  over('DOWN TO P3', (Bx[0] + Bx[1]) / 2, P1 - T - 0.42, RZ0 - 0.4, false); over('UP TO P2  P1', (Bx[0] + Bx[1]) / 2, P2 - T - 0.42, RZ1 + 0.4, true);

  g.userData = { walls, floors, slabs, cut: true, topY: YF, topName: 'Drollinger Field', keepClear: [[ex + nx * 8, ez + nz * 8, 13]], levels: { P1, P2, P3, deck: YF, entrance: [ex, ez] }, cars };
  return g;
}
