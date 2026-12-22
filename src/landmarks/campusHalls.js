// landmarks/campusHalls.js: the campus's plainer buildings, matched to the satellite photo and Street View: the film
// school's flat blocks, Burns Fine Arts with Laband Art Gallery and Murphy Recital Hall round their courtyard, the Bird
// Nest's steep pyramid, the white flat roofs edged in red tile of Hannon Apartments, McKay's banded front, Pereira's
// covered entry, the freshman halls' brown bays, Arrupe's white fan roof and Gersten's solar roof.
import * as THREE from 'three';
import { kit, offset } from './kit.js';
import { inside, area } from '../geom.js';
import residenceHall from './residenceHall.js';

const C = { white: '#f3efe6', cream: '#ebe0c4', roof: '#ddd5c3', trim: '#fbf8f1', glass: '#3f5160', blue: '#8fb4cc', solar: '#2c3d63', tile: '#a9583f', brown: '#7a5a44',
  concrete: '#cbc6ba', brick: '#bd8068', metal: '#3a3a3a', yellow: '#e9b63c', crimson: '#a3263b', pink: '#e08aa0', leaf: '#5d7e3f', unit: '#c9c6be' };

// the edges of a ring: middle, outward normal, direction, length, angle
function edges(ring) {
  const ccw = area(ring) > 0 ? 1 : -1;
  return ring.map((p, i) => { const q = ring[(i + 1) % ring.length], dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz) || 1e-6;
    return { p, L, ux: dx / L, uz: dz / L, nx: ccw * dz / L, nz: -ccw * dx / L, a: Math.atan2(dz, dx) }; });
}
// a run along an edge: t along it, w wide, d deep, o out from the wall
const strip = (box, e, t, w, d, y0, y1, col, o = 0) => box(e.p[0] + e.ux * t + e.nx * o, e.p[1] + e.uz * t + e.nz * o, w, d, y0, y1, col, e.a);

// a flat-roofed block with a parapet and, where asked, rows of windows: rows [[y0, y1], ...], w wide every bay metres
function block(k, ring, H, { wall = C.white, roof = C.roof, rows = [], w = 1.6, bay = 3.2, min = 4, base = -1.5 } = {}) {
  k.prism(ring, base, H, wall); k.prism(offset(ring, 0.12), H, H + 0.55, C.trim); k.prism(offset(ring, -0.45), H + 0.4, H + 0.58, roof);
  for (const e of edges(ring)) { if (e.L < min) continue; const n = Math.floor((e.L - 1) / bay), s = (e.L - n * bay) / 2;
    for (const [y0, y1] of rows) for (let i = 0; i < n; i++) strip(k.box, e, s + (i + 0.5) * bay, w, 0.14, y0, y1, C.glass, 0.02); }
}
const rect = (x0, z0, x1, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
export function umbrella(k, x, y, z, col, r = 1.3) {
  k.add(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 5).translate(x, y + 1.2, z), C.metal); k.add(new THREE.ConeGeometry(r, 0.55, 8).translate(x, y + 2.5, z), col);
  k.add(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 10).translate(x, y + 0.75, z), C.trim);
  for (let s = 0; s < 3; s++) { const q = s * 2.1 + x; k.box(x + Math.cos(q) * 0.95, z + Math.sin(q) * 0.95, 0.42, 0.42, y, y + 0.45, C.metal, q); }
}
const units = (k, list, y) => list.forEach(([x, z, w = 2.4, d = 1.8, h = 1.3]) => k.box(x, z, w, d, y, y + h, C.unit));

// Communication Arts (School of Film and Television): three cream blocks stepping up to the east, blank concrete panels
// toward Ignatian Circle. filmEast is the separate white building across a patio of yellow umbrellas (added to the data)
export const FILM_EAST = { id: 'x_film_east', name: 'School of Film and Television', h: 9, rings: [[1559.6, -467.4, 1572.4, -467.4, 1572.4, -507, 1559.6, -507]] };
export function filmSchool({ building, material, heightAt }) {
  const k = kit(), y0 = building.base, wall = '#e9dfc8', roof = '#efe5cb';
  block(k, rect(1492, -498.4, 1510.8, -470), 10.6, { wall, roof }); block(k, rect(1510.7, -501.7, 1529, -470), 12, { wall, roof }); block(k, rect(1528.8, -504.3, 1553.5, -466), 13.7, { wall, roof, rows: [[1.2, 3], [5, 6.8]], w: 2.2, bay: 5 });
  for (let z = -496; z < -471; z += 3.6) k.box(1491.9, z, 0.16, 3.4, 0.3, 10.2, '#cfc6b2');                     // concrete panels, road side
  for (let x = 1494; x < 1528; x += 3.6) for (const z of [-469.9, x < 1510 ? -498.5 : -501.8]) k.box(x + 1, z, 3.4, 0.16, 0.3, x < 1509 ? 10.2 : 11.6, '#d5ccb8');
  units(k, [[1500, -485], [1518, -480, 4, 3], [1520, -495], [1540, -490, 5, 3], [1545, -474]], 14.2 - 0.2);
  k.box(1541, -465.2, 9, 2.4, 3.1, 3.4, C.trim); k.box(1541, -465.9, 6, 0.2, 0.1, 3.0, C.glass);
  for (const [x, z] of [[1555.6, -499], [1556.8, -494], [1555.4, -489], [1556.8, -479], [1555.5, -473.5]]) umbrella(k, x, heightAt(x, z) - y0 + 0.05, z, C.yellow, 1.6);
  return k.mesh(material, y0);
}
export function filmEast({ building, material, heightAt }) {
  const k = kit(), y0 = building.base;
  block(k, rect(1559.6, -507, 1572.4, -467.4), 9, { rows: [[1, 3], [4.8, 6.8]], w: 2.4, bay: 3.4 });
  k.box(1566, -487, 7, 30, 9.4, 10.4, '#d8d4ca'); units(k, [[1566, -497, 3, 2], [1566, -488, 4, 2], [1566, -478, 3, 2]], 10.4);
  for (const [x, z] of [[1577, -500], [1581, -498], [1578, -494.5], [1582, -493]]) umbrella(k, x, heightAt(x, z) - y0 + 0.05, z, C.yellow, 1.6);
  return k.mesh(material, y0);
}

// Burns Fine Arts Center: studios to the west and north, Murphy Recital Hall and Laband Art Gallery to the east, a
// courtyard with a curved fountain between them. Laband is one angular white volume whose roof falls toward the lawn.
export function artsCenter({ building, material, heightAt }) {
  const k = kit(), { box, add, prism } = k, y0 = building.base, g0 = (x, z) => heightAt(x, z) - y0;
  const rows = [[1, 3.2], [5, 7.2]];
  block(k, rect(1502.4, -439, 1522.3, -386.8), 9, { rows, w: 2, bay: 4 }); block(k, rect(1503.6, -457.8, 1522.2, -453.6), 9, { rows, w: 2, bay: 4 });
  block(k, rect(1503.5, -454, 1507.4, -438.8), 9, {}); block(k, rect(1521.9, -457.6, 1574.8, -436.9), 10.5, { wall: '#ece6d8', rows, w: 2.2, bay: 4.4 });
  for (const z of [-429, -420.5, -412.5, -403]) { box(1508.5, z, 6.6, 5.4, 9.5, 10.4, C.trim); box(1508.5, z, 6, 4.8, 10.4, 10.5, C.blue); }   // studio skylights
  block(k, rect(1545, -434, 1571.8, -413.2), 11.5, { wall: C.cream, roof: '#f0e6c6' });                                               // Murphy
  block(k, rect(1531.3, -411, 1545.6, -388.4), 8, {}); for (const x of [1534.4, 1541.6]) box(x, -400, 2.4, 13, 8.5, 9.1, C.blue);        // Burns gallery and its skylights
  block(k, rect(1522.2, -417.4, 1531.4, -406), 7, {}); box(1526.5, -411.5, 6, 8, 7.4, 7.9, C.blue);
  units(k, [[1512, -396, 5, 3], [1515, -423], [1535, -446, 4, 3], [1552, -448, 6, 3, 1.8], [1566, -446]], 10.6);
  // Laband: the roof is one tilted plane, high at the back corner and low along the lawn
  const ring = [[1545.6, -384], [1551.3, -383.8], [1575.4, -407], [1575.5, -413.2], [1545.6, -413.2]], H = (x, z) => 13.6 - 0.24 * ((x - 1545.6) * 0.69 + (z + 413.2) * 0.72);
  const tri = (a, b, c, col) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c], 3)); g.computeVertexNormals(); add(g, col); };
  const top = offset(ring, 0.3).map(([x, z]) => [x, H(x, z), z]);
  for (let i = 1; i + 1 < top.length; i++) { tri(top[0], top[i], top[i + 1], '#efe7cf'); tri(top[0], top[i + 1], top[i], '#efe7cf'); }
  for (const [i, p] of ring.entries()) { const q = ring[(i + 1) % ring.length], a = [p[0], -1.5, p[1]], b = [q[0], -1.5, q[1]], c = [q[0], H(...q) + 0.35, q[1]], d = [p[0], H(...p) + 0.35, p[1]];
    tri(a, b, c, C.white); tri(a, c, d, C.white); tri(a, c, b, C.white); tri(a, d, c, C.white); }
  const e = edges(ring)[1]; // the diagonal along the lawn: a lobby of green glass under a white brow, blank wall above
  strip(box, e, e.L * 0.5, e.L - 5, 0.3, 0.2, 4.4, '#7fa899', 0.05); for (let t = 3; t < e.L - 2; t += 1.9) strip(box, e, t, 0.1, 0.45, 0.2, 4.4, C.trim, 0.1);
  strip(box, e, e.L * 0.5, e.L - 3, 2.2, 4.4, 4.8, C.trim, 0.9); strip(box, e, e.L * 0.5, 3, 0.5, 0.2, 2.8, '#2f4440', 0.12);
  // the courtyard
  const cy = g0(1535, -424) + 0.05; box(1535, -425, 17, 15.5, cy - 1, cy, '#d8cfbd');
  add(new THREE.TorusGeometry(4, 0.8, 5, 14, Math.PI * 1.1).rotateX(Math.PI / 2).translate(1532, cy + 0.2, -430), '#6fa9b8');
  for (const [x, z] of [[1538, -428], [1540, -421], [1533, -420]]) { box(x, z, 3, 3, cy, cy + 0.5, C.concrete); add(new THREE.CylinderGeometry(0.15, 0.2, 3.4, 5).translate(x, cy + 2, z), '#7a6650'); add(new THREE.IcosahedronGeometry(2, 1).scale(1, 0.8, 1).translate(x, cy + 4.6, z), C.leaf); }
  for (const x of [1526.5, 1529]) umbrella(k, x, g0(x, -404) + 0.05, -403, C.pink);
  return k.mesh(material, y0);
}

// The Bird Nest: a steep eight-sided shingle roof with a cap, on a low brick base
export function birdNest({ building, material }) {
  const k = kit(), { add, prism } = k, r = building.rings[0], cx = 1726.8, cz = -870.8, grey = ['#77787a', '#6b6c6f'];
  prism(offset(r, 1.2), -1.2, 0.12, '#cfc4b0'); prism(offset(r, -1.4), -1, 2.6, '#a5644c');
  for (const e of edges(offset(r, -1.4))) if (e.L > 3) { strip(k.box, e, e.L / 2, e.L - 1.6, 0.14, 0.9, 2.3, C.glass, 0.04); }
  const lo = offset(r, 0.9), hi = r.map(([x, z]) => [cx + (x - cx) * 0.16, cz + (z - cz) * 0.16]), pos = [];
  for (let i = 0; i < r.length; i++) { const j = (i + 1) % r.length, a = [lo[i][0], 2.5, lo[i][1]], b = [lo[j][0], 2.5, lo[j][1]], c = [hi[j][0], 8.6, hi[j][1]], d = [hi[i][0], 8.6, hi[i][1]];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d, ...a, ...c, ...b, ...a, ...d, ...c], 3)); g.computeVertexNormals(); add(g, grey[i % 2]); }
  prism(hi, 8.5, 9.4, '#565759'); add(new THREE.ConeGeometry(2, 1.3, 8).translate(cx, 10, cz), '#606164');
  return k.mesh(material, building.base);
}

// Hannon Apartments: a red tile band round a white flat roof
export function tileRim({ building, material }) {
  const k = kit(), H = building.h + 0.7;
  for (const ring of building.rings) {
    const lo = offset(ring, 0.55), hi = offset(ring, -1.9), inner = offset(ring, -1.7);
    for (let i = 0; i < ring.length; i++) { const j = (i + 1) % ring.length, a = [lo[i][0], H - 0.6, lo[i][1]], b = [lo[j][0], H - 0.6, lo[j][1]], c = [hi[j][0], H + 0.75, hi[j][1]], d = [hi[i][0], H + 0.75, hi[i][1]];
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d, ...a, ...c, ...b, ...a, ...d, ...c], 3)); g.computeVertexNormals(); k.add(g, i % 2 ? C.tile : '#b1614a'); }
    k.prism(inner, H, H + 0.3, '#efebe2');
  }
  return k.mesh(material, building.base);
}

// McKay: slabs standing proud at every floor over long bands of glass, and the brick patio with red umbrellas behind
export function mckay({ building, material, heightAt }) {
  const k = kit(), y0 = building.base, ring = building.rings[0], H = building.h, FL = H / 4;
  for (const e of edges(ring)) { if (e.L < 7) continue;
    for (let f = 0; f < 4; f++) { strip(k.box, e, e.L / 2, e.L - 1.2, 0.12, f * FL + 1.2, f * FL + 2.9, C.glass, 0.04); strip(k.box, e, e.L / 2, e.L + 0.4, 1.0, (f + 1) * FL - 0.35, (f + 1) * FL, C.trim, 0.4);
      for (let t = 2.4; t < e.L - 1; t += 3.2) strip(k.box, e, t, 0.14, 0.3, f * FL + 1.2, f * FL + 2.9, C.trim, 0.1); } }
  units(k, [[1470, -355, 5, 3], [1442, -375, 3, 3], [1442, -395, 3, 5]], H + 0.6);
  for (let i = 0; i < 9; i++) { const x = 1457 + (i % 3) * 5, z = -388 + Math.floor(i / 3) * 6; umbrella(k, x, heightAt(x, z) - y0 + 0.06, z, i % 4 === 3 ? '#3d5a80' : C.crimson, 1.5); }
  return k.mesh(material, y0);
}

// Pereira: a deep covered entry on slim posts facing Ignatian Circle, sunshade fins, and planters in the court
export function pereira({ building, material, heightAt }) {
  const k = kit(), { box } = k, y0 = building.base, H = building.h;
  box(1748.6, -454, 6.2, 13, 3.5, 3.9, C.trim); for (const z of [-459.5, -454, -448.5]) box(1746, z, 0.25, 0.25, 0, 3.5, C.trim); box(1750.2, -454, 0.3, 7, 0.1, 3.2, C.glass);
  for (const e of edges(building.rings[0])) if (e.L > 12) for (let t = 1.6; t < e.L - 1; t += 3.2) strip(k.box, e, t, 0.18, 0.7, 0.6, H - 0.4, C.trim, 0.3);
  units(k, [[1758, -445, 3, 3], [1758, -465, 2, 4], [1775, -490, 6, 3], [1798, -490, 3, 3], [1770, -418, 5, 3], [1795, -418, 3, 2]], H + 0.6);
  for (const z of [-475, -434]) { const y = heightAt(1777, z) - y0; box(1777, z, 5, 4, y - 0.3, y + 0.6, C.concrete); box(1777, z, 3, 2.2, y + 0.6, y + 0.62, '#4b4a44'); }
  return k.mesh(material, y0);
}

// Whelan, Desmond and Rosecrans: brown bays set between white piers, each with its three windows, over the shared detail
export function freshmanHall(ctx) {
  const { building, material } = ctx, k = kit(), H = building.h, FL = H / 3, g = new THREE.Group();
  for (const e of edges(building.rings[0])) { if (e.L < 9) continue; const n = Math.max(1, Math.round((e.L - 1.6) / 3.6)), s = (e.L - 1.6) / n;
    for (let i = 0; i < n; i++) { const t = 0.8 + (i + 0.5) * s;
      strip(k.box, e, t, s * 0.62, 0.1, 0.5, H - 0.5, C.brown, 0.03);
      for (let f = 0; f < 3; f++) strip(k.box, e, t, s * 0.5, 0.12, f * FL + 1.2, f * FL + 2.8, C.glass, 0.07); }
    for (let i = 0; i <= n; i++) strip(k.box, e, 0.8 + i * s, s * 0.34, 0.5, 0, H, C.white, 0.15); }
  g.add(residenceHall(ctx), k.mesh(material, building.base));
  return g;
}

// Arrupe's south end: a white roof that fans out and lifts toward the lawn
export function arrupeRoof({ building, material }) {
  const k = kit(), H = building.h + 0.6, ring = [[1436.6, -741], [1447.4, -746], [1437.6, -731], [1436.4, -716], [1421.8, -720], [1427, -734]], h = [1.6, 1.2, 2.2, 3.4, 3.8, 2.4], pos = [];
  const up = ring.map(([x, z], i) => [x, H + h[i], z]), T = THREE.ShapeUtils.triangulateShape(ring.map(([x, z]) => new THREE.Vector2(x, z)), []);
  for (const [a, b, c] of T) pos.push(...up[a], ...up[b], ...up[c], ...up[a], ...up[c], ...up[b]);
  ring.forEach((p, i) => { const j = (i + 1) % ring.length, a = [p[0], H - 1.2, p[1]], b = [ring[j][0], H - 1.2, ring[j][1]]; pos.push(...a, ...b, ...up[j], ...a, ...up[j], ...up[i], ...a, ...up[j], ...b, ...a, ...up[i], ...up[j]); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); k.add(g, '#fbf9f4');
  return k.mesh(material, building.base);
}

// Gersten Pavilion: a white roof carrying two rows of four solar blocks
export function gersten({ building, material }) {
  const k = kit(), H = building.h + 0.7;
  k.box(1699, -270.5, 86, 44, H, H + 0.3, '#f1eee7');
  for (let i = 0; i < 4; i++) for (const z of [-281.5, -260]) { const x = 1668 + i * 20; k.box(x, z, 17, 18, H + 0.7, H + 0.8, C.solar);
    for (let u = -7.4; u < 8; u += 2.1) k.box(x + u, z, 0.12, 18, H + 0.8, H + 0.83, '#8e9bb0'); for (let v = -8; v < 9; v += 3.2) k.box(x, z + v, 17, 0.1, H + 0.8, H + 0.83, '#8e9bb0'); }
  return k.mesh(material, building.base);
}
