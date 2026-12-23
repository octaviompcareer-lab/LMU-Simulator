// Sacred Heart Chapel (1953-55): the white Spanish Gothic chapel and clock tower at the head of the Sunken Garden,
// built to be walked into. Proportions and details from photos; positions from the OSM footprint (w420830503).
//
// Outside (Street View and satellite): a broad white front stepping down on both sides, its middle block closed by a
// carved band and a crest that hides all but the tip of the roof gable, two slim round pilasters with pinnacles, a small
// rose window over three pointed arches with wooden doors, a wide flight of steps down to a paved forecourt between low
// white walls. Red tile covers everything: the long roof, the wings along both sides and the rounded apse. The slim white
// clock tower stands apart to the east (chapelTower, its own record in the data), joined by a low tiled link.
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
  const X0 = 1178.5, X1 = 1194.5, cx = (X0 + X1) / 2, ZN = -825, F = -767.5;   // F: the facade's outer face
  const NW = 10, NX0 = cx - NW / 2, NX1 = cx + NW / 2;                         // nave between the arcades
  const FL = 1.5, EAVE = 12.6, RISE = 4.6;                                      // floor level, eaves, roof
  const ZI = F - 1, ZR = -822;                                                  // inside: facade inner face, reredos face
  const walls = [], floors = [];
  const solid = (x0, z0, x1, z1, top = 40) => walls.push({ ring: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], top });
  const floor = (x0, z0, x1, z1, y) => floors.push({ x0, z0, x1, z1, y });

  // ---------- shell
  box(cx, (ZN + F) / 2, X1 - X0 + 0.8, F - ZN + 0.8, -2, FL, C.base);          // plinth and floor slab
  box(cx, (ZI + ZR) / 2, X1 - X0 - 1, ZI - ZR, FL - 0.02, FL, C.terrazzo);     // terrazzo
  for (const [x0, x1] of [[X0, X0 + 0.5], [X1 - 0.5, X1]]) {                  // the long outer walls, up to the eaves
    box((x0 + x1) / 2, (ZN + F) / 2, x1 - x0, F - ZN, 0, EAVE, C.wall); solid(x0 - 0.2, ZN, x1, F);
  }
  for (const [x0, x1] of [[NX0 - 0.5, NX0], [NX1, NX1 + 0.5]]) {              // walls over the arcades, seen inside
    box((x0 + x1) / 2, (ZN + F) / 2, x1 - x0, F - ZN - 0.4, 7.4, EAVE, C.wall);
  }
  const W = X1 - X0;
  gable(cx, (ZN + F - 1.4) / 2, F - 1.4 - ZN, W, EAVE, RISE, C.roof, Math.PI / 2, 0.45);
  for (const s of [-1, 1]) box(cx + s * (W / 2 + 0.12), (ZN + F - 1) / 2, 0.35, F - 1 - ZN, EAVE - 0.55, EAVE - 0.1, C.trim); // eave band
  gableEnd(cx, ZN + 0.3, W, EAVE, RISE, C.wall, Math.PI);
  gableEnd(cx, F - 1.6, W, EAVE, RISE, C.wall, 0);
  box(cx, (ZN + ZR) / 2, W, ZR - ZN, 0, EAVE, C.wall); solid(X0 - 0.2, ZN - 7, X1 + 0.2, ZR); // north end (apse behind)
  // tall lancets high on the long walls
  for (let z = F - 12; z > ZN + 4; z -= 5) for (const s of [-1, 1]) plate(pointed(1.4, 4.0, 3.1), 0.08, cx + s * (W / 2 + 0.01), 8.2, z, s * Math.PI / 2, C.glass);

  // the wings: [side, inner offset is the long wall, outer offset, z from, z to, eave, tiled]. A tiled wing has a lean-to
  // roof up to the long wall; the aisles between them are flat and white with small lancets.
  const wing = (s, xo, z0, z1, h, tiled) => {
    const xa = cx + s * W / 2, xb = cx + s * xo, xm = (xa + xb) / 2, w = Math.abs(xb - xa);
    box(xm, (z0 + z1) / 2, w, z1 - z0, -2, h, C.wall);
    solid(Math.min(xa, xb), z0, Math.max(xa, xb), z1, 60);
    if (tiled) {
      const rise = Math.min(2.6, w * 0.36);
      add(new THREE.BoxGeometry(Math.hypot(w + 0.5, rise), 0.28, z1 - z0 + 0.8).rotateZ(-s * Math.atan2(rise, w + 0.5)).translate(xm + s * 0.2, h + rise / 2 - 0.05, (z0 + z1) / 2), C.roof);
      for (const [z, a] of [[z0, Math.PI], [z1 - 0.2, 0]]) plate(s * Math.cos(a) > 0 ? [[-w / 2, 0], [w / 2, 0], [-w / 2, rise - 0.15]] : [[-w / 2, 0], [w / 2, 0], [w / 2, rise - 0.15]], 0.2, xm, h, z + (a ? 0.2 : 0), a, C.wall);
    } else box(xm, (z0 + z1) / 2, w + 0.3, z1 - z0, h, h + 0.35, C.trim);
    for (let z = z0 + 2.4; z < z1 - 1.5; z += 4.2) plate(pointed(1.1, 3.0, 2.3), 0.08, xb + s * 0.01, 2.2, z, s * Math.PI / 2, C.glass);
  };
  for (const s of [-1, 1]) {
    wing(s, 10.6, -795, F - 8, 5.6, false);          // aisles
    wing(s, 12.8, -812, -795, 7, true);              // side chapels
  }
  wing(-1, 19.5, ZN - 0.2, -812, 6.4, true); wing(1, 14.6, ZN - 0.2, -812, 6.4, true); // sacristy and east transept
  { const x0 = cx + 12.8, x1 = cx + 19.6; box((x0 + x1) / 2, -809.2, x1 - x0, 3.4, -1, 4.2, C.wall);  // the link to the tower
    gable((x0 + x1) / 2, -809.2, x1 - x0, 3.4, 4.2, 1.1, C.roof, 0, 0.3); solid(x0, -810.9, x1, -807.5, 60); }

  // apse: a half drum with a half-cone roof of tile meeting the long roof
  add(new THREE.CylinderGeometry(W / 2 - 0.3, W / 2 - 0.3, EAVE, 20, 1, false, Math.PI / 2, Math.PI).translate(cx, EAVE / 2, ZN + 0.3), C.wall);
  add(new THREE.ConeGeometry(W / 2 + 0.4, RISE + 0.2, 20, 1, false, Math.PI / 2, Math.PI).translate(cx, EAVE + RISE / 2, ZN + 0.3), C.roof);

  // ---------- facade
  const arches = [-2.85, 0, 2.85], AW = 2.4, AH = 5.7, AS = 3.9;               // three doorways: width, apex, springing
  const holes = arches.map(u => pointed(AW, AH, AS).map(([a, b]) => [a + u, b + FL]));
  const TOP = 14.3, MB = 6.3;                                                    // the middle block: height, half width
  plate([[-MB, 0], [MB, 0], [MB, TOP], [-MB, TOP]], 1.0, cx, 0, F - 1, 0, C.wall, holes);
  box(cx, F - 0.45, 2 * MB + 0.2, 1.3, TOP - 0.25, TOP, C.trim);
  box(cx, F + 0.04, 2 * MB - 1, 0.1, TOP - 1.75, TOP - 0.55, C.trim);            // the carved band
  for (let u = -MB + 0.9; u < MB - 0.6; u += 0.42) box(cx + u, F + 0.1, 0.22, 0.08, TOP - 1.5, TOP - 0.8, C.cap);
  for (let u = -MB + 0.7; u < MB - 0.5; u += 0.55) add(new THREE.ConeGeometry(0.2, 0.42, 4).translate(cx + u, TOP + 0.2, F - 0.4), C.trim); // crest
  plate([[-4.6, 0], [4.6, 0], [0, 2.2]], 0.4, cx, TOP, F - 2.6, 0, C.wall);      // the tip of the gable behind it
  for (const sg of [-1, 1]) add(new THREE.BoxGeometry(5.3, 0.26, 1.3).rotateZ(-sg * Math.atan2(2.2, 4.6)).translate(cx + sg * 2.32, TOP + 1.2, F - 2.4), C.roof);
  for (const sg of [-1, 1]) {
    for (const [x0, x1, h, d, tile] of [[MB, 9.6, 10.7, 6, 0.3], [9.6, 13, 6.5, 8, 0.9]]) { // the two steps down on each side
      const xm = cx + sg * (x0 + x1) / 2, w = x1 - x0;
      if (x0 < 9) box(xm, F - 0.5, w, 1, 0, h, C.wall); else { box(xm, F - d / 2, w, d, 0, h, C.wall); solid(Math.min(cx + sg * 7.8, cx + sg * x1), F - d, Math.max(cx + sg * 7.8, cx + sg * x1), F, 60); }
      if (x0 < 9) box(cx + sg * 8.8, F - d / 2, 1.6, d, 0, h, C.wall);
      box(xm, F - 0.45, w + 0.15, 1.3, h - 0.3, h, C.trim);
      add(new THREE.BoxGeometry(w + 0.5, 0.24, d + 0.7).rotateZ(-sg * tile / w).translate(xm + sg * 0.15, h + tile / 2 + 0.1, F - d / 2 + 0.2), C.roof);
    }
    const gx = cx + sg * 7.9, wx = cx + sg * 11.4;                               // grille window; a small window low on the end
    box(gx, F + 0.02, 0.8, 0.08, 6.6, 7.9, C.dark);
    for (let i = 0; i < 4; i++) { box(gx - 0.3 + i * 0.2, F + 0.07, 0.04, 0.04, 6.6, 7.9, C.trim); box(gx, F + 0.07, 0.8, 0.04, 6.75 + i * 0.3, 6.79 + i * 0.3, C.trim); }
    box(wx, F + 0.02, 1.1, 0.08, 2.9, 4.5, C.dark); box(wx, F + 0.12, 1.3, 0.25, 2.75, 2.9, C.trim);
    // slim round pilaster with a pinnacle
    const px = cx + sg * (MB - 0.15), pz = F + 0.05, cyl = (r0, r1, h, y, col, n = 12) => add(new THREE.CylinderGeometry(r0, r1, h, n).translate(px, y + h / 2, pz), col);
    cyl(0.5, 0.52, TOP, 0, C.trim, 14); for (const y of [FL + 0.2, TOP - 1.9, TOP - 0.1]) cyl(0.64, 0.64, 0.28, y, C.trim, 14);
    cyl(0.62, 0.5, 0.7, TOP + 0.2, C.cap, 8); cyl(0.04, 0.4, 2.6, TOP + 0.9, C.cap, 8);
    for (const [y, r] of [[1.2, 0.44], [1.8, 0.35], [2.4, 0.24]]) cyl(r, r, 0.12, TOP + y, C.trim, 8);
    walls.push({ ring: [[px - 0.55, F - 0.8], [px + 0.55, F - 0.8], [px + 0.55, F + 0.6], [px - 0.55, F + 0.6]], top: 40 });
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
  // rose window and cross
  plate(circle(1.75, 28), 0.16, cx, 9.7, F + 0.01, 0, C.cap); plate(circle(1.5, 28), 0.2, cx, 9.7, F + 0.01, 0, C.trim);
  plate(circle(1.2, 28), 0.24, cx, 9.7, F + 0.01, 0, C.glass);
  for (let i = 0; i < 4; i++) add(new THREE.BoxGeometry(2.4, 0.07, 0.06).rotateZ(i * Math.PI / 4).translate(cx, 9.7, F + 0.26), C.trim);
  box(cx, F - 1.4, 0.26, 0.26, TOP + 1.6, TOP + 4.1, C.trim); box(cx, F - 1.4, 1.3, 0.26, TOP + 3.1, TOP + 3.36, C.trim);

  // the landing before the doors, a wide flight down to the forecourt, and white planters stepping down beside it
  const TZ0 = F, TZ1 = F + 2.6, SW = 8;                                          // landing, half width of the steps
  box(cx, (TZ0 + TZ1) / 2, 2 * SW + 1.2, TZ1 - TZ0, -1.5, FL, C.stone);
  floor(cx - SW - 0.6, TZ0 - 0.1, cx + SW + 0.6, TZ1, FL);
  floor(X0 + 0.5, ZR + 0.01, X1 - 0.5, F + 0.05, FL);                            // the nave floor, out through the doorways
  // steps down to where the ground actually is (the pad is level, the garden slopes away): risers of at most 0.22 m
  const ox0 = building.box[0] - 1165, oz0 = building.box[1] + 830, gy = (x, z) => heightAt(x + ox0, z + oz0) - building.base;
  const drop = FL - gy(cx, TZ1 + 3), nSteps = Math.max(1, Math.ceil(drop / 0.22)), TR = 0.5, foot = TZ1 + (nSteps - 1) * TR;
  for (let i = 1; i < nSteps; i++) {
    const y = FL - i * drop / nSteps, z0 = TZ1 + (i - 1) * TR, z1 = z0 + TR;
    box(cx, (z0 + z1) / 2, 2 * SW, z1 - z0, -2.5, y, C.stone); box(cx, z1 - 0.05, 2 * SW, 0.1, y, y + 0.012, C.cap); floor(cx - SW, z0, cx + SW, z1, y);
  }
  for (const s of [-1, 1]) {
    const px = cx + s * (SW + 1.5);
    for (const [z0, z1, y] of [[F + 0.1, F + 2.4, FL + 0.7], [F + 2.4, foot + 0.3, FL - 0.1]]) {
      box(px, (z0 + z1) / 2, 2.6, z1 - z0, -2.5, y, C.wall); box(px, (z0 + z1) / 2, 2.7, z1 - z0 + 0.1, y, y + 0.1, C.trim); solid(px - 1.3, z0, px + 1.3, z1, 40);
      for (let i = 0; i < 10; i++) add(new THREE.IcosahedronGeometry(0.36, 0).translate(px - 0.95 + (i % 5) * 0.48, y + 0.32, (z0 + z1) / 2 - 0.5 + Math.floor(i / 5) * 0.9), i % 3 ? C.flower : C.leaf);
    }
    box(cx + s * (SW - 2.2), TZ1 + foot / 2 - TZ1 / 2, 0.06, 0.06, FL - 0.4, FL + 0.9, C.iron);
    // clipped shrubs against the front and the low white walls that open out round the forecourt
    for (const [u, z, r] of [[11.6, F + 1.6, 1.5], [12.9, F + 3, 1.2]]) add(new THREE.IcosahedronGeometry(r, 1).scale(1, 1.15, 1).translate(cx + s * u, gy(cx + s * u, z) + r * 0.8, z), C.leaf);
    let prev = [cx + s * 10.9, foot + 0.4];
    for (let i = 1; i <= 8; i++) { const t = i / 8, q = [cx + s * (10.9 + 3.6 * t), foot + 0.4 + 4.6 * Math.sin(t * Math.PI / 2)], L = Math.hypot(q[0] - prev[0], q[1] - prev[1]), a = Math.atan2(q[1] - prev[1], q[0] - prev[0]), mx = (q[0] + prev[0]) / 2, mz = (q[1] + prev[1]) / 2, y = gy(mx, mz);
      box(mx, mz, L + 0.08, 0.45, y - 0.6, y + 1.0, C.wall, a); walls.push({ ring: [[mx - 0.35, mz - 0.35], [mx + 0.35, mz - 0.35], [mx + 0.35, mz + 0.35], [mx - 0.35, mz + 0.35]], top: y + 1.0 }); prev = q; }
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
  plate(archBand(NW, 5.05, 0.3), ZI - ZR, cx, 10.6, ZR, 0, C.vault);
  for (let z = ZI - 0.4; z > ZR; z -= 5) plate(archBand(NW - 0.7, 4.7, 0.35), 0.4, cx, 10.6, z - 0.2, 0, C.rib);
  // hanging lanterns
  for (let z = ZI - 6; z > ZR + 6; z -= 7.5) for (const s of [-1, 1]) {
    const x = cx + s * 2.6;
    box(x, z, 0.06, 0.06, 9.8, 14.4, C.iron);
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

  // ---------- assemble: the merged shell, the stained glass and the sunburst floor (two textured planes)
  const g = new THREE.Group();
  g.add(k.mesh(material, building.base));
  const sg = [];
  for (const [x, z, a] of glassAt) {
    const geo = new THREE.ShapeGeometry(new THREE.Shape(pointed(1.5, 4.0, 3.1).map(([u, v]) => new THREE.Vector2(u, v))));
    const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + 0.75) / 1.5, uv.getY(i) / 4.0);
    sg.push(geo.rotateY(a).translate(x, building.base + 8.1, z + (a > 0 ? 0 : 0)));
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

// The clock tower, 22 m east of the chapel's centre line: a slim white shaft with a clock on each face, a cornice, a
// narrower open belfry and a small grey-green cupola with a spire.
const TX = 1624, TZ = -809.7, TS = 2.6;
export const CHAPEL_TOWER = { id: 'x_chapel_tower', name: 'Sacred Heart Chapel', h: 37.8, noMap: true, rings: [[TX - TS, TZ - TS, TX + TS, TZ - TS, TX + TS, TZ + TS, TX - TS, TZ + TS]] };
export function chapelTower({ building, material }) {
  const k = kit(), { box, plate, pointed, circle, add } = k, S = 5.2, copper = '#8fa595';
  box(TX, TZ, S + 0.5, S + 0.5, -2, 1, C.base); box(TX, TZ, S, S, 0, 28.6, C.wall);
  box(TX, TZ, S + 0.3, S + 0.3, 20.4, 20.7, C.trim);
  box(TX, TZ, S + 0.5, S + 0.5, 28.0, 28.6, C.trim); box(TX, TZ, S + 1.0, S + 1.0, 28.6, 29.0, C.trim);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2, nx = Math.sin(a), nz = Math.cos(a), r = S / 2;
    plate(circle(1.35, 24), 0.1, TX + nx * r, 24, TZ + nz * r, a, C.clock);
    for (let h = 0; h < 12; h++) { const t = h / 12 * Math.PI * 2, u = Math.cos(t) * 1.1; box(TX + nx * (r + 0.1) + nz * u, TZ + nz * (r + 0.1) - nx * u, 0.1, 0.1, 24 + Math.sin(t) * 1.1 - 0.14, 24 + Math.sin(t) * 1.1 + 0.14, C.hand); }
    box(TX + nx * (r + 0.14), TZ + nz * (r + 0.14), 0.1, 0.1, 24, 25, C.hand); box(TX + nx * (r + 0.14), TZ + nz * (r + 0.14), nx ? 0.1 : 0.8, nx ? 0.8 : 0.1, 23.95, 24.06, C.hand);
    for (const y of [6, 13]) plate(pointed(0.7, 2.6, 2), 0.06, TX + nx * r, y, TZ + nz * r, a, C.dark);
    box(TX + nx * (r + 0.05), TZ + nz * (r + 0.05), nx ? 0.1 : 1.2, nx ? 1.2 : 0.1, 26.4, 27.5, C.cap);
    // belfry: an arched opening in each face, four corner turrets
    plate([[-1.5, 0], [1.5, 0], [1.5, 4.2], [-1.5, 4.2]], 0.35, TX + nx * 1.15, 29, TZ + nz * 1.15, a, C.wall, [pointed(1.5, 3.4, 2.4).map(([u, v]) => [u, v + 0.3])]);
    const cx = (i & 1 ? 1 : -1) * 2.35, cz = (i & 2 ? 1 : -1) * 2.35;
    box(TX + cx, TZ + cz, 0.55, 0.55, 29, 30.1, C.trim); add(new THREE.ConeGeometry(0.36, 0.9, 4).rotateY(Math.PI / 4).translate(TX + cx, 30.55, TZ + cz), C.trim);
  }
  add(new THREE.CylinderGeometry(0.5, 0.75, 1.1, 10).translate(TX, 31, TZ), C.iron);       // the bell
  box(TX, TZ, 3.5, 3.5, 33.2, 33.55, C.trim);
  add(new THREE.CylinderGeometry(0.75, 1.75, 1.3, 8).translate(TX, 34.2, TZ), copper); add(new THREE.CylinderGeometry(0.6, 0.7, 0.8, 8).translate(TX, 35.2, TZ), copper);
  add(new THREE.ConeGeometry(0.72, 2.2, 8).translate(TX, 36.7, TZ), copper); box(TX, TZ, 0.08, 0.08, 37.6, 39.4, C.iron); box(TX, TZ, 0.6, 0.08, 38.7, 38.8, C.iron);
  return k.mesh(material, building.base);
}

function mergeAll(geos) {
  const n = geos.reduce((s, g) => s + g.index.count, 0), pos = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  let o = 0;
  for (const g of geos) { const p = g.attributes.position, t = g.attributes.uv; for (let i = 0; i < g.index.count; i++, o++) { const j = g.index.getX(i); pos.set([p.getX(j), p.getY(j), p.getZ(j)], o * 3); uv.set([t.getX(j), t.getY(j)], o * 2); } }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return out;
}
