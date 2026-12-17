// William H. Hannon Library (2009): the bluff-edge library, a glazed drum rising out of a rectangular wing, with
// floor-to-ceiling glass behind cream sun fins, cream floor bands, a deep overhanging roof plate and a central
// skylight. Built straight from its OSM footprint (w420670217) so the curve and the wing are where the map has them.
import * as THREE from 'three';
import { kit, offset } from './kit.js';

const C = { stone: '#d9c8a8', cream: '#efe3cc', fin: '#f4ead8', glass: '#4a6478', roof: '#e6dac3', sky: '#6f8aa3' };

export default function hannonLibrary({ building, material }) {
  const k = kit(), { prism, box, add } = k, ring = building.rings[0], H = 13.2;
  prism(offset(ring, 0.4), -1.5, 0.9, C.stone);                     // plinth
  prism(offset(ring, -0.7), 0.9, H, C.glass);                       // glass curtain wall
  for (const y of [4.6, 9.0]) prism(offset(ring, 0.15), y, y + 0.55, C.cream); // floor bands
  // vertical fins every ~2.6 m along every edge, standing out from the glass
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dz = b[1] - a[1], Ln = Math.hypot(dx, dz);
    if (Ln < 1.2) continue;
    const n = Math.max(1, Math.round(Ln / 2.6)), ang = Math.atan2(dz, dx), ox = dz / Ln, oz = -dx / Ln;
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n, x = a[0] + dx * t - ox * 0.25, z = a[1] + dz * t - oz * 0.25;
      box(x, z, 0.35, 0.7, 0.9, H, C.fin, ang); // inside the footprint's line, so the player can't stand among them
    }
  }
  prism(offset(ring, 1.6), H, H + 0.9, C.roof);                      // overhanging roof plate
  // skylight drum over the round reading room
  const [bx0, bz0, , bz1] = building.box, cx = bx0 + 29, cz = (bz0 + bz1) / 2 + 2; // the drum's centre, from the footprint
  add(new THREE.CylinderGeometry(7.5, 7.5, 3.2, 20).translate(cx, H + 0.9 + 1.6, cz), C.sky);
  add(new THREE.CylinderGeometry(8.3, 8.3, 0.5, 20).translate(cx, H + 0.9 + 3.4, cz), C.cream);
  add(new THREE.CylinderGeometry(5.5, 8.0, 0.8, 20).translate(cx, H + 0.9 + 4.0, cz), C.sky);
  return k.mesh(material, building.base);
}
