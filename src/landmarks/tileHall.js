// Leavey 4-6 Apartments, O'Malley Apartments, McCarthy Hall and Rains Hall: the cream stucco halls of the Leavey
// side of campus, read from the aerial photo. DETAIL on the extruded building: everything residenceHall.js adds
// (porticos, bike racks, rooftop units, shrubs), plus the clay-tile roof that rings every wing (a sloped tile band
// round each outline, the courtyards included, around a flat centre) and shade trees in the courtyards.
import * as THREE from 'three';
import { kit, offset } from './kit.js';
import { inside, centroid, hash } from '../geom.js';
import residenceHall from './residenceHall.js';

const TILE = '#8f6552', TILE_DARK = '#7f5847', LEAF = ['#5b7a40', '#4d6b38', '#66804a'];

export default function tileHall(ctx) {
  const { building, material } = ctx, k = kit(), { add } = k, H = building.h;
  for (const [ri, r] of building.rings.entries()) {
    // which way is "out of the building" for this ring: test a point just off its longest edge
    let e = 0, L = 0;
    r.forEach((p, i) => { const q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > L) { L = l; e = i; } });
    const p = r[e], q = r[(e + 1) % r.length], mx = (p[0] + q[0]) / 2 + (q[1] - p[1]) / L * 0.5, mz = (p[1] + q[1]) / 2 - (q[0] - p[0]) / L * 0.5;
    const s = inside(building.rings, mx, mz) ? -1 : 1;
    const lo = offset(r, s * 0.7), hi = offset(r, -s * (ri ? 2.4 : 3.2)), y0 = H - 0.4, y1 = H + (ri ? 1.4 : 1.9);
    const pos = [];
    for (let i = 0; i < r.length; i++) {
      const j = (i + 1) % r.length, a = [lo[i][0], y0, lo[i][1]], b = [lo[j][0], y0, lo[j][1]], c = [hi[j][0], y1, hi[j][1]], d = [hi[i][0], y1, hi[i][1]];
      pos.push(...a, ...b, ...c, ...a, ...c, ...d, ...a, ...c, ...b, ...a, ...d, ...c); // both faces
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    add(g, ri ? TILE_DARK : TILE);
    // courtyard: two or three round trees
    if (ri) {
      const [cx, cz] = centroid(r);
      for (let t = 0; t < 3; t++) {
        const j = hash(`${building.id}:${ri}:${t}`), x = cx + (j - 0.5) * 8, z = cz + (hash(`${building.id}:${t}:${ri}`) - 0.5) * 8;
        if (!inside([r], x, z) || inside(building.rings, x, z)) continue;
        add(new THREE.CylinderGeometry(0.22, 0.32, 3.2, 6).translate(x, 1.6, z), '#6b5440');
        add(new THREE.IcosahedronGeometry(2.4 + j, 1).scale(1, 0.85, 1).translate(x, 4.6, z), LEAF[t % 3]);
      }
    }
  }
  const g = new THREE.Group();
  g.add(residenceHall(ctx), k.mesh(material, building.base));
  return g;
}
