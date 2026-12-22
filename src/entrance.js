// entrance.js: the campus's front door on Lincoln Boulevard. From street photos (reference only):
// - the signalised Lincoln / LMU Drive intersection: mast-arm signal poles, a street-name sign, zebra crosswalks,
//   and a run of black construction fencing along the drive;
// - LMU Drive climbing in as a divided road: a grass median planted with sycamores, light poles carrying a blue
//   LMU banner and a crimson one;
// - Leavey Gate: a glass guard booth on a granite base in the median, bollards, striped boom gates across both
//   lanes, and a parked golf cart.
// Road lines come from the data (OSM); everything here is placed relative to them.
import * as THREE from 'three';
import { kit } from './landmarks/kit.js';
import { golfCart } from './landmarks/universityHall.js';

// LMU Drive's two carriageways (from the data): W runs down to Lincoln, E runs up from it
const W = [[1043, -335], [986, -225], [969, -190], [948, -155], [934, -142], [901, -115]];
const E = [[909, -107], [946, -138], [957, -150], [972, -170], [1042, -308], [1051, -326]];
const ROADW = 7, NODE = [852, -24];
const nearestOn = (line, x, z) => {
  let best = null;
  for (let i = 0; i + 1 < line.length; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1], dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    const p = [ax + dx * t, az + dz * t], d = Math.hypot(x - p[0], z - p[1]);
    if (!best || d < best.d) best = { p, d, dir: [dx / Math.hypot(dx, dz), dz / Math.hypot(dx, dz)] };
  }
  return best;
};
// the median: samples along E paired with the nearest point on W
const MED = [];
for (let i = 0; i + 1 < E.length - 1; i++) {
  const [ax, az] = E[i], [bx, bz] = E[i + 1], L = Math.hypot(bx - ax, bz - az);
  for (let s = 0; s < L; s += 4) {
    const e = [ax + (bx - ax) * s / L, az + (bz - az) * s / L], w = nearestOn(W, ...e).p, gap = Math.hypot(w[0] - e[0], w[1] - e[1]);
    if (gap < ROADW + 1.6) continue;
    const k = (ROADW / 2 + 0.6) / gap;
    MED.push({ e: [e[0] + (w[0] - e[0]) * k, e[1] + (w[1] - e[1]) * k], w: [w[0] + (e[0] - w[0]) * k, w[1] + (e[1] - w[1]) * k], c: [(e[0] + w[0]) / 2, (e[1] + w[1]) / 2], dir: [(bx - ax) / L, (bz - az) / L], gap });
  }
}
export const ENTRANCE_AREAS = [{ k: 'grass', name: 'LMU Drive median', rings: [[...MED.map(m => m.e), ...MED.slice().reverse().map(m => m.w)].flat()] }];
// the guard booth stands low on the hill, just up the drive from Lincoln, where the median first opens out
const GATE = MED.filter(m => m.gap >= 10).reduce((b, m) => Math.hypot(m.c[0] - 925, m.c[1] + 125) < Math.hypot(b.c[0] - 925, b.c[1] + 125) ? m : b);
export const ENTRANCE_CLEAR = [[...GATE.c, 9]];

const C = { curb: '#d9d4c9', granite: '#7f7b77', glass: '#9fb8c6', frame: '#2f3438', roof: '#e9e5dc', pole: '#2a2d30', blue: '#2c5aa0', crimson: '#8c1d2f',
  bark: '#cfc6b0', bark2: '#9c8f76', leaf: ['#6f8f45', '#7d9a4c', '#647f3d'], stripeR: '#c8332f', white: '#f2f0ea', fence: '#1d1f21', paint: '#f1efe8', sig: '#1f2326' };

function bannerTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = C.blue; g.fillRect(0, 0, 128, 256); g.fillStyle = C.crimson; g.fillRect(128, 0, 128, 256);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '700 44px Georgia, serif';
  ['L', 'M', 'U'].forEach((ch, i) => g.fillText(ch, 64, 80 + i * 52));
  g.font = '700 30px Georgia, serif'; ['LIONS'].forEach(t => { g.save(); g.translate(192, 128); g.rotate(-Math.PI / 2); g.fillText(t, 0, 10); g.restore(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function buildEntrance(heightAt, material, paths) {
  const k = kit(), { box, add } = k, group = new THREE.Group();
  const hy = (x, z) => heightAt(x, z);
  // median curbs and sycamores
  for (const side of ['e', 'w']) for (let i = 0; i + 1 < MED.length; i++) {
    const p = MED[i][side], q = MED[i + 1][side], L = Math.hypot(q[0] - p[0], q[1] - p[1]), a = Math.atan2(q[1] - p[1], q[0] - p[0]);
    const y = Math.min(hy(...p), hy(...q));
    box((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, L + 0.05, 0.3, y - 0.3, y + 0.18, C.curb, a);
  }
  MED.forEach((m, i) => {
    if (i % 3 !== 1 || Math.hypot(m.c[0] - GATE.c[0], m.c[1] - GATE.c[1]) < 14 || m.gap < 12) return;
    const [x, z] = m.c, y = hy(x, z), H = 4 + (i % 2);
    add(new THREE.CylinderGeometry(0.22, 0.32, H, 7).translate(x, y + H / 2, z), i % 2 ? C.bark : C.bark2);
    for (let j = 0; j < 6; j++) { const t = j * 1.1 + i; add(new THREE.IcosahedronGeometry(1.9, 1).scale(1.2, 0.8, 1.2).translate(x + Math.cos(t) * 1.6, y + H + 0.6 + (j % 3) * 0.7, z + Math.sin(t) * 1.6), C.leaf[(i + j) % 3]); }
  });
  // banner light poles along the median
  const tex = bannerTexture(), bmat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide, toneMapped: false, fog: true });
  MED.forEach((m, i) => {
    if (i % 3 !== 0 || Math.hypot(m.c[0] - GATE.c[0], m.c[1] - GATE.c[1]) < 10) return;
    const [x, z] = m.c, y = hy(x, z);
    add(new THREE.CylinderGeometry(0.1, 0.14, 8, 8).translate(x, y + 4, z), C.pole);
    for (const s of [-1, 1]) { const ex = x + m.dir[1] * s * 1.2, ez = z - m.dir[0] * s * 1.2; box((x + ex) / 2, (z + ez) / 2, 0.08, 2.4, y + 7.6, y + 7.7, C.pole, Math.atan2(m.dir[1], m.dir[0])); add(new THREE.BoxGeometry(0.45, 0.35, 0.45).translate(ex, y + 7.45, ez), '#fff0c4'); }
    const geo = new THREE.PlaneGeometry(1.6, 1.6); // two banners side by side: blue LMU and crimson LIONS
    const mm = new THREE.Mesh(geo, bmat); mm.position.set(x, y + 5.6, z); mm.rotation.y = -Math.atan2(m.dir[1], m.dir[0]) + Math.PI / 2; group.add(mm); const back = mm.clone(); back.rotation.y += Math.PI; group.add(back); // one face for each direction, both the right way round
    box(x, z, 0.06, 1.8, y + 6.45, y + 6.5, C.pole, Math.atan2(m.dir[1], m.dir[0]) + Math.PI / 2);
  });
  // Leavey Gate: booth, bollards, boom gates, plaque, golf cart
  {
    const [x, z] = GATE.c, y = hy(x, z), a = Math.atan2(GATE.dir[1], GATE.dir[0]), d = GATE.dir, n = [-d[1], d[0]];
    const P = (s, t) => [x + d[0] * s + n[0] * t, z + d[1] * s + n[1] * t];
    box(x, z, 7, 2.8, y - 0.3, y + 0.45, C.granite, a);                     // granite island
    box(x, z, 3.2, 2.0, y + 0.45, y + 1.2, C.granite, a);                    // base
    box(x, z, 3.0, 1.8, y + 1.2, y + 3.4, C.glass, a);                       // glass kiosk
    for (const [s, t] of [[-1.5, -0.9], [1.5, -0.9], [-1.5, 0.9], [1.5, 0.9]]) box(...P(s, t), 0.1, 0.1, y + 1.2, y + 3.4, C.frame, a);
    box(x, z, 3.0, 1.8, y + 2.2, y + 2.28, C.frame, a);
    box(x, z, 3.9, 2.6, y + 3.4, y + 3.7, C.roof, a);
    box(...P(0, -0.92), 1.6, 0.05, y + 0.6, y + 1.05, '#c2ab6a', a);            // the brass LEAVEY GATE plaque
    for (const s of [-3.2, -2.4, 2.4, 3.2]) { const [bx, bz] = P(s, 0); add(new THREE.CylinderGeometry(0.15, 0.17, 0.9, 8).translate(bx, y + 0.9, bz), '#e0dcd2'); }
    // boom gates: a striped post at each side of the island, an arm across each lane
    for (const t of [-1, 1]) {
      const [px, pz] = P(t * 2.2, t * 1.7), py = y + 0.45;
      for (let j = 0; j < 4; j++) box(px, pz, 0.3, 0.3, py + j * 0.25, py + (j + 1) * 0.25, j % 2 ? C.white : C.stripeR, a);
      const len = ROADW - 0.5;
      for (let j = 0; j < 7; j++) { const [ax, az] = P(t * 2.2, t * (1.7 + 0.3 + (j + 0.5) * len / 7)); box(ax, az, 0.12, len / 7 + 0.01, py + 0.85, py + 0.97, j % 2 ? C.white : C.stripeR, a); }
    }
    golfCart(k, ...P(-5.5, 0), hy(...P(-5.5, 0)) + 0.45, a);
    const plaque = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#c2ab6a'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#2a2418'; g.font = '700 30px Georgia, serif'; g.textAlign = 'center'; g.fillText('LEAVEY GATE', 128, 44); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    const pm = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.42), new THREE.MeshBasicMaterial({ map: plaque, toneMapped: false }));
    const [qx, qz] = P(0, -0.96); pm.position.set(qx, y + 0.83, qz); pm.rotation.y = Math.atan2(-n[0], -n[1]); group.add(pm);
  }
  // Lincoln Boulevard intersection: signal poles with mast arms, crosswalks, a street-name sign
  {
    const roads = paths.filter(p => p.k === 'road').map(p => ({ w: p.w || 7, pts: Array.from({ length: p.p.length / 2 }, (_, i) => [p.p[i * 2], p.p[i * 2 + 1]]) }))
      .filter(r => r.pts.some(([x, z]) => Math.hypot(x - NODE[0], z - NODE[1]) < 120));
    const clear = (x, z) => roads.every(r => nearestOn(r.pts, x, z).d > r.w / 2 + 2);
    const picks = [];
    for (let q = 0; q < 4; q++) {
      let best = null;
      for (let th = q * Math.PI / 2; th < (q + 1) * Math.PI / 2; th += 0.08) for (let r = 15; r <= 30; r += 1) {
        const x = NODE[0] + Math.cos(th) * r, z = NODE[1] + Math.sin(th) * r;
        if (clear(x, z) && (!best || r < best.r)) best = { x, z, r };
      }
      if (best) picks.push(best);
    }
    for (const p of picks) {
      const y = hy(p.x, p.z), dx = (NODE[0] - p.x) / p.r, dz = (NODE[1] - p.z) / p.r, arm = Math.min(12, p.r - 3), a = Math.atan2(dz, dx);
      add(new THREE.CylinderGeometry(0.16, 0.22, 7, 8).translate(p.x, y + 3.5, p.z), C.sig);
      box(p.x + dx * arm / 2, p.z + dz * arm / 2, arm, 0.16, y + 6.6, y + 6.8, C.sig, a);
      for (const f of [0.55, 0.95]) {
        const hx = p.x + dx * arm * f, hz = p.z + dz * arm * f;
        box(hx, hz, 0.4, 0.4, y + 5.3, y + 6.6, C.sig, a);
        [['#d33a2f', 6.3], ['#e3b33a', 5.95], ['#3fb06a', 5.6]].forEach(([c, yy]) => add(new THREE.SphereGeometry(0.12, 8, 6).translate(hx + Math.cos(a + Math.PI / 2) * 0, y + yy, hz).translate(-dx * 0.22, 0, -dz * 0.22), c));
      }
      box(p.x + dx * arm * 0.3, p.z + dz * arm * 0.3, 2.2, 0.05, y + 7.0, y + 7.5, '#2f7d4a', a); // green street-name sign
    }
    // crosswalks: white bars across the drive and across Lincoln on both sides of the junction
    const zebra = (cx, cz, along, len) => {
      const a = Math.atan2(along[1], along[0]), cr = [-along[1], along[0]];
      for (let s = -len / 2; s <= len / 2; s += 1.2) { const x = cx + cr[0] * s, z = cz + cr[1] * s; box(x, z, 3, 0.55, hy(x, z) + 0.02, hy(x, z) + 0.07, C.paint, a); }
    };
    const LM = [0.58, -0.81], LN = [0.918, 0.395];
    zebra(NODE[0] + LM[0] * 18, NODE[1] + LM[1] * 18, LM, 26);
    zebra(NODE[0] + LN[0] * 22, NODE[1] + LN[1] * 22, LN, 36);
    zebra(NODE[0] - LN[0] * 22, NODE[1] - LN[1] * 22, LN, 36);
    // the two corners where the drive begins (from LMU's photos): on the right going up the
    // Lincoln Fountain, a round pond ringed with grey boulders and one tall jet; on the left corner the sign, a long
    // low curved wall of pale stone with raised dark letters LOYOLA MARYMOUNT / UNIVERSITY, red bougainvillea
    // spilling over its top, and tall palms behind
    const corner = (side, need, from = 6) => { // nearest clear spot off the junction on one side of the drive
      const nx = -LM[1] * side, nz = LM[0] * side; // side +1: right of the drive going up, -1: left
      let best = null;
      for (let along = from; along <= 70; along += 2) for (let off = 8; off <= 60; off += 2) {
        const x = NODE[0] + LM[0] * along + nx * off, z = NODE[1] + LM[1] * along + nz * off;
        if (!roads.every(o => nearestOn(o.pts, x, z).d > o.w / 2 + need)) continue;
        const d = Math.hypot(x - NODE[0], z - NODE[1]);
        if (!best || d < best.d) best = { x, z, d };
      }
      return best;
    };
    const fSpot = { x: 906, z: -55 }, sSpot = corner(-1, 5, 22); // fountain on the right going up, sign on the left, the sign up the drive clear of the signal poles
    let spot = null;
    if (fSpot) {
      const fx = fSpot.x, fz = fSpot.z, fy = hy(fx, fz), R = 15.2; spot = [fx, fz];
      // a wide round bed of pale grey cobbles that follows the slope, with a small pool in the middle for the jet
      const lie = (r, h, col, rings = 6) => { const geo = new THREE.RingGeometry(0.01, r, 40, rings).rotateX(-Math.PI / 2), p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) { const x = p.getX(i) + fx, z = p.getZ(i) + fz; p.setXYZ(i, x, hy(x, z) + h, z); } geo.computeVertexNormals(); add(geo, col); };
      lie(R + 0.5, 0.1, '#d8d2c5'); lie(R, 0.18, '#a9a69e');
      const stone = ['#c9c7c0', '#b5b2aa', '#dad7cf', '#9d9a92', '#c0bdb5'];
      for (let i = 0; i < 620; i++) { const t = i * 2.39996 + Math.sin(i * 91.7) * 0.09, rr = Math.min(R - 0.2, 3.9 + Math.sqrt((i + 0.5) / 620) * (R - 4.1) + Math.sin(i * 47.3) * 0.35), x = fx + Math.cos(t) * rr, z = fz + Math.sin(t) * rr, s = 0.36 + ((i * 53) % 10) / 10 * 0.24;
        add(new THREE.OctahedronGeometry(s, 0).scale(1.25, 0.6, 1.1).rotateY(i).translate(x, hy(x, z) + 0.28, z), stone[Math.floor(Math.abs(Math.sin(i * 12.9)) * 5)]); }
      add(new THREE.CylinderGeometry(3.7, 3.7, 1.6, 28).translate(fx, fy - 0.45, fz), '#8d8a83'); add(new THREE.CylinderGeometry(3.4, 3.4, 0.04, 28).translate(fx, fy + 0.37, fz), '#3f7f98');
      for (let i = 0; i < 22; i++) { const t = i / 22 * Math.PI * 2, x = fx + Math.cos(t) * 3.7, z = fz + Math.sin(t) * 3.7; // the pool's rim
        add(new THREE.DodecahedronGeometry(0.62, 0).scale(1.2, 0.7, 1.1).rotateY(i).translate(x, fy + 0.35, z), stone[i % 5]); }
      const mist = (op) => new THREE.MeshBasicMaterial({ color: '#f2f8fb', transparent: true, opacity: op, depthWrite: false, fog: true });
      const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 1.3, 20, 14, 1, true).translate(fx, fy + 10.2, fz), mist(0.55)); group.add(jet);
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.5, 18, 10, 1, true).translate(fx, fy + 9.2, fz), mist(0.7)); group.add(core);
      const crown = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3.5, 12, 1, true).rotateX(Math.PI).translate(fx, fy + 19.2, fz), mist(0.3)); group.add(crown);
      const fall = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 4.2, 14, 16, 1, true).translate(fx, fy + 7.2, fz), mist(0.16)); group.add(fall);
      const foam = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 4.4, 1.4, 20, 1, true).translate(fx, fy + 0.9, fz), mist(0.4)); group.add(foam);
      for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2, x = fx + Math.cos(t) * 3, z = fz + Math.sin(t) * 3; // ring of small jets
        group.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.35, 3.2, 8, 1, true).translate(x, fy + 1.8, z), mist(0.5))); }
    }
    // across the drive, on the sign side: a round clay-coloured planter in a mown green slope and an oval bed below it
    { const disc = (cx, cz, rx, rz, a, col, h) => { const geo = new THREE.CircleGeometry(1, 36).rotateX(-Math.PI / 2).scale(rx, 1, rz).rotateY(-a), p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) { const x = p.getX(i) + cx, z = p.getZ(i) + cz; p.setXYZ(i, x, hy(x, z) + h, z); } geo.computeVertexNormals(); add(geo, col); };
      disc(879, -115, 10.6, 10.6, 0, C.curb, 0.1); disc(879, -115, 10, 10, 0, '#c9ab86', 0.16); disc(862, -88, 9, 4.6, -0.85, C.curb, 0.1); disc(862, -88, 8.4, 4, -0.85, '#7a5a44', 0.16);
      for (let i = 0; i < 26; i++) { const t = i * 2.4, r = Math.sqrt((i * 0.618) % 1), u = Math.cos(t) * r * 7.6, v = Math.sin(t) * r * 3.3, x = 862 + u * Math.cos(-0.85) - v * Math.sin(-0.85), z = -88 + u * Math.sin(-0.85) + v * Math.cos(-0.85); add(new THREE.IcosahedronGeometry(0.5, 0).scale(1, 0.75, 1).translate(x, hy(x, z) + 0.4, z), ['#c8264a', '#6b8a45', '#e0a63c'][i % 3]); } }
    if (sSpot) {
      const cx = sSpot.x, cz = sSpot.z, face = Math.atan2(NODE[1] - cz, NODE[0] - cx); // the wall faces the junction
      // a shallow arc, its middle nearest the junction: centre of curvature further from the road
      const Rc = 26, ox = cx - Math.cos(face) * Rc, oz = cz - Math.sin(face) * Rc, span = 22 / Rc, n = 14;
      for (let i = 0; i < n; i++) {
        const t = face + (i + 0.5 - n / 2) / n * span, x = ox + Math.cos(t) * Rc, z = oz + Math.sin(t) * Rc, y = hy(x, z), w = Rc * span / n + 0.06, a = t + Math.PI / 2;
        box(x, z, w, 0.9, y - 0.5, y + 2.4, i % 2 ? '#d6ccb5' : '#d0c5ad', a);                // pale board-marked stone
        box(x, z, w, 0.95, y + 0.05, y + 0.12, '#bfb39b', a); box(x, z, w, 0.95, y + 1.25, y + 1.3, '#c2b69e', a); // banding
        const bx = x - Math.cos(t) * 0.7, bz = z - Math.sin(t) * 0.7;                          // planter behind the top
        box(bx, bz, w, 1.0, y + 2.0, y + 2.55, '#c7bba3', a);
        for (let j = 0; j < 3; j++) add(new THREE.IcosahedronGeometry(0.7, 0).scale(1.0, 0.7, 0.9).translate(bx + Math.cos(a) * (j - 1) * 0.6 + Math.cos(t) * 0.35, y + 2.85 + (j % 2) * 0.2, bz + Math.sin(a) * (j - 1) * 0.6 + Math.sin(t) * 0.35), j === 1 ? '#3f6a32' : (i + j) % 2 ? '#c8264a' : '#d83a5b');
        add(new THREE.IcosahedronGeometry(0.45, 0).scale(1, 1.3, 0.6).translate(x + Math.cos(t) * 0.5, y + 2.2, z + Math.sin(t) * 0.5), '#c8264a'); // spill over the face
        add(new THREE.IcosahedronGeometry(0.55, 0).scale(1.2, 0.6, 1.2).translate(x + Math.cos(t) * 1.4, y + 0.2, z + Math.sin(t) * 1.4), i % 3 ? '#6b8a45' : '#7d9a50'); // low shrubs in front
      }
      // the lettering: raised dark letters on the middle of the arc (drawn on a transparent plane just proud of the wall)
      const c = document.createElement('canvas'); c.width = 2048; c.height = 360; const g = c.getContext('2d');
      g.textAlign = 'center'; g.textBaseline = 'middle';
      const letters = (txt, y, size, spacing) => { g.font = `700 ${size}px Georgia, 'Times New Roman', serif`; if ('letterSpacing' in g) g.letterSpacing = spacing + 'px';
        g.fillStyle = '#9a917f'; g.fillText(txt, 1024 + 6, y + 6); g.fillStyle = '#3b3631'; g.fillText(txt, 1024, y); };
      letters('LOYOLA MARYMOUNT', 120, 158, 4); letters('UNIVERSITY', 285, 88, 56);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      const sy = hy(cx, cz), sign = new THREE.Mesh(new THREE.PlaneGeometry(15, 2.6), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, fog: true }));
      sign.position.set(cx + Math.cos(face) * 0.48, sy + 1.05, cz + Math.sin(face) * 0.48); sign.rotation.y = Math.atan2(Math.cos(face), Math.sin(face)); group.add(sign);
      // tall palms behind the wall
      for (const [u, d] of [[-8, 5], [-3, 7], [2, 5.5], [7, 7.5]]) {
        const t = face + u / Rc, x = ox + Math.cos(t) * (Rc - d), z = oz + Math.sin(t) * (Rc - d), y = hy(x, z), H = 13 + (u + 8) % 4;
        add(new THREE.CylinderGeometry(0.22, 0.32, H, 7).translate(x, y + H / 2, z), '#8a7a63');
        for (let j = 0; j < 11; j++) { const q = j / 11 * Math.PI * 2; add(new THREE.ConeGeometry(0.5, 4.2, 4).scale(1, 1, 0.25).translate(0, 2.1, 0).rotateX(Math.PI / 2 + 0.55).rotateY(-q + Math.PI / 2).translate(x, y + H, z), j % 2 ? '#6d8a45' : '#5d7d3c'); }
      }
    }
  }
  group.add(k.mesh(material, 0));
  group.name = 'entrance';
  return group;
}
