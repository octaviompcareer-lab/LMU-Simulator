// lionsDen.js: the Lion's Den, LMU's student-run coffee shop, on the garden side of Malone's ground floor, and the spots
// round it: the Living Room next door, the shaded terrace behind its low white wall, the old pine with its seat wall and
// the blue-awninged door at Malone's corner, and QDOBA under the Palm Walk pergola. Where things are comes from Google
// Maps and Street View; no photo shows the shopfront itself, so its glass, sign and furniture are a likely version.
import * as THREE from 'three';
import { kit } from './landmarks/kit.js';

const T = { x0: 1655.8, x1: 1694.6, z0: -664.2, z1: -655.4 }, FACE = -655.62; // the terrace, and the plane of Malone's wall
export const DEN_AREAS = [
  { k: 'paving', name: "The Lion's Den", rings: [[T.x0, T.z0, T.x1, T.z0, T.x1, T.z1, T.x0, T.z1]] },
  { k: 'paving', rings: [[1694.6, -659.5, 1722, -662, 1724, -652, 1716.6, -651.6, 1689.8, -651.6, 1689.8, -655.5, 1694.6, -655.5]], c: '#cfc4b0' },
];

// the two rooms behind the shopfronts: Malone's footprint is notched back to z = -644 there (notchMalone, before the
// buildings are made), the ground inside is dug level with the terrace (sunkenGarden.js) and cut out of the terrain
// mesh (DEN_HOLE); buildLionsDen draws the rooms and a one-storey roof over them, and registers them as walkable.
const ROOM = { x0: 1660.1, x1: 1689.6, z0: -655.5, z1: -644, mid: 1674.1 };
// it is spliced into the Sunken Garden's hole as a notch (two separate holes that touch would leave a sliver, and
// overlapping ones cancel out): withDenHole(SG_HOLE) gives the garden's ring with the rooms added on its south side.
export function withDenHole(sg) {
  const x0 = ROOM.x0 - 0.3, x1 = ROOM.x1 + 0.3, z1 = ROOM.z1 + 0.3;
  for (let i = 0; i < sg.length; i++) {
    const a = sg[i], b = sg[(i + 1) % sg.length];
    if (!(a[0] > x1 && b[0] < x0) || a[1] < -660) continue;                        // the north edge, running east to west
    const zAt = x => a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
    return [...sg.slice(0, i + 1), [x1, zAt(x1)], [x1, z1], [x0, z1], [x0, zAt(x0)], ...sg.slice(i + 1)];
  }
  return sg;
}
export function notchMalone(data) {
  const b = data.buildings.find(b => b.id === 'w420829714'); if (!b) return;
  const r = b.rings[0];
  for (let i = 0; i < r.length; i += 2) if (Math.abs(r[i + 1] - ROOM.z0) < 0.05 && (Math.abs(r[i] - ROOM.x0) < 0.05 || Math.abs(r[i] - ROOM.x1) < 0.05)) r[i + 1] = ROOM.z1;
}

function sheet(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshBasicMaterial({ map: t, toneMapped: false, fog: true }); }
const words = (text, size, bg, fg, font = 'Georgia, serif', sub) => sheet(1024, 160, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `700 ${size}px ${font}`; g.fillText(text, w / 2, sub ? h * 0.4 : h * 0.53); if (sub) { g.font = `500 34px Helvetica, Arial, sans-serif`; g.fillText(sub, w / 2, h * 0.8); } });
// what you see through the glass: a warm room with a counter, chalk menu boards, shelves and lamps; or a stage and sofas
const room = den => sheet(1536, 384, (g, w, h) => {
  const wall = g.createLinearGradient(0, 0, 0, h); wall.addColorStop(0, '#5d3a2a'); wall.addColorStop(1, '#8a5a3c'); g.fillStyle = wall; g.fillRect(0, 0, w, h);
  g.fillStyle = '#4a3024'; g.fillRect(0, h * 0.86, w, h * 0.14);
  if (den) { for (let i = 0; i < 3; i++) { g.fillStyle = '#20262a'; g.fillRect(560 + i * 230, 46, 210, 104); g.fillStyle = '#e9e2d0'; for (let j = 0; j < 6; j++) g.fillRect(576 + i * 230, 62 + j * 14, 90 + (j * 37 + i * 20) % 60, 4); }
    g.fillStyle = '#c79a63'; g.fillRect(520, 214, 760, 20); g.fillStyle = '#7a2230'; g.fillRect(530, 234, 740, 98);                       // the counter
    g.fillStyle = '#c9cdd0'; g.fillRect(620, 164, 92, 50); g.fillStyle = '#2b2f33'; g.fillRect(632, 180, 68, 12); g.fillStyle = '#dfe9ea'; g.fillRect(980, 168, 150, 46); g.fillStyle = '#d9a25a'; for (let i = 0; i < 6; i++) g.fillRect(990 + i * 23, 196, 15, 12);
    for (const [x, c] of [[800, '#c8392b'], [900, '#2f3d5c']]) { g.fillStyle = c; g.fillRect(x, 156, 46, 60); g.fillStyle = '#d2a27c'; g.beginPath(); g.arc(x + 23, 138, 19, 0, 7); g.fill(); g.fillStyle = '#22262b'; g.fillRect(x + 4, 117, 38, 13); } }
  else { g.fillStyle = '#3a2a40'; g.fillRect(860, 60, 520, 250); g.fillStyle = '#6b4a35'; g.fillRect(830, 290, 580, 40); g.fillStyle = '#1f2226'; g.fillRect(1100, 170, 6, 120); }
  for (let i = 0; i < 4; i++) { const x = 80 + i * 118; g.fillStyle = i % 2 ? '#8e3a32' : '#3f5a55'; g.fillRect(x, 250, 92, 56); g.fillRect(x - 6, 226, 16, 80); g.fillStyle = '#2f221b'; g.fillRect(x + 20, 306, 50, 24); }  // sofas
  for (let i = 0; i < 9; i++) { const x = 90 + i * 170, l = g.createRadialGradient(x, 54, 2, x, 54, 70); l.addColorStop(0, 'rgba(255,226,160,.95)'); l.addColorStop(0.2, 'rgba(255,206,130,.45)'); l.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = l; g.fillRect(x - 80, 0, 160, 140); g.fillStyle = '#2a2a2a'; g.fillRect(x - 1, 0, 2, 46); }
});

export function buildLionsDen(heightAt, material, grid) {
  const k = kit(), { box, add } = k, g = new THREE.Group(), hy = heightAt, Y = hy(1675, -660) + 0.14;
  const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const put = (ring, rest) => grid.add({ id: 'x_den', rings: [ring], base: Y - 1, top: Y, h: 1, ...rest }, Math.min(...ring.map(p => p[0])), Math.min(...ring.map(p => p[1])), Math.max(...ring.map(p => p[0])), Math.max(...ring.map(p => p[1])));
  const block = (x0, z0, x1, z1, top, base = Y - 0.6) => put(rect(x0, z0, x1, z1), { base, top });
  // a sign or picture facing the garden (north), or south
  const face = (mat, w, h, x, y, z, south = false) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); if (!south) m.rotation.y = Math.PI; g.add(m); };

  // --- the terrace: pavers, a low white wall along the lawn with a gap at the west end and one in the middle
  box((T.x0 + T.x1) / 2, (T.z0 + T.z1) / 2, T.x1 - T.x0, T.z1 - T.z0, Y - 0.6, Y, '#cbbfa9');
  for (let x = T.x0 + 2; x < T.x1; x += 2) box(x, (T.z0 + T.z1) / 2, 0.05, T.z1 - T.z0, Y, Y + 0.008, '#b3a78f'); for (let z = T.z0 + 2; z < T.z1; z += 2) box((T.x0 + T.x1) / 2, z, T.x1 - T.x0, 0.05, Y, Y + 0.008, '#b3a78f');
  put(rect(T.x0, T.z0, T.x1, T.z1), { solids: [], floors: [{ x0: T.x0, x1: T.x1, z0: T.z0, z1: T.z1, y: Y }] });
  for (const [x0, x1] of [[1658.6, 1672.5], [1676, 1694.6]]) { box((x0 + x1) / 2, T.z0, x1 - x0, 0.4, Y - 0.8, Y + 0.62, '#f2efe8'); box((x0 + x1) / 2, T.z0, x1 - x0 + 0.1, 0.5, Y + 0.62, Y + 0.7, '#e2ddd1'); block(x0, T.z0 - 0.2, x1, T.z0 + 0.2, Y + 0.7); }

  // --- the two shopfronts: glass between slim dark mullions, a glass door each, and the rooms behind
  const glassPos = [], pane = (x0, x1, z, y0, y1) => glassPos.push(x0, y0, z, x1, y0, z, x1, y1, z, x0, y0, z, x1, y1, z, x0, y1, z);
  const R = ROOM, CH = 3.3, walls = [], wall = (x0, z0, x1, z1, top = Y + 6) => walls.push({ rings: [rect(x0, z0, x1, z1)], base: Y - 1, top, own: true });
  const front = (x0, x1, door) => { const w = x1 - x0, n = Math.round(w / 1.9), H = 2.9;
    box((x0 + x1) / 2, FACE, w + 0.3, 0.16, Y + H, Y + H + 0.4, '#2b2f33'); box((x0 + x1) / 2, FACE, w, 0.16, Y, Y + 0.25, '#2b2f33');
    for (let i = 0; i <= n; i++) { const x = x0 + i * w / n; if (Math.abs(x - door) > 1.05) box(x, FACE, 0.09, 0.14, Y, Y + H, '#2b2f33'); }
    box((x0 + door - 0.95) / 2, FACE, door - 0.95 - x0, 0.1, Y + 2.25, Y + 2.33, '#2b2f33'); box((door + 0.95 + x1) / 2, FACE, x1 - door - 0.95, 0.1, Y + 2.25, Y + 2.33, '#2b2f33');
    pane(x0, door - 0.95, FACE, Y + 0.25, Y + H); pane(door + 0.95, x1, FACE, Y + 0.25, Y + H); pane(door - 0.95, door + 0.95, FACE, Y + 2.33, Y + H);
    for (const s of [-1, 1]) { box(door + s * 0.95, FACE, 0.1, 0.16, Y, Y + 2.33, '#2b2f33'); box(door + s * 0.95, FACE, 0.1, 0.16, Y, Y + 2.33, '#2b2f33'); }
    pane(door - 1.9, door - 0.95, FACE - 0.12, Y + 0.05, Y + 2.25);                   // the door, slid open
    wall(x0 - 0.1, FACE - 0.1, door - 0.95, FACE + 0.1); wall(door + 0.95, FACE - 0.1, x1 + 0.1, FACE + 0.1); };
  front(1674.5, 1688.6, 1677.4); front(1661, 1672.4, 1670.4);
  for (const [x0, x1] of [[R.x0, 1661], [1672.4, 1674.5], [1688.6, R.x1]]) { box((x0 + x1) / 2, FACE + 0.05, x1 - x0 + 0.1, 0.35, Y, Y + 3.4, '#e6ddcc'); wall(x0, FACE - 0.1, x1, FACE + 0.2); }
  // the roof over both rooms, a pale one-storey front with a parapet, Malone set back behind it
  box((R.x0 + R.x1) / 2, (R.z0 + R.z1) / 2, R.x1 - R.x0 + 0.3, R.z1 - R.z0, Y + 3.3, Y + 4.9, '#e6ddcc'); box((R.x0 + R.x1) / 2, (R.z0 + R.z1) / 2, R.x1 - R.x0 + 0.5, R.z1 - R.z0 + 0.4, Y + 4.9, Y + 5.1, '#d8cfbe');
  box((R.x0 + R.x1) / 2, (R.z0 + R.z1) / 2, R.x1 - R.x0 - 0.4, R.z1 - R.z0 - 0.6, Y + 5.1, Y + 5.12, '#b9b3a8');
  // inside: side and back walls, the party wall between the two rooms, ceilings with pendant lamps
  for (const [x0, x1, col] of [[R.x0, R.mid - 0.15, '#5b6f7f'], [R.mid + 0.15, R.x1, '#e4d6bb']]) {   // the Den (east): cream walls, a black open ceiling, an amber floor
    box((x0 + x1) / 2, R.z1 - 0.15, x1 - x0, 0.3, Y, Y + CH, col); box((x0 + x1) / 2, (R.z0 + R.z1) / 2, x1 - x0, R.z1 - R.z0, Y + CH - 0.1, Y + CH, x0 < R.mid ? '#3a302a' : '#1d1e20');
    box((x0 + x1) / 2, (R.z0 + R.z1) / 2, x1 - x0, R.z1 - R.z0, Y - 0.3, Y + 0.01, x0 < R.mid ? '#6e5a4a' : '#c4843c');
    if (x0 < R.mid) { for (let x = x0 + 1.8; x < x1 - 1; x += 3) for (const z of [-652.5, -648]) { box(x, z, 0.02, 0.02, Y + 2.6, Y + CH - 0.1, '#222'); add(new THREE.ConeGeometry(0.28, 0.3, 10, 1, true).translate(x, Y + 2.5, z), '#d9a441'); add(new THREE.SphereGeometry(0.1, 6, 4).translate(x, Y + 2.38, z), '#fff1c4'); } continue; }
    // the Den: exposed round ducts along the room under the black deck, and black cylinder pendants
    for (const z of [-651.2, -647.4]) { add(new THREE.CylinderGeometry(0.26, 0.26, x1 - x0 - 1.6, 14).rotateZ(Math.PI / 2).translate((x0 + x1) / 2 - 0.6, Y + CH - 0.42, z), '#4a4c4f'); }
    for (let x = x0 + 1.6; x < x1 - 3; x += 2.2) for (const z of [-653.4, -649.3]) { box(x, z, 0.02, 0.02, Y + 2.45, Y + CH - 0.1, '#111'); add(new THREE.CylinderGeometry(0.13, 0.13, 0.36, 10).translate(x, Y + 2.3, z), '#16171a'); add(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 10).translate(x, Y + 2.11, z), '#fff1c4'); } }
  box(R.x0 + 0.15, (R.z0 + R.z1) / 2, 0.3, R.z1 - R.z0, Y, Y + CH, '#5b6f7f'); box(R.x1 - 0.15, (R.z0 + R.z1) / 2, 0.3, R.z1 - R.z0, Y, Y + CH, '#566b7a');
  box(R.mid, (R.z0 + R.z1) / 2, 0.3, R.z1 - R.z0, Y, Y + CH, '#e6ddcc');
  wall(R.x0 - 0.3, R.z0, R.x0 + 0.3, R.z1 + 0.3); wall(R.x1 - 0.3, R.z0, R.x1 + 0.3, R.z1 + 0.3); wall(R.x0, R.z1 - 0.3, R.x1, R.z1 + 0.3); wall(R.mid - 0.15, R.z0, R.mid + 0.15, R.z1);
  const tbl = (x, z, r = 0.38, col = '#5b4030') => { add(new THREE.CylinderGeometry(r, r, 0.05, 12).translate(x, Y + 0.74, z), col); add(new THREE.CylinderGeometry(0.04, 0.14, 0.74, 6).translate(x, Y + 0.37, z), '#26292b'); wall(x - r, z - r, x + r, z + r, Y + 0.8); };
  const chair = (x, z, a, col) => { box(x, z, 0.42, 0.42, Y + 0.44, Y + 0.49, col, a); box(x + Math.cos(a + Math.PI / 2) * 0.2, z + Math.sin(a + Math.PI / 2) * 0.2, 0.42, 0.05, Y + 0.49, Y + 0.9, col, a); box(x, z, 0.05, 0.05, Y, Y + 0.44, '#26292b'); };
  const sofa = (x, z, w, a, col) => { const ca = Math.cos(a), sa = Math.sin(a), bx = -sa * 0.35, bz = ca * 0.35;
    box(x, z, w, 0.9, Y, Y + 0.45, col, a); box(x + bx, z + bz, w, 0.2, Y + 0.45, Y + 0.9, col, a); for (const s of [-1, 1]) box(x + ca * s * (w / 2 - 0.1), z + sa * s * (w / 2 - 0.1), 0.2, 0.9, Y + 0.45, Y + 0.65, col, a);
    const hw = Math.abs(ca) * w / 2 + Math.abs(sa) * 0.45, hd = Math.abs(sa) * w / 2 + Math.abs(ca) * 0.45; wall(x - hw, z - hd, x + hw, z + hd, Y + 0.7); };
  // the Lion's Den, as in LMU's photos: the counter across the far (east) end under a slate-blue wall and black menu
  // boards, a pastry case at its window end, a high bar with stools along the glass, square wooden tables with
  // ladder-back chairs in the middle, and blue and striped armchairs round low tables along the back wall
  { const xc = 1686.4, z0 = -653.4, z1 = -645.6, xb = R.x1 - 0.65;
    box(xc, (z0 + z1) / 2, 0.8, z1 - z0, Y, Y + 1.0, '#ece3d1'); box(xc, (z0 + z1) / 2, 0.95, z1 - z0 + 0.1, Y + 1.0, Y + 1.07, '#8a6446'); wall(xc - 0.45, z0, xc + 0.45, z1, Y + 1.1);
    box(xc - 0.41, (z0 + z1) / 2, 0.02, z1 - z0, Y, Y + 0.12, '#3a3a3a');                          // kick plate
    box(xb, (z0 + z1) / 2, 0.6, z1 - z0 + 1, Y, Y + 0.95, '#3c3a37'); box(xb, (z0 + z1) / 2, 0.65, z1 - z0 + 1, Y + 0.95, Y + 1.0, '#d8d2c4'); wall(xb - 0.35, z0 - 0.5, R.x1, z1 + 0.5, Y + 1.1);
    for (const [z, c, w] of [[-651.8, '#c9cdd0', 1.0], [-649.8, '#c9cdd0', 1.0], [-648.2, '#2b2f33', 0.3], [-647.6, '#2b2f33', 0.3], [-646.6, '#e9e5dc', 0.5]]) box(xb, z, 0.5, w, Y + 1.0, Y + 1.5, c);
    // the pastry case at the window end, the till and a cup stack in the middle
    box(xc - 0.05, z0 + 0.9, 0.7, 1.5, Y + 1.07, Y + 1.6, '#e8ecee'); for (let i = 0; i < 6; i++) add(new THREE.SphereGeometry(0.08, 6, 4).translate(xc - 0.1, Y + 1.2 + (i % 2) * 0.18, z0 + 0.4 + (i >> 1) * 0.45), '#d9a25a');
    box(xc, -649.6, 0.2, 0.3, Y + 1.07, Y + 1.3, '#26292b'); box(xc, -649.25, 0.25, 0.22, Y + 1.07, Y + 1.27, '#e8e8e8');
    for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(0.05, 0.04, 0.3, 8).translate(xc + 0.2, Y + 1.22, -647.6 + i * 0.15), '#f4f1ea');
    const menu = (items, z) => face(sheet(768, 512, (c, w, h) => { c.fillStyle = '#1e2326'; c.fillRect(0, 0, w, h); c.fillStyle = '#f3e3c0'; c.textAlign = 'left'; c.font = '700 40px Georgia, serif'; c.fillText(items[0], 40, 70);
      c.font = '30px Georgia, serif'; items.slice(1).forEach((t, j) => { c.fillText(t[0], 40, 140 + j * 62); c.textAlign = 'right'; c.fillText(t[1], w - 40, 140 + j * 62); c.textAlign = 'left'; }); }), 1.65, 1.1, R.x1 - 0.32, Y + 2.25, z);
    menu(['COFFEE', ['Drip', '2.25'], ['Latte', '4.25'], ['Cappuccino', '4.00'], ['Mocha', '4.50'], ['Cold Brew', '3.75'], ['Americano', '3.25']], -652);
    menu(['TEA & MORE', ['Chai Latte', '4.25'], ['Matcha', '4.50'], ['Hot Tea', '2.50'], ['Smoothie', '5.25'], ['Hot Cocoa', '3.25'], ['Italian Soda', '3.50']], -649.9);
    menu(['BAKERY', ['Bagel', '2.75'], ['Muffin', '3.00'], ['Croissant', '3.25'], ['Cookie', '2.00'], ['Scone', '3.00'], ['Banana Bread', '3.25']], -647.8);
    for (const m of g.children.slice(-3)) m.rotation.y = -Math.PI / 2;                              // on the east wall, facing the room
    face(words("LION'S DEN", 72, '#566b7a', '#f3e3c0'), 3.2, 0.5, R.x1 - 0.31, Y + 3.0, (z0 + z1) / 2); g.children[g.children.length - 1].rotation.y = -Math.PI / 2;
    // the high bar along the glass, with wooden stools
    box(1681.6, FACE + 0.45, 6.4, 0.4, Y + 1.02, Y + 1.07, '#8a6446'); box(1681.6, FACE + 0.3, 6.4, 0.06, Y, Y + 1.02, '#5b4030');
    for (let x = 1679.1; x < 1684.6; x += 1.0) { add(new THREE.CylinderGeometry(0.19, 0.19, 0.05, 10).translate(x, Y + 0.74, FACE + 1.0), '#8a5a36');
      for (const [dx, dz] of [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]]) box(x + dx, FACE + 1.0 + dz, 0.04, 0.04, Y, Y + 0.74, '#6b4528');
      box(x, FACE + 1.18, 0.36, 0.04, Y + 0.76, Y + 1.15, '#6b4528'); }
    wall(1678.3, FACE + 0.2, 1684.9, FACE + 0.7, Y + 1.1);
    // square wooden tables with ladder-back chairs (blue seat cushions)
    const ladder = (x, z, a) => { const ca = Math.cos(a), sa = Math.sin(a);
      box(x, z, 0.44, 0.44, Y + 0.44, Y + 0.49, '#8a5a36', a); box(x, z, 0.4, 0.4, Y + 0.49, Y + 0.53, '#33507a', a);
      for (const [u, v] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) box(x + u * ca - v * sa, z + u * sa + v * ca, 0.04, 0.04, Y, Y + (v > 0 ? 0.98 : 0.44), '#6b4528', a);
      for (const h of [0.66, 0.8, 0.94]) box(x - 0.19 * sa, z + 0.19 * ca, 0.4, 0.05, Y + h - 0.03, Y + h, '#6b4528', a); };
    const sq = (x, z) => { box(x, z, 0.9, 0.9, Y + 0.72, Y + 0.77, '#8a5a36'); box(x, z, 0.08, 0.08, Y, Y + 0.72, '#26292b'); box(x, z, 0.5, 0.5, Y, Y + 0.03, '#26292b'); wall(x - 0.45, z - 0.45, x + 0.45, z + 0.45, Y + 0.8);
      ladder(x, z - 0.7, 0); ladder(x, z + 0.7, Math.PI); ladder(x - 0.7, z, -Math.PI / 2); ladder(x + 0.7, z, Math.PI / 2); };
    for (const [x, z] of [[1678.6, -651.6], [1681.6, -651.6], [1678.6, -648.6], [1681.6, -648.6]]) sq(x, z);
    // blue and striped armchairs round low wooden tables, by the back wall and the counter
    const arm = (x, z, a, col, stripe) => { const ca = Math.cos(a), sa = Math.sin(a);
      box(x, z, 0.85, 0.8, Y + 0.05, Y + 0.45, col, a); box(x - 0.33 * sa, z + 0.33 * ca, 0.85, 0.16, Y + 0.45, Y + 0.95, stripe || col, a);
      for (const s of [-1, 1]) box(x + s * 0.38 * ca, z + s * 0.38 * sa, 0.14, 0.8, Y + 0.45, Y + 0.66, col, a);
      if (stripe) for (let i = -1; i <= 1; i++) box(x - 0.42 * sa + i * 0.24 * ca, z + 0.42 * ca + i * 0.24 * sa, 0.08, 0.02, Y + 0.47, Y + 0.93, '#e8dcc4', a);
      wall(x - 0.45, z - 0.45, x + 0.45, z + 0.45, Y + 0.7); };
    const low = (x, z) => { box(x, z, 0.9, 0.6, Y + 0.38, Y + 0.44, '#5b3c27'); box(x, z, 0.8, 0.5, Y + 0.05, Y + 0.1, '#5b3c27'); for (const [u, v] of [[-0.4, -0.25], [0.4, -0.25], [-0.4, 0.25], [0.4, 0.25]]) box(x + u, z + v, 0.06, 0.06, Y, Y + 0.38, '#3e2a1c'); wall(x - 0.45, z - 0.3, x + 0.45, z + 0.3, Y + 0.5); };
    low(1679.4, -645.6); arm(1678.2, -645.4, -Math.PI / 2, '#6f8296'); arm(1680.6, -645.4, Math.PI / 2, '#8a8f8c', '#7a4a3a');
    low(1683.3, -645.6); arm(1682.2, -645.4, -Math.PI / 2, '#7d6a5c', '#4f6a86'); arm(1684.4, -645.4, Math.PI / 2, '#6f8296');
    face(words("THE LION'S DEN", 72, '#7a2230', '#f3e3c0'), 3.4, 0.53, R.mid + 0.2, Y + 2.5, -650, true); g.children[g.children.length - 1].rotation.y = Math.PI / 2; }
  // the Living Room: the student lounge next door, with a low stage and mic at the back, sofas round a rug, a TV,
  // bookshelves and board games
  { box(1667, R.z1 - 1.6, 8, 3.2, Y, Y + 0.35, '#4a3a2e'); wall(1663, R.z1 - 3.2, 1671, R.z1, Y + 0.4);
    box(1667, R.z1 - 0.32, 7.6, 0.05, Y + 0.35, Y + CH - 0.2, '#3a2a40'); face(words('THE LIVING ROOM', 64, '#3a2a40', '#f3ead9', 'Georgia, serif', 'OPEN MIC · GAME NIGHT · STUDY'), 4.6, 0.72, 1667, Y + 2.4, R.z1 - 0.38);
    box(1667.6, R.z1 - 1.6, 0.03, 0.03, Y + 0.35, Y + 1.85, '#1f2226'); add(new THREE.SphereGeometry(0.06, 6, 4).translate(1667.6, Y + 1.9, R.z1 - 1.6), '#444'); box(1665.5, R.z1 - 1.2, 0.5, 0.4, Y + 0.35, Y + 0.9, '#2b2b2b');
    box(1666.5, -650, 5.4, 3.6, Y + 0.01, Y + 0.02, '#8f6a8f');
    sofa(1666.5, -652.3, 3, 0, '#3f5a74'); sofa(1663.4, -650, 2.4, -Math.PI / 2, '#9e3b3b'); sofa(1669.6, -650, 2.4, Math.PI / 2, '#c9a25a');
    box(1666.5, -650, 1.6, 0.8, Y, Y + 0.4, '#6b4a35'); wall(1665.7, -650.4, 1667.3, -649.6, Y + 0.5); for (let i = 0; i < 3; i++) box(1666 + i * 0.4, -650, 0.3, 0.3, Y + 0.4, Y + 0.45, ['#c8392b', '#2f3d5c', '#e9b23f'][i]);
    for (const z of [-653.5, -648.5]) { box(R.x0 + 0.5, z, 0.4, 2.2, Y, Y + 2, '#6b4a35'); for (let s = 0; s < 4; s++) box(R.x0 + 0.55, z, 0.42, 2, Y + 0.2 + s * 0.45, Y + 0.5 + s * 0.45, ['#7a2e2e', '#2f4e7a', '#3d6b4a', '#b08a3e'][(s + (z > -650)) % 4]); wall(R.x0, z - 1.1, R.x0 + 0.75, z + 1.1, Y + 2); }
    box(R.mid - 0.2, -650.5, 0.06, 1.6, Y + 1.4, Y + 2.3, '#15181b'); }
  add(new THREE.BoxGeometry(14.4, 0.08, 1.7).rotateX(-0.3).translate(1681.5, Y + 3.2, FACE - 0.85), '#8e2d3c'); for (let i = 0; i < 12; i += 2) add(new THREE.BoxGeometry(1.2, 0.085, 1.71).rotateX(-0.3).translate(1674.9 + i * 1.2, Y + 3.205, FACE - 0.85), '#f0e6d2'); // the striped awning
  face(words("THE LION'S DEN", 88, '#2a2320', '#f3e3c0', 'Georgia, serif', 'STUDENT-RUN COFFEE'), 7.4, 1.15, 1681.5, Y + 4.15, FACE - 0.2); box(1681.5, FACE - 0.05, 7.6, 0.2, Y + 3.5, Y + 4.8, '#2a2320');
  face(words('THE LIVING ROOM', 76, '#2f3d5c', '#f3ead9'), 5.4, 0.84, 1666.7, Y + 3.8, FACE - 0.2); box(1666.7, FACE - 0.05, 5.6, 0.2, Y + 3.3, Y + 4.3, '#2f3d5c');

  // --- on the terrace: cafe tables, two pairs of easy chairs, planters, an A-board and strings of lights
  const table = (x, z, umb) => { add(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 12).translate(x, Y + 0.74, z), '#5b4030'); add(new THREE.CylinderGeometry(0.05, 0.16, 0.74, 6).translate(x, Y + 0.37, z), '#26292b');
    add(new THREE.CylinderGeometry(0.05, 0.04, 0.12, 8).translate(x + 0.14, Y + 0.82, z), '#f4f0e6');
    for (let j = 0; j < 3; j++) { const q = j * 2.09 + x, sx = x + Math.cos(q) * 0.85, sz = z + Math.sin(q) * 0.85; box(sx, sz, 0.42, 0.42, Y + 0.42, Y + 0.47, '#a3263b', -q); box(x + Math.cos(q) * 1.05, z + Math.sin(q) * 1.05, 0.05, 0.42, Y + 0.47, Y + 0.88, '#a3263b', q); box(sx, sz, 0.06, 0.06, Y, Y + 0.42, '#26292b'); }
    if (umb) { add(new THREE.CylinderGeometry(0.035, 0.035, 2.5, 5).translate(x, Y + 1.25, z), '#e9e6df'); add(new THREE.ConeGeometry(1.5, 0.5, 8).translate(x, Y + 2.55, z), umb); }
    block(x - 0.4, z - 0.4, x + 0.4, z + 0.4, Y + 0.75); };
  for (const [x, z, u] of [[1681.5, -660.6, '#a3263b'], [1685.4, -661.6, '#e8dcc0'], [1689.4, -660.4, '#a3263b'], [1692.4, -662], [1684.2, -658.4], [1688.4, -657.6]]) table(x, z, u);
  for (const [x, z, a] of [[1661.5, -661.8, 0], [1664.9, -661.8, Math.PI], [1667.8, -659.2, 0], [1671, -659.2, Math.PI]]) { box(x, z, 0.85, 0.85, Y + 0.12, Y + 0.45, '#6d7f6a'); box(x - Math.cos(a) * 0.36, z, 0.16, 0.85, Y + 0.45, Y + 0.95, '#5f705c'); for (const s of [-0.38, 0.38]) box(x, z + s, 0.8, 0.12, Y + 0.45, Y + 0.65, '#5f705c'); }
  for (const x of [1663.2, 1669.4]) box(x, x < 1665 ? -661.8 : -659.2, 0.8, 0.8, Y + 0.3, Y + 0.38, '#8a6446');
  for (const x of [1673.4, 1689.3, 1660.2]) { box(x, -656.4, 0.8, 0.8, Y, Y + 0.6, '#4a4642'); add(new THREE.IcosahedronGeometry(0.6, 1).scale(1, 1.3, 1).translate(x, Y + 1.2, -656.4), '#4d6c36'); }
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.7, 1.05, 0.05).rotateX(s * 0.2).translate(1675.6, Y + 0.52, -658.4 + s * 0.12), '#3a2f28'); face(sheet(256, 384, (c, w, h) => { c.fillStyle = '#20262a'; c.fillRect(0, 0, w, h); c.fillStyle = '#f3e3c0'; c.textAlign = 'center'; c.font = '700 40px Georgia, serif'; c.fillText('Drink', w / 2, 90); c.fillText('Special', w / 2, 138); c.font = '30px Georgia, serif'; c.fillText('Open', w / 2, 240); c.fillText('til midnight', w / 2, 280); }), 0.58, 0.85, 1675.6, Y + 0.56, -658.62);
  const poles = [1658.6, 1667.6, 1676.6, 1685.6, 1694.4];
  for (const x of poles) box(x, T.z0, 0.09, 0.09, Y, Y + 3.5, '#33373a');
  for (let i = 0; i < poles.length; i++) { const strand = (x0, z0, y0, x1, z1, y1) => { for (let t = 0.06; t < 1; t += 0.11) add(new THREE.IcosahedronGeometry(0.06, 0).translate(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 0.45, z0 + (z1 - z0) * t), '#ffe9a8');
      add(new THREE.CylinderGeometry(0.012, 0.012, Math.hypot(x1 - x0, z1 - z0), 3).rotateX(Math.PI / 2).rotateY(Math.atan2(x1 - x0, z1 - z0)).translate((x0 + x1) / 2, (y0 + y1) / 2 - 0.3, (z0 + z1) / 2), '#33373a'); };
    if (i) strand(poles[i - 1], T.z0, Y + 3.5, poles[i], T.z0, Y + 3.5); if (i && i < 4) strand(poles[i], T.z0, Y + 3.5, poles[i], FACE, Y + 3.5); }

  // --- Malone's north-east corner (Street View): a door under a blue awning, a white planter, and the old pine in its
  // round bed with a curved seat wall between the walk and Ignatian Circle
  { const y = hy(1711, -652.4); box(1711, -651.65, 1.5, 0.12, y, y + 2.3, '#3c4a55'); add(new THREE.BoxGeometry(2.8, 0.08, 1.3).rotateX(-0.45).translate(1711, y + 2.8, -652.3), '#2b4aa0');
    const px = 1719.4, pz = -655, py = hy(px, pz); box(px, pz, 4.4, 2, py - 0.8, py + 0.7, '#f2efe8'); block(px - 2.2, pz - 1, px + 2.2, pz + 1, py + 0.7, py - 0.8); for (let i = 0; i < 7; i++) add(new THREE.IcosahedronGeometry(0.55, 0).translate(px - 1.7 + i * 0.57, py + 0.95, pz + (i % 2 - 0.5) * 0.7), i % 3 ? '#4f6d3c' : '#c8264a');
    const cx = 1718.5, cz = -668.5, cy = hy(cx, cz); for (let i = 0; i < 16; i++) { if (i === 4 || i === 5) continue; const t = i / 16 * Math.PI * 2, x = cx + Math.cos(t) * 4.6, z = cz + Math.sin(t) * 4.6, b = hy(x, z); box(x, z, 1.86, 0.5, b - 0.6, b + 0.45, '#f2efe8', t + Math.PI / 2); }
    add(new THREE.CylinderGeometry(4.2, 4.2, 0.3, 24).translate(cx, cy + 0.02, cz), '#8a6b50');
    add(new THREE.CylinderGeometry(0.38, 0.6, 6, 8).rotateZ(0.12).translate(cx, cy + 3, cz), '#6d5340'); for (const [dx, dz, r] of [[2, 0.5, 0.7], [-2, 1, -0.7], [0.3, -2, 0.2]]) add(new THREE.CylinderGeometry(0.16, 0.3, 4.4, 6).rotateZ(-r).translate(cx + dx * 0.6, cy + 6.4, cz + dz * 0.5), '#6d5340');
    for (let i = 0; i < 9; i++) { const t = i * 2.4, r = 1 + (i % 4) * 1.15; add(new THREE.IcosahedronGeometry(1.9 + (i % 3) * 0.35, 1).scale(1.3, 0.55, 1.3).translate(cx + Math.cos(t) * r, cy + 8.2 + (i % 3) * 0.9, cz + Math.sin(t) * r), i % 2 ? '#4a6635' : '#58763f'); }
    block(cx - 0.6, cz - 0.6, cx + 0.6, cz + 0.6, cy + 6, cy - 1); }

  // --- QDOBA, in Malone's south-east corner under the pergola on Palm Walk
  { const y = hy(1711, -594); box(1711, -594.98, 9.5, 0.14, y, y + 2.7, '#2b2f33'); face(sheet(768, 256, (c, w, h) => { c.fillStyle = '#7a4a32'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9893f'; c.fillRect(0, h * 0.72, w, h * 0.28); c.fillStyle = '#f0c98a'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(70 + i * 126, 46, 15, 0, 7); c.fill(); } c.fillStyle = '#20262a'; for (let i = 0; i < 3; i++) c.fillRect(120 + i * 190, 84, 160, 56); }), 9, 2.3, 1711, y + 1.35, -594.88, true);
    for (let x = 1706.5; x <= 1715.6; x += 1.5) box(x, -594.84, 0.07, 0.07, y, y + 2.6, '#2b2f33'); face(words('QDOBA', 96, '#f4efe4', '#a6202c', 'Helvetica, Arial, sans-serif'), 3.3, 0.52, 1714.35, y + 2.7, -591.68, true); }
  const rec = { id: 'x_den_rooms', rings: [rect(R.x0, R.z0 - 0.2, R.x1, R.z1)], base: Y - 1, top: Y + 5.1, h: 6, solids: walls, floors: [{ x0: R.x0, x1: R.x1, z0: R.z0 - 0.2, z1: R.z1, y: Y }], ceiling: Y + CH - 0.3 };
  grid.add(rec, R.x0, R.z0 - 0.2, R.x1, R.z1);
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(glassPos, 3)); gg.computeVertexNormals();
  g.add(new THREE.Mesh(gg, new THREE.MeshBasicMaterial({ color: '#9fb6c2', transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide, fog: true })));
  g.add(k.mesh(material, 0)); g.name = 'lions-den';
  return g;
}
