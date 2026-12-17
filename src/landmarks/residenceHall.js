// Freshman residence halls (Del Rey North and South, Whelan, Desmond, Rosecrans): DETAIL added to the extruded
// building, not a replacement. The map footprint keeps its walls, windows and parapet from buildings.js; this adds
// what reads from the quad: clay-tile entry porticos on the longest faces, rooftop mechanical units, and a planting
// strip of shrubs along the base. One merged mesh per hall.
import * as THREE from 'three';
import { kit } from './kit.js';
import { hash } from '../geom.js';

const C = { tile: '#b4583a', post: '#f3e8d4', unit: '#b9b4ab', unitDark: '#8f8a82', shrub: ['#5f7440', '#6f7f45', '#526a3a'] };

// A row of steel U-racks with a few bikes locked to them, along a wall (angle a), centre (x, z).
const BIKE = ['#8e2d3c', '#2f3d5c', '#3f6b5a', '#d8cfc0', '#2a2a2c'];
export function bikeRack(add, x, z, a, seed = 0.5, n = 5) {
  const ux = Math.cos(a), uz = Math.sin(a);
  for (let i = 0; i < n; i++) {
    const t = (i - (n - 1) / 2) * 0.9, cx = x + ux * t, cz = z + uz * t;
    add(new THREE.TorusGeometry(0.38, 0.025, 4, 10, Math.PI).rotateY(Math.PI / 2 - a).translate(cx, 0.45, cz), '#7d8187');
    for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.025, 0.025, 0.45, 4).translate(cx - Math.sin(a) * 0.38 * s, 0.225, cz + Math.cos(a) * 0.38 * s), '#7d8187');
    if ((seed * 7 + i * 0.37) % 1 < 0.6) { // a parked bike beside the hoop, side-on to the wall
      const col = BIKE[Math.floor((seed * 13 + i * 0.61) % 1 * BIKE.length)], bx = cx + ux * 0.22, bz = cz + uz * 0.22, ry = Math.PI / 2 - a;
      for (const s of [-0.52, 0.52]) add(new THREE.TorusGeometry(0.32, 0.03, 4, 12).rotateY(ry + Math.PI / 2).translate(bx - Math.sin(a) * s, 0.34, bz + Math.cos(a) * s), '#1f1f22');
      add(new THREE.BoxGeometry(0.04, 0.04, 0.9).rotateX(0.2).rotateY(-a + Math.PI / 2).translate(bx, 0.62, bz), col);
      add(new THREE.BoxGeometry(0.04, 0.55, 0.04).rotateX(-0.25).translate(0, 0, 0).rotateY(-a + Math.PI / 2).translate(bx + Math.sin(a) * 0.1, 0.62, bz - Math.cos(a) * 0.1), col);
      add(new THREE.BoxGeometry(0.12, 0.04, 0.22).rotateY(-a + Math.PI / 2).translate(bx - Math.sin(a) * -0.18, 0.9, bz + Math.cos(a) * -0.18), '#2a2624');
      add(new THREE.BoxGeometry(0.5, 0.03, 0.03).rotateY(-a + Math.PI / 2 + Math.PI / 2).translate(bx - Math.sin(a) * 0.45, 0.95, bz + Math.cos(a) * 0.45), '#2a2a2c');
    }
  }
}

export default function residenceHall({ building, material }) {
  const k = kit(), { box, add } = k, ring = building.rings[0], roofY = building.h;
  const edges = ring.map((p, i) => { const q = ring[(i + 1) % ring.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); return { p, q, L }; }).filter(e => e.L > 2);
  const out = e => { const dx = e.q[0] - e.p[0], dz = e.q[1] - e.p[1]; return [dz / e.L, -dx / e.L, Math.atan2(dz, dx)]; };

  // entry porticos on the two longest faces
  [...edges].sort((a, b) => b.L - a.L).slice(0, 2).forEach((e, k) => {
    const [nx, nz, ang] = out(e), mx = (e.p[0] + e.q[0]) / 2, mz = (e.p[1] + e.q[1]) / 2;
    if (k === 0 && e.L > 16) bikeRack(add, mx + (e.q[0] - e.p[0]) / e.L * 6 + nx * 2.2, mz + (e.q[1] - e.p[1]) / e.L * 6 + nz * 2.2, ang, hash(building.id));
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
