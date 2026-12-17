// Sacred Heart Chapel (1953-55): the white Spanish Gothic chapel and clock tower at the head of the Sunken Garden.
// Nave on a north-south axis, its tall gabled facade and porch facing south over the garden, a rounded apse to the
// north, a low sacristy wing to the north-west and the bell tower on the east flank. Measured from the OSM footprint
// (w420830503); proportions from photos. Clay-tile roofs, white stucco, dark glass in pointed openings.
import * as THREE from 'three';
import { kit } from './kit.js';

const C = { wall: '#f4ece0', trim: '#fcf7ee', base: '#dccbb0', roof: '#b4583a', dark: '#36404f', glass: '#4f6a85', clock: '#f8f1e2', hand: '#2b2b2b', gold: '#d9b25f' };

export default function sacredHeartChapel({ building, material }) {
  const k = kit(), { box, prism, plate, pointed, circle, gable, gableEnd, add } = k;
  const X0 = 1178.5, X1 = 1194.5, ZN = -825, ZS = -774, cx = (X0 + X1) / 2, W = X1 - X0, L = ZS - ZN, cz = (ZN + ZS) / 2;
  const EAVE = 14, RISE = 7;

  box(cx, cz, W + 0.8, L + 0.8, -2, 0.6, C.base);                           // plinth, sunk into the slope
  box(cx, cz, W, L, 0, EAVE, C.wall);                                          // nave
  gable(cx, cz - 0.8, L - 1.6, W, EAVE, RISE, C.roof, Math.PI / 2, 0.6); // stops behind the facade screen
  gableEnd(cx, ZN, W, EAVE, RISE, C.wall, Math.PI);                           // north gable end
  // buttresses and tall lancets along both sides
  for (let z = ZN + 4; z <= ZS - 4; z += 6.2) {
    for (const [x, a] of [[X1, Math.PI / 2], [X0, -Math.PI / 2]]) {
      box(x + Math.sign(x - cx) * 0.55, z, 1.1, 1.3, 0, EAVE - 1.5, C.trim);
      plate(pointed(1.6, 7.5, 6.3), 0.08, x, 3.5, z + 3.1, a, C.glass);
    }
  }
  box(cx, cz, W + 0.5, L + 0.2, EAVE - 0.6, EAVE, C.trim);                    // eave band

  // apse: a half drum with a cone roof
  add(new THREE.CylinderGeometry(6.2, 6.2, 11, 14, 1, false, Math.PI / 2, Math.PI).translate(1184.5, 5.5, ZN), C.wall);
  add(new THREE.ConeGeometry(6.8, 4, 14, 1, false, Math.PI / 2, Math.PI).translate(1184.5, 13, ZN), C.roof);

  // sacristy wing (north-west), flat with a trim parapet
  const wing = [[1165, -816], [1178.5, -816], [1178.5, -825], [1165, -825]];
  prism(wing, -1, 7, C.wall); prism(wing.map(([x, z]) => [x + (x < 1170 ? -0.2 : 0), z + (z > -820 ? 0.2 : -0.2)]), 7, 7.6, C.trim);

  // south facade: a tall gable screen standing above the roofline, porch, lancet, rose window, cross
  const F = ZS + 0.2;
  plate([[-9.5, 0], [9.5, 0], [9.5, 15.5], [0, 25.5], [-9.5, 15.5]], 1.2, cx, 0, F - 1.2, 0, C.wall);
  for (const sgn of [-1, 1]) add(new THREE.BoxGeometry(14.4, 0.7, 1.6).rotateZ(-sgn * Math.atan2(10, 9.5)).translate(cx + sgn * 4.6, 20.75, F - 0.5), C.trim); // raking cornice
  box(cx, F + 2.4, 25, 4.8, -1, 7.2, C.wall);                                // porch
  box(cx, F + 2.4, 25.6, 5.3, 7.2, 7.8, C.trim);
  for (const u of [-7.5, 0, 7.5]) plate(pointed(u ? 3.2 : 4.2, u ? 5.2 : 6.2, u ? 3.4 : 4.0), 0.08, cx + u, 0, F + 4.81, 0, C.dark);
  plate(pointed(3.4, 7.4, 5.6), 0.1, cx, 8.4, F + 0.01, 0, C.glass);            // tall lancet over the porch
  plate(circle(3.1, 20), 0.12, cx, 19.6, F + 0.01, 0, C.trim);                   // rose window: trim ring, glass, tracery
  plate(circle(2.6, 20), 0.18, cx, 19.6, F + 0.01, 0, C.glass);
  box(cx, F + 0.25, 5.0, 0.2, 19.45, 19.75, C.trim); box(cx, F + 0.25, 0.3, 0.2, 17.1, 22.1, C.trim); // tracery
  box(cx, F - 0.6, 0.35, 0.35, 25.3, 28.6, C.gold); box(cx, F - 0.6, 1.7, 0.35, 27.2, 27.55, C.gold); // cross

  // bell tower on the east flank
  const tx = 1199, tz = -801.5, S = 8, SH = 26;
  box(tx, tz, S + 0.6, S + 0.6, -2, 1, C.base);
  box(tx, tz, S, S, 0, SH, C.wall);
  for (const y of [12, SH]) box(tx, tz, S + 0.4, S + 0.4, y, y + 0.5, C.trim);
  for (let i = 0; i < 4; i++) {                                                 // a clock face on each side
    const a = i * Math.PI / 2, nx = Math.sin(a), nz = Math.cos(a), r = S / 2;
    plate(circle(1.75, 20), 0.12, tx + nx * r, 21.5, tz + nz * r, a, C.trim);
    plate(circle(1.5, 20), 0.18, tx + nx * r, 21.5, tz + nz * r, a, C.clock);
    box(tx + nx * (r + 0.22), tz + nz * (r + 0.22), 0.12, 0.12, 21.5, 22.7, C.hand, a);
    box(tx + nx * (r + 0.24), tz + nz * (r + 0.24), 0.9, 0.12, 21.44, 21.56, C.hand, a);
    plate(pointed(1.0, 3.5, 2.9), 0.08, tx + nx * r, 15, tz + nz * r, a, C.dark);  // slit window
  }
  // open belfry: corner piers, a dark core, cornice
  const BY = SH + 0.5, BH = 6;
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) box(tx + sx * (S / 2 - 0.9), tz + sz * (S / 2 - 0.9), 1.8, 1.8, BY, BY + BH, C.wall);
  box(tx, tz, S - 3.6, S - 3.6, BY, BY + BH, C.dark);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; plate(pointed(S - 3.6, BH - 0.6, BH - 2.4), 0.3, tx + Math.sin(a) * (S / 2 - 0.9), BY, tz + Math.cos(a) * (S / 2 - 0.9), a, C.dark); }
  box(tx, tz, S + 0.7, S + 0.7, BY + BH, BY + BH + 0.7, C.trim);
  const roofH = 37.8 - (BY + BH + 0.7);
  add(new THREE.ConeGeometry((S + 0.6) * Math.SQRT1_2, roofH, 4, 1).rotateY(Math.PI / 4).translate(tx, BY + BH + 0.7 + roofH / 2, tz), C.roof);
  box(tx, tz, 0.3, 0.3, 37.6, 40.2, C.gold); box(tx, tz, 1.4, 0.3, 39.1, 39.4, C.gold);

  // the numbers above are in the frame the footprint was measured in (its box started at 1165, -830); move the
  // whole model with the footprint so a re-fetch with another bbox centre still lands it in place
  const m = k.mesh(material, building.base);
  m.position.x = building.box[0] - 1165; m.position.z = building.box[1] + 830;
  return m;
}
