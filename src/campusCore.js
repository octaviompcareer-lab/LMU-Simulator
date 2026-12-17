// campusCore.js: detail for the middle of campus (around Malone) and the east side (Huesman Hall to the tennis courts).
//
// prepareCore(data) fixes the map data before anything is built:
// - the old Palm North / Palm South footprints are now Huesman Hall and Sullivan Hall (residence halls around
//   courtyards), the unnamed tile-roofed block north of Doheny is the Academic Resource Center;
// - areas: Regents Terrace (paving west of Malone), the pool deck, the tennis courts' surround and two parking lots.
// buildCore(heightAt, material) adds the things that stand on them: the terrace's balustrade, steps, umbrellas and
// lamps; the Foley fountain in the Malone-Foley plaza; the Lair's patio, canopy and sign on Malone's south face;
// Foley Annex's awning; the pool (water, lanes, starting blocks, deck chairs, fence); the tennis courts (blue courts,
// nets, windscreen fence, light poles).
import * as THREE from 'three';
import { kit } from './landmarks/kit.js';

const rect = (x0, z0, x1, z1) => [x0, z0, x1, z0, x1, z1, x0, z1];
const POOL = { x0: 1760, x1: 1808, z0: -380, z1: -352 }, DECK = { x0: 1752, x1: 1815, z0: -383, z1: -343 };
const TERRACE = { x0: 1586, x1: 1620, z0: -652, z1: -600 };
const PLAZA = { x0: 1600, x1: 1720, z0: -594, z1: -576 }; // between Malone (north) and Foley (south)

export function prepareCore(data) {
  const byId = Object.fromEntries(data.buildings.map(b => [b.id, b]));
  const hall = (id, name, x0, z0, x1, z1, cx0, cz0, cx1, cz1, h) => {
    const b = byId[id]; if (!b) return;
    b.name = name; b.h = h; b.rings = [rect(x0, z0, x1, z1), rect(cx0, cz0, cx1, cz1)]; // courtyard as an inner ring
    data.areas.push({ k: 'grass', rings: [rect(cx0 + 0.5, cz0 + 0.5, cx1 - 0.5, cz1 - 0.5)] });
  };
  hall('w420829713', 'Huesman Hall', 1742, -663, 1815, -598, 1756, -650, 1800, -612, 17);
  hall('w1377073412', 'Sullivan Hall', 1743, -576, 1815, -516, 1758, -562, 1800, -530, 17);
  if (byId.w420831181) { byId.w420831181.name = 'Academic Resource Center'; byId.w420831181.roof = 'hipped'; }
  data.areas.push(
    { k: 'paving', name: 'Regents Terrace', rings: [rect(TERRACE.x0, TERRACE.z0, TERRACE.x1, TERRACE.z1)] },
    { k: 'paving', rings: [rect(PLAZA.x0, PLAZA.z0, PLAZA.x1, PLAZA.z1)] },
    { k: 'paving', name: 'LMU Pool', rings: [rect(DECK.x0, DECK.z0, DECK.x1, DECK.z1)] },
    { k: 'paving', name: 'East Campus Parking', rings: [rect(1864, -582, 1876, -440)] },
    { k: 'paving', name: 'Engineering Lot', rings: [rect(1813, -454, 1872, -404)] },
  );
}

export function buildCore(heightAt, material) {
  const k = kit(), { box, add } = k, g = new THREE.Group();
  const hy = (x, z) => heightAt(x, z);
  const top = (x0, x1, z0, z1) => { let m = -1e9; for (let x = x0; x <= x1; x += 2) for (let z = z0; z <= z1; z += 2) m = Math.max(m, hy(x, z)); return m; };
  const tiles = (x0, x1, z0, z1, col, s = 3) => { for (let x = x0; x < x1 - 0.01; x += s) for (let z = z0; z < z1 - 0.01; z += s) { const w = Math.min(s, x1 - x), d = Math.min(s, z1 - z), y = hy(x + w / 2, z + d / 2); box(x + w / 2, z + d / 2, w + 0.02, d + 0.02, y - 0.6, y + 0.06, col); } };
  const C = { stone: '#e6d9bf', cap: '#f2e8d4', rail: '#2d3331', water: '#3d8fb5', deep: '#2b6f95', lane: '#e9e4d6',
    court: '#3a6ea5', courtOut: '#4f8a5e', line: '#f4f1e8', fence: '#2c3a33', umb: ['#a3263b', '#2f3d5c', '#e8dcc0'], wood: '#8a6a4a' };

  // --- Regents Terrace: a raised paved terrace with a stone balustrade, steps at the middle of its west edge and to
  // Malone's west entrance, café tables under umbrellas and lamps on the corners
  { const T = TERRACE, y = Math.max(hy(T.x0, T.z0), hy(T.x1, T.z1), hy((T.x0 + T.x1) / 2, (T.z0 + T.z1) / 2)) + 0.25;
    for (let x = T.x0; x < T.x1; x += 2) for (let z = T.z0; z < T.z1; z += 2) box(x + 1, z + 1, 1.96, 1.96, hy(x + 1, z + 1) - 0.6, hy(x + 1, z + 1) + 0.08, (x + z) % 4 ? '#d9c8a6' : '#cfbd99');
    const bal = (x0, z0, x1, z1, gap) => { // balustrade along an edge, with a gap for steps at its middle
      const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(z1 - z0, x1 - x0);
      for (const [t0, t1] of gap ? [[0, L / 2 - gap / 2], [L / 2 + gap / 2, L]] : [[0, L]]) {
        const m = (t0 + t1) / 2, cx = x0 + Math.cos(a) * m, cz = z0 + Math.sin(a) * m;
        for (let t = t0; t < t1 - 0.01; t += 3) { const e = Math.min(t + 3, t1), px = x0 + Math.cos(a) * (t + e) / 2, pz = z0 + Math.sin(a) * (t + e) / 2, py = hy(px, pz) + 0.08;
          box(px, pz, e - t, 0.35, py - 0.4, py + 0.15, C.stone, a); box(px, pz, e - t + 0.02, 0.4, py + 0.85, py + 1.0, C.cap, a); }
        for (let t = t0 + 0.3; t < t1; t += 0.45) { const px = x0 + Math.cos(a) * t, pz = z0 + Math.sin(a) * t, py = hy(px, pz) + 0.08; box(px, pz, 0.16, 0.16, py + 0.15, py + 0.85, C.stone); }
      }
    };
    bal(T.x0, T.z0, T.x1, T.z0); bal(T.x0, T.z1, T.x1, T.z1); bal(T.x0, T.z0, T.x0, T.z1, 6); bal(T.x1, T.z0, T.x1, T.z0 + 20);
    for (let i = 0; i < 6; i++) { const x = 1592 + (i % 3) * 10, z = -640 + Math.floor(i / 3) * 18, y = hy(x, z) + 0.08; // tables
      add(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 10).translate(x, y + 0.75, z), '#f1ece2');
      add(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 5).translate(x, y + 1.2, z), '#ddd');
      add(new THREE.ConeGeometry(1.5, 0.55, 8).translate(x, y + 2.55, z), C.umb[i % 3]);
      for (let j = 0; j < 4; j++) box(x + Math.cos(j * 1.57) * 0.9, z + Math.sin(j * 1.57) * 0.9, 0.42, 0.42, y + 0.4, y + 0.46, '#2d3331'); }
    for (const [x, z] of [[T.x0, T.z0], [T.x0, T.z1], [T.x1, T.z0], [T.x1, T.z1]]) { const y = hy(x, z) + 0.08;
      box(x, z, 0.5, 0.5, y, y + 1.1, C.stone); add(new THREE.CylinderGeometry(0.06, 0.08, 2.6, 6).translate(x, y + 2.4, z), '#22282a');
      add(new THREE.SphereGeometry(0.28, 8, 6).translate(x, y + 3.8, z), '#fff2cc'); }
    // a sign at the steps
    box(T.x0 - 3.4, (T.z0 + T.z1) / 2 + 4.2, 1.6, 0.2, hy(T.x0 - 3.4, T.z1) , hy(T.x0 - 3.4, T.z1) + 0.9, '#2f3d5c');
    g.userData.terrace = { y, ...T };
  }

  // --- the Malone-Foley plaza: the Foley fountain (an octagonal basin with a bowl and jet), the Lair's patio
  { const fx = 1626, fz = -585, fy = hy(fx, fz);
    const oct = r => Array.from({ length: 8 }, (_, i) => [fx + r * Math.cos(i * Math.PI / 4 + Math.PI / 8), fz + r * Math.sin(i * Math.PI / 4 + Math.PI / 8)]);
    k.prism(oct(4.2), fy - 0.3, fy + 0.55, C.stone); k.prism(oct(4.6), fy - 0.3, fy + 0.1, '#cdbf9f');
    add(new THREE.CylinderGeometry(3.7, 3.7, 0.05, 16).translate(fx, fy + 0.5, fz), C.water);
    add(new THREE.CylinderGeometry(0.45, 0.6, 1.6, 10).translate(fx, fy + 1.2, fz), C.stone);
    add(new THREE.CylinderGeometry(1.6, 0.5, 0.45, 14).translate(fx, fy + 2.15, fz), C.stone);
    add(new THREE.CylinderGeometry(1.45, 1.45, 0.05, 14).translate(fx, fy + 2.36, fz), C.water);
    const spray = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.8, 8, 1, true).translate(fx, fy + 3.2, fz), new THREE.MeshBasicMaterial({ color: '#dff3ff', transparent: true, opacity: 0.55, depthWrite: false }));
    const fall = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.8, 1.8, 16, 1, true).translate(fx, fy + 1.45, fz), new THREE.MeshBasicMaterial({ color: '#dff3ff', transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }));
    g.add(spray, fall);
    for (const a of [0.4, 2.0, 3.6, 5.2]) { const bx = fx + Math.cos(a) * 7, bz = fz + Math.sin(a) * 7, by = hy(bx, bz); // benches round it
      box(bx, bz, 2, 0.5, by + 0.4, by + 0.48, C.wood, a + Math.PI / 2); box(bx, bz, 1.8, 0.4, by, by + 0.4, '#bfb39a', a + Math.PI / 2); }

    // the Lair: Malone's south face (z = -595) gets a dark-framed glass front, a canopy and a lettered sign; tables out front
    const ly = hy(1672, -593);
    box(1672, -595.4, 26, 0.3, ly, ly + 3.4, '#3e5560'); for (let x = 1660; x <= 1684; x += 3) box(x, -595.6, 0.15, 0.2, ly, ly + 3.4, '#22282a');
    box(1672, -593.5, 28, 3.6, ly + 3.5, ly + 3.75, '#2f3d5c'); for (const x of [1659, 1685]) box(x, -591.9, 0.2, 0.2, ly, ly + 3.5, '#22282a');
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.1), new THREE.MeshBasicMaterial({ map: lairTexture(), toneMapped: false, fog: true }));
    sign.position.set(1672, ly + 4.45, -595.3); g.add(sign); box(1672, -595.45, 9.4, 0.1, ly + 3.8, ly + 5.1, '#22282a');
    for (let i = 0; i < 10; i++) { const x = 1652 + (i % 5) * 9 + (i > 4 ? 4 : 0), z = i > 4 ? -580.5 : -588.5, y = hy(x, z);
      add(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 10).translate(x, y + 0.75, z), '#2d3331');
      add(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 5).translate(x, y + 1.2, z), '#ccc');
      add(new THREE.ConeGeometry(1.4, 0.5, 8).translate(x, y + 2.5, z), i % 2 ? '#2f3d5c' : '#a3263b');
      for (let j = 0; j < 3; j++) box(x + Math.cos(j * 2.1) * 0.9, z + Math.sin(j * 2.1) * 0.9, 0.42, 0.42, y + 0.4, y + 0.46, '#8a8f93'); }
    // Foley Annex (x 1698-1720): a low awning on its west face and a planter strip
    const ay = hy(1696, -550); box(1696.5, -550, 2.2, 40, ay + 2.8, ay + 3.0, '#a3263b');
    for (let z = -569; z <= -531; z += 6) box(1695.5, z, 0.14, 0.14, ay, ay + 2.8, '#22282a');
    box(1694.5, -550, 0.8, 44, ay, ay + 0.45, '#cdbf9f');
    for (let z = -571; z <= -529; z += 2.5) add(new THREE.IcosahedronGeometry(0.45, 0).scale(1, 0.7, 1).translate(1694.5, ay + 0.65, z), z % 5 ? '#5f7440' : '#6f7f45');
  }

  // --- the pool: deck, water with lane lines, starting blocks, a fence and loungers
  { const P = POOL, D = DECK, y = top(P.x0 - 2, P.x1 + 2, P.z0 - 2, P.z1 + 2) + 0.1;
    tiles(D.x0, D.x1, D.z0, D.z1, '#e7cfb5');
    box((P.x0 + P.x1) / 2, (P.z0 + P.z1) / 2, P.x1 - P.x0 + 1.6, P.z1 - P.z0 + 1.6, y - 1.5, y + 0.05, '#f4efe4');
    box((P.x0 + P.x1) / 2, (P.z0 + P.z1) / 2, P.x1 - P.x0, P.z1 - P.z0, y - 0.1, y + 0.07, C.water);
    const lanes = 10, w = (P.z1 - P.z0) / lanes;
    for (let i = 1; i < lanes; i++) box((P.x0 + P.x1) / 2, P.z0 + i * w, P.x1 - P.x0 - 1, 0.12, y + 0.07, y + 0.1, i % 2 ? '#d8352c' : C.lane);
    for (let i = 0; i < lanes; i++) box((P.x0 + P.x1) / 2, P.z0 + (i + 0.5) * w, P.x1 - P.x0 - 4, 0.25, y + 0.071, y + 0.08, C.deep);
    for (let i = 0; i < lanes; i++) for (const x of [P.x0 - 0.5, P.x1 + 0.5]) box(x, P.z0 + (i + 0.5) * w, 0.6, 0.5, y, y + 0.7, '#f4efe4');
    for (let i = 0; i < 8; i++) { const x = D.x0 + 6 + i * 6.5, z = D.z1 - 2, y = hy(x, z) + 0.06; box(x, z, 0.7, 1.9, y + 0.3, y + 0.38, '#f4efe4'); box(x, z - 0.75, 0.7, 0.4, y + 0.38, y + 0.8, '#f4efe4'); }
    for (const [x0, z0, x1, z1] of [[D.x0, D.z0, D.x1, D.z0], [D.x0, D.z1, D.x1, D.z1], [D.x0, D.z0, D.x0, D.z1], [D.x1, D.z0, D.x1, D.z1]]) fence(k, x0, z0, x1, z1, hy((x0 + x1) / 2, (z0 + z1) / 2), 2.4, C.fence);
    g.userData.pool = { y };
  }

  // --- the tennis courts (the six court strips in the map at z -334..-310): blue courts on green, nets, lines,
  // windscreen fencing and light poles
  { const xs = [1754, 1772, 1791, 1809, 1828, 1848], y = hy(1806, -322) + 0.06;
    tiles(1748, 1864, -340, -304, C.courtOut, 4);
    for (const x0 of xs) { const cx = x0 + 5.5, cz = -322, y = top(x0 - 1, x0 + 12, -335, -309) + 0.1;
      box(cx, cz, 13, 27, y - 1.2, y, C.courtOut);
      box(cx, cz, 10.97, 23.77, y, y + 0.02, C.court);
      const L = (x, z, w, d) => box(x, z, w, d, y + 0.02, y + 0.035, C.line);
      L(cx, cz - 11.86, 10.97, 0.08); L(cx, cz + 11.86, 10.97, 0.08); L(cx - 5.45, cz, 0.08, 23.77); L(cx + 5.45, cz, 0.08, 23.77);
      L(cx - 4.11, cz, 0.08, 23.77); L(cx + 4.11, cz, 0.08, 23.77); L(cx, cz - 6.4, 8.23, 0.08); L(cx, cz + 6.4, 8.23, 0.08); L(cx, cz, 0.08, 12.8);
      box(cx, cz, 12.8, 0.04, y + 0.02, y + 0.95, '#1d1f22'); box(cx, cz, 12.8, 0.08, y + 0.9, y + 0.97, '#f4f1e8');
      for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.05, 0.05, 1.07, 6).translate(cx + s * 6.4, y + 0.53, cz), '#1d1f22'); }
    fence(k, 1748, -340, 1864, -340, y, 3.6, C.fence, '#1f4a36'); fence(k, 1748, -304, 1864, -304, y, 3.6, C.fence, '#1f4a36');
    fence(k, 1748, -340, 1748, -304, y, 3.6, C.fence, '#1f4a36'); fence(k, 1864, -340, 1864, -304, y, 3.6, C.fence, '#1f4a36');
    for (const x of [1750, 1788, 1826, 1862]) for (const z of [-342, -302]) {
      add(new THREE.CylinderGeometry(0.15, 0.2, 11, 6).translate(x, y + 5.5, z), '#8f969b'); box(x, z, 1.8, 0.4, y + 10.6, y + 11.4, '#e8ecee'); }
    // a scoreboard-style sign at the west end
    box(1746, -322, 0.3, 6, y, y + 2.4, '#2f3d5c');
  }

  g.add(k.mesh(material, 0));
  return g;
}

// a chain-link fence (posts, top rail, a translucent mesh panel), optional dark windscreen on its lower part
function fence(k, x0, z0, x1, z1, y, h, col, screen) {
  const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(z1 - z0, x1 - x0), n = Math.max(1, Math.round(L / 3));
  for (let i = 0; i <= n; i++) k.add(new THREE.CylinderGeometry(0.04, 0.04, h, 5).translate(x0 + (x1 - x0) * i / n, y + h / 2, z0 + (z1 - z0) * i / n), col);
  k.box((x0 + x1) / 2, (z0 + z1) / 2, L, 0.06, y + h - 0.06, y + h, col, a);
  k.box((x0 + x1) / 2, (z0 + z1) / 2, L, 0.06, y + 1.0, y + 1.06, col, a);
  if (screen) k.box((x0 + x1) / 2, (z0 + z1) / 2, L, 0.02, y, y + Math.min(h, 2.2), screen, a);
}

function lairTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#20262a'; g.fillRect(0, 0, 1024, 128);
  g.fillStyle = '#f2e6cc'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '700 70px Georgia, serif'; g.fillText('THE LAIR', 512, 52);
  g.font = '500 28px Helvetica, Arial, sans-serif'; g.fillText('MALONE STUDENT CENTER', 512, 104);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
