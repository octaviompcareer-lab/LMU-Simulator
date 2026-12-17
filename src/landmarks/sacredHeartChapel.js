// Sacred Heart Chapel (1953-55): the white Spanish Gothic chapel and clock tower at the head of the Sunken Garden,
// built to be walked into. Proportions and details from photos; positions from the OSM footprint (w420830503).
//
// Outside: a tall white centre gable between two round pilasters topped with pinnacle spires, a rose window over three
// pointed arches, lower side-aisle fronts with clay-tile lean-to roofs, a red tile nave roof, a cross on the gable,
// clerestory lancets, the apse and sacristy wing to the north and the clock tower on the east flank. A raised terrace
// with steps and flower planters in front, and the three doors stand open.
// Inside: a checkered terrazzo aisle between rows of wooden pews, arcades of white columns with carved capitals carrying
// a moulded ledge, stained-glass clerestory lancets, a ribbed pointed vault, hanging lanterns, and the sanctuary: a
// wooden platform with the IHS sunburst inlay, the altar table and ambo, a stone altar, and the carved wooden Gothic
// arch with the crucifix against the panelled reredos.
//
// The chapel tells the player where it is hollow: userData.walls are the solid parts (each a ring with its own top),
// userData.floors the walkable levels, userData.ceiling the height the camera must stay under inside. Coordinates
// below are in the frame the footprint was first measured in (box from 1165, -830); everything is shifted with the
// footprint at the end so a re-fetch with another bbox centre still lands it in place.
import * as THREE from 'three';
import { kit } from './kit.js';

const C = {
  wall: '#f4ece0', trim: '#fcf7ee', base: '#dccbb0', roof: '#b4583a', roofDark: '#9c4a31', dark: '#36404f', glass: '#4f6a85',
  clock: '#f8f1e2', hand: '#2b2b2b', gold: '#d9b25f', door: '#7a4a2a', doorDark: '#5e3820', stone: '#e9e1d1',
  vault: '#f3ead9', rib: '#e6d9c0', col: '#f2ede4', cap: '#d8ccb4', pew: '#7a4a2c', pewDark: '#603a22', terrazzo: '#e7dfcd',
  tileA: '#e2c79a', tileB: '#f3ead8', green: '#5f7a63', wood: '#6b4228', woodLight: '#c99a63', purple: '#5b2a4a',
  lamp: '#fff1c8', iron: '#3a3430', corpus: '#ead7b0', flower: '#c8323c', leaf: '#4f6b3c', planter: '#efe6d6',
};

// arch band: the outline of a pointed arch of width w and height h (springing at 0), as a ring of thickness t
function archBand(w, h, t) {
  const arc = (W, H) => { const r = (H * H + W * W / 4) / W, cx = W / 2 - r, top = Math.atan2(H, -cx), pts = [];
    for (let i = 0; i <= 10; i++) { const a = (i / 10) * top; pts.push([cx + r * Math.cos(a), r * Math.sin(a)]); }
    pts[10] = [0, H]; return [...pts, ...pts.slice(0, -1).reverse().map(([u, v]) => [-u, v])]; };
  return [...arc(w + 2 * t, h + t), ...arc(w, h).reverse()];
}

// stained glass for the lancets: a canvas of leaded colour, drawn once, used by every window
function stainedGlass() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 512;
  const g = c.getContext('2d'), cols = ['#1d3f9e', '#2552c4', '#163276', '#2f6fd0', '#b8202e', '#e0a92a', '#2f8a4a', '#6a2a8a', '#1d3f9e', '#2552c4'];
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < 512; y += 16) for (let x = 0; x < 128; x += 16) { g.fillStyle = cols[Math.floor(r() * (y > 120 && y < 380 && x > 20 && x < 100 ? 10 : 4))]; g.fillRect(x, y, 16, 16); }
  g.fillStyle = '#e0a92a'; g.beginPath(); g.arc(64, 250, 26, 0, Math.PI * 2); g.fill();                // a roundel
  g.fillStyle = '#b8202e'; g.fillRect(56, 120, 16, 260); g.fillRect(36, 200, 56, 14);              // a figure's robe and arms
  g.strokeStyle = '#1a1612'; g.lineWidth = 3;
  for (let y = 0; y <= 512; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); }
  for (let x = 0; x <= 128; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; return t;
}

// the sanctuary floor: light wood with the IHS sunburst of the Jesuits and a heart below it
function sunburst() {
  const c = document.createElement('canvas'); c.width = c.height = 1024;
  const g = c.getContext('2d'), m = 512;
  g.fillStyle = '#d9b382'; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = 'rgba(120,80,40,.18)'; g.lineWidth = 2;
  for (let y = 0; y < 1024; y += 34) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }  // boards
  g.fillStyle = '#9a5a30';
  for (let i = 0; i < 32; i++) { // straight and wavy rays, alternating
    const a = i / 32 * Math.PI * 2, L = i % 2 ? 470 : 400, w = i % 2 ? 0.055 : 0.04;
    g.beginPath(); g.moveTo(m + Math.cos(a - w) * 250, m + Math.sin(a - w) * 250); g.lineTo(m + Math.cos(a) * L, m + Math.sin(a) * L); g.lineTo(m + Math.cos(a + w) * 250, m + Math.sin(a + w) * 250); g.fill();
  }
  g.beginPath(); g.arc(m, m, 262, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#e2c193'; g.beginPath(); g.arc(m, m, 240, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#8a4e28'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 150px Georgia, serif';
  g.fillText('IHS', m, m - 10); g.fillRect(m - 6, m - 150, 12, 70); g.fillRect(m - 30, m - 128, 60, 12);   // the cross on the H
  g.fillStyle = '#7a1f2a'; g.beginPath(); g.moveTo(m, m + 160); g.bezierCurveTo(m - 60, m + 120, m - 40, m + 80, m, m + 105);
  g.bezierCurveTo(m + 40, m + 80, m + 60, m + 120, m, m + 160); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export default function sacredHeartChapel({ building, material, heightAt }) {
  const k = kit(), { box, prism, plate, pointed, circle, gable, gableEnd, add } = k;
  const X0 = 1178.5, X1 = 1194.5, cx = (X0 + X1) / 2, ZN = -825, F = -774;   // F: the facade's outer face
  const NW = 10, NX0 = cx - NW / 2, NX1 = cx + NW / 2;                         // nave between the arcades
  const FL = 1.5, EAVE = 14, RISE = 7.5, AISLE_EAVE = 8.2;                     // floor level, eaves
  const ZI = F - 1, ZR = -822;                                                  // inside: facade inner face, reredos face
  const walls = [], floors = [];
  const solid = (x0, z0, x1, z1, top = 40) => walls.push({ ring: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], top });
  const floor = (x0, z0, x1, z1, y) => floors.push({ x0, z0, x1, z1, y });

  // ---------- shell
  box(cx, (ZN + F) / 2, X1 - X0 + 0.8, F - ZN + 0.8, -2, FL, C.base);          // plinth and floor slab
  box(cx, (ZI + ZR) / 2, X1 - X0 - 1, ZI - ZR, FL - 0.02, FL, C.terrazzo);     // terrazzo
  for (const [x0, x1] of [[X0, X0 + 0.5], [X1 - 0.5, X1]]) {                  // aisle outer walls
    box((x0 + x1) / 2, (ZN + F) / 2, x1 - x0, F - ZN, 0, AISLE_EAVE, C.wall); solid(x0 - 0.2, ZN, x1, F);
  }
  for (const [x0, x1] of [[NX0 - 0.5, NX0], [NX1, NX1 + 0.5]]) {              // clerestory walls over the arcades
    box((x0 + x1) / 2, (ZN + F) / 2, x1 - x0, F - ZN, 7.4, EAVE, C.wall);
  }
  for (const s of [-1, 1]) {                                                    // aisle lean-to roofs, tiled
    const xo = s < 0 ? X0 - 0.5 : X1 + 0.5, xi = s < 0 ? NX0 - 0.5 : NX1 + 0.5, run = Math.abs(xi - xo), rise = 2.2;
    add(new THREE.BoxGeometry(Math.hypot(run, rise) + 0.3, 0.3, F - ZN - 0.6).rotateZ(-s * Math.atan2(rise, run)).translate((xo + xi) / 2, AISLE_EAVE + rise / 2 + 0.15, (ZN + F - 0.6) / 2), C.roof);
  }
  gable(cx, (ZN + F - 1) / 2, F - 1 - ZN, NW + 1, EAVE, RISE, C.roof, Math.PI / 2, 0.6);
  box(cx, (ZN + F) / 2, NW + 1.6, F - ZN, EAVE - 0.5, EAVE, C.trim);          // eave band
  gableEnd(cx, ZN, NW + 1, EAVE, RISE, C.wall, Math.PI);
  box(cx, (ZN + ZR) / 2, X1 - X0, ZR - ZN, 0, EAVE, C.wall); solid(X0 - 0.2, ZN - 7, X1 + 0.2, ZR); // north end (apse behind)

  // outside of the long walls: buttresses, aisle lancets, clerestory lancets
  for (let z = ZN + 4; z <= F - 4; z += 6.2) {
    for (const [x, xc, a] of [[X1, NX1 + 0.5, Math.PI / 2], [X0, NX0 - 0.5, -Math.PI / 2]]) {
      const o = Math.sign(x - cx);
      box(x + o * 0.5, z, 1.0, 1.2, 0, AISLE_EAVE - 0.8, C.trim);
      plate(pointed(1.4, 4.2, 3.4), 0.08, x + o * 0.01, 2.6, z + 3.1, a, C.glass);
      plate(pointed(1.5, 4.6, 3.6), 0.08, xc + o * 0.01, 8.8, z + 3.1, a, C.glass);
    }
  }

  // apse: a half drum with a cone roof; sacristy wing to the north-west
  add(new THREE.CylinderGeometry(6.2, 6.2, 11, 14, 1, false, Math.PI / 2, Math.PI).translate(cx, 5.5, ZN), C.wall);
  add(new THREE.ConeGeometry(6.8, 4, 14, 1, false, Math.PI / 2, Math.PI).translate(cx, 13, ZN), C.roof);
  const wing = [[1165, -816], [1178.5, -816], [1178.5, -825], [1165, -825]];
  prism(wing, -1, 7, C.wall); prism(wing.map(([x, z]) => [x + (x < 1170 ? -0.2 : 0), z + (z > -820 ? 0.2 : -0.2)]), 7, 7.6, C.trim);
  walls.push({ ring: wing, top: 40 });

  // ---------- facade
  const arches = [-3.1, 0, 3.1], AW = 2.5, AH = 5.6, AS = 3.9;                 // three doorways: width, apex, springing
  const holes = arches.map(u => pointed(AW, AH, AS).map(([a, b]) => [a + u, b + FL]));
  plate([[-5.4, 0], [5.4, 0], [5.4, 15.2], [0, 22.4], [-5.4, 15.2]], 1.0, cx, 0, F - 1, 0, C.wall, holes); // centre gable
  for (const sg of [-1, 1]) {
    add(new THREE.BoxGeometry(8.6, 0.55, 1.3).rotateZ(-sg * Math.atan2(7.2, 5.4)).translate(cx + sg * 2.7, 18.95, F - 0.45), C.trim); // raking cornice
    box(cx + sg * 2.7, F + 0.02, 5.0, 0.12, 14.4, 15.0, C.trim);              // frieze under the gable
    const ax0 = sg < 0 ? X0 : cx + 5.4, ax1 = sg < 0 ? cx - 5.4 : X1;          // aisle fronts with their tile roof edge
    const lo = AISLE_EAVE + 0.2, hi = AISLE_EAVE + 2.6, ux = sg < 0 ? [ax0, ax1] : [ax1, ax0];  // outer edge low, nave side high
    plate([[ux[0] - cx, 0], [ux[1] - cx, 0], [ux[1] - cx, hi], [ux[0] - cx, lo]], 1.0, cx, 0, F - 1, 0, C.wall);
    const run = ax1 - ax0 + 1.2, slope = Math.atan2(hi - lo, ax1 - ax0);
    add(new THREE.BoxGeometry(Math.hypot(run, run * Math.tan(slope)), 0.3, 1.6).rotateZ(-sg * slope).translate((ax0 + ax1) / 2 - sg * 0.3, (lo + hi) / 2 + 0.2, F - 0.5), C.roof); // tile coping
    box((ax0 + ax1) / 2, F + 0.02, 0.9, 0.08, 4.8, 6.2, C.dark);               // grille window
    for (let i = 0; i < 4; i++) box((ax0 + ax1) / 2 - 0.34 + i * 0.226, F + 0.07, 0.05, 0.04, 4.8, 6.2, C.trim);
    // round pilaster with a pinnacle spire
    const px = cx + sg * 5.5;
    add(new THREE.CylinderGeometry(0.75, 0.8, 17.6, 14).translate(px, 8.8, F - 0.35), C.trim);
    for (const y of [FL + 0.4, 9.5, 17.6]) add(new THREE.CylinderGeometry(0.92, 0.92, 0.35, 14).translate(px, y, F - 0.35), C.trim);
    add(new THREE.CylinderGeometry(0.55, 0.7, 1.2, 8).translate(px, 18.4, F - 0.35), C.cap);
    add(new THREE.ConeGeometry(0.55, 3.6, 8).translate(px, 20.8, F - 0.35), C.cap);
    for (const y of [19.6, 20.6, 21.6]) add(new THREE.CylinderGeometry(0.62 - (y - 19.6) * 0.18, 0.62 - (y - 19.6) * 0.18, 0.14, 8).translate(px, y, F - 0.35), C.cap);
    walls.push({ ring: [[px - 0.8, F - 1.1], [px + 0.8, F - 1.1], [px + 0.8, F + 0.5], [px - 0.8, F + 0.5]], top: 40 });
  }
  // archivolts and paired colonnettes round each doorway, then the open doors swung in against the reveals
  for (const u of arches) {
    plate(archBand(AW, AH - AS, 0.45), 0.25, cx + u, FL + AS, F, 0, C.cap);
    plate(archBand(AW + 0.9, AH - AS + 0.45, 0.2), 0.2, cx + u, FL + AS, F, 0, C.trim);
    for (const s of [-1, 1]) {
      add(new THREE.CylinderGeometry(0.14, 0.14, AS, 8).translate(cx + u + s * (AW / 2 + 0.2), FL + AS / 2, F + 0.15), C.trim);
      add(new THREE.BoxGeometry(0.45, 0.35, 0.45).translate(cx + u + s * (AW / 2 + 0.2), FL + AS + 0.1, F + 0.15), C.cap);
      box(cx + u + s * (AW / 2 - 0.06), ZI - 0.6, 0.09, 1.2, FL, FL + AS + 0.2, C.door);      // the leaf, open
      for (const y of [FL + 0.6, FL + 2.3]) box(cx + u + s * (AW / 2 - 0.12), ZI - 0.6, 0.05, 0.85, y, y + 1.3, C.doorDark);
    }
    add(new THREE.SphereGeometry(0.22, 8, 6).translate(cx + u, FL + AH + 0.5, F + 0.3), C.iron); // a lantern over each door
  }
  // facade wall colliders, with the three doorway gaps
  let xa = X0 - 0.2;
  for (const u of arches) { solid(xa, F - 1.05, cx + u - AW / 2 + 0.05, F + 0.05); xa = cx + u + AW / 2 - 0.05; }
  solid(xa, F - 1.05, X1 + 0.2, F + 0.05);
  // rose window, lancet niche and cross
  plate(circle(2.15, 24), 0.18, cx, 11.6, F + 0.01, 0, C.trim);
  plate(circle(1.75, 24), 0.24, cx, 11.6, F + 0.01, 0, C.glass);
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 6; add(new THREE.BoxGeometry(3.5, 0.14, 0.1).rotateZ(a).translate(cx, 11.6, F + 0.27), C.trim); }
  plate(circle(0.45, 12), 0.3, cx, 11.6, F + 0.01, 0, C.trim);
  box(cx, F - 0.45, 0.32, 0.32, 22.2, 25.2, C.gold); box(cx, F - 0.45, 1.6, 0.32, 24.0, 24.32, C.gold);

  // terrace, steps and planters in front
  const TZ0 = F, TZ1 = F + 5.6, TX0 = X0 - 4, TX1 = X1 + 4;
  box(cx, (TZ0 + TZ1) / 2, TX1 - TX0, TZ1 - TZ0, -1.5, FL, C.stone);
  floor(TX0, TZ0 - 0.1, TX1, TZ1, FL);
  floor(X0 + 0.5, ZR + 0.01, X1 - 0.5, F + 0.05, FL);                   // runs out through the doorways                        // the nave floor
  // steps down to where the walk actually is (the pad is level, the garden slopes away): risers of at most 0.3 m
  const ox0 = building.box[0] - 1165, oz0 = building.box[1] + 830;
  const drop = FL - (heightAt(cx + ox0, TZ1 + 3 + oz0) - building.base), nSteps = Math.max(1, Math.ceil(drop / 0.3));
  for (let i = 1; i < nSteps; i++) {
    const y = FL - i * drop / nSteps, z0 = TZ1 + (i - 1) * 0.42, z1 = z0 + 0.42;
    box(cx, (z0 + z1) / 2, 13, z1 - z0, -2, y, C.stone); floor(cx - 6.5, z0, cx + 6.5, z1, y);
  }
  for (const s of [-1, 1]) {                                                    // terrace edges: low walls and planters
    const pxx = cx + s * 9.2;
    box(pxx, TZ1 - 1.5, 3.8, 2.4, FL, FL + 0.8, C.planter); solid(pxx - 1.9, TZ1 - 2.7, pxx + 1.9, TZ1 - 0.3, 40);
    for (let i = 0; i < 9; i++) add(new THREE.IcosahedronGeometry(0.32, 0).translate(pxx - 1.5 + (i % 5) * 0.75, FL + 1.0, TZ1 - 2.1 + Math.floor(i / 5) * 1.1), i % 3 ? C.flower : C.leaf);
    const ex = s < 0 ? TX0 : TX1;
    box(ex - s * 0.15, (TZ0 + TZ1) / 2, 0.3, TZ1 - TZ0, FL, FL + 0.9, C.iron);
    solid(Math.min(ex, ex - s * 0.4), TZ0, Math.max(ex, ex - s * 0.4), TZ1, 40);  // rail
    solid(s < 0 ? TX0 : cx + 6.5, TZ1 - 0.2, s < 0 ? cx - 6.5 : TX1, TZ1 + 0.3, FL - 0.4); // terrace face beside the steps
    walls.push({ ring: [[ex - 0.5, TZ0], [ex + 0.5, TZ0], [ex + 0.5, TZ1], [ex - 0.5, TZ1]], top: FL - 0.4 });
  }

  // ---------- interior
  // arcades: white columns with carved capitals, a moulded ledge above, flat aisle ceilings behind
  for (const xc of [NX0 - 0.25, NX1 + 0.25]) {
    for (let z = ZI - 3; z > ZR + 4; z -= 5) {
      add(new THREE.CylinderGeometry(0.32, 0.36, 4.5, 12).translate(xc, FL + 2.25, z), C.col);
      add(new THREE.BoxGeometry(0.9, 0.4, 0.9).translate(xc, FL + 0.2, z), C.green);
      add(new THREE.CylinderGeometry(0.62, 0.34, 0.8, 12).translate(xc, FL + 4.9, z), C.cap);
      walls.push({ ring: [[xc - 0.4, z - 0.4], [xc + 0.4, z - 0.4], [xc + 0.4, z + 0.4], [xc - 0.4, z + 0.4]], top: 40 });
    }
    box(xc, (ZI + ZR) / 2, 1.1, ZI - ZR, FL + 5.3, FL + 6.1, C.trim);           // ledge
    box(xc, (ZI + ZR) / 2, 1.5, ZI - ZR, FL + 6.1, FL + 6.35, C.cap);
    const ax = xc < cx ? (X0 + 0.5 + NX0 - 0.5) / 2 : (X1 - 0.5 + NX1 + 0.5) / 2;
    box(ax, (ZI + ZR) / 2, 2.6, ZI - ZR, FL + 5.3, FL + 5.6, C.vault);         // aisle ceiling
    for (let z = ZI - 6; z > ZR + 4; z -= 10) {                                  // side doors in the aisles
      const xw = xc < cx ? X0 + 0.52 : X1 - 0.52;
      box(xw, z, 0.06, 1.8, FL, FL + 2.8, C.door); box(xw, z, 0.08, 0.7, FL + 0.4, FL + 2.4, C.doorDark);
    }
  }
  // clerestory lancets seen from inside (stained glass, below) and the plaques under them
  const glassAt = [];
  for (let z = ZI - 3.6; z > ZR + 3; z -= 6.2) for (const [x, a] of [[NX0 + 0.01, Math.PI / 2], [NX1 - 0.01, -Math.PI / 2]]) glassAt.push([x, z, a]);
  for (const [x, z] of glassAt) box(x + Math.sign(cx - x) * 0.05, z, 0.1, 1.5, 7.9, 8.6, C.cap);
  // the vault: a pointed barrel shell springing from the eaves, with a rib every bay
  plate(archBand(NW, 4.2, 0.5), ZI - ZR, cx, EAVE - 0.2, ZR, 0, C.vault);
  for (let z = ZI - 0.4; z > ZR; z -= 5) plate(archBand(NW - 0.7, 3.95, 0.35), 0.4, cx, EAVE - 0.2, z - 0.2, 0, C.rib);
  box(cx, (ZI + ZR) / 2, NW, ZI - ZR, EAVE - 0.6, EAVE - 0.2, C.vault);       // closes the gap at the springing
  // hanging lanterns
  for (let z = ZI - 6; z > ZR + 6; z -= 7.5) for (const s of [-1, 1]) {
    const x = cx + s * 2.6;
    box(x, z, 0.06, 0.06, 9.8, 17.8, C.iron);
    add(new THREE.CylinderGeometry(0.55, 0.3, 0.3, 8).translate(x, 9.8, z), C.iron);
    add(new THREE.CylinderGeometry(0.3, 0.3, 1.3, 10).translate(x, 9.0, z), C.lamp);
    add(new THREE.CylinderGeometry(0.75, 0.75, 0.12, 10).translate(x, 8.3, z), C.iron);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(new THREE.CylinderGeometry(0.04, 0.04, 0.3, 4).translate(x + Math.cos(a) * 0.68, 8.5, z + Math.sin(a) * 0.68), C.lamp); }
    add(new THREE.SphereGeometry(0.18, 8, 6).translate(x, 8.1, z), C.lamp);
  }
  // checkered aisle with green borders
  const AW2 = 2.4, SQ = 1.2;
  for (let z = ZI - 0.6, i = 0; z > ZR + 10; z -= SQ, i++) for (let j = 0; j < 2; j++)
    box(cx - SQ / 2 + j * SQ, z, SQ, SQ, FL, FL + 0.015, (i + j) % 2 ? C.tileA : C.tileB);
  for (const s of [-1, 1]) box(cx + s * (AW2 / 2 + 0.15), (ZI + ZR + 10) / 2, 0.3, ZI - ZR - 10, FL, FL + 0.016, C.green);
  // pews: two blocks of rows, each pew a seat, a back and two ends
  const PZ0 = ZI - 2, PZ1 = ZR + 13;
  for (const s of [-1, 1]) {
    const xa = cx + s * (AW2 / 2 + 0.45), xb = cx + s * (NW / 2 - 0.9), w = Math.abs(xb - xa), xm = (xa + xb) / 2;
    for (let z = PZ0; z > PZ1; z -= 1.05) {
      box(xm, z, w, 0.45, FL + 0.4, FL + 0.48, C.pew);
      box(xm, z + 0.24, w, 0.08, FL + 0.48, FL + 1.0, C.pew);
      box(xm, z + 0.2, w, 0.1, FL + 0.1, FL + 0.4, C.pewDark);
      for (const e of [xa, xb]) box(e, z + 0.02, 0.08, 0.6, FL, FL + 1.05, C.pewDark);
    }
    walls.push({ ring: [[Math.min(xa, xb), PZ1 + 0.4], [Math.max(xa, xb), PZ1 + 0.4], [Math.max(xa, xb), PZ0 + 0.4], [Math.min(xa, xb), PZ0 + 0.4]], top: FL + 1.05 });
  }
  // sanctuary: the wooden sunburst platform (one step), then the raised sanctuary and the reredos
  const SZ0 = ZR + 12, SZ1 = ZR + 5.5;                                         // sunburst platform: z from SZ1 to SZ0
  box(cx, (SZ0 + SZ1) / 2, NW + 1.4, SZ0 - SZ1, FL, FL + 0.3, C.wood);
  floor(NX0 - 0.7, SZ1, NX1 + 0.7, SZ0, FL + 0.3);
  box(cx, (SZ1 + ZR) / 2, X1 - X0 - 1, SZ1 - ZR, FL, FL + 0.75, C.green);      // granite sanctuary
  floor(X0 + 0.5, ZR, X1 - 0.5, SZ1, FL + 0.75);
  box(cx, (SZ0 + SZ1) / 2 - 0.3, 1.9, 0.9, FL + 0.3, FL + 1.25, C.woodLight);  // altar table
  box(cx, (SZ0 + SZ1) / 2 - 0.3, 2.3, 1.2, FL + 1.25, FL + 1.35, C.woodLight);
  box(cx - 3.2, SZ0 - 1.5, 0.8, 0.6, FL + 0.3, FL + 1.55, C.woodLight);        // ambo
  box(cx - 3.2, SZ0 - 1.5, 0.9, 0.7, FL + 1.55, FL + 1.7, C.woodLight);
  walls.push({ ring: [[cx - 1.2, SZ1 + 2.0], [cx + 1.2, SZ1 + 2.0], [cx + 1.2, SZ1 + 3.4], [cx - 1.2, SZ1 + 3.4]], top: FL + 1.4 });
  for (const s of [-1, 1]) { box(cx + s * 2.0, SZ0 - 1.0, 0.1, 0.1, FL + 0.3, FL + 1.8, C.gold); add(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 6).translate(cx + s * 2.0, FL + 2.1, SZ0 - 1.0), C.lamp); }
  box(cx, ZR + 1.2, 3.6, 1.1, FL + 0.75, FL + 1.85, C.stone);                  // stone altar against the reredos
  for (let i = 0; i < 6; i++) { const x = cx - 1.5 + i * 0.6; box(x, ZR + 1.0, 0.07, 0.07, FL + 1.85, FL + 2.55, C.lamp); }
  box(cx, ZR + 0.15, X1 - X0 - 1, 0.3, FL + 0.75, FL + 6.2, C.wood);           // panelled reredos
  for (let x = X0 + 1.2; x < X1 - 1; x += 1.0) box(x, ZR + 0.32, 0.12, 0.06, FL + 1.0, FL + 5.9, C.doorDark);
  box(cx, ZR + 0.35, X1 - X0 - 1, 0.3, FL + 6.0, FL + 6.4, C.woodLight);       // cresting
  for (const s of [-1, 1]) box(cx + s * 3.6, ZR + 0.36, 0.9, 0.06, FL + 1.6, FL + 6.0, C.purple); // hangings
  // the carved Gothic arch with its crockets, a tall blue lancet behind, the crucifix
  plate(archBand(4.0, 7.2, 0.45), 0.45, cx, FL + 4.6, ZR + 0.3, 0, C.wood);
  for (const s of [-1, 1]) box(cx + s * 2.22, ZR + 0.52, 0.5, 0.45, FL + 0.75, FL + 4.6, C.wood);
  archBand(4.0, 7.2, 0.45).slice(1, 20).forEach(([u, v], i) => { if (i % 2) box(cx + u * 1.04, ZR + 0.55, 0.24, 0.24, FL + 4.6 + v + 0.05, FL + 4.6 + v + 0.35, C.wood); }); // crockets
  box(cx, ZR + 0.5, 0.2, 0.2, FL + 11.8, FL + 12.9, C.wood); box(cx, ZR + 0.5, 0.8, 0.2, FL + 12.4, FL + 12.6, C.wood); // finial cross
  box(cx, ZR + 0.7, 0.28, 0.15, FL + 5.0, FL + 10.4, C.wood); box(cx, ZR + 0.7, 2.1, 0.15, FL + 8.8, FL + 9.1, C.wood);   // cross
  box(cx, ZR + 0.82, 0.32, 0.2, FL + 7.0, FL + 8.7, C.corpus); box(cx, ZR + 0.82, 0.18, 0.16, FL + 6.0, FL + 7.0, C.corpus); // body
  add(new THREE.SphereGeometry(0.17, 8, 6).translate(cx, FL + 8.95, ZR + 0.85), C.corpus);
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.95, 0.12, 0.12).rotateZ(s * 0.22).translate(cx + s * 0.55, FL + 8.85, ZR + 0.82), C.corpus);

  // ---------- bell tower on the east flank
  const tx = 1199, tz = -801.5, S = 8, SH = 26;
  box(tx, tz, S + 0.6, S + 0.6, -2, 1, C.base);
  box(tx, tz, S, S, 0, SH, C.wall);
  walls.push({ ring: [[tx - S / 2, tz - S / 2], [tx + S / 2, tz - S / 2], [tx + S / 2, tz + S / 2], [tx - S / 2, tz + S / 2]], top: 60 });
  for (const y of [12, SH]) box(tx, tz, S + 0.4, S + 0.4, y, y + 0.5, C.trim);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2, nx = Math.sin(a), nz = Math.cos(a), r = S / 2;
    plate(circle(1.75, 20), 0.12, tx + nx * r, 21.5, tz + nz * r, a, C.trim);
    plate(circle(1.5, 20), 0.18, tx + nx * r, 21.5, tz + nz * r, a, C.clock);
    box(tx + nx * (r + 0.22), tz + nz * (r + 0.22), 0.12, 0.12, 21.5, 22.7, C.hand, a);
    box(tx + nx * (r + 0.24), tz + nz * (r + 0.24), 0.9, 0.12, 21.44, 21.56, C.hand, a);
    plate(pointed(1.0, 3.5, 2.9), 0.08, tx + nx * r, 15, tz + nz * r, a, C.dark);
  }
  const BY = SH + 0.5, BH = 6;
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) box(tx + sx * (S / 2 - 0.9), tz + sz * (S / 2 - 0.9), 1.8, 1.8, BY, BY + BH, C.wall);
  box(tx, tz, S - 3.6, S - 3.6, BY, BY + BH, C.dark);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; plate(pointed(S - 3.6, BH - 0.6, BH - 2.4), 0.3, tx + Math.sin(a) * (S / 2 - 0.9), BY, tz + Math.cos(a) * (S / 2 - 0.9), a, C.dark); }
  box(tx, tz, S + 0.7, S + 0.7, BY + BH, BY + BH + 0.7, C.trim);
  const roofH = 37.8 - (BY + BH + 0.7);
  add(new THREE.ConeGeometry((S + 0.6) * Math.SQRT1_2, roofH, 4, 1).rotateY(Math.PI / 4).translate(tx, BY + BH + 0.7 + roofH / 2, tz), C.roof);
  box(tx, tz, 0.3, 0.3, 37.6, 40.2, C.gold); box(tx, tz, 1.4, 0.3, 39.1, 39.4, C.gold);

  // ---------- assemble: the merged shell, the stained glass and the sunburst floor (two textured planes)
  const g = new THREE.Group();
  g.add(k.mesh(material, building.base));
  const sg = [];
  for (const [x, z, a] of glassAt) {
    const geo = new THREE.ShapeGeometry(new THREE.Shape(pointed(1.5, 4.6, 3.6).map(([u, v]) => new THREE.Vector2(u, v))));
    const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + 0.75) / 1.5, uv.getY(i) / 4.6);
    sg.push(geo.rotateY(a).translate(x, building.base + 8.8, z + (a > 0 ? 0 : 0)));
  }
  const back = new THREE.ShapeGeometry(new THREE.Shape(pointed(2.0, 6.6, 5.0).map(([u, v]) => new THREE.Vector2(u, v))));
  { const uv = back.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + 1) / 2, uv.getY(i) / 6.6); }
  sg.push(back.translate(cx, building.base + FL + 5.0, ZR + 0.32));
  const glass = new THREE.Mesh(mergeAll(sg), new THREE.MeshBasicMaterial({ map: stainedGlass(), side: THREE.DoubleSide, toneMapped: false, fog: true }));
  const sun = new THREE.Mesh(new THREE.PlaneGeometry(9, 6.2).rotateX(-Math.PI / 2).translate(cx, building.base + FL + 0.31, (SZ0 + SZ1) / 2),
    new THREE.MeshBasicMaterial({ map: sunburst(), toneMapped: false, color: '#d8cfc2' }));
  g.add(glass, sun);

  const ox = building.box[0] - 1165, oz = building.box[1] + 830;
  g.position.set(ox, 0, oz);
  g.children[0].position.y = building.base; // the merged mesh carries the base; the planes already include it
  const shift = r => r.map(([x, z]) => [x + ox, z + oz]);
  g.userData = {
    walls: walls.map(w => ({ ring: shift(w.ring), top: building.base + w.top })),
    floors: floors.map(f => ({ x0: f.x0 + ox, z0: f.z0 + oz, x1: f.x1 + ox, z1: f.z1 + oz, y: building.base + f.y })),
    ceiling: building.base + EAVE - 0.8,
  };
  return g;
}

function mergeAll(geos) {
  const n = geos.reduce((s, g) => s + g.index.count, 0), pos = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  let o = 0;
  for (const g of geos) { const p = g.attributes.position, t = g.attributes.uv; for (let i = 0; i < g.index.count; i++, o++) { const j = g.index.getX(i); pos.set([p.getX(j), p.getY(j), p.getZ(j)], o * 3); uv.set([t.getX(j), t.getY(j)], o * 2); } }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return out;
}
