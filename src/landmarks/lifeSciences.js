// lifeSciences.js: the Bruce Featherston Life Sciences Building on Ignatian Circle, east of Seaver (aerials).
// - South end: a wide block of blue-grey glass in a white frame facing the roundabout, with a solar array on its roof
//   under a thin white grid frame.
// - North of it a narrower white block along Ignatian Circle, ribbon windows between white bands, vertical fins on
//   the street face, a glass stair tower and rooftop plant.
// - West of the white block a low wing under a planted roof that rises from the lawn by Seaver in a curved sweep up to
//   the white block, crossed by a winding path.
// Replaces the map extrusion. Placed from the map footprint; heights and details are approximate.
import * as THREE from 'three';
import { kit } from './kit.js';

const C = { white: '#f1efe9', band: '#e3e0d8', glass: '#4f6676', glassLt: '#6f8796', mull: '#d9dcdc', fin: '#e8e6e0', solar: '#2e4a78',
  frame: '#d3d6d6', roofGreen: '#7d8a4a', roofDry: '#9c8a5c', path: '#cdbf9f', plant: '#b9b5ac', curb: '#dcd8cf' };

export default function lifeSciences({ building, material, heightAt }) {
  const k = kit(), { box, add, prism } = k, ring = building.rings[0], y0 = building.base, H = building.h + 2.5;
  const g0 = (x, z) => heightAt(x, z) - y0;

  // the white block: the footprint north of the glass block
  prism(ring, -1, 0.05, C.band);   // pad under it all
  // north block (x 1692-1712, z -504..-415) with the west bump (1680.7-1692, z -469..-441)
  const nb = [[1691.9, -504.4], [1712.1, -504.5], [1712.2, -415], [1692.3, -415], [1692.3, -441.7], [1680.7, -441.7], [1680.7, -469.1], [1691.9, -469.1]];
  prism(nb, 0, H, C.white);
  prism([[1692.6, -504], [1711.8, -504], [1711.8, -415.4], [1692.6, -415.4]], H, H + 0.6, C.band); // parapet
  // ribbon windows on each long face, between white bands
  for (let f = 0; f < 4; f++) { const y = 1.0 + f * 3.6;
    box(1712.35, -459.7, 0.12, 86, y, y + 2.0, C.glass);                 // east face on Ignatian Circle
    box(1691.75, -486.8, 0.12, 34, y, y + 2.0, C.glass);                 // west face
    box(1692.15, -428.3, 0.12, 25, y, y + 2.0, C.glass);
    box(1680.55, -455.4, 0.12, 26, y, y + 2.0, C.glass);
    box(1702, -504.65, 19, 0.12, y, y + 2.0, C.glass); }                 // north end
  for (let z = -502; z < -416; z += 1.8) box(1712.7, z, 0.6, 0.18, 0.6, H, C.fin);  // vertical fins on the street face
  // glass stair tower at the west bump and rooftop plant
  box(1686, -455.4, 8, 6, 0, H + 3.2, C.glassLt); box(1686, -455.4, 8.4, 6.4, H + 3.2, H + 3.6, C.white);
  for (const [x, z, w, d, h] of [[1700, -490, 8, 6, 2.4], [1704, -470, 5, 9, 3.0], [1699, -440, 7, 7, 2.2], [1705, -428, 4, 5, 1.6]])
    box(x, z, w, d, H, H + h, '#c9c6bf');

  // the glass block at the south end (z -415..-394, x 1664-1712), a little taller, glass on south, west and east
  const GH = H + 1.5;
  box(1688.2, -404.5, 48, 21, 0, 0.6, C.band);
  box(1688.2, -404.5, 47.4, 20.4, 0.6, GH, C.glass);
  for (let x = 1665; x <= 1711.5; x += 2.4) box(x, -393.9, 0.12, 0.2, 0.6, GH, C.mull);             // south mullions
  for (let z = -414; z <= -394.5; z += 2.4) { box(1664.1, z, 0.2, 0.12, 0.6, GH, C.mull); box(1712.3, z, 0.2, 0.12, 0.6, GH, C.mull); }
  for (let y = 4.2; y < GH; y += 3.8) { box(1688.2, -393.85, 48, 0.25, y, y + 0.3, C.white); box(1664.05, -404.5, 0.25, 21, y, y + 0.3, C.white); box(1712.35, -404.5, 0.25, 21, y, y + 0.3, C.white); }
  box(1688.2, -404.5, 48.6, 21.6, GH, GH + 0.7, C.white);                                            // roof slab edge
  // solar array under a thin white grid frame that overhangs the glass to the south
  for (let x = 1667; x < 1710; x += 3.4) for (let z = -412; z < -396; z += 2.2) add(new THREE.BoxGeometry(3.1, 0.06, 1.9).rotateX(-0.18).translate(x, GH + 1.3, z), C.solar);
  const FY = GH + 2.6;
  for (let x = 1664; x <= 1712.5; x += 4) box(x, -403, 0.18, 24, FY, FY + 0.25, C.frame);
  for (let z = -415; z <= -391; z += 4) box(1688.2, z, 48.6, 0.18, FY, FY + 0.25, C.frame);
  for (const [x, z] of [[1664.5, -391.5], [1688, -391.5], [1711.5, -391.5]]) box(x, z, 0.3, 0.3, 0, FY, C.frame);

  // the planted-roof wing between Seaver and the white block: west edge sweeps in a curve, roof rises east
  const xw = z => 1661.5 + 11 * Math.pow((z + 459) / 42, 2), zs = -501, ze = -417, dz = 2, v = [], pv = [];
  const tri = (out, a, b, c) => out.push(...a, ...b, ...c);
  for (let z = zs; z < ze - 0.01; z += dz) {
    const z2 = Math.min(ze, z + dz), xa = xw(z), xb = xw(z2), h0 = g0(xa, z) + 0.6, h0b = g0(xb, z2) + 0.6, hi = 6.5;
    const A = [xa, h0, z], B = [1680.6, hi, z], Cc = [1680.6, hi, z2], D = [xb, h0b, z2];
    tri(v, A, D, Cc); tri(v, A, Cc, B);
    // the curb along the curved edge
    add(new THREE.BoxGeometry(0.35, 0.9, Math.hypot(xb - xa, z2 - z) + 0.1).rotateY(Math.atan2(xb - xa, z2 - z)).translate((xa + xb) / 2, (h0 + h0b) / 2 - 0.35, (z + z2) / 2), C.curb);
  }
  const roof = new THREE.BufferGeometry(); roof.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); roof.computeVertexNormals();
  add(roof, C.roofGreen);
  // end walls (glass) of the wing, against the white block
  for (const z of [zs, ze]) { const xa = xw(z);
    const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute([xa, g0(xa, z), z, 1680.6, 0, z, 1680.6, 6.5, z], 3)); t.computeVertexNormals(); add(t, C.glass);
    const t2 = t.clone(); t2.setAttribute('position', new THREE.Float32BufferAttribute([xa, g0(xa, z), z, 1680.6, 6.5, z, 1680.6, 0, z], 3)); t2.computeVertexNormals(); add(t2, C.glass); }
  // dry patches and a winding path over the planted roof, a few shrubs
  const onRoof = (x, z) => { const t = (x - xw(z)) / (1680.6 - xw(z)); return [x, g0(xw(z), z) + 0.6 + (6.5 - g0(xw(z), z) - 0.6) * t + 0.08, z]; };
  for (let i = 0; i < 40; i++) { const z = zs + 3 + i * 2, x = xw(z) + (1680.6 - xw(z)) * (0.35 + 0.25 * Math.sin(i * 0.35)), [px, py, pz] = onRoof(x, z);
    add(new THREE.BoxGeometry(1.4, 0.05, 2.2).rotateZ(-0.33).translate(px, py, pz), C.path); }
  for (let i = 0; i < 30; i++) { const z = zs + 2 + ((i * 37) % 80), f = 0.15 + ((i * 53) % 70) / 100, x = xw(z) + (1680.6 - xw(z)) * f, [px, py, pz] = onRoof(x, z);
    add(new THREE.IcosahedronGeometry(0.5 + (i % 3) * 0.2, 0).translate(px, py + 0.3, pz), i % 4 ? '#5f7440' : C.roofDry); }
  return k.mesh(material, y0);
}
