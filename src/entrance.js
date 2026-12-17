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
const W = [[1043, -335], [986, -225], [969, -190], [948, -155]];
const E = [[957, -150], [972, -170], [1042, -308], [1051, -326]];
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
const GATE = MED.reduce((b, m) => Math.abs(m.c[1] + 268) < Math.abs(b.c[1] + 268) ? m : b, MED[0]);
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
    const mm = new THREE.Mesh(geo, bmat); mm.position.set(x, y + 5.6, z); mm.rotation.y = -Math.atan2(m.dir[1], m.dir[0]); group.add(mm); const back = mm.clone(); back.rotation.y += Math.PI; back.scale.x = -1; group.add(back); // readable from both sides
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
  // Lincoln Boulevard intersection: signal poles with mast arms, crosswalks, a street-name sign, the fencing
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
    // black construction fencing along the drive's west side, past the junction
    const f0 = [NODE[0] + LM[0] * 30 - LM[1] * 14, NODE[1] + LM[1] * 30 + LM[0] * 14];
    for (let s = 0; s < 26; s += 2.5) {
      const x = f0[0] + LM[0] * s, z = f0[1] + LM[1] * s, y = hy(x, z);
      if (!clear(x, z)) continue;
      box(x, z, 2.5, 0.06, y, y + 1.9, C.fence, Math.atan2(LM[1], LM[0]));
      add(new THREE.CylinderGeometry(0.04, 0.04, 2.0, 5).translate(x - LM[0] * 1.25, y + 1.0, z - LM[1] * 1.25), '#555');
    }
  }
  group.add(k.mesh(material, 0));
  group.name = 'entrance';
  return group;
}
