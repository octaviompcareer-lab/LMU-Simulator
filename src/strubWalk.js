// strubWalk.js: the walk between Strub Theatre (Foley) and Life Sciences / Seaver, from the coffee cart east to
// Ignatian Circle (aerials, 2025). A scored concrete walk; on its north side a mulched bed under tall dark cypresses
// and pines with a small screened service yard against Strub; on its south side a grass strip, and a hedge bed by
// Seaver's north block. Sizes approximate.
import * as THREE from 'three';
import { kit } from './landmarks/kit.js';

export function buildStrubWalk(heightAt, material) {
  const k = kit(), { box, add } = k, hy = (x, z) => heightAt(x, z);
  const X0 = 1627, X1 = 1721, Z0 = -528.6, Z1 = -522.4;
  // the walk, in 3 m panels
  for (let x = X0; x < X1; x += 3) { const w = Math.min(3, X1 - x), y = hy(x + w / 2, (Z0 + Z1) / 2);
    box(x + w / 2, (Z0 + Z1) / 2, w - 0.06, Z1 - Z0, y - 0.3, y + 0.07, '#d9d3c6'); }
  // north bed: mulch, cypresses and pines, shrubs
  { const za = -533.4, zb = -529.1, xa = 1646, xb = 1694;
    for (let x = xa; x < xb; x += 4) { const y = hy(x + 2, (za + zb) / 2); box(x + 2, (za + zb) / 2, 4.02, zb - za, y - 0.2, y + 0.12, '#6e5641'); }
    box((xa + xb) / 2, zb + 0.08, xb - xa, 0.16, hy((xa + xb) / 2, zb) - 0.1, hy((xa + xb) / 2, zb) + 0.3, '#cfc8ba');
    for (const [x, s] of [[1648.5, 1], [1652, 0.9], [1655.5, 1.1], [1684, 1], [1687.5, 0.85], [1691, 1.05]]) { const z = -531.3, y = hy(x, z);
      add(new THREE.CylinderGeometry(0.18, 0.25, 1.6, 6).translate(x, y + 0.8, z), '#5c4a39');
      add(new THREE.ConeGeometry(1.2 * s, 9 * s, 7).translate(x, y + 1 + 4.5 * s, z), '#33512f'); }
    for (const x of [1660, 1668]) { const z = -531, y = hy(x, z);
      add(new THREE.CylinderGeometry(0.3, 0.45, 7, 7).translate(x, y + 3.5, z), '#5f4b3a');
      for (let j = 0; j < 4; j++) { const q = j * 1.6 + x; add(new THREE.IcosahedronGeometry(2.6, 0).scale(1.2, 0.75, 1).translate(x + Math.cos(q) * 1.8, y + 7.5 + (j % 2), z + Math.sin(q) * 1.2), j % 2 ? '#3f5d34' : '#4b6a3a'); } }
    for (let x = xa + 1; x < xb; x += 2.3) { const z = -529.9 + ((x * 13) % 3) * 0.25, y = hy(x, z);
      add(new THREE.IcosahedronGeometry(0.55 + ((x * 7) % 3) * 0.12, 0).scale(1, 0.75, 1).translate(x, y + 0.45, z), (x * 3) % 2 > 1 ? '#6f8a4a' : '#587a3f'); }
    // the screened service yard against Strub
    const sx = 1676, y = hy(sx, -531.3);
    box(sx, -531.3, 8, 4.2, y - 0.1, y + 0.15, '#bdb7ab');
    for (const [dx, dz, w, d] of [[0, 2.05, 8, 0.15], [-3.95, 0, 0.15, 4.2], [3.95, 0, 0.15, 4.2]]) box(sx + dx, -531.3 + dz, w, d, y, y + 2.4, '#9ea3a3');
    for (let t = -3.6; t <= 3.6; t += 0.4) box(sx + t, -529.24, 0.05, 0.08, y + 0.2, y + 2.3, '#e6e3dc');
    box(sx + 1.5, -532, 2.5, 1.4, y, y + 1.3, '#c4c8c8'); }
  // south side: a grass strip with a low curb, and a hedge bed along Seaver's north block
  for (let x = 1657; x < 1712; x += 5) { const y = hy(x + 2.5, -520.6); box(x + 2.5, -520.6, 5.02, 3.4, y - 0.2, y + 0.06, '#6f9a45'); }
  for (let x = 1628; x < 1656; x += 2) { const z = -519.9, y = hy(x + 1, z); box(x + 1, z, 2.05, 1.6, y - 0.1, y + 0.9, '#46683a'); }
  // a pair of lamps and benches along the walk
  for (const x of [1650, 1700]) { const z = -529.2, y = hy(x, z);
    box(x, z + 0.1, 1.8, 0.5, y + 0.4, y + 0.48, '#7a5a3c'); for (const d of [-0.8, 0.8]) box(x + d, z + 0.1, 0.08, 0.45, y, y + 0.42, '#2b2b2b'); }
  return k.mesh(material, 0);
}
