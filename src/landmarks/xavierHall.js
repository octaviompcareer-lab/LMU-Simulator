// Xavier Hall and Arrupe House (one OSM footprint, w420831421), west of the chapel above the bluff. The hall keeps its
// extrusion; on top of the residence-hall detail it gets the patio on its sunny south-east side (crimson umbrellas,
// a seat wall and planters).
import * as THREE from 'three';
import residenceHall from './residenceHall.js';
import { kit } from './kit.js';

const C = { pave: '#d9c7a4', wall: '#e8d6b6', cap: '#f3e8d4', crimson: '#8e2d3c', cream: '#f4ead8', metal: '#3a3a3a', wood: '#8a6446', soil: '#7a5a40', shrub: '#5f7440' };

export default function xavierHall(ctx) {
  const { building, material, heightAt } = ctx, g = new THREE.Group();
  g.add(residenceHall(ctx));
  const k = kit(), { box, add } = k, y0 = building.base;
  const local = (x, z) => heightAt(x, z) - y0; // follow the real ground: the patio and overlook are off the building pad

  // patio off the south-east face (edge (1507.4,-753.8)->(1493.1,-739.3) runs along it)
  const ang = Math.atan2(14.5, -14.3), ux = Math.cos(ang), uz = Math.sin(ang), nx = 0.71, nz = 0.7;
  const px = 1500.5 + nx * 7, pz = -746.5 + nz * 7, ly = local(px, pz);
  box(px, pz, 20, 10, ly - 0.4, ly + 0.06, C.pave, ang);
  box(px + nx * 5.2, pz + nz * 5.2, 20, 0.45, ly - 0.3, ly + 0.5, C.wall, ang);              // seat wall on the open side
  box(px + nx * 5.2, pz + nz * 5.2, 20.2, 0.55, ly + 0.5, ly + 0.56, C.cap, ang);
  for (let i = -3; i <= 3; i++) {
    const t = i * 2.8, x = px + ux * t, z = pz + uz * t, d = (i % 2 ? -1.6 : 1.4);
    const tx = x + nx * d, tz = z + nz * d;
    add(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 10).translate(tx, ly + 0.75, tz), C.cream);
    add(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 5).translate(tx, ly + 1.2, tz), C.metal);
    add(new THREE.ConeGeometry(1.45, 0.55, 8).translate(tx, ly + 2.5, tz), i % 2 ? C.cream : C.crimson);
    for (let s = 0; s < 3; s++) { const q = s / 3 * Math.PI * 2 + i; add(new THREE.BoxGeometry(0.42, 0.45, 0.42).translate(tx + Math.cos(q) * 0.9, ly + 0.22, tz + Math.sin(q) * 0.9), C.metal); }
  }
  for (const s of [-1, 1]) { // planters at each end
    const x = px + ux * 10.8 * s, z = pz + uz * 10.8 * s;
    box(x, z, 1.4, 3, ly, ly + 0.6, C.wall, ang);
    add(new THREE.IcosahedronGeometry(0.8, 0).scale(1, 0.7, 1.6).rotateY(-ang).translate(x, ly + 0.95, z), C.shrub);
  }

  g.add(k.mesh(material, y0));
  return g;
}
