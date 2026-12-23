// University Hall: the long grey stone office building along LMU Drive, at the campus's front door. Built from
// street photos (reference only, proportions approximate):
// - four storeys of pale grey stone in a regular grid: square pilasters, deep spandrels and recessed ribbon windows,
//   a plain cornice, and a roof covered in solar panels;
// - the main entrance at the north end of the west front: a paved plaza with three flagpoles, a round raised planter,
//   a granite "University Hall" sign in a flower bed, bollards, golf carts, and a hedge-covered slope with stairs;
//   through the glass front into a double-height lobby you can walk around in;
// - the garage: two ramps from LMU Drive between concrete walls with railings, in under the lawn to a parking level.
//
// Two landmarks share this file: the building itself (OSM w364867684) and its grounds (the plaza and the ramps, a
// synthetic record, GROUNDS, added to the data by main.js). Both cut the terrain away (terrain.js holes, player.js
// `cut`) so their floors sit level whatever the slope.
import * as THREE from 'three';
import { kit } from './kit.js';

// the building's frame: P0 is the north-west corner; U runs south along the west front, V east into the building
const P0 = [1087.9, -310.3], P1 = [1152.3, -278.1], P3 = [969.8, -77.2];
const BL = Math.hypot(P3[0] - P0[0], P3[1] - P0[1]), BW = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]);
const U = [(P3[0] - P0[0]) / BL, (P3[1] - P0[1]) / BL], V = [(P1[0] - P0[0]) / BW, (P1[1] - P0[1]) / BW];
const AU = Math.atan2(U[1], U[0]);
export const at = (a, b) => [P0[0] + U[0] * a + V[0] * b, P0[1] + U[1] * a + V[1] * b];
const rect = (a0, a1, b0, b1) => [at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)];

// the layout, in frame metres (a along U from the north end, b along V from the west front; negative b is outside)
const LOBBY = { a0: 26, a1: 56, b1: 20, doors: [38, 44], ch: 5.6 };
// behind the lobby, a corridor leads to the north atrium: a four-storey court under the glass roof, with balconies on
// every upper floor (the second-floor one you can walk round, up the stair), a café, planters and seating
const COR = { a0: 38, a1: 50, b0: LOBBY.b1, b1: 26 };
const ATR = { a0: 34.2, a1: 61.8, b0: 26.2, b1: 53.8, bal: 3 };
const PLAZA = [at(12, -36), at(60, -36), at(60, 0), at(22, 0), at(22, -30), at(12, -30)];
// the garage under the south half, and its two ways in from LMU Drive (satellite, Street View): wide concrete ramps between
// retaining walls that run in under the lawn. Each ramp goes from p to q (its mouth and its portal), w wide.
const GAR = { a0: 104, a1: BL - 0.4, b0: 0.4, b1: 66, y: 1.6, top: 4.2 };
const RAMPS = [
  { p: [121.25, -32], q: [121.25, -9], w: 16, tunnel: [[113.25, -9], [129.25, -9], [129.25, 0.4], [113.25, 0.4]] },
  { p: [263.7, -58.8], q: [276, -34], w: 8.6, tunnel: [[272.15, -32.1], [279.85, -35.9], [289, -14], [289, 10], [BL - 0.4, 10], [BL - 0.4, 1.4], [273, 1.4]] },
].map(r => { const L = Math.hypot(r.q[0] - r.p[0], r.q[1] - r.p[1]), d = [(r.q[0] - r.p[0]) / L, (r.q[1] - r.p[1]) / L], n = [d[1], -d[0]];
  const to = (t, s) => [r.p[0] + d[0] * t + n[0] * s, r.p[1] + d[1] * t + n[1] * s]; // along the ramp, and across it
  return { ...r, L, to, ang: Math.atan2(U[1] * d[0] + V[1] * d[1], U[0] * d[0] + V[0] * d[1]), ring: [to(0, -r.w / 2), to(L, -r.w / 2), to(L, r.w / 2), to(0, r.w / 2)].map(p => at(...p)), under: r.tunnel.map(p => at(...p)) }; });
export const UH_HOLES = [ // where the terrain is cut away: the plaza (with the lobby behind it) and the ramp
  [at(12, -36), at(60, -36), at(60, LOBBY.b1), at(62.5, LOBBY.b1), at(62.5, 54.5), at(33.5, 54.5), at(33.5, LOBBY.b1), at(22, LOBBY.b1), at(22, -30), at(12, -30)],
  // both ramps in one hole: the ring runs out to the second ramp and back along the same line
  [...RAMPS[0].ring, RAMPS[0].ring[0], ...RAMPS[1].ring, RAMPS[1].ring[0]],
];
export const GROUNDS = { id: 'x_uh_grounds', name: 'University Hall Plaza', h: 1, rings: [PLAZA.flat(), ...RAMPS.flatMap(r => [r.ring.flat(), r.under.flat()])], noMap: true };
// painted ground for the data (main.js): the front lawn, the ramp's driveway and the sidewalk along the front
export const UH_AREAS = [
  { k: 'paving', rings: [rect(113, 129.5, -47, -31.5).flat()] },
  { k: 'paving', rings: [[at(257.5, -63), at(266, -67), at(268, -60), at(260, -56)].flat()] },
];

// the map draws both driveways as paths that go on under the building; keep the part outside
export function trimGaragePaths(data) {
  const near = (p, x, z) => Math.abs(p[0] - x) < 3 && Math.abs(p[1] - z) < 3;
  data.paths = data.paths.filter(p => !(near(p.p, 1020, -208) && near(p.p.slice(-2), 1029, -204)) && !(near(p.p, 932, -79) && near(p.p.slice(-2), 947, -66)));
}

const C = { stone: '#c4c1ba', stone2: '#b5b2ab', dark: '#3e4a57', frame: '#6b6f73', roof: '#a9a69f', solar: '#2c3d63', floor: '#e6e0d3',
  ceil: '#f1ede4', wall: '#ddd6c8', wood: '#8a6446', steel: '#9aa0a6', concrete: '#c8c2b6', hedge: '#4f6e37', hedge2: '#5c7c40',
  soil: '#5a4636', flowers: ['#7b3f8f', '#9a4fa8', '#d3445a', '#e7a03a'], granite: '#8d8a86', rail: '#55595e', black: '#141618' };

const span = (heightAt, p, q, f = Math.min) => { let v = f === Math.min ? 1e9 : -1e9; for (let i = 0; i <= 12; i++) v = f(v, heightAt(p[0] + (q[0] - p[0]) * i / 12, p[1] + (q[1] - p[1]) * i / 12)); return v; };

function textPlane(lines, w, h, bg, fg, font = 'Georgia, serif') {
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w);
  const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach(([t, size], i) => { g.font = `600 ${size}px ${font}`; const mw = g.measureText(t).width; if (mw > c.width * 0.92) g.font = `600 ${Math.floor(size * c.width * 0.92 / mw)}px ${font}`; g.fillText(t, c.width / 2, c.height * (i + 1) / (lines.length + 1)); }); // shrunk to fit
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, fog: true }));
}

// a campus golf cart: white body, black roof on posts, seats, wheels (exported for the entrance drive)
export function golfCart(k, x, y, z, a) {
  const part = (w, h, d, dx, dy, dz, col) => k.add(new THREE.BoxGeometry(w, h, d).translate(dx, dy, dz).rotateY(-a).translate(x, y, z), col);
  part(1.2, 0.5, 2.4, 0, 0.55, 0, '#eeeeea'); part(1.1, 0.12, 2.5, 0, 2.0, -0.1, '#222'); part(1.1, 0.45, 0.6, 0, 1.0, 0.2, '#7a1f2b');
  part(1.15, 0.5, 0.1, 0, 1.15, 0.5, '#7a1f2b'); part(1.0, 0.3, 0.8, 0, 0.95, 1.0, '#d9d9d4');
  for (const sx of [-0.52, 0.52]) for (const sz of [-1.05, 1.0]) { part(0.06, 1.2, 0.06, sx, 1.4, sz * 0.9, '#333'); k.add(new THREE.CylinderGeometry(0.24, 0.24, 0.18, 10).rotateZ(Math.PI / 2).translate(sx, 0.24, sz).rotateY(-a).translate(x, y, z), '#1c1c1c'); }
}

export default function universityHall({ building, material, heightAt }) {
  const k = kit(), { box, add } = k;
  const fbox = (a, b, la, lb, y0, y1, col) => box(...at(a, b), la, lb, y0, y1, col, AU);
  const G = heightAt(...at(45, -34)) + 0.15, FL = 4.4, NF = 4, RT = G + NF * FL + 0.7, CH = LOBBY.ch;
  const walls = [], floors = [];
  const solid = (ring, base, top) => walls.push({ ring, base, top });
  let yb = 1e9; for (const [a, b] of [[0, 0], [BL, 0], [0, BW], [BL, BW]]) yb = Math.min(yb, heightAt(...at(a, b)));
  yb = Math.min(yb, G) - 1.5;

  // the four fronts: walls with pilasters, ribbon windows, spandrels, a cornice; windows only above the ground
  const faces = [
    { o: [0, 0], d: [1, 0], n: [0, -1], L: BL, west: true },
    { o: [0, BW], d: [1, 0], n: [0, 1], L: BL },
    { o: [0, 0], d: [0, 1], n: [-1, 0], L: BW },
    { o: [BL, 0], d: [0, 1], n: [1, 0], L: BW },
  ];
  for (const f of faces) {
    const P = (s, t) => [f.o[0] + f.d[0] * s + f.n[0] * t, f.o[1] + f.d[1] * s + f.n[1] * t]; // frame coordinates
    const piece = (s0, s1, t0, t1, y0, y1, col) => { const a = P((s0 + s1) / 2, (t0 + t1) / 2); const along = f.d[0] ? [s1 - s0, t1 - t0] : [t1 - t0, s1 - s0]; fbox(a[0], a[1], Math.abs(along[0]), Math.abs(along[1]), y0, y1, col); };
    const inLobby = s => f.west && s > LOBBY.a0 && s < LOBBY.a1;
    // the wall itself (the lobby opening in the west front)
    if (f.west) {
      piece(0, LOBBY.a0, 0, -0.5, yb, RT, C.stone); piece(LOBBY.a1, f.L, 0, -0.5, yb, RT, C.stone);
      piece(LOBBY.a0, LOBBY.a1, 0, -0.01, yb, G - 0.3, C.stone); piece(LOBBY.a0, LOBBY.a1, 0, -0.01, G + CH, RT, C.stone);
    } else piece(0, f.L, 0, -0.5, yb, RT, C.stone);
    // bays
    const nb = Math.round(f.L / 8.7), bw = f.L / nb;
    for (let i = 0; i <= nb; i++) {
      const s = i * bw, pa = P(s, -0.4);
      piece(Math.max(0, s - 0.55), Math.min(f.L, s + 0.55), 0, 0.5, Math.max(yb, heightAt(...at(...pa)) - 0.5), RT - 0.1, C.stone2); // pilaster
      if (i === nb) break;
      const c = s + bw / 2, ground = heightAt(...at(...P(c, -1)));
      for (let fl = 0; fl < NF; fl++) {
        const y0 = G + fl * FL + 1.0, y1 = y0 + 2.5;
        if (y0 < ground + 0.3 || (fl === 0 && inLobby(c))) continue;
        piece(s + 0.55, s + bw - 0.55, 0, 0.04, y0, y1, C.dark);                                    // glass
        for (const m of [0.33, 0.66]) piece(s + bw * m - 0.06, s + bw * m + 0.06, 0, 0.1, y0, y1, C.frame); // mullions
      }
    }
    for (let fl = 1; fl <= NF; fl++) { const y = G + fl * FL - 0.2; piece(0, f.L, 0, 0.32, y - 0.7, y, C.stone2); }  // spandrel ledges
    piece(0, f.L, 0, 0.6, RT - 0.6, RT, C.stone2); // cornice
  }
  // roof: membrane, solar arrays in rows, a few mechanical units
  { const A = ATR; fbox(A.a0 / 2, BW / 2, A.a0, BW, RT - 0.4, RT - 0.1, C.roof); fbox((A.a1 + BL) / 2, BW / 2, BL - A.a1, BW, RT - 0.4, RT - 0.1, C.roof);
    fbox((A.a0 + A.a1) / 2, A.b0 / 2, A.a1 - A.a0, A.b0, RT - 0.4, RT - 0.1, C.roof); fbox((A.a0 + A.a1) / 2, (A.b1 + BW) / 2, A.a1 - A.a0, BW - A.b1, RT - 0.4, RT - 0.1, C.roof); }
  for (let a = 10; a < BL - 10; a += 6.2) {
    if (Math.abs(a - BL / 2) < 5) continue;
    for (const [b0, b1] of [[4, 23], [57, 68]]) fbox(a, (b0 + b1) / 2, 4.2, b1 - b0, RT, RT + 0.6, C.solar);
  }
  // down the middle, the glass roofs of the atriums: white-framed squares with solar louvres and strips of clear glass
  for (let a = BL - 15; a > 20; a -= 33) { if (Math.abs(a - 48) < 1) continue; fbox(a, 40, 27.6, 27.6, RT - 0.1, RT + 0.9, '#efede6'); fbox(a, 40, 26.6, 26.6, RT + 0.9, RT + 1, '#a9c6d6');
    for (let i = 0; i < 8; i++) fbox(a, 28.6 + i * 3.26, 26, 2.1, RT + 1, RT + 1.3, C.solar); for (const d of [-13.6, 0, 13.6]) fbox(a + d, 40, 0.3, 27, RT + 1, RT + 1.5, '#f6f4ee'); }
  for (const [a, b] of [[BL / 2, 18], [BL / 2, 50], [30, 36], [230, 36]]) fbox(a, b, 3.5, 5, RT - 0.1, RT + 2.1, '#d0ccc4');

  // the lobby: stone floor, ceiling with light panels, walls, lifts, reception desk, columns, benches, wordmark
  const L = LOBBY, la = (L.a0 + L.a1) / 2;
  fbox(la, L.b1 / 2, L.a1 - L.a0, L.b1, G - 0.4, G, C.floor);
  for (let a = L.a0 + 1.5; a < L.a1; a += 3) fbox(a, L.b1 / 2, 0.06, L.b1, G, G + 0.005, '#d6cfc0');
  floors.push({ ring: rect(L.a0, L.a1, -0.5, L.b1), y: G });
  fbox(la, L.b1 / 2, L.a1 - L.a0, L.b1, G + CH, G + CH + 0.3, C.ceil);
  for (let a = L.a0 + 4; a < L.a1 - 2; a += 6) for (const b of [5, 12]) fbox(a, b, 2.4, 0.6, G + CH - 0.05, G + CH, '#fff6d8');
  fbox((L.a0 + COR.a0) / 2, L.b1 + 0.2, COR.a0 - L.a0, 0.4, G, G + CH, C.wall); fbox((COR.a1 + L.a1) / 2, L.b1 + 0.2, L.a1 - COR.a1, 0.4, G, G + CH, C.wall);
  fbox((COR.a0 + COR.a1) / 2, L.b1 + 0.2, COR.a1 - COR.a0, 0.4, G + 3.6, G + CH, C.wall);
  fbox(L.a0 + 0.2, L.b1 / 2, 0.4, L.b1, G, G + CH, C.wall); fbox(L.a1 - 0.2, L.b1 / 2, 0.4, L.b1, G, G + CH, C.wall);
  for (const a of [L.a0 + 5, L.a0 + 8.5]) { fbox(a, L.b1 - 0.05, 2.6, 0.12, G, G + 2.8, C.steel); fbox(a, L.b1 - 0.1, 0.04, 0.12, G, G + 2.8, '#6d7378'); }
  // reception, off to the north side so the way from the doors to the corridor stays clear
  { const ra = L.a0 + 5.5, rb = 12; fbox(ra, rb, 5, 1.2, G, G + 1.1, C.wood); fbox(ra, rb, 5.3, 1.4, G + 1.1, G + 1.16, '#efe9dd');
    for (const d of [-1.2, 1.2]) fbox(ra + d, rb + 0.15, 0.5, 0.05, G + 1.16, G + 1.5, '#222');
    solid(rect(ra - 2.6, ra + 2.6, rb - 0.7, rb + 0.7), G - 1, G + 1.2); }
  for (const a of [L.a0 + 7, L.a1 - 7]) {
    add(new THREE.CylinderGeometry(0.45, 0.45, CH, 16).translate(...[at(a, 7)].map(([x, z]) => [x, G + CH / 2, z])[0]), C.stone);
    const [x, z] = at(a, 7); solid([[x - 0.5, z - 0.5], [x + 0.5, z - 0.5], [x + 0.5, z + 0.5], [x - 0.5, z + 0.5]], G - 1, G + CH);
  }
  for (const a of [L.a0 + 3, L.a1 - 3]) { fbox(a, 4, 2.4, 0.6, G, G + 0.45, C.wood); fbox(a, 2.4, 1.2, 1.2, G, G + 0.6, '#7a6a58'); add(new THREE.IcosahedronGeometry(0.7, 1).translate(...[at(a, 2.4)].map(([x, z]) => [x, G + 1.2, z])[0]), '#4f7a3e'); }
  for (let a = L.a0 + 4; a < L.a1 - 2; a += 6) { const [x, z] = at(a, 10); add(new THREE.CylinderGeometry(0.02, 0.02, 1.4, 4).translate(x, G + CH - 0.7, z), '#333'); add(new THREE.CylinderGeometry(0.35, 0.25, 0.3, 12).translate(x, G + CH - 1.5, z), '#f4e6c0'); }
  // storefront: mullions and a transom; the glass is a separate see-through mesh; the doors stand open
  for (let a = L.a0; a <= L.a1 + 0.01; a += 2.5) fbox(a, -0.05, 0.14, 0.2, G, G + CH, C.frame);
  fbox(la, -0.05, L.a1 - L.a0, 0.22, G + 3.2, G + 3.35, C.frame);
  fbox((L.doors[0] + L.doors[1]) / 2, -2.2, L.doors[1] - L.doors[0] + 8, 4.4, G + CH - 0.1, G + CH + 0.35, C.stone2); // canopy
  const glass = new THREE.Group();
  const gm = new THREE.MeshBasicMaterial({ color: '#a9c0cf', transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide, fog: true });
  for (const [a0, a1] of [[L.a0, L.doors[0]], [L.doors[1], L.a1]]) {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(a1 - a0, CH), gm), [x, z] = at((a0 + a1) / 2, -0.05);
    g.position.set(x, G + CH / 2, z); g.rotation.y = -AU; glass.add(g);
    solid(rect(a0, a1, -0.25, 0.15), G - 1, G + CH);
  }
  const mark = textPlane([['LOYOLA MARYMOUNT UNIVERSITY', 70], ['University Hall', 96]], 5.4, 1.4, '#2b3a55', '#f3ead9');
  { const [x, z] = at(L.a1 - 3, L.b1 - 0.02); mark.position.set(x, G + 3.6, z); mark.rotation.y = Math.atan2(-V[0], -V[1]); }

  // collision: the rest of the building is solid; above the lobby too; the lobby is open
  const A = ATR;
  for (const r of [[0, L.a0, 0, BW], [A.a1, BL, 0, BW], [L.a1, A.a1, 0, A.b0], [L.a0, COR.a0, L.b1, A.b0], [COR.a1, L.a1, L.b1, A.b0], [L.a0, A.a0, A.b0, BW], [A.a0, A.a1, A.b1, BW]]) solid(rect(...r), yb, RT);
  solid(rect(L.a0, L.a1, 0, L.b1), G + CH - 0.2, RT); solid(rect(COR.a0, COR.a1, COR.b0, COR.b1), G + 3.4, RT);
  atrium({ k, fbox, add, solid, floors, G, FL, NF, RT, glassGroup: null });
  // the parking level under the south half: walls, columns, lights, stalls and parked cars; open to the two ramps
  { const { a0, a1, b0, b1, y, top } = GAR, ring = rect(a0, a1, b0, b1), [m, e] = RAMPS;
    k.prism(ring, y - 0.4, y, '#8a857e'); k.prism(ring, top, top + 0.2, '#a49d92'); floors.push({ ring, y }); solid(ring, top, top + 0.3);
    const wall = (p0, q0, p1, q1) => { const la = Math.max(0.4, p1 - p0), lb = Math.max(0.4, q1 - q0); fbox((p0 + p1) / 2, (q0 + q1) / 2, la, lb, y, top, '#d2cabb'); fbox((p0 + p1) / 2, (q0 + q1) / 2, la + 0.03, lb + 0.03, y + 0.9, y + 1.3, '#3d6fb0'); solid(rect((p0 + p1 - la) / 2, (p0 + p1 + la) / 2, (q0 + q1 - lb) / 2, (q0 + q1 + lb) / 2), y - 1, top); };
    wall(a0, b0, m.tunnel[0][0], b0); wall(m.tunnel[1][0], b0, a1, b0); wall(a0, b1, a1, b1); wall(a0, b0, a0, b1); wall(a1, 10, a1, b1);
    const lane = (a, b) => (a > 112 && a < 130.5 && b < 14) || (a > 244 && b < 14); // turning room inside the two ways in
    for (let a = a0 + 9; a < a1 - 4; a += 10.8) for (const b of [16.5, 33, 49.5]) { fbox(a, b, 0.6, 0.6, y, top, C.concrete); fbox(a, b, 0.64, 0.64, y + 0.9, y + 1.5, '#3d6fb0'); solid(rect(a - 0.3, a + 0.3, b - 0.3, b + 0.3), y - 1, top); }
    for (let a = a0 + 5; a < a1; a += 10.8) for (const b of [9, 25, 41, 57]) fbox(a, b, 1.6, 0.25, top - 0.1, top - 0.02, '#fff2cc');
    let seed = 23; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647, paintCol = ['#e9e7e2', '#2b2f36', '#8d939a', '#3d5a80', '#9a2a2a', '#c9c4b8'];
    for (const b of [3.2, 19.6, 30, 36.2, 46.4, 52.6, 63.2]) for (let a = a0 + 2, i = 0; a < a1 - 2; a += 2.7, i++) { if (lane(a, b) || i % 4 === 3 && b > 15 && b < 60) continue;
      fbox(a - 1.35, b, 0.1, 5, y + 0.005, y + 0.02, '#f1ede4'); if (r() > 0.55) continue; const c = paintCol[Math.floor(r() * 6)];
      fbox(a, b, 1.78, 4.4, y + 0.3, y + 0.92, c); fbox(a, b + 0.15, 1.6, 2.3, y + 0.92, y + 1.44, '#2a3342'); fbox(a, b + 0.15, 1.62, 2.1, y + 1.43, y + 1.49, c); } }

  const g = new THREE.Group();
  g.add(k.mesh(material, 0), glass, mark, ...atriumExtras(G, FL, NF, RT));
  g.userData = { walls, floors, ceiling: RT - 1.2, cut: true, keepClear: [[...at(la, -10), 22]] };
  return g;
}

// --- inside: the corridor behind the lobby and the north atrium (frame metres, see ATR / COR above)
const STAIR = { a0: 42, a1: 51, b0: 48.5, b1: 50.8 }, LAND = { a0: 51, a1: 53 };
function atrium({ k, fbox, add, solid, floors, G, FL, NF, RT }) {
  const A = ATR, B = A.bal, V0 = { a0: A.a0 + B, a1: A.a1 - B, b0: A.b0 + B, b1: A.b1 - B }, am = (A.a0 + A.a1) / 2, bm = (A.b0 + A.b1) / 2;
  const cyl = (a, b, r, y0, y1, col, n = 14) => { const [x, z] = at(a, b); add(new THREE.CylinderGeometry(r, r, y1 - y0, n).translate(x, (y0 + y1) / 2, z), col); };
  // the corridor: stone floor, a lower ceiling with downlights, wood-panelled walls hung with framed photographs
  { const c = COR, cm = (c.a0 + c.a1) / 2, bc = (c.b0 + c.b1) / 2;
    fbox(cm, bc, c.a1 - c.a0, c.b1 - c.b0 + 0.8, G - 0.4, G, C.floor); fbox(cm, bc, c.a1 - c.a0, c.b1 - c.b0, G + 3.4, G + 3.6, C.ceil);
    floors.push({ ring: rect(c.a0, c.a1, c.b0 - 0.3, c.b1 + 0.3), y: G });
    for (const a of [c.a0 + 0.1, c.a1 - 0.1]) { fbox(a, bc, 0.2, c.b1 - c.b0, G, G + 3.4, '#b08a63'); for (const b of [c.b0 + 1.6, c.b0 + 4.2]) fbox(a + (a < cm ? 0.12 : -0.12), b, 0.04, 1.4, G + 1.4, G + 2.4, b < bc ? '#3f5f7a' : '#7a5236'); }
    for (const b of [c.b0 + 1.5, c.b0 + 4.5]) fbox(cm, b, 1.6, 0.4, G + 3.38, G + 3.4, '#fff6d8'); }
  // the atrium floor: pale stone in a big grid
  fbox(am, bm, A.a1 - A.a0, A.b1 - A.b0, G - 0.4, G, C.floor);
  for (let a = A.a0 + 3; a < A.a1; a += 3) fbox(a, bm, 0.05, A.b1 - A.b0, G, G + 0.004, '#d3ccbd');
  for (let b = A.b0 + 3; b < A.b1; b += 3) fbox(am, b, A.a1 - A.a0, 0.05, G, G + 0.004, '#d3ccbd');
  floors.push({ ring: rect(A.a0, A.a1, A.b0, A.b1), y: G });
  // the four inner walls, every floor: office fronts of glass and wood doors; the ground floor fully glazed
  const sides = [ // [along a?, fixed, from, to, inward sign]
    [true, A.b0, A.a0, A.a1, 1], [true, A.b1, A.a0, A.a1, -1], [false, A.a0, A.b0, A.b1, 1], [false, A.a1, A.b0, A.b1, -1]];
  for (const [alongA, fix, s0, s1, sg] of sides) {
    const box2 = (s, t, ls, lt, y0, y1, col) => alongA ? fbox(s, fix + sg * t, ls, lt, y0, y1, col) : fbox(fix + sg * t, s, lt, ls, y0, y1, col);
    if (alongA && fix === A.b0) { box2((s0 + COR.a0) / 2, -0.2, COR.a0 - s0, 0.4, G, RT - 0.4, C.wall); box2((COR.a1 + s1) / 2, -0.2, s1 - COR.a1, 0.4, G, RT - 0.4, C.wall); box2((COR.a0 + COR.a1) / 2, -0.2, COR.a1 - COR.a0, 0.4, G + 3.4, RT - 0.4, C.wall); }
    else box2((s0 + s1) / 2, -0.2, s1 - s0, 0.4, G, RT - 0.4, C.wall);
    for (let f = 0; f < NF; f++) { const y = G + f * FL, n = Math.round((s1 - s0) / 4.6), w = (s1 - s0) / n;
      for (let i = 0; i < n; i++) { const c = s0 + (i + 0.5) * w;
        if (f === 0 && alongA && fix === A.b0 && c > COR.a0 - 1 && c < COR.a1 + 1) continue;          // the corridor opening
        if (f === 0) { box2(c, 0.03, w - 0.3, 0.06, y + 0.1, y + 3.2, '#5d7282'); box2(c - w / 2 + 0.15, 0.08, 0.12, 0.1, y, y + 3.4, C.frame); box2(c, 0.08, w, 0.12, y + 3.2, y + 3.4, C.frame); continue; }
        if (i % 3 === 1) { box2(c, 0.04, 1.1, 0.08, y + 0.45, y + 2.6, '#8a6446'); box2(c + 0.38, 0.1, 0.05, 0.05, y + 1.4, y + 1.5, '#d8d2c4'); }
        else box2(c, 0.03, w - 0.9, 0.06, y + 1.2, y + 2.9, '#55697a');
      }
      if (f > 0) box2((s0 + s1) / 2, 0.05, s1 - s0, 0.1, y + 3.7, y + 3.9, '#cfc8ba'); }
  }
  for (const [c, y] of [[A.a1 - 0.25, 0]]) { for (let f = 0; f < NF; f++) for (const b of [bm - 1.6, bm + 1.6]) fbox(c, b, 0.12, 1.4, G + f * FL + (f ? 0.45 : 0), G + f * FL + (f ? 0.45 : 0) + 2.6, C.steel); }   // lifts on the south wall
  // the balconies: a 3 m deep slab at each upper floor, white fascia, steel handrail; the glass is in atriumExtras
  for (let f = 1; f < NF; f++) { const y = G + f * FL;
    for (const [a0, a1, b0, b1] of [[A.a0, A.a1, A.b0, V0.b0], [A.a0, A.a1, V0.b1, A.b1], [A.a0, V0.a0, V0.b0, V0.b1], [V0.a1, A.a1, V0.b0, V0.b1]]) {
      fbox((a0 + a1) / 2, (b0 + b1) / 2, a1 - a0, b1 - b0, y - 0.45, y, C.ceil); fbox((a0 + a1) / 2, (b0 + b1) / 2, a1 - a0, b1 - b0, y - 0.02, y + 0.005, '#cbb89c'); }
    for (const [a0, a1, b0, b1] of [[V0.a0, V0.a1, V0.b0, V0.b0], [V0.a0, V0.a1, V0.b1, V0.b1], [V0.a0, V0.a0, V0.b0, V0.b1], [V0.a1, V0.a1, V0.b0, V0.b1]]) {
      const la = Math.max(0.15, a1 - a0), lb = Math.max(0.15, b1 - b0);
      fbox((a0 + a1) / 2, (b0 + b1) / 2, la + 0.3, lb + 0.3, y - 0.55, y + 0.12, '#f4f2ec');                  // fascia
      if (f === 1 && b0 === V0.b1 && b1 === V0.b1) { for (const [p, q] of [[V0.a0, LAND.a0], [LAND.a1, V0.a1]]) fbox((p + q) / 2, b0, q - p, 0.08, y + 1.05, y + 1.12, C.steel); }
      else fbox((a0 + a1) / 2, (b0 + b1) / 2, la, lb, y + 1.05, y + 1.12, C.steel); }
    for (let a = A.a0 + 2.5; a < A.a1 - 1; a += 5) for (const b of [A.b0 + 1.5, A.b1 - 1.5]) fbox(a, b, 1.2, 0.4, y - 0.47, y - 0.45, '#fff6d8'); }
  // the second-floor balcony you can walk round: the floor, the railings (solid at that level only), a landing at the stair
  { const y = G + FL, hole = [at(V0.a0, V0.b0), at(V0.a1, V0.b0), at(V0.a1, V0.b1), at(LAND.a1, V0.b1), at(LAND.a1, STAIR.b0), at(LAND.a0, STAIR.b0), at(LAND.a0, V0.b1), at(V0.a0, V0.b1)];
    floors.push({ ring: rect(A.a0, A.a1, A.b0, A.b1), holes: [hole], y });
    fbox((LAND.a0 + LAND.a1) / 2, (STAIR.b0 + V0.b1) / 2, LAND.a1 - LAND.a0, V0.b1 - STAIR.b0, y - 0.45, y, C.ceil); fbox((LAND.a0 + LAND.a1) / 2, (STAIR.b0 + V0.b1) / 2, LAND.a1 - LAND.a0, V0.b1 - STAIR.b0, y - 0.02, y + 0.005, '#cbb89c');
    fbox(LAND.a1, (STAIR.b0 + V0.b1) / 2, 0.08, V0.b1 - STAIR.b0, y + 1.05, y + 1.12, C.steel); fbox((LAND.a0 + LAND.a1) / 2, STAIR.b0, LAND.a1 - LAND.a0, 0.08, y + 1.05, y + 1.12, C.steel);
    const rail = (a0, a1, b0, b1) => solid(rect(a0, a1, b0, b1), y, y + 1.2);
    rail(V0.a0, V0.a1, V0.b0 - 0.1, V0.b0 + 0.1); rail(V0.a0 - 0.1, V0.a0 + 0.1, V0.b0, V0.b1); rail(V0.a1 - 0.1, V0.a1 + 0.1, V0.b0, V0.b1);
    rail(V0.a0, LAND.a0, V0.b1 - 0.1, V0.b1 + 0.1); rail(LAND.a1, V0.a1, V0.b1 - 0.1, V0.b1 + 0.1); rail(LAND.a1 - 0.1, LAND.a1 + 0.1, STAIR.b0, V0.b1); rail(LAND.a0 + 0.3, LAND.a1, STAIR.b0 - 0.1, STAIR.b0 + 0.1); }
  // the stair from the atrium floor up to the second floor: 16 stone treads on a steel stringer, glass sides
  { const S = STAIR, y1 = G + FL, n = 16, bc = (S.b0 + S.b1) / 2;
    for (let i = 0; i < n; i++) { const a = S.a0 + (i + 0.5) * (S.a1 - S.a0) / n, y = G + (i + 1) * FL / n; fbox(a, bc, (S.a1 - S.a0) / n + 0.02, S.b1 - S.b0, y - 0.12, y, '#e1dacb'); fbox(a - (S.a1 - S.a0) / n * 0.45, bc, 0.04, S.b1 - S.b0, y - 0.12 - FL / n, y - 0.12, '#cfc8ba'); }
    for (const b of [S.b0 - 0.05, S.b1 + 0.05]) { for (let i = 0; i < 6; i++) { const t0 = i / 6, t1 = (i + 1) / 6; fbox(S.a0 + (S.a1 - S.a0) * (t0 + t1) / 2, b, (S.a1 - S.a0) / 6 + 0.05, 0.12, G + FL * t0 - 0.6, G + FL * t1, '#7d8489'); fbox(S.a0 + (S.a1 - S.a0) * (t0 + t1) / 2, b, (S.a1 - S.a0) / 6 + 0.05, 0.06, G + FL * t1 + 0.95, G + FL * t1 + 1.02, C.steel); } }
    floors.push({ ring: rect(S.a0, S.a1, S.b0, S.b1), y: G, y1, from: at(S.a0, bc), dir: U.slice(), len: S.a1 - S.a0 });
    solid(rect(S.a0 + 4, S.a1, S.b0, S.b1), G - 1, G + 1.5);                                              // nobody walks under the high end
    solid(rect(S.a0, S.a1, S.b0 - 0.25, S.b0 - 0.05), G + 0.2, y1 + 1.2); solid(rect(S.a0, S.a1, S.b1 + 0.05, S.b1 + 0.25), G + 0.2, y1 + 1.2); }
  // columns at the corners and along the balcony edges, through every floor
  for (const [a, b] of [[V0.a0, V0.b0], [V0.a1, V0.b0], [V0.a0, V0.b1], [V0.a1, V0.b1], [am, V0.b0], [am - 4.5, V0.b1], [V0.a0, bm], [V0.a1, bm]]) {
    cyl(a, b, 0.36, G, RT - 0.4, '#e9e5dc'); const [x, z] = at(a, b); solid([[x - 0.4, z - 0.4], [x + 0.4, z - 0.4], [x + 0.4, z + 0.4], [x - 0.4, z + 0.4]], G - 1, RT); }
  // the skylight frame: white beams over the open court, louvres between them
  for (let a = A.a0; a <= A.a1 + 0.01; a += (A.a1 - A.a0) / 4) fbox(a, bm, 0.35, A.b1 - A.b0, RT - 0.4, RT + 0.6, '#f4f2ec');
  for (let b = A.b0; b <= A.b1 + 0.01; b += (A.b1 - A.b0) / 4) fbox(am, b, A.a1 - A.a0, 0.35, RT - 0.4, RT + 0.6, '#f4f2ec');
  for (let i = 0; i < 8; i++) fbox(am, A.b0 + 1.7 + i * 3.4, A.a1 - A.a0 - 1, 0.5, RT + 0.62, RT + 0.72, '#dcdad3');
  // the café along the north wall: a long counter, a back bar with machines, stools; bistro tables in front
  { const a = A.a0 + 1.4, b0 = 39, b1 = 50;
    fbox(a, (b0 + b1) / 2, 1.0, b1 - b0, G, G + 1.05, '#6e4d33'); fbox(a, (b0 + b1) / 2, 1.2, b1 - b0 + 0.2, G + 1.05, G + 1.12, '#efe9dd');
    fbox(A.a0 + 0.35, (b0 + b1) / 2, 0.5, b1 - b0, G, G + 0.95, '#3c3a37'); fbox(A.a0 + 0.35, (b0 + b1) / 2, 0.55, b1 - b0, G + 0.95, G + 1.0, '#d8d2c4');
    for (const b of [41, 43.5, 47]) fbox(A.a0 + 0.45, b, 0.45, 0.6, G + 1.0, G + 1.55, b === 43.5 ? '#9aa0a6' : '#2f2f31');
    solid(rect(A.a0, a + 0.6, b0, b1), G - 1, G + 1.2);
    for (const b of [40, 42.5, 45, 47.5]) cyl(a + 1.1, b, 0.18, G, G + 0.75, '#2b2b2b', 8);
    for (const [ta, tb] of [[39, 38.5], [41.8, 38.5], [39, 42], [41.8, 42], [39, 45.5], [41.8, 45.5]])  /* grouped in front of the café, clear of the way in */ { cyl(ta, tb, 0.45, G + 0.72, G + 0.76, '#f2eee6', 14); cyl(ta, tb, 0.05, G, G + 0.72, '#333', 6);
      for (const d of [[-0.75, 0], [0.75, 0], [0, -0.75], [0, 0.75]]) { fbox(ta + d[0], tb + d[1], 0.42, 0.42, G + 0.44, G + 0.48, '#7a1f2b'); fbox(ta + d[0] * 1.2, tb + d[1] * 1.2, d[0] ? 0.05 : 0.42, d[0] ? 0.42 : 0.05, G + 0.48, G + 0.9, '#7a1f2b'); }
      const [x, z] = at(ta, tb); solid([[x - 0.5, z - 0.5], [x + 0.5, z - 0.5], [x + 0.5, z + 0.5], [x - 0.5, z + 0.5]], G - 1, G + 0.8); } }
  // two big round planters with olive trees and underplanting, low sofas and a rug between them
  for (const [a, b, s] of [[54, 34, 1], [53, 44, 0.9]]) { const [x, z] = at(a, b);
    add(new THREE.CylinderGeometry(2.2, 2.3, 0.75, 24).translate(x, G + 0.375, z), '#cfc7b8'); add(new THREE.CylinderGeometry(2.05, 2.05, 0.1, 24).translate(x, G + 0.76, z), '#4b3a2c');
    add(new THREE.CylinderGeometry(0.18 * s, 0.28 * s, 3.4 * s, 7).translate(x, G + 0.8 + 1.7 * s, z), '#77664f');
    for (let i = 0; i < 7; i++) { const t = i * 0.9 + a; add(new THREE.IcosahedronGeometry(1.25 * s, 1).scale(1.2, 0.7, 1.2).translate(x + Math.cos(t) * 1.3 * s, G + 4.2 * s + (i % 3) * 0.5, z + Math.sin(t) * 1.3 * s), i % 2 ? '#7d8f5a' : '#6c7f4c'); }
    for (let i = 0; i < 10; i++) { const t = i * 0.63; add(new THREE.IcosahedronGeometry(0.35, 0).translate(x + Math.cos(t) * 1.6, G + 0.95, z + Math.sin(t) * 1.6), i % 3 ? '#4f7a3e' : '#b3506a'); }
    const poly = Array.from({ length: 10 }, (_, i) => [x + Math.cos(i / 10 * Math.PI * 2) * 2.35, z + Math.sin(i / 10 * Math.PI * 2) * 2.35]); solid(poly, G - 1, G + 0.8); }
  fbox(48.5, 39, 6, 4.4, G, G + 0.01, '#8a6f8f');                                                         // the rug
  for (const [a, b, la, lb] of [[48.5, 36.4, 4.2, 0.9], [48.5, 41.6, 4.2, 0.9]]) { fbox(a, b, la, lb, G, G + 0.42, '#3f4e5e'); fbox(a, b + (b < 39 ? -0.35 : 0.35), la, 0.2, G + 0.42, G + 0.85, '#3f4e5e'); solid(rect(a - la / 2, a + la / 2, b - lb / 2, b + lb / 2), G - 1, G + 0.6); }
  fbox(48.5, 39, 1.8, 1.0, G, G + 0.4, '#8a6446'); solid(rect(47.6, 49.4, 38.5, 39.5), G - 1, G + 0.5);
  // the information stand by the corridor and a bench along the south wall
  fbox(52, A.b0 + 1.6, 0.12, 0.12, G, G + 1.3, '#555'); solid(rect(51.8, 52.2, A.b0 + 1.4, A.b0 + 1.8), G - 1, G + 2.6); fbox(A.a1 - 0.9, 40, 0.6, 5, G, G + 0.45, C.wood); solid(rect(A.a1 - 1.2, A.a1, 37.5, 42.5), G - 1, G + 0.5);
  // the banners hung from the skylight: crimson and blue, with a white stripe
  for (const [a, b, i] of [[39, 31, 0], [44, 31, 1], [49, 31, 0], [54, 31, 1], [39, 46, 1], [56, 46, 0]]) { const y0 = RT - 9, y1 = RT - 1; fbox(a, b, 1.2, 0.04, y0, y1, i ? '#2f4e8f' : '#9e1b32'); fbox(a, b, 1.22, 0.05, y0 + 1, y0 + 1.25, '#f3ead9'); fbox(a, b, 1.5, 0.08, y1, y1 + 0.08, '#555'); }
}
// the see-through parts of the atrium: the balcony glass, the skylight, the directory and the café menu
function atriumExtras(G, FL, NF, RT) {
  const A = ATR, B = A.bal, V0 = { a0: A.a0 + B, a1: A.a1 - B, b0: A.b0 + B, b1: A.b1 - B }, out = [];
  const gm = new THREE.MeshBasicMaterial({ color: '#bcd0db', transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide, fog: true });
  const pane = (a0, b0, a1, b1, y0, y1, m = gm) => { const L = Math.hypot(a1 - a0, b1 - b0), [x, z] = at((a0 + a1) / 2, (b0 + b1) / 2), p = new THREE.Mesh(new THREE.PlaneGeometry(L, y1 - y0), m);
    p.position.set(x, (y0 + y1) / 2, z); p.rotation.y = a1 !== a0 ? -AU : -AU - Math.PI / 2; out.push(p); };
  for (let f = 1; f < NF; f++) { const y = G + f * FL;
    pane(V0.a0, V0.b0, V0.a1, V0.b0, y, y + 1.05); pane(V0.a0, V0.b0, V0.a0, V0.b1, y, y + 1.05); pane(V0.a1, V0.b0, V0.a1, V0.b1, y, y + 1.05);
    if (f === 1) { pane(V0.a0, V0.b1, LAND.a0, V0.b1, y, y + 1.05); pane(LAND.a1, V0.b1, V0.a1, V0.b1, y, y + 1.05); pane(LAND.a1, STAIR.b0, LAND.a1, V0.b1, y, y + 1.05); }
    else pane(V0.a0, V0.b1, V0.a1, V0.b1, y, y + 1.05); }
  { const [x, z] = at((A.a0 + A.a1) / 2, (A.b0 + A.b1) / 2);
    out.push(new THREE.Mesh(new THREE.PlaneGeometry(A.a1 - A.a0, A.b1 - A.b0).rotateX(-Math.PI / 2).rotateY(-AU).translate(x, RT + 0.6, z), new THREE.MeshBasicMaterial({ color: '#cfe0ea', transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide, fog: true }))); }
  const dir = textPlane([['UNIVERSITY HALL', 64], ['Bellarmine College of Liberal Arts · Floors 3–4', 30], ['School of Education · Floor 2', 30], ['Administration · Floors 1–4', 30], ['Café · Atrium', 30]], 1.6, 1.3, '#2b3a55', '#f3ead9', 'Helvetica, Arial, sans-serif');
  { const [x, z] = at(52, A.b0 + 1.6); dir.position.set(x, G + 1.95, z); dir.rotation.y = Math.atan2(-V[0], -V[1]); out.push(dir); }
  const menu = textPlane([['CAFÉ', 90], ['Coffee · Tea · Pastries', 40], ['Sandwiches · Salads', 40]], 5, 1.4, '#1f2a24', '#efe6cf');
  { const [x, z] = at(A.a0 + 0.22, 44.5); menu.position.set(x, G + 2.6, z); menu.rotation.y = Math.atan2(U[0], U[1]); out.push(menu); }
  return out;
}

// the grounds: the plaza (north) and the garage ramps (south)
export function universityHallGrounds({ material, heightAt }) {
  const k = kit(), { box, add } = k;
  const fbox = (a, b, la, lb, y0, y1, col) => box(...at(a, b), la, lb, y0, y1, col, AU);
  const G = heightAt(...at(45, -34)) + 0.15;
  const walls = [], floors = [];
  const solid = (ring, base, top) => walls.push({ ring, base, top });

  // plaza: paving with banding, skirts down to the ground where it's lower, a hedge wall where it's higher
  k.prism(PLAZA, G - 0.4, G, '#d8d1c2');
  for (let a = 14; a < 60; a += 4) fbox(a, -18, 0.15, 36, G, G + 0.004, '#c9c1b0');
  floors.push({ ring: PLAZA.slice(), y: G });
  const skirt = (a0, b0, a1, b1) => { const lo = span(heightAt, at(a0, b0), at(a1, b1)); if (lo < G) fbox((a0 + a1) / 2, (b0 + b1) / 2, Math.max(0.3, Math.abs(a1 - a0)), Math.max(0.3, Math.abs(b1 - b0)), lo - 1, G, C.concrete); };
  skirt(12, -36.15, 60, -36.15); skirt(60.15, -36, 60.15, 0);
  // the south end: two courts with pools on a paved deck, then lawns stepping down inside angled concrete walls
  { const Y = heightAt(...at(BL + 3, 36)) + 0.35, low = Math.min(heightAt(...at(BL + 30, -3)), heightAt(...at(BL + 30, 46)), heightAt(...at(BL + 2, -3))) - 1.5;
    fbox(BL + 15.5, 21, 30, 49, low, Y, C.concrete); fbox(BL + 15.5, 21, 29.4, 48.4, Y, Y + 0.02, '#d8d1c2'); solid(rect(BL + 0.5, BL + 30.5, -3.5, 45.5), low, Y); floors.push({ ring: rect(BL + 0.5, BL + 30.5, -3.5, 45.5), y: Y });
    for (const [a, b, la, lb] of [[18, 3.5, 21, 5], [16, 33.5, 11, 11]]) { fbox(BL + a, b, la + 1, lb + 1, Y, Y + 0.45, C.concrete); fbox(BL + a, b, la, lb, Y + 0.45, Y + 0.48, '#3f8f95'); solid(rect(BL + a - la / 2 - 0.5, BL + a + la / 2 + 0.5, b - lb / 2 - 0.5, b + lb / 2 + 0.5), Y - 0.5, Y + 0.5); }
    for (const [da, db, t] of [[-2, -2, 0.5], [2, 1, 2.2], [0, 3, 3.8]]) { const [x, z] = at(BL + 16 + da, 33.5 + db); add(new THREE.ConeGeometry(1.5, 4, 3).scale(1, 1, 0.2).rotateY(t).translate(x, Y + 2.4, z), '#dfe9ea'); }   // the sail sculpture
    fbox(BL + 15, 14, 12, 12, Y, Y + 0.7, '#c4beb2'); for (const [a, b, la, lb] of [[4, 22, 4, 8], [27, 14, 4, 12], [27, 32, 3, 12], [4, 38, 4, 8]]) { fbox(BL + a, b, la, lb, Y, Y + 0.5, C.concrete); for (let i = 0; i < 6; i++) { const [x, z] = at(BL + a + ((i % 2) - 0.5) * la * 0.5, b + (i / 6 - 0.42) * lb); add(new THREE.IcosahedronGeometry(0.8, 0).translate(x, Y + 0.9, z), i % 2 ? C.hedge : C.hedge2); } }
    const run = (a0, b0, a1, b1) => { const n = Math.ceil(Math.hypot(a1 - a0, b1 - b0) / 2); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, a = a0 + (a1 - a0) * t, b = b0 + (b1 - b0) * t, y = heightAt(...at(a, b)), L = Math.hypot(a1 - a0, b1 - b0) / n + 0.05, s = Math.abs(a1 - a0) > 1; fbox(a, b, s ? L : 0.6, s ? 0.6 : L, y - 1.2, y + 1.3, '#d9d3c5'); } };
    // dark trees and shrubs on the terraces and below them
    for (const [a, b, s] of [[34, 52, 1.3], [24, 54, 1.1], [43, 60, 1.5], [30, 62, 1.2], [42, 44, 1.4], [52, 70, 1.4], [36, 71, 1.3], [66, 40, 1.2], [70, 55, 1.5], [62, 26, 1.1], [74, 68, 1.3]]) { const [x, z] = at(BL + a, b), y = heightAt(x, z);
      add(new THREE.CylinderGeometry(0.2, 0.3, 3, 6).translate(x, y + 1.5, z), '#6b5746'); for (let i = 0; i < 4; i++) add(new THREE.IcosahedronGeometry(1.7 * s, 1).scale(1, 0.85, 1).translate(x + Math.cos(i * 1.7) * s, y + 3 + (i % 3) * 0.9 * s, z + Math.sin(i * 1.7) * s), i % 2 ? '#4d6238' : '#435732'); }
    for (const [u, v, b0] of [[38, 58, 33], [47.5, 67, 45], [56, 76, 57]]) { run(BL + u, b0, BL + u, v); run(BL + 2, v, BL + u, v); } }
  // the hedge slope at the north side, with the stairs climbing beside it
  const top = span(heightAt, at(21, -30), at(21, 0), Math.max) + 0.4;
  fbox(22.4, -15, 0.8, 30, G - 0.5, top, C.hedge); solid(rect(22, 22.8, -30, 0), G - 1, top);
  for (let b = -29; b < 0; b += 1.6) add(new THREE.IcosahedronGeometry(0.7, 0).scale(0.6, 1, 1).translate(...[at(22.9, b)].map(([x, z]) => [x, G + 0.8 + (b * 37 % 5) * 0.4, z])[0]), C.hedge2);
  const sTop = heightAt(...at(11, -33)) + 0.05, steps = Math.max(4, Math.round((sTop - G) / 0.17));
  for (let i = 0; i < steps; i++) { const a = 22 - (i + 1) * 10 / steps; fbox(a + 5 / steps, -33, 10 / steps, 6, G - 0.4, G + (sTop - G) * (i + 1) / steps, '#d2cbbd'); }
  floors.push({ ring: [at(12, -36), at(22, -36), at(22, -30), at(12, -30)], y: G, y1: sTop, from: at(22, -33), dir: [-U[0], -U[1]], len: 10 });
  fbox(17, -30.2, 10, 0.4, G - 0.5, top, C.hedge); solid(rect(12, 22, -30.4, -30), G - 1, top);
  const wTop = span(heightAt, at(12, -36.3), at(22, -36.3), Math.max) + 0.5;
  fbox(17, -36.2, 10, 0.4, G - 0.5, wTop, C.concrete); solid(rect(12, 22, -36.4, -36), G - 1, wTop);
  for (const b of [-35.6, -30.6]) for (let i = 0; i <= 4; i++) { const a = 22 - i * 2.5, y = G + (sTop - G) * i / 4; fbox(a, b, 0.06, 0.06, y, y + 1.0, C.rail); }
  // round raised planter with flowers, three flagpoles, bollards, golf carts, the hedge along the front
  { const [x, z] = at(44, -16);
    add(new THREE.CylinderGeometry(5.2, 5.4, 0.7, 28, 1, true).translate(x, G + 0.35, z), C.concrete);
    add(new THREE.CylinderGeometry(5.3, 5.3, 0.1, 28).translate(x, G + 0.72, z), '#d9d3c6');
    add(new THREE.CylinderGeometry(4.95, 4.95, 0.66, 28).translate(x, G + 0.33, z), C.soil);
    for (let i = 0; i < 46; i++) { const r = Math.sqrt((i * 0.618) % 1) * 4.4, t = i * 2.4; add(new THREE.IcosahedronGeometry(0.45 + (i % 3) * 0.12, 0).scale(1, 0.6, 1).translate(x + Math.cos(t) * r, G + 0.85, z + Math.sin(t) * r), C.flowers[i % 4]); }
    const poly = Array.from({ length: 10 }, (_, i) => [x + Math.cos(i / 10 * Math.PI * 2) * 5.4, z + Math.sin(i / 10 * Math.PI * 2) * 5.4]);
    solid(poly, G - 1, G + 0.75);
    const [tx, tz] = at(44, -16); add(new THREE.CylinderGeometry(0.25, 0.35, 3.5, 8).translate(tx, G + 2.4, tz), '#7b6650');
    for (let i = 0; i < 9; i++) { const t = i * 0.7; add(new THREE.IcosahedronGeometry(1.6, 1).scale(1.3, 0.6, 1.3).translate(tx + Math.cos(t) * 2.2, G + 4.6 + (i % 3) * 0.5, tz + Math.sin(t) * 2.2), i % 2 ? '#5e7f3f' : '#6b8c46'); }
  }
  const flagGroup = new THREE.Group();
  const flags = flagTextures();
  [[27, -27, 0], [27, -23, 1], [27, -19, 2]].forEach(([a, b, i]) => {
    const [x, z] = at(a, b);
    add(new THREE.CylinderGeometry(0.06, 0.1, 13, 8).translate(x, G + 6.5, z), '#d7d9db');
    add(new THREE.SphereGeometry(0.14, 8, 6).translate(x, G + 13.05, z), '#c9a64a');
    const geo = new THREE.PlaneGeometry(2.6, 1.6, 10, 2), pos = geo.attributes.position;
    for (let j = 0; j < pos.count; j++) { const u = (pos.getX(j) + 1.3) / 2.6; pos.setZ(j, Math.sin(u * 5 + i) * 0.18 * u); }
    const uv = geo.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setY(j, (i + uv.getY(j)) / 3);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: flags, side: THREE.DoubleSide, toneMapped: false, fog: true }));
    m.position.set(x, G + 12.1, z); m.rotation.y = 0.6; m.translateX(1.35); flagGroup.add(m);
    solid([[x - 0.2, z - 0.2], [x + 0.2, z - 0.2], [x + 0.2, z + 0.2], [x - 0.2, z + 0.2]], G - 1, G + 13);
  });
  for (let a = 24; a <= 58; a += 2.6) { const [x, z] = at(a, -33.2); add(new THREE.CylinderGeometry(0.26, 0.3, 0.8, 10).translate(x, G + 0.4, z), '#cfc8ba'); }
  for (let a = 30; a <= 56; a += 3) { if (a > 37 && a < 45) continue; const [x, z] = at(a, -3.4); add(new THREE.CylinderGeometry(0.2, 0.22, 0.9, 10).translate(x, G + 0.45, z), '#cfc8ba'); }
  golfCart(k, ...[at(34, -5)].map(([x, z]) => [x, G, z])[0], AU + Math.PI / 2);
  golfCart(k, ...[at(36.6, -5.6)].map(([x, z]) => [x, G, z])[0], AU + Math.PI / 2 + 0.2);
  for (let a = 61; a < 250; a += 2.2) { const [x, z] = at(a, -1.6); add(new THREE.IcosahedronGeometry(0.95, 0).scale(1.2, 0.8, 1).translate(x, heightAt(x, z) + 0.6, z), a % 4.4 < 2.2 ? C.hedge : C.hedge2); }
  // the sign on the lawn, south of the plaza, in a flower bed
  const sign = (a, b, lines, w = 3.2, hgt = 1.5) => {
    const [x, z] = at(a, b), y = heightAt(x, z);
    fbox(a, b, 0.9, w + 0.3, y - 0.2, y + hgt + 0.35, C.granite);
    for (let i = 0; i < 14; i++) { const t = i / 14 * Math.PI * 2; add(new THREE.IcosahedronGeometry(0.3, 0).translate(x + Math.cos(t) * 2.0, y + 0.2, z + Math.sin(t) * 1.4), C.flowers[(i + 2) % 4]); }
    const p = textPlane(lines, w, hgt, '#eeeae2', '#3b3b3b', 'Georgia, serif'), [px, pz] = at(a, b - 0.47);
    p.position.set(px, y + 0.2 + hgt / 2 + 0.1, pz); p.rotation.y = Math.atan2(-V[0], -V[1]);
    return p;
  };
  const s1 = sign(66, -29, [['UNIVERSITY HALL', 120]]);

  // the garage's two ramps: concrete decks between retaining walls with railings, a header over the mouth of the tunnel
  for (const r of RAMPS) { const yT = heightAt(...at(...r.to(0, 0))) + 0.04, yB = GAR.y, m = (t, s0, l, w, y0, y1, col) => { const [x, z] = at(...r.to(t, s0)); box(x, z, l, w, y0, y1, col, r.ang); };
    const pitch = Math.atan2(yB - yT, r.L), [cx, cz] = at(...r.to(r.L / 2, 0));
    add(new THREE.BoxGeometry(Math.hypot(r.L, yB - yT) + 0.1, 0.5, r.w).rotateZ(pitch).rotateY(-r.ang).translate(cx, (yT + yB) / 2 - 0.25, cz), '#b3aca0');
    const o = at(...r.p), e = at(...r.q); floors.push({ ring: r.ring, y: yT, y1: yB, from: o, dir: [(e[0] - o[0]) / r.L, (e[1] - o[1]) / r.L], len: r.L });
    m(-0.6, 0, 1.4, r.w, yT - 0.6, yT, '#b3aca0');
    for (const s of [-r.w / 2 - 0.2, r.w / 2 + 0.2]) for (let i = 0, n = Math.round(r.L / 2.4); i < n; i++) { const t0 = i * r.L / n, t1 = (i + 1) * r.L / n, top = Math.max(heightAt(...at(...r.to(t0, s))), heightAt(...at(...r.to(t1, s))), yT + 0.1) + 0.35, tm = (t0 + t1) / 2;
      m(tm, s, r.L / n + 0.02, 0.4, yB - 0.7, top, C.concrete); solid([r.to(t0, s - 0.2), r.to(t1, s - 0.2), r.to(t1, s + 0.2), r.to(t0, s + 0.2)].map(p => at(...p)), yB - 1, top + 0.9);
      if (i > 1) { m(t0, s, 0.07, 0.07, top, top + 1, C.rail); for (const y of [0.5, 1]) m(tm, s, r.L / n, 0.05, top + y - 0.05, top + y, C.rail); } }
    // a line down the middle and arrows: in on the right, out on the left
    for (let t = 1.5; t < r.L - 1; t += 3) { const y = yT + (yB - yT) * (t + 0.9) / r.L; const [x, z] = at(...r.to(t + 0.9, 0)); add(new THREE.BoxGeometry(1.8, 0.02, 0.12).rotateZ(pitch).rotateY(-r.ang).translate(x, y + 0.02, z), '#f1ede4'); }
    const H = Math.max(heightAt(...at(...r.to(r.L, -r.w / 2))), heightAt(...at(...r.to(r.L, r.w / 2)))) + 0.55;
    m(r.L + 0.25, 0, 0.5, r.w + 0.8, GAR.top - 0.1, H, C.concrete); m(r.L - 0.05, 0, 0.1, r.w, GAR.top - 0.12, GAR.top + 0.1, '#e8c84a'); // header and clearance bar
    for (const s of [-r.w / 2, 0, r.w / 2]) m(r.L, s, 0.07, 0.07, H, H + 1, C.rail); m(r.L, 0, 0.06, r.w, H + 0.95, H + 1, C.rail);
    solid([r.to(r.L, -r.w / 2), r.to(r.L + 0.5, -r.w / 2), r.to(r.L + 0.5, r.w / 2), r.to(r.L, r.w / 2)].map(p => at(...p)), GAR.top - 0.1, H + 0.8);
    // the tunnel under the lawn: floor, ceiling, side walls (open at the ramp and at the garage), and the lawn over it
    k.prism(r.under, yB - 0.4, yB, '#8a857e'); k.prism(r.under, GAR.top, GAR.top + 0.2, '#a49d92'); floors.push({ ring: r.under, y: yB }, { ring: r.under, ground: true });
    solid(r.under, GAR.top, GAR.top + 0.3);
    r.tunnel.forEach((p, i) => { const q = r.tunnel[(i + 1) % r.tunnel.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (i === 0 || (p[1] === q[1] && p[1] === GAR.b0) || (p[0] === q[0] && p[0] === GAR.a1)) return;
      const a = at(...p), b = at(...q), g = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(g) * 0.2, nz = Math.cos(g) * 0.2; box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, L + 0.3, 0.4, yB - 0.3, GAR.top, '#cfc7b8', g);
      solid([[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]], yB - 1, GAR.top); });
    for (let t = r.L + 3; t < r.L + (r.w > 10 ? 9 : 30); t += 5) { const [x, z] = at(...r.to(t, 0)); box(x, z, 0.25, 1.6, GAR.top - 0.1, GAR.top - 0.02, '#fff2cc', r.ang); } }
  const s2 = sign(108.5, -29, [['UNIVERSITY HALL', 86], ['PARKING', 86]], 1.6, 1.1);

  const s3 = sign(257, -48, [['UNIVERSITY HALL', 86], ['PARKING', 86]], 1.6, 1.1);

  const g = new THREE.Group();
  g.add(k.mesh(material, 0), flagGroup, s1, s2, s3);
  g.userData = { walls, floors, cut: true, keepClear: [[...at(40, -18), 22], ...RAMPS.map(r => [...at(...r.to(r.L / 2, 0)), r.L / 2 + 4])] };
  return g;
}

// three flags stacked in one texture: the US flag, California's, and a blue LMU flag (simplified)
function flagTextures() {
  const c = document.createElement('canvas'); c.width = 260; c.height = 480;
  const g = c.getContext('2d'), H = 160;
  // top third (v 2/3..1) is drawn at canvas y 0..160 and maps to the third flag; draw LMU there
  g.fillStyle = '#2c5aa0'; g.fillRect(0, 0, 260, H);
  g.fillStyle = '#fff'; g.font = '700 64px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LMU', 130, H / 2);
  // middle: California (white, red stripe at the foot, a red star and a brown bear shape)
  g.fillStyle = '#f6f3ec'; g.fillRect(0, H, 260, H); g.fillStyle = '#b8262f'; g.fillRect(0, H * 2 - 26, 260, 26);
  g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 7 : 16, t = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(32 + Math.cos(t) * r, H + 32 + Math.sin(t) * r); } g.fill();
  g.fillStyle = '#6b4a2b'; g.beginPath(); g.ellipse(140, H + 88, 62, 24, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(198, H + 74, 18, 14, 0, 0, Math.PI * 2); g.fill();
  g.fillRect(92, H + 96, 12, 26); g.fillRect(168, H + 96, 12, 26);
  // bottom: the US flag
  for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#f6f3ec' : '#b22234'; g.fillRect(0, H * 2 + i * H / 13, 260, H / 13 + 1); }
  g.fillStyle = '#3c3b6e'; g.fillRect(0, H * 2, 104, H * 7 / 13);
  g.fillStyle = '#f6f3ec'; for (let r = 0; r < 5; r++) for (let q = 0; q < 6; q++) g.fillRect(8 + q * 16, H * 2 + 8 + r * 16, 4, 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = true;
  return t;
}
