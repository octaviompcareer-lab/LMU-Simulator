// grounds.js: ground detail that the map lacks, matched to the satellite photo: the garden path along the bluff behind
// the chapel, brick patios and plazas, the lot beside Gersten, the sand volleyball court, small basketball courts, hedges
// along the campus's south-west edge, blue accessible stalls in Lot W, and the white building at Smith Field.
// prepareGrounds(data) changes the map data before anything is built; buildGrounds() adds what stands on it.
import * as THREE from 'three';
import { kit } from './landmarks/kit.js';

const rect = (x0, z0, x1, z1) => [x0, z0, x1, z0, x1, z1, x0, z1];
const BRICK = '#bd7f69', COURT = { x0: 1453.8, x1: 1465.2, z0: -332, z1: -311 }, SAND = { x0: 1783, x1: 1810, z0: -701, z1: -689 };
// the path that winds along the bluff edge from Lot I past the apse to the Bird Nest
const BLUFF = [[1512, -806], [1524, -809], [1543, -805], [1562, -814], [1576, -828], [1590, -837], [1604, -838.5], [1618, -839.5], [1632, -847], [1648, -853], [1668, -859], [1690, -862], [1706, -868]];
// the Children's Center play yards: centre and size
const YARDS = [[1431, -167, 12, 9.4], [1440.5, -128, 8.4, 12]];
export const SMITH_BUILDING = { id: 'x_smith_building', name: 'Smith Field', h: 4.6, rings: [[1818.7, -216.5, 1857, -216.5, 1857, -243.7, 1841.5, -243.7, 1841.5, -226, 1818.7, -226]] };

export function prepareGrounds(data) {
  data.buildings.push(SMITH_BUILDING);
  data.paths.push({ k: 'path', w: 3.4, c: '#c9b795', p: BLUFF.flat() }, { k: 'path', w: 2.6, p: [1576, -828, 1573, -812, 1578, -795] });
  const add = (k, rings, c, name) => data.areas.push({ k, rings: [rings], ...(c && { c }), ...(name && { name }) });
  add('paving', rect(1553.6, -506, 1559.6, -466), null, 'Film School Patio'); add('paving', rect(1572.4, -507, 1586, -488));
  add('paving', rect(1453.4, -392, 1474.5, -370), BRICK, 'McKay Patio');
  add('paving', rect(COURT.x0 - 1.5, COURT.z0 - 1.5, COURT.x1 + 1.5, COURT.z1 + 1.5), '#a4a7a8', 'The Loft Courts');
  for (const [x, z, w, d] of YARDS) { add('paving', rect(x - w / 2, z - d / 2, x + w / 2, z + d / 2), '#d9b98a'); add('paving', rect(x - w / 2 + 1, z - d / 2 + 1, x + w * 0.1, z + d / 2 - 1), '#7fa3a0'); }
  add('paving', [1712, -878, 1722, -859, 1733, -859, 1741, -871, 1734, -882, 1720, -884], '#cdbfa6');
  for (const a of data.areas) {
    const r = a.rings[0]; let x = 0, z = 0; for (let i = 0; i < r.length; i += 2) { x += r[i] / (r.length / 2); z += r[i + 1] / (r.length / 2); }
    if (a.k === 'paving' && !a.name && x > 1615 && x < 1640 && z > -305 && z < -245) a.name = 'Loyola Parking'; // the strip beside Gersten is a parking lot
    if (a.k === 'pitch' && Math.abs(x - 1796.5) < 4 && Math.abs(z + 695) < 4) { a.k = 'sand'; a.name = 'Rosecrans Volleyball Court'; }
  }
}

export function buildGrounds(heightAt, material) {
  const k = kit(), { box, add } = k, hy = heightAt;
  // a ribbon laid on the ground: thin boxes every few metres along a line
  const line = (x0, z0, x1, z1, w, col, h = 0.05) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 4)), a = Math.atan2(z1 - z0, x1 - x0);
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, y = hy(x, z); box(x, z, L / n + 0.02, w, y - 0.05, y + h, col, a); } };
  const leaf = ['#46622f', '#527038', '#5d7c40'];

  // --- behind the chapel: two curved seat walls on the bluff path and beds of low shrubs along it
  for (const [cx, cz, a0] of [[1604, -843, 0.4], [1640, -853.5, 0.7], [1522, -813, 0.3]]) for (let i = 0; i < 8; i++) { const t = Math.PI + a0 + i * 0.28, x = cx + Math.cos(t) * 6, z = cz + 4 + Math.sin(t) * 6, y = hy(x, z); box(x, z, 1.75, 0.5, y - 0.6, y + 0.75, '#e4d9c2', t + Math.PI / 2); }
  for (let i = 0; i + 1 < BLUFF.length; i++) { const [ax, az] = BLUFF[i], [bx, bz] = BLUFF[i + 1], L = Math.hypot(bx - ax, bz - az), nx = (bz - az) / L, nz = -(bx - ax) / L;
    for (let t = 0; t < L; t += 1.7) for (const s of [2.7, 3.9]) { const x = ax + (bx - ax) * t / L + nx * s, z = az + (bz - az) * t / L + nz * s, r = 0.55 + ((x * 7) % 1 + 1) % 1 * 0.5; add(new THREE.IcosahedronGeometry(r, 0).scale(1.2, 0.8, 1.1).translate(x, hy(x, z) + r * 0.45, z), ['#7d8a55', '#6b7d45', '#9a8f5e'][Math.floor(t) % 3]); } }

  // --- the Children's Center play yards: a climbing frame with a slide, a playhouse, a shade sail, a low fence
  for (const [cx, cz, w, d] of YARDS) { const y = hy(cx, cz), post = (x, z, h, c) => box(x, z, 0.12, 0.12, y - 0.3, y + h, c);
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { post(cx - 1.5 + u, cz - 2 + v, 2.6, '#c8443a'); post(cx + u * 3.4, cz + 1.5 + v * 3, 3.6, '#6c7075'); }
    box(cx - 1.5, cz - 2, 2.1, 2.1, y + 1.2, y + 1.3, '#e8b93a'); add(new THREE.ConeGeometry(1.7, 0.9, 4).rotateY(Math.PI / 4).translate(cx - 1.5, y + 3, cz - 2), '#3f78b5');
    add(new THREE.BoxGeometry(0.6, 0.06, 2.8).rotateX(0.46).translate(cx - 1.5, y + 0.65, cz + 0.3), '#e8b93a');
    add(new THREE.BoxGeometry(6.9, 0.05, 6.1).rotateZ(0.09).translate(cx, y + 3.5, cz + 1.5), '#d9a441'); box(cx + 2.4, cz - d / 2 + 2, 1.6, 1.4, y, y + 1.5, '#8fb56a');
    for (const s of [-1, 1]) { line(cx - w / 2, cz + s * d / 2, cx + w / 2, cz + s * d / 2, 0.06, '#8c9094', 1.1); line(cx + s * w / 2, cz - d / 2, cx + s * w / 2, cz + d / 2, 0.06, '#8c9094', 1.1); } }

  // --- the hedge that screens Tenderich and Parking Lot A from Fordham Road and W 80th Street
  const hedge = (x0, z0, x1, z1, h) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 2.4), a = Math.atan2(z1 - z0, x1 - x0);
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, y = hy(x, z); box(x, z, L / n + 0.05, 1.6, y - 0.2, y + h + ((i * 7) % 3) * 0.12, leaf[i % 3], a); } };
  hedge(1417, -330, 1417, -92, 2.8); hedge(1420, -84.5, 1538, -84.5, 1.5); hedge(1540, -85, 1569, -85, 0.9);

  // --- the two small basketball half courts beside the Loft: blue keys, white lines, hoops
  { const { x0, x1, z0, z1 } = COURT, cx = (x0 + x1) / 2, zm = (z0 + z1) / 2, w = '#f4f2ec';
    line(x0, z0, x1, z0, 0.1, w); line(x0, z1, x1, z1, 0.1, w); line(x0, zm, x1, zm, 0.1, w); line(x0, z0, x0, z1, 0.1, w); line(x1, z0, x1, z1, 0.1, w);
    for (const [ze, s] of [[z0, 1], [z1, -1]]) { line(cx, ze + s * 0.1, cx, ze + s * 5.6, 3.6, '#4f86a8', 0.04); add(new THREE.CylinderGeometry(1.8, 1.8, 0.03, 20).translate(cx, hy(cx, ze + s * 5.6) + 0.06, ze + s * 5.6), '#b8505a');
      const y = hy(cx, ze); box(cx, ze - s * 0.6, 0.16, 0.16, y, y + 3.6, '#4a4d52'); box(cx, ze + s * 0.5, 1.8, 0.06, y + 2.9, y + 4, w); add(new THREE.TorusGeometry(0.23, 0.02, 5, 12).rotateX(Math.PI / 2).translate(cx, y + 3.05, ze + s * 0.85), '#d8622a'); } }

  // --- the sand volleyball court between Rosecrans and Lot H
  { const { x0, x1, z0, z1 } = SAND, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, y = hy(cx, cz);
    for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(0.06, 0.06, 2.7, 6).translate(cx, y + 1.35, cz + s * 5), '#5a5e63'); line(cx - 8, cz + s * 4, cx + 8, cz + s * 4, 0.06, '#2f5fa8'); line(cx + s * 8, cz - 4, cx + s * 8, cz + 4, 0.06, '#2f5fa8'); }
    box(cx, cz, 0.03, 9.8, y + 1.5, y + 2.4, '#3a3d40'); box(cx, cz, 0.05, 9.8, y + 2.36, y + 2.45, '#f4f2ec'); }

  // --- Lot W: blue accessible stalls at the Ignatian Circle end
  for (const [x, z, a] of [[1649.3, -757.5, -0.13], [1649.7, -760.3, -0.13], [1663.6, -758.2, -0.13], [1664, -761, -0.13]]) { const y = hy(x, z);
    box(x, z, 4.8, 2.3, y - 0.05, y + 0.05, '#2f6fb5', a); box(x, z, 1, 1, y + 0.05, y + 0.06, '#f4f2ec', a); box(x, z, 0.75, 0.75, y + 0.055, y + 0.065, '#2f6fb5', a); }
  return k.mesh(material, 0);
}
