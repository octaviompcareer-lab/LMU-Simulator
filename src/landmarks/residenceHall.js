// Freshman residence halls (Del Rey North and South, Whelan, Desmond, Rosecrans): DETAIL added to the extruded
// building, not a replacement. The map footprint keeps its walls, windows and parapet from buildings.js; this adds
// what reads from the quad: clay-tile entry porticos on the longest faces, rooftop mechanical units, and a planting
// strip of shrubs along the base. One merged mesh per hall.
import * as THREE from 'three';
import { kit } from './kit.js';
import { hash } from '../geom.js';

const C = { tile: '#b4583a', post: '#f3e8d4', unit: '#b9b4ab', unitDark: '#8f8a82', shrub: ['#5f7440', '#6f7f45', '#526a3a'] };

export default function residenceHall({ building, material }) {
  const k = kit(), { box, add } = k, ring = building.rings[0], roofY = building.h;
  const edges = ring.map((p, i) => { const q = ring[(i + 1) % ring.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); return { p, q, L }; }).filter(e => e.L > 2);
  const out = e => { const dx = e.q[0] - e.p[0], dz = e.q[1] - e.p[1]; return [dz / e.L, -dx / e.L, Math.atan2(dz, dx)]; };

  // entry porticos on the two longest faces
  [...edges].sort((a, b) => b.L - a.L).slice(0, 2).forEach(e => {
    const [nx, nz, ang] = out(e), mx = (e.p[0] + e.q[0]) / 2, mz = (e.p[1] + e.q[1]) / 2;
    add(new THREE.BoxGeometry(5.5, 0.18, 2.8).rotateX(-0.2).rotateY(-ang).translate(mx + nx * 1.4, 3.35, mz + nz * 1.4), C.tile);
    for (const s of [-2.4, 2.4]) { const ux = (e.q[0] - e.p[0]) / e.L, uz = (e.q[1] - e.p[1]) / e.L; box(mx + ux * s + nx * 2.5, mz + uz * s + nz * 2.5, 0.3, 0.3, 0, 3.0, C.post, ang); }
  });

  // rooftop units, kept inside the footprint
  let n = 0;
  for (const e of edges.filter(e => e.L > 12)) {
    if (n++ > 2) break;
    const [nx, nz, ang] = out(e), mx = (e.p[0] + e.q[0]) / 2 - nx * 5, mz = (e.p[1] + e.q[1]) / 2 - nz * 5;
    box(mx, mz, 3.2, 2.2, roofY, roofY + 1.6, C.unit, ang);
    box(mx, mz, 1.2, 1.2, roofY + 1.6, roofY + 2.0, C.unitDark, ang);
  }

  // shrubs along the base, skipping a few metres here and there
  for (const e of edges) {
    const [nx, nz] = out(e), steps = Math.floor(e.L / 2.2);
    for (let i = 1; i < steps; i++) {
      const j = hash(`${building.id}:${e.p}:${i}`);
      if (j < 0.25) continue;
      const t = i / steps, x = e.p[0] + (e.q[0] - e.p[0]) * t + nx * 0.9, z = e.p[1] + (e.q[1] - e.p[1]) * t + nz * 0.9, r = 0.55 + j * 0.45;
      add(new THREE.IcosahedronGeometry(r, 0).scale(1.2, 0.85, 1.2).translate(x, r * 0.6, z), C.shrub[Math.floor(j * 3) % 3]);
    }
  }
  return k.mesh(material, building.base);
}
