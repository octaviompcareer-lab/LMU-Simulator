// The academic quad between Hannon Library and Ignatian Circle: Conrad Hilton Center for Business, St. Robert's Hall,
// the Charles Von der Ahe Building and Lawton Plaza. The three buildings keep their extrusions (their roofs are set in
// ROOFS in index.js) and get what reads from above and from the lawn: Hilton's roof of mechanical units and big fans,
// St. Robert's clay-tile hip roof, Von der Ahe's solar array. Lawton Plaza's white pavilion replaces its map building,
// and its curved stepped seating wraps the south-west of the lawn. Placed from footprints; details are approximate.
import * as THREE from 'three';
import { kit, offset } from './kit.js';
import { inside, hash } from '../geom.js';

const C = { unit: '#c4c0b8', unitDark: '#97928a', duct: '#b0aca4', fan: '#6f7378', pent: '#d9d4c8', glass: '#5b7487', tile: '#b4583a', tileDark: '#9c4a31',
  panel: '#2e4a78', frame: '#b8bcc2', white: '#f6f2ea', step: '#bdb8ad', stepTop: '#d6d0c2', wood: '#9a7652', shrub: '#5f7440' };

// a hip roof over an axis-aligned rectangle, eave at y, ridge along the longer side
function hipRoof(add, x0, z0, x1, z1, y, rise, col, colDark, over = 0.6) {
  x0 -= over; z0 -= over; x1 += over; z1 += over;
  const alongX = x1 - x0 >= z1 - z0, d = (alongX ? z1 - z0 : x1 - x0) / 2, top = y + rise;
  const v = [];
  const tri = (a, b, c) => v.push(...a, ...b, ...c);
  if (alongX) {
    const zm = (z0 + z1) / 2, ra = [x0 + d, top, zm], rb = [x1 - d, top, zm];
    const A = [x0, y, z0], B = [x1, y, z0], Cc = [x1, y, z1], D = [x0, y, z1];
    tri(A, rb, B); tri(A, ra, rb);     // north slope
    tri(Cc, ra, D); tri(Cc, rb, ra);   // south slope
    tri(D, ra, A); tri(B, rb, Cc);     // hips
  } else {
    const xm = (x0 + x1) / 2, ra = [xm, top, z0 + d], rb = [xm, top, z1 - d];
    const A = [x0, y, z0], B = [x1, y, z0], Cc = [x1, y, z1], D = [x0, y, z1];
    tri(B, ra, Cc); tri(Cc, ra, rb); tri(D, rb, A); tri(A, rb, ra); tri(A, ra, B); tri(Cc, rb, D);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.computeVertexNormals();
  add(g, col);
  // the fascia under the eave, so the roof doesn't float
  add(new THREE.BoxGeometry(x1 - x0, 0.35, z1 - z0).translate((x0 + x1) / 2, y - 0.17, (z0 + z1) / 2), colDark);
}

// Conrad Hilton Center: a lighter penthouse strip down the middle, rows of rooftop units and duct runs
export function hiltonCenter({ building, material }) {
  const k = kit(), { box, add } = k, ring = building.rings[0], H = building.h;
  const [x0, z0, x1, z1] = building.box, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  box(cx + 2, cz - 1, (x1 - x0) * 0.42, (z1 - z0) * 0.5, H, H + 2.4, C.pent);
  box(cx + 2, cz - 1, (x1 - x0) * 0.42 - 1, 1.2, H + 2.4, H + 2.7, C.glass);
  for (let x = x0 + 3; x < x1 - 2; x += 4.2) for (const z of [z0 + 3.5, z1 - 3.5]) {
    if (!inside([ring], x, z)) continue;
    const j = hash(`${x}:${z}`);
    box(x, z, 2.6, 2.0, H, H + 1.2 + j * 0.6, j < 0.5 ? C.unit : C.unitDark);
    box(x, z, 0.9, 0.9, H + 1.2 + j * 0.6, H + 1.5 + j * 0.6, C.fan);
  }
  box(cx, z0 + 6, (x1 - x0) * 0.8, 0.7, H, H + 0.7, C.duct);
  box(cx, z1 - 6, (x1 - x0) * 0.8, 0.7, H, H + 0.7, C.duct);
  return k.mesh(material, building.base);
}

// Hilton's east wing: the big round cooling fans that show from the air
export function hiltonEast({ building, material }) {
  const k = kit(), { box, add } = k, H = building.h;
  const [x0, z0, x1, z1] = building.box, cx = (x0 + x1) / 2;
  for (const z of [z0 + 8, z0 + 15, z0 + 22]) {
    box(cx, z, 5.6, 5.6, H, H + 1.6, C.unit);
    add(new THREE.CylinderGeometry(2.3, 2.3, 0.3, 16).translate(cx, H + 1.75, z), C.fan);
    add(new THREE.CylinderGeometry(0.5, 0.5, 0.4, 8).translate(cx, H + 1.9, z), C.unitDark);
  }
  box(cx, z1 - 6, 6, 5, H, H + 2.2, C.unitDark);
  return k.mesh(material, building.base);
}

// St. Robert's Hall: clay-tile hip roof over the long north wing; the west block stays flat with a few units
export function stRoberts({ building, material }) {
  const k = kit(), { box, add } = k, H = building.h;
  hipRoof(add, 1526.3, -651, 1582, -632, H + 0.75, 5.2, C.tile, C.tileDark); // eave above the parapet
  box(1512, -622, 4, 3, H, H + 1.4, C.unit);
  box(1519, -640, 3, 2.4, H, H + 1.2, C.unitDark);
  return k.mesh(material, building.base);
}

// Von der Ahe: rows of tilted solar panels over most of the roof, kept a metre in from the edge
export function vonDerAhe({ building, material }) {
  const k = kit(), { add } = k, ring = building.rings[0], H = building.h + 0.2;
  const [x0, z0, x1, z1] = building.box, inner = offset(ring, -1.5);
  for (let z = z0 + 2; z < z1 - 1; z += 2.6) for (let x = x0 + 2; x < x1 - 1; x += 4.2) {
    if (!inside([inner], x - 1.8, z) || !inside([inner], x + 1.8, z) || !inside([inner], x, z + 1)) continue;
    add(new THREE.BoxGeometry(4.0, 0.06, 1.9).rotateX(-0.22).translate(x, H + 0.85, z), C.panel);
    add(new THREE.BoxGeometry(3.9, 0.5, 0.08).translate(x, H + 0.4, z + 0.8), C.frame);
  }
  return k.mesh(material, building.base);
}

// Lawton Plaza: the small white pavilion on the lawn (in place of its map box) and the curved stepped seating
export function lawtonPlaza({ building, material, heightAt }) {
  const k = kit(), { box, add, prism } = k, ring = building.rings[0], y0 = building.base;
  // pavilion: a raised white box with a deep fascia and glass under it
  prism(offset(ring, 0.6), -0.6, 0.25, C.stepTop);
  prism(ring, 0.25, 4.2, C.glass);
  prism(offset(ring, 0.5), 4.2, 5.6, C.white);
  prism(offset(ring, -0.4), 5.6, 5.9, C.white);
  for (const [x, z] of ring) box(x, z, 0.5, 0.5, 0.25, 4.2, C.white);

  // seating: rows along a curve that sweeps from the library's south-east corner round to the lawn's south edge,
  // deepest at the west end and tapering to one row at the east; each row a step higher than the one in front
  const P0 = [1386, -574], P1 = [1394, -533], P2 = [1452, -538];
  const at = t => [(1 - t) ** 2 * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0], (1 - t) ** 2 * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1]];
  const N = 28, ROW = 1.0;
  for (let i = 0; i < N; i++) {
    const t0 = i / N, t1 = (i + 1) / N, a = at(t0), b = at(t1), dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    const nx = dz / L, nz = -dx / L; // toward the lawn (east, then north, of the curve)
    const rows = Math.max(1, Math.round(6 * (1 - (t0 + t1) / 2) + 0.5)), ang = Math.atan2(dz, dx);
    for (let r = 0; r < rows; r++) {
      const off = r * ROW, h = 0.42 * (rows - r), mx = (a[0] + b[0]) / 2 + nx * (off + ROW / 2), mz = (a[1] + b[1]) / 2 + nz * (off + ROW / 2);
      const g = heightAt(mx, mz) - y0;
      box(mx, mz, L + 0.15, ROW, g - 0.5, g + h, r === rows - 1 ? C.stepTop : C.step, ang);
      if (r < rows - 1) box(mx - nx * 0.25, mz - nz * 0.25, L + 0.15, 0.45, g + h, g + h + 0.06, C.wood, ang); // timber seat edge
    }
    if (i % 3 === 1) { // planting behind the top row
      const g = heightAt(a[0] - nx * 1.2, a[1] - nz * 1.2) - y0;
      add(new THREE.IcosahedronGeometry(0.9, 0).scale(1.3, 0.7, 1.3).translate(a[0] - nx * 1.4, g + 0.5, a[1] - nz * 1.4), C.shrub);
    }
  }
  return k.mesh(material, y0);
}
