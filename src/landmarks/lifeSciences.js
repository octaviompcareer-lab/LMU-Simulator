// lifeSciences.js: the Bruce Featherston Life Sciences Building on Ignatian Circle, east of Seaver (aerials).
// - South end: a wide block of blue-grey glass in a white frame facing the roundabout, with a solar array on its roof
//   under a thin white grid frame.
// - North of it a narrower white block along Ignatian Circle, ribbon windows between white bands, vertical fins on
//   the street face, a glass stair tower and rooftop plant.
// - West of the white block a low wing under a planted roof that rises from the lawn by Seaver in a curved sweep up to
//   the white block, crossed by a winding path.
// Replaces the map extrusion. Placed from the map footprint; heights and details are approximate.
import * as THREE from 'three';
import { kit, offset } from './kit.js';

const C = { white: '#f1efe9', band: '#e3e0d8', glass: '#4f6676', glassLt: '#6f8796', mull: '#d9dcdc', fin: '#e8e6e0', solar: '#2e4a78',
  frame: '#d3d6d6', roofGreen: '#7d8a4a', panel: '#e6e5e0', panel2: '#d9d9d4', perf: '#cfcfc9', roofDry: '#9c8a5c', path: '#cdbf9f', plant: '#b9b5ac', curb: '#dcd8cf' };

export default function lifeSciences({ building, material, heightAt }) {
  const k = kit(), { box, add, prism } = k, ring = building.rings[0], y0 = building.base, H = building.h + 2.5;
  const g0 = (x, z) => heightAt(x, z) - y0;

  // the white block: the footprint north of the glass block
  prism(ring, -1, 0.05, C.band);   // pad under it all
  // north block (x 1692-1712, z -504..-415) with the west bump (1680.7-1692, z -469..-441)
  const nb = [[1691.9, -504.4], [1712.1, -504.5], [1712.2, -415], [1692.3, -415], [1692.3, -441.7], [1680.7, -441.7], [1680.7, -469.1], [1691.9, -469.1]];
  prism(nb, 0, H, C.white);
  prism([[1692.6, -504], [1711.8, -504], [1711.8, -415.4], [1692.6, -415.4]], H, H + 0.6, C.band); // parapet
  // the walls (Street View): a grid of pale grey panels, some perforated, with tall punched windows in no fixed rhythm
  const face = (x0, z0, x1, z1, out, seed) => { const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, nx = uz * out, nz = -ux * out, ang = Math.atan2(z1 - z0, x1 - x0);
    const at = (t, w, y0, y1, o, col) => add(new THREE.BoxGeometry(w, y1 - y0, 0.12).translate(0, (y0 + y1) / 2, 0).rotateY(-ang).translate(x0 + ux * t + nx * o, 0, z0 + uz * t + nz * o), col);
    for (let f = 0; f < 4; f++) { const y = 0.4 + f * 3.6;
      for (let t = 0, i = 0; t < L - 1.4; t += 1.5, i++) { const r = Math.abs(Math.sin((i * 12.9898 + f * 78.233 + seed) * 43758.5453)) % 1;
        if (r < 0.28) at(t + 0.75, 1.3, y + 0.3, y + 3.3, 0.04, C.glass);
        else if (r < 0.48) at(t + 0.75, 1.42, y + 0.05, y + 3.5, 0.08, C.perf);
        else at(t + 0.75, 1.42, y + 0.05, y + 3.5, 0.06, r < 0.75 ? C.panel : C.panel2); } } };
  face(1712.2, -504.5, 1712.3, -415, 1, 1); face(1691.9, -504.4, 1712.1, -504.5, -1, 2);
  face(1692.3, -441.7, 1692.3, -415, 1, 3); face(1691.9, -504.4, 1691.9, -469.1, -1, 4);
  face(1680.7, -469.1, 1680.7, -441.7, -1, 5); face(1680.7, -441.7, 1692.3, -441.7, -1, 6); face(1680.7, -469.1, 1691.9, -469.1, 1, 7);
  // a long solar canopy on angled struts along the roof, overhanging the street
  for (let z = -503; z < -417; z += 2.4) add(new THREE.BoxGeometry(9.5, 0.06, 2.2).rotateZ(-0.12).translate(1709.5, H + 2.3, z), C.solar);
  for (let z = -503.5; z < -416; z += 9.6) { box(1714, z, 0.2, 0.2, H, H + 1.9, C.frame); box(1705, z, 0.2, 0.2, H, H + 3.0, C.frame); }
  box(1714.3, -459.7, 0.3, 88, H + 1.7, H + 1.95, C.frame);
  // the north end: a glass room cantilevered over a terrace, a canopy on slim columns over the door, the solar canopy on
  // tall struts reaching out over it
  box(1704, -506.4, 13, 3.8, 7.6, 11.6, C.glassLt); box(1704, -506.4, 13.4, 4.2, 11.6, 12.0, C.white); box(1704, -506.4, 13.4, 4.2, 7.2, 7.6, C.white);
  box(1702, -508.5, 20, 8, 3.4, 3.8, C.white); for (const x of [1694, 1702, 1710]) box(x, -511.8, 0.35, 0.35, 0, 3.4, C.frame);
  for (let x = 1693; x < 1712; x += 1.6) box(x, -512.4, 0.05, 0.05, 3.8, 4.8, C.mull); box(1702, -512.4, 19, 0.06, 4.75, 4.85, C.mull);
  for (let x = 1693; x < 1712; x += 3.4) for (let z = -511; z < -504; z += 2.2) add(new THREE.BoxGeometry(3.1, 0.06, 1.9).rotateX(0.12).translate(x, H + 2.6, z), C.solar);
  for (const x of [1694, 1710]) add(new THREE.BoxGeometry(0.25, 16, 0.25).rotateX(-0.35).translate(x, 8, -508.8), C.frame);
  box(1702, -511.5, 20, 0.2, H + 2.3, H + 2.6, C.frame);
  for (const [x, z, w, d, h] of [[1700, -490, 8, 6, 2.4], [1699, -440, 7, 7, 2.2], [1697, -428, 4, 5, 1.6]])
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

  // the planted-roof wing (aerials): a curved band along the west side whose green roof slopes down from about 8 m at the
  // north end to the ground at its southern tip, glazed under a white lip; east of it a slot of light well against the
  // white block, and south of its tip a paved courtyard with trees closed by the glass block
  const xw = z => 1661.5 + 11 * Math.pow((z + 459) / 42, 2), xe = z => Math.min(1680.6, xw(z) + 13.5), zs = -503, zt = -428, dz = 1.5;
  const hz = z => 0.7 + 7.5 * Math.pow(Math.max(0, (zt - z) / (zt - zs)), 0.75), v = [], gl = [];
  const quad = (out, A, B, Cc, D) => out.push(...A, ...B, ...Cc, ...A, ...Cc, ...D);
  for (let z = zs; z < zt - 0.01; z += dz) { const z2 = Math.min(zt, z + dz), h1 = hz(z), h2 = hz(z2), a1 = xw(z), a2 = xw(z2), b1 = xe(z), b2 = xe(z2);
    quad(v, [a1, h1 + g0(a1, z), z], [a2, h2 + g0(a2, z2), z2], [b2, h2 + g0(b2, z2), z2], [b1, h1 + g0(b1, z), z]);
    quad(gl, [a1, g0(a1, z), z], [a2, g0(a2, z2), z2], [a2, h2 + g0(a2, z2) - 0.5, z2], [a1, h1 + g0(a1, z) - 0.5, z]);
    quad(gl, [b1, h1 + g0(b1, z) - 0.5, z], [b2, h2 + g0(b2, z2) - 0.5, z2], [b2, g0(b2, z2), z2], [b1, g0(b1, z), z]);
    const L = Math.hypot(a2 - a1, z2 - z), ry = Math.atan2(a2 - a1, z2 - z);
    add(new THREE.BoxGeometry(0.5, 0.7, L + 0.1).rotateY(ry).translate((a1 + a2) / 2 - 0.1, (h1 + h2) / 2 + (g0(a1, z) + g0(a2, z2)) / 2 - 0.2, (z + z2) / 2), C.white);
    if (Math.round((z - zs) / dz) % 3 == 0) box(a1 - 0.05, z, 0.12, 0.12, g0(a1, z), h1 + g0(a1, z) - 0.5, C.mull); }
  const mk = (arr, col) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); g.computeVertexNormals(); add(g, col); };
  mk(v, C.roofGreen); mk(gl, C.glass);
  { const a = xw(zs), b = xe(zs); box((a + b) / 2, zs, b - a, 0.3, g0(a, zs), hz(zs), C.glass); }
  const onRoof = (f, z) => { const x = xw(z) + (xe(z) - xw(z)) * f; return [x, hz(z) + g0(x, z) + 0.06, z]; };
  for (let i = 0; i < 46; i++) { const z = zs + 1 + i * 1.6; if (z > zt - 1) break; const [px, py, pz] = onRoof(0.45 + 0.2 * Math.sin(i * 0.3), z);
    add(new THREE.BoxGeometry(1.5, 0.05, 1.7).translate(px, py, pz), C.path); }
  { const [px, py, pz] = onRoof(0.55, -494); add(new THREE.CylinderGeometry(3.2, 3.2, 0.08, 24).translate(px, py, pz), C.path); }
  for (let i = 0; i < 40; i++) { const z = zs + 1 + ((i * 37) % 72); if (z > zt - 2) continue; const [px, py, pz] = onRoof(0.08 + ((i * 53) % 84) / 100, z);
    add(new THREE.IcosahedronGeometry(0.35 + (i % 3) * 0.15, 0).translate(px, py + 0.2, pz), i % 4 ? '#5f7440' : C.roofDry); }
  // the courtyard: paving, a few trees in square beds, benches
  box(1678, -424, 26, 16, -0.3, 0.06, '#d6ccb8'); box(1686, -446, 11, 26, -0.3, 0.06, '#d6ccb8');
  for (const [x, z] of [[1672, -421], [1680, -428], [1686, -420], [1688, -438], [1685, -452]]) { box(x, z, 2.2, 2.2, 0, 0.45, C.curb);
    box(x, z, 0.25, 0.25, 0.4, 3.4, '#6b5a45'); add(new THREE.IcosahedronGeometry(1.8, 0).translate(x, 4.4, z), '#55703f'); }
  for (const [x, z] of [[1675, -426], [1683, -424]]) box(x, z, 2.2, 0.6, 0, 0.45, '#9a7652');
  return k.mesh(material, y0);
}

// Seaver Science Hall (Street View): three storeys in a white concrete frame, piers every few metres, each floor a tall
// tan brick panel over a white band pierced by a row of small slot windows; the north block is plain white panels.
// the "LMU IGNITE" mural on the north block's west face, toward the mall
function igniteTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#2c5d97'); gr.addColorStop(1, '#1f4677');
  x.fillStyle = gr; x.fillRect(0, 0, 512, 512);
  x.fillStyle = '#ffffff'; x.textAlign = 'center';
  x.font = 'bold 46px Georgia, serif'; x.fillText('LMU', 256, 150);
  x.font = 'italic 900 104px Helvetica, Arial, sans-serif'; x.fillText('IGNITE', 256, 280);
  x.font = '600 30px Helvetica, Arial, sans-serif'; x.fillText('A BRIGHTER WORLD', 256, 330);
  x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 3; x.strokeRect(226, 400, 60, 44);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// Seaver Science Hall, re-clad (2020s): all white panels with ribbons of slot windows on three floors and white piers;
// the north block is a plain white box with rooftop plant, the blue LMU IGNITE mural on its west face and steps at
// its north-west corner; a glazed link joins it to the main wing.
export function seaver({ building, material, heightAt }) {
  const k = kit(), { add, box } = k, ring = building.rings[0], top = building.h, out = offset(ring, 0.18), y0 = building.base;
  k.prism(ring, -1, top, '#ebe9e4'); k.prism(offset(ring, -0.6), top, top + 0.15, '#d8d5ce');
  for (let i = 0; i < out.length; i++) { const a = out[i], b = out[(i + 1) % out.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 4) continue;
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
    const at = (t, w, d, y0, y1, col) => add(new THREE.BoxGeometry(w, y1 - y0, d).translate(0, (y0 + y1) / 2, 0).rotateY(-ang).translate(a[0] + ux * t, 0, a[1] + uz * t), col);
    const mid = (a[1] + b[1]) / 2;
    if (Math.max(a[1], b[1]) < -498.5) { at(L / 2, L, 0.25, 0, top, '#f3f2ee'); for (let t = 3; t < L; t += 3) at(t, 0.08, 0.3, 0, top, '#e2e0da'); continue; }
    if (mid < -486 && Math.abs(ux) < 0.2 && L < 14) {   // the glazed link
      at(L / 2, L - 0.6, 0.3, 0.3, top - 1.2, '#55707f'); for (let t = 1.5; t < L; t += 1.5) at(t, 0.1, 0.4, 0.3, top - 1.2, '#f3f2ee'); at(L / 2, L, 0.4, top - 1.2, top, '#f3f2ee'); continue; }
    const n = Math.max(1, Math.round(L / 6.2)), s = L / n;
    for (let j = 0; j <= n; j++) at(j * s, 0.45, 0.5, 0, top + 0.2, '#f6f5f1');
    at(L / 2, L + 0.4, 0.55, top - 0.6, top + 0.3, '#f6f5f1');
    for (let f = 0; f < 3; f++) { const y = 0.3 + f * 4.6;
      for (let j = 0; j < n; j++) { const t = (j + 0.5) * s; at(t, s - 0.45, 0.32, y + 1.7, y + 4.4, '#eeece7');
        for (let q = -s / 2 + 0.6; q < s / 2 - 0.4; q += 0.75) at(t + q, 0.32, 0.4, y + 0.85, y + 1.45, '#3b464d'); } } }
  // rooftop plant on the north block's east half
  for (const [x, z, w, d, h] of [[1648, -509, 5, 6, 1.6], [1652.5, -505, 3, 3, 1.2], [1652.5, -510.5, 3, 3, 1.2], [1647, -502.5, 6, 2.5, 1.0], [1643, -508, 2, 7, 0.9]])
    box(x, z, w, d, top + 0.15, top + 0.15 + h, '#bfc3c4');
  box(1631, -508, 4, 3.5, top + 0.15, top + 0.5, '#cfc9be');
  // steps and a low wall at the north-west corner
  const gy = (heightAt ? heightAt(1622, -516) : y0) - y0;
  for (let i = 0; i < 4; i++) box(1623.2 - i * 0.35, -517.5, 2.6 - i * 0.7, 2.8, gy - 0.3, gy + 0.15 * (4 - i), '#dcd7cc');
  box(1624.6, -510, 0.3, 8, gy, gy + 0.9, '#e7e3da');
  const g = new THREE.Group(); g.add(k.mesh(material, y0));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(10, 10.5), new THREE.MeshBasicMaterial({ map: igniteTexture(), toneMapped: false, color: '#dcdcdc', fog: true }));
  m.rotation.y = -Math.PI / 2; m.position.set(1625.6, y0 + top - 6.2, -506.6); g.add(m);
  return g;
}
