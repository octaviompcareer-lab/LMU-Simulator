// campusCore.js: detail for the middle of campus (around Malone) and the east side (Palm North to the tennis courts).
//
// prepareCore(data) fixes the map data before anything is built:
// - retain the Palm North and South outlines and link their courts to Doheny and the Academic Resource Center;
// - areas: Regents Terrace (paving west of Malone), the pool deck, the tennis courts' surround and two parking lots.
// buildCore(heightAt, material) adds the things that stand on them: the terrace's balustrade, steps, umbrellas and
// lamps; the Foley's reflecting pool on its west face; the Lair's patio, canopy and sign in Malone's courtyard;
// Palm Walk's pergola terrace and the strip in front of Foley Annex; the pool (water, lanes, starting blocks, deck chairs, fence); the tennis courts (blue courts,
// nets, windscreen fence, light poles).
import * as THREE from 'three';
import { kit } from './landmarks/kit.js';

const rect = (x0, z0, x1, z1) => [x0, z0, x1, z0, x1, z1, x0, z1];
const POOL = { x0: 1760, x1: 1808, z0: -380, z1: -352 }, DECK = { x0: 1752, x1: 1815, z0: -383, z1: -343 };
const TERRACE = { x0: 1590, x1: 1621.5, z0: -655.6, z1: -632.5 }; // between St. Robert's and Malone; the half-round steps are in sunkenGarden.js
const POOLF = { x0: 1633.5, x1: 1642.5, z0: -571, z1: -541 }; // Foley's reflecting pool, along its west face (satellite)
const LAIR = { x0: 1643.2, x1: 1669, z0: -615, z1: -598 };       // the Lair's patio in the notch of Malone's south-west corner

export function prepareCore(data) {
  const byId = Object.fromEntries(data.buildings.map(b => [b.id, b]));
  // The baked rings already capture the projecting bays and unequal wings.
  for (const [id,name,h] of [['w420829713','Palm North Hall',15.95],
    ['w1377073412','Palm South Apartments',15.95],['w420829695','Doheny Hall',18.92]]) {
    if (byId[id]) Object.assign(byId[id],{name,h});
  }
  // Keep the planted courts open to Palm Walk. The old diagonal paths across
  // the seating terraces are replaced by the straight walk beside the lawn.
  data.paths = data.paths.filter(({p}) => p[0] !== 1778.4 || p[1] !== -588.4);
  data.paths.push(
    { k:'path', w:2.8, p:[1795,-640,1795,-568.8,1821.9,-568.8] },
    { k:'path', w:2.8, p:[1795,-610.4,1831.9,-609.8,1861.2,-609] },
    { k:'path', w:2.4, p:[1795,-568.8,1795,-545,1776,-545] });
  for (const span of [[1754,-644,1803,-598],[1771,-599,1797,-592],
    [1735,-592.6,1800,-582.4],[1775.7,-583,1797,-537],[1754,-559.7,1776,-537],
    [1831,-579,1838.6,-566]]) data.areas.push({ k:'paving', rings:[rect(...span)] });
  if (byId.w420831181) { byId.w420831181.name = 'Academic Resource Center'; byId.w420831181.roof = 'hipped'; }
  // around Regents Terrace (top-down aerial): St Robert's south garden is lawn under big trees with a walk along the hall
  // and one cutting diagonally down to Palm Walk; the notch by the Lair is lawn; Palm Walk is paved right across the
  // foot of the terrace walks; the map's doubled walks beside the terrace lawn are dropped for the terrace's own
  data.paths = data.paths.filter(p => !(p.p.length <= 6 && [1590, 1618].some(x => Math.abs(p.p[0] - x) < 1 && Math.abs(p.p[2] - x) < 1) && p.p[1] < -630 && p.p[3] > -600));
  const same = (p, q) => Math.abs(p[0] - q[0]) < 1 && Math.abs(p[1] - q[1]) < 1;
  data.paths = data.paths.filter(p => !same(p.p, [1495, -607]) && !same(p.p, [1568, -618]));   // the garden's stray map walks
  data.areas.push({ k: 'grass', rings: [rect(1506, -616.8, 1588.5, -593)] }, { k: 'grass', rings: [rect(1622.8, -620.6, 1631.4, -614.6)] }, { k: 'grass', rings: [rect(1622.8, -614.6, 1643, -597.6)] },
    { k: 'paving', rings: [rect(1502, -592.6, 1622, -579.6)] });
  for (const [x, z] of [[1559, -601], [1574, -606.5], [1537, -604], [1527, -598], [1566, -596.5]]) data.trees.push(x, z);
  // the mall's lawns are kept clear of the map's trees (its own rows of trees are built here)
  { const t = data.trees, keep = []; for (let i = 0; i < t.length; i += 2) if (!(t[i] > 1589 && t[i] < 1617 && t[i + 1] > -580 && t[i + 1] < -384)) keep.push(t[i], t[i + 1]); data.trees = keep; }
  // the lawn south of Regents Terrace has only its own palms (built here); drop the map's trees there
  { const t = data.trees, keep = []; for (let i = 0; i < t.length; i += 2) if (!(t[i] > 1592 && t[i] < 1622 && t[i + 1] > -634 && t[i + 1] < -600)) keep.push(t[i], t[i + 1]); data.trees = keep; }
  data.areas.push(
    { k: 'paving', name: 'Regents Terrace', rings: [rect(TERRACE.x0, TERRACE.z0, TERRACE.x1, TERRACE.z1)] },
    { k: 'paving', rings: [rect(1624.5, POOLF.z0 - 1, POOLF.x1 + 0.5, POOLF.z1 + 1)] },
    { k: 'paving', rings: [rect(LAIR.x0, LAIR.z0 - 1, LAIR.x1 + 1, LAIR.z1 + 0.5)] },
    { k: 'paving', rings: [rect(1622.8, -631.8, 1650, -625.3)] },                   // the walk along Malone's south face
    { k: 'paving', rings: [rect(1633.2, -626.4, 1646.3, -616.4)] },                 // the patio's upper arm
    { k: 'grass', rings: [rect(1595, -632.5, 1619, -600)] },
    { k: 'paving', name: 'Palm Walk', rings: [rect(1622, -592.6, 1718, -579.6)] },
    // the mall running south from Palm Walk (aerial): concrete walks either side of a chain of lawns and a paved court
    { k: 'paving', rings: [rect(1590, -580, 1594.5, -399)] }, { k: 'paving', rings: [rect(1611.5, -580, 1616, -399)] },
    { k: 'paving', rings: [rect(1584, -400, 1622, -376.5)] },                          // the forecourt at Ignatian Circle's roundabout
    ...[[-579.5, -558], [-552, -516.5], [-510.5, -482], [-477, -440], [-434, -401]].map(([z0, z1]) => ({ k: 'grass', rings: [rect(1595, z0, 1611, z1)] })),
    ...[-558, -516.5, -482, -440].map(z => ({ k: 'paving', rings: [rect(1594.5, z, 1611.5, z + 6)] })),
    ...[-548, -471.5].map(z => ({ k: 'paving', rings: [rect(1598.3, z, 1607.6, z + 27)] })),   // the two sunken-ledge courts   // the wide concrete walk east of Foley's pool
    { k: 'paving', rings: [rect(1698.5, -582.2, 1718, -575)] },                     // the strip in front of Foley Annex
    { k: 'paving', name: 'LMU Pool', rings: [rect(DECK.x0, DECK.z0, DECK.x1, DECK.z1)] },
    { k: 'paving', name: 'East Campus Parking', rings: [rect(1864, -582, 1876, -440)] },
    { k: 'paving', name: 'Engineering Lot', rings: [rect(1813, -454, 1872, -404)] },
  );
}

export function buildCore(heightAt, material) {
  const k = kit(), { box, add } = k, g = new THREE.Group(), flags = [];
  const hy = (x, z) => heightAt(x, z);
  const top = (x0, x1, z0, z1) => { let m = -1e9; for (let x = x0; x <= x1; x += 2) for (let z = z0; z <= z1; z += 2) m = Math.max(m, hy(x, z)); return m; };
  const tiles = (x0, x1, z0, z1, col, s = 3) => { for (let x = x0; x < x1 - 0.01; x += s) for (let z = z0; z < z1 - 0.01; z += s) { const w = Math.min(s, x1 - x), d = Math.min(s, z1 - z), y = hy(x + w / 2, z + d / 2); box(x + w / 2, z + d / 2, w + 0.02, d + 0.02, y - 0.6, y + 0.06, col); } };
  const C = { stone: '#e6d9bf', cap: '#f2e8d4', rail: '#2d3331', water: '#3d8fb5', deep: '#2b6f95', lane: '#e9e4d6',
    court: '#3a6ea5', courtOut: '#4f8a5e', line: '#f4f1e8', fence: '#2c3a33', umb: ['#a3263b', '#2f3d5c', '#e8dcc0'], wood: '#8a6a4a' };

  // --- Regents Terrace (1958): open pink concrete paving with bands of slate, teal and rose pavers, no railings. Across
  // it a low white seat wall faces the Sunken Garden, its middle block lettered REGENTS TERRACE 1958 over a bronze
  // plaque, white planter boxes at its ends and flowers behind; south of it a small lawn with two tall palms
  { const T = TERRACE, y = hy((T.x0 + T.x1) / 2, T.z0);
    for (let x = T.x0; x < T.x1 - 0.01; x += 1.5) for (let z = T.z0; z < T.z1 - 0.01; z += 1.5) {
      const w = Math.min(1.5, T.x1 - x), yy = hy(x + w / 2, z + 0.75); box(x + w / 2, z + 0.75, w + 0.02, 1.52, yy - 0.6, yy + 0.06, (Math.floor(x / 1.5) + Math.floor(z / 1.5)) % 2 ? '#d49685' : '#cf8f7f'); }
    const band = ['#7d8291', '#8fa9a6', '#b87a6e', '#6f7585'];
    for (const zz of [-651.5, -647, -637]) for (let x = T.x0 + 0.3, i = 0; x < T.x1 - 1.8; x += 1.9, i++) { const yy = hy(x + 0.9, zz) + 0.065; box(x + 0.9, zz, 1.8, 0.5, yy - 0.01, yy, band[(((i * 7 + Math.round(zz)) % 4) + 4) % 4]); }
    // the seat wall, centred on the terrace at z -642.6, facing north
    const WZ = -642.6, wy = hy(1606.8, WZ) + 0.06, white = '#f1eee8';
    for (const [x0, x1] of [[1597.6, 1605.5], [1608.1, 1616]]) {
      box((x0 + x1) / 2, WZ + 0.25, x1 - x0, 0.5, wy, wy + 0.9, white);           // back
      box((x0 + x1) / 2, WZ - 0.25, x1 - x0, 0.6, wy, wy + 0.45, '#e8e4dc');      // seat
      box((x0 + x1) / 2, WZ - 0.25, x1 - x0, 0.66, wy + 0.42, wy + 0.48, white);
    }
    box(1606.8, WZ, 2.6, 1.0, wy, wy + 1.25, white);                              // the lettered block
    box(1606.8, WZ - 0.51, 1.0, 0.03, wy + 0.25, wy + 0.6, '#2c2620');            // plaque
    for (const x of [1595.8, 1617.8]) box(x, WZ - 0.2, 3.6, 1.6, wy, wy + 1.0, white); // planter boxes at the ends
    box(1606.8, WZ + 1.3, 22, 1.6, wy, wy + 0.6, white);                          // the planter behind
    for (let x = 1596.5; x < 1617.5; x += 0.9) add(new THREE.IcosahedronGeometry(0.45, 0).scale(1.1, 0.7, 1.1).translate(x, wy + 0.85, WZ + 1.3 + (hash2(x) - 0.5) * 0.6),
      hash2(x + 3) > 0.7 ? '#e8e2ea' : hash2(x + 5) > 0.6 ? '#c23b5a' : '#5e7d3c');
    for (const x of [1596.2, 1617.4]) { const H = 3.5; k.add(new THREE.CylinderGeometry(0.25, 0.3, H, 7).translate(x, wy + 1 + H / 2, WZ - 0.2), '#7d6e58');
      for (let j = 0; j < 12; j++) { const q = j / 12 * Math.PI * 2; k.add(new THREE.ConeGeometry(0.45, 2.6, 4).scale(1, 1, 0.25).translate(0, 1.3, 0).rotateX(Math.PI / 2 + 0.4).rotateY(-q + Math.PI / 2).translate(x, wy + 1 + H, WZ - 0.2), j % 2 ? '#6d8a45' : '#5d7d3c'); } }
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6).rotateY(Math.PI), new THREE.MeshBasicMaterial({ map: regentsTexture(), transparent: true, toneMapped: false }));
    sign.position.set(1606.8, wy + 0.95, WZ - 0.515); g.add(sign);
    // the two side entrances (Street View): St. Robert's east door on the west, Malone's west door on the east
    const flowers = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), an = Math.atan2(z1 - z0, x1 - x0), y = hy((x0 + x1) / 2, (z0 + z1) / 2) + 0.06;
      box((x0 + x1) / 2, (z0 + z1) / 2, L, 1.6, y, y + 0.35, white, an); box((x0 + x1) / 2, (z0 + z1) / 2, L - 0.2, 1.4, y + 0.35, y + 0.37, '#6a5238', an);
      for (let t = 0.4; t < L - 0.3; t += 0.55) { const fx = x0 + Math.cos(an) * t, fz = z0 + Math.sin(an) * t;
        add(new THREE.IcosahedronGeometry(0.32, 0).scale(1.3, 0.5, 1.3).translate(fx, y + 0.48, fz + (hash2(t) - 0.5) * 0.6), hash2(t + 9) > 0.45 ? '#d98bb8' : '#5d7e3c'); } };
    const label = (text, sub, x, y, z, w, rot) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4).rotateY(rot), new THREE.MeshBasicMaterial({ map: plaqueTexture(text, sub), transparent: true, toneMapped: false }));
      m.position.set(x, y, z); g.add(m); };
    { // St. Robert's: a pale door surround on its east end, lettering over a dark doorway, lamps, hedged planter walls
      const x = 1582, z = -637, y0 = hy(1584, z) + 0.06;
      box(x + 0.25, z, 0.5, 4.2, y0, y0 + 3.6, '#ece7dd'); box(x + 0.52, z, 0.06, 1.8, y0, y0 + 2.4, '#2a2c2e');
      box(x + 0.55, z, 0.3, 4.6, y0 + 3.6, y0 + 3.8, '#f4f0e8');
      label("ST ROBERT'S", 'HALL', x + 0.56, y0 + 3.0, z, 1.8, Math.PI / 2);
      for (const dz of [-1.5, 1.5]) { box(x + 0.6, z + dz, 0.2, 0.2, y0 + 2.0, y0 + 2.4, '#2d2a26'); add(new THREE.SphereGeometry(0.1, 6, 5).translate(x + 0.65, y0 + 2.2, z + dz), '#fff2cc'); }
      box(x + 1.1, z, 1.6, 2.6, y0, y0 + 0.15, '#ddd6c9');                                                    // step
      for (const s2 of [-1, 1]) { box(x + 1.6, z + s2 * 5, 3.2, 5.4, y0, y0 + 0.6, white);                 // hedged planters either side
        for (let j = 0; j < 5; j++) add(new THREE.IcosahedronGeometry(0.6, 0).scale(1.2, 0.8, 1.2).translate(x + 1.6, y0 + 1.0, z + s2 * (3 + j * 1.0)), j % 2 ? '#5f7f3a' : '#6c8c42'); }
      flowers(1590.5, -655, 1590.5, -645); flowers(1590.5, -632.5, 1593, -629);
    }
    { // Malone: a projecting entry bay with a tall window, its name over a glass door, a seal, steps up and planters
      const x = 1623, z = -639.5, y0 = hy(1621, z) + 0.06, yd = y0 + 0.6;
      box(x - 0.3, z, 0.6, 7, y0, y0 + 9.5, '#efe9df'); box(x - 0.65, z, 0.15, 7.4, y0 + 9.5, y0 + 9.9, '#f6f2ea'); // the bay, its cap
      box(x - 0.62, z, 0.1, 1.9, yd, yd + 2.7, '#2a3238'); for (const dz of [-0.45, 0.45]) box(x - 0.66, z + dz, 0.05, 0.06, yd, yd + 2.7, '#1a1c1e'); // glass door
      box(x - 0.62, z, 0.1, 3.0, y0 + 5.2, y0 + 8.3, '#2f3a44');                                                     // the tall window
      for (let t = 1; t < 4; t++) { box(x - 0.66, z - 1.5 + t * 0.75, 0.04, 0.06, y0 + 5.2, y0 + 8.3, '#16181a'); box(x - 0.66, z, 0.04, 3.0, y0 + 5.2 + t * 0.78, y0 + 5.26 + t * 0.78, '#16181a'); }
      box(x - 0.8, z, 0.35, 7.2, y0 + 4.2, y0 + 4.5, '#f6f2ea');                                                    // ledge
      label('LORENZO M. MALONE', 'CENTER', x - 0.67, y0 + 3.5, z, 3.4, -Math.PI / 2);
      add(new THREE.CylinderGeometry(0.75, 0.75, 0.08, 24).rotateZ(Math.PI / 2).translate(x - 0.02, y0 + 6.8, z - 5.5), '#d9d2c4'); // the seal
      for (let i = 0; i < 4; i++) box(x - 1.0 - i * 0.4, z, 0.42, 6.5, y0 - 0.3, y0 + 0.6 - i * 0.15, i % 2 ? '#d8d2c6' : '#ddd7cb');            // steps
      for (const s2 of [-1, 1]) { box(x - 1.8, z + s2 * 4.6, 2.2, 2.4, y0, y0 + 0.7, white); palm(k, x - 1.8, y0 + 0.7, z + s2 * 4.6, 3.2);
        for (let j = 0; j < 3; j++) add(new THREE.IcosahedronGeometry(0.5, 0).scale(1.2, 0.7, 1.2).translate(x - 1.3 - j * 0.5, y0 + 1.0, z + s2 * (3.8 + j * 0.6)), '#4f6e38'); }
      flowers(1620.5, -652, 1617, -655.3); flowers(1621, -630.5, 1617.5, -633);
    }
    // the lawn below: two tall palms
    for (const [x, z] of [[1597.6, -621.5], [1616, -621.5]]) palm(k, x, hy(x, z), z, 17);
    // the terrace's south edge: a low white curb wall bowing gently out over the lawn (Street View)
    for (let i = 0; i < 16; i++) { const x0 = 1591 + i * 1.9, x1 = x0 + 1.9, bow = t => -632.6 + 1.2 * Math.sin(Math.PI * (t - 1591) / 30.4);
      const za = bow(x0), zb = bow(x1), yy = hy((x0 + x1) / 2, (za + zb) / 2) + 0.06;
      box((x0 + x1) / 2, (za + zb) / 2 + 0.2, Math.hypot(x1 - x0, zb - za) + 0.04, 0.45, yy - 0.3, yy + 0.5, white, Math.atan2(zb - za, x1 - x0)); }
    // walks down both sides of the lawn
    for (const x of [1593.3, 1620.7]) for (let z = -631; z < -600; z += 2) { const yy = hy(x, z + 1); box(x, z + 1, 2.6, 1.98, yy - 0.4, yy + 0.05, '#d6d2ca'); }
    // west of the lawn: a long white planter of ornamental grasses and red-flowering shrubs
    { const yy = hy(1589.5, -620); box(1589.5, -620, 2.4, 20, yy - 0.3, yy + 0.55, white);
      for (let z = -629.5; z < -610.5; z += 0.8) add(new THREE.ConeGeometry(0.55, 1.2 + hash2(z) * 0.5, 5).translate(1589.5 + (hash2(z + 2) - 0.5) * 1.2, yy + 1.1, z), hash2(z + 4) > 0.75 ? '#b8432f' : hash2(z + 6) > 0.4 ? '#a8946a' : '#7c8a4c'); }
    // east of the lawn, in the notch west of Malone: the lion sculpture on a plinth behind tall glass panels
    { const x = 1628.2, z = -609, yy = hy(x, z) + 0.06, stone = '#e9e5dd';
      box(x, z, 4.5, 2.2, yy, yy + 0.9, '#dcd7cd');
      box(x, z, 2.6, 0.9, yy + 0.9, yy + 1.9, stone);                                           // body
      box(x - 1.2, z, 0.9, 0.85, yy + 1.5, yy + 2.6, stone); box(x - 1.65, z, 0.5, 0.6, yy + 1.9, yy + 2.4, stone); // head, muzzle
      add(new THREE.IcosahedronGeometry(0.62, 0).scale(1, 1.1, 1.1).translate(x - 1.1, yy + 2.25, z), stone);   // mane
      for (const dx of [-0.9, 0.9]) for (const dz of [-0.3, 0.3]) box(x + dx, z + dz, 0.3, 0.25, yy + 0.9, yy + 1.4, stone); // legs
      box(x + 1.4, z, 0.6, 0.15, yy + 1.6, yy + 1.75, stone, -0.5);                               // tail
      const glass = new THREE.MeshBasicMaterial({ color: '#cfe3e6', transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });
      for (let i = 0; i < 5; i++) { const pz = z - 5 + i * 2.5; g.add(new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4).rotateY(Math.PI / 2).translate(x + 3.2, yy + 1.4, pz), glass));
        box(x + 3.2, pz - 1.2, 0.08, 0.08, yy, yy + 2.6, '#c8ccd0'); }
      box(x + 3.2, z, 0.08, 12.5, yy + 2.6, yy + 2.68, '#c8ccd0'); }
    // the lawn's open south end: low white bench walls along the walk, with gaps for the paths (Street View)
    for (const [x0, x1] of [[1588, 1592], [1595, 1605], [1608.5, 1618.5], [1622, 1626]]) { const zz = -599.3, yy = hy((x0 + x1) / 2, zz) + 0.04;
      box((x0 + x1) / 2, zz, x1 - x0, 0.9, yy - 0.3, yy + 0.5, white); }
    g.userData.terrace = { y, ...T };
  }

  // --- the mall south of Palm Walk (aerial, looking north to Regents Terrace): lawns in low concrete curbs, a paved
  // court with red-flowering planter boxes and benches, rows of shade trees down the west side and trees and palms
  // down the east side towards Foley's pool
  { const curb = (x0, z0, x1, z1) => { for (const [x, z, w, d] of [[(x0 + x1) / 2, z0, x1 - x0, 0.3], [(x0 + x1) / 2, z1, x1 - x0, 0.3], [x0, (z0 + z1) / 2, 0.3, z1 - z0], [x1, (z0 + z1) / 2, 0.3, z1 - z0]]) {
        const y = hy(x, z); box(x, z, w, d, y - 0.3, y + 0.18, '#e6e1d6'); } };
    for (const [z0, z1] of [[-579.5, -558], [-552, -516.5], [-510.5, -482], [-477, -440], [-434, -401]]) curb(1595, z0, 1611, z1);
    const planter = (x, z, w, d) => { const y = hy(x, z); box(x, z, w, d, y - 0.2, y + 0.6, '#ece7dc'); box(x, z, w - 0.3, d - 0.3, y + 0.5, y + 0.65, '#6b4f3a');
      for (let i = 0; i < Math.round(w * d * 1.2); i++) { const px = x + (hash2(x * 3 + i) - 0.5) * (w - 0.6), pz = z + (hash2(z * 5 + i * 7) - 0.5) * (d - 0.6);
        add(new THREE.IcosahedronGeometry(0.2, 0).translate(px, y + 0.78, pz), i % 3 ? '#c23a4a' : '#4f7a38'); } };
    // two matching courts set into the lawns, one beside Foley's pool and one beside Seaver (top-down aerials, Street
    // View): a long paved rectangle edged by low tan-brick seat ledges, broken at the middle on both long sides, white
    // square planters of red cordyline at the four corners, a planter with a spiky yucca in the middle, and short
    // ledges across each end that run on to the east walk
    const cordyline = (x, y, z, n, col) => { for (let j = 0; j < n; j++) add(new THREE.ConeGeometry(0.07, 1.3, 3).translate(0, 0.65, 0).rotateZ(0.25 + 0.5 * hash2(j + x)).rotateY(j * 2.4 + z).translate(x, y, z), col(j)); };
    const ledge = (x0, z0, x1, z1) => { const x = (x0 + x1) / 2, z = (z0 + z1) / 2, w = Math.max(0.5, x1 - x0), d = Math.max(0.5, z1 - z0), y = hy(x, z);
      box(x, z, w, d, y - 0.2, y + 0.42, '#c49a68'); box(x, z, w + 0.08, d + 0.08, y + 0.42, y + 0.5, '#d4ae7c'); };
    for (const zN of [-548, -471.5]) { const zS = zN + 27, xW = 1598.4, xE = 1607.5;
      for (const [x, z] of [[xW, zN], [xE, zN], [xW, zS], [xE, zS]]) { const y = hy(x, z);
        box(x, z, 3.0, 3.0, y - 0.2, y + 0.8, '#f1eee7'); box(x, z, 2.6, 2.6, y + 0.72, y + 0.84, '#6b4f3a');
        cordyline(x, y + 0.84, z, 22, j => j % 3 ? '#8e2e3c' : '#a8404a'); }
      ledge(xW, zN + 1.6, xW, zN + 8.8); ledge(xW, zN + 15, xW, zN + 25.4);             // west side, broken at the middle
      ledge(xE, zN + 1.6, xE, zN + 11.7); ledge(xE, zN + 15.1, xE, zN + 25.4);          // east side
      for (const z of [zN, zS]) { ledge(1599.9, z, 1606, z); ledge(1609, z, 1611.2, z); } // across the ends, and on to the walk
      { const x = 1602.9, z = zN + 13.5, y = hy(x, z); box(x, z, 3.2, 3.0, y - 0.2, y + 0.55, '#f1eee7'); box(x, z, 2.8, 2.6, y + 0.48, y + 0.6, '#6b4f3a');
        cordyline(x, y + 0.6, z, 30, j => j % 2 ? '#6f7a3c' : '#8c8f4a'); } }
    // lamp posts with banners down both walks, a bronze plaque on the lawn edge
    for (let z = -572; z < -400; z += 16) for (const x of [1592, 1614]) { const y = hy(x, z);
      add(new THREE.CylinderGeometry(0.08, 0.1, 5.0, 6).translate(x, y + 2.5, z), '#2c3133');
      box(x, z + 0.45, 0.04, 0.8, y + 3.1, y + 4.5, (Math.round(z) & 1) ? '#7d1f2e' : '#1f2b4a'); }
    { const y = hy(1593, -515); box(1593.2, -515, 0.1, 1.2, y + 0.4, y + 1.3, '#5b4330'); box(1593.2, -515, 0.12, 0.08, y, y + 0.45, '#2c3133'); }
    // shade trees down the west side, trees and palms down the east side
    for (let z = -576; z < -402; z += 7.5) { if ([-555, -513.5, -479, -437].some(c => Math.abs(z - c) < 3)) continue;
      const y = hy(1587.5, z); add(new THREE.CylinderGeometry(0.2, 0.28, 3.2, 6).translate(1587.5, y + 1.6, z), '#6f5d48');
      add(new THREE.IcosahedronGeometry(3.0, 0).scale(1, 0.8, 1).translate(1587.5, y + 4.6, z), (Math.round(z) & 1) ? '#4f6f35' : '#5a7a3c'); }
    for (let z = -574; z < -402; z += 9) { const x = 1618.5, y = hy(x, z);
      if (Math.round(z / 9) % 2) palm(k, x, y, z, 12 + (Math.abs(z) % 3));
      else { add(new THREE.CylinderGeometry(0.22, 0.3, 3.5, 6).translate(x, y + 1.75, z), '#6f5d48'); add(new THREE.IcosahedronGeometry(3.2, 0).scale(1, 0.85, 1).translate(x, y + 5, z), '#4c6b33'); } }
  }

  // --- the mall's foot (aerial): a paved forecourt with a row of bollards where it meets Ignatian Circle, and the
  // planted island in the middle of the roundabout ringed by a yellow curb
  { for (let x = 1590.5; x <= 1616; x += 2.8) { const y = hy(x, -379); box(x, -379, 1.1, 0.5, y - 0.1, y + 0.5, '#d4cfc4'); }   // low concrete blocks
    // three flagpoles at the head of the mall (Street View): the Stars and Stripes, California's and the LMU flag
    flags.push(...[[1598, -384, 'us'], [1603, -384, 'ca'], [1608, -384, 'lmu']].map(([x, z, f]) => { const y = hy(x, z);
      add(new THREE.CylinderGeometry(0.07, 0.11, 15, 8).translate(x, y + 7.5, z), '#c9ccce'); add(new THREE.SphereGeometry(0.16, 8, 6).translate(x, y + 15.1, z), '#d8c27a');
      box(x, z, 1.2, 1.2, y - 0.1, y + 0.25, '#cfc9bd'); return [x + 1.1, y + 13.4, z, f]; }));
    // the roads at the roundabout: concrete curbs round the ring and the island, white yield lines and lane dashes
    { const cx0 = 1600.5, cz0 = -364;
      for (let i = 0; i < 60; i++) { const q = (i + 0.5) / 60 * Math.PI * 2, r = 12.6, px = cx0 + Math.cos(q) * r, pz = cz0 + Math.sin(q) * r;
        if ([0.35, 1.55, 3.05, 4.75].some(a => Math.abs(((q - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI) > Math.PI - 0.42)) continue;   // gaps at the four legs
        add(new THREE.BoxGeometry(0.3, 0.22, r * Math.PI * 2 / 60 + 0.05).rotateY(-q).translate(px, hy(px, pz) + 0.03, pz), '#d9d4ca'); }
      for (let i = 0; i < 24; i += 2) { const q = (i + 0.5) / 24 * Math.PI * 2, r = 8.6, px = cx0 + Math.cos(q) * r, pz = cz0 + Math.sin(q) * r;
        add(new THREE.BoxGeometry(0.12, 0.04, 1.4).rotateY(-q).translate(px, hy(px, pz) + 0.14, pz), '#efece4'); } }
    const cx = 1600.5, cz = -364, y = hy(cx, cz);
    for (let i = 0; i < 72; i++) { const q0 = i / 72 * Math.PI * 2, q1 = (i + 1) / 72 * Math.PI * 2, qm = (q0 + q1) / 2, rm = 9;   // the roundabout's ring of road
      const px = cx + Math.cos(qm) * rm, pz = cz + Math.sin(qm) * rm, py = hy(px, pz);
      add(new THREE.BoxGeometry(7, 0.3, rm * (q1 - q0) + 0.4).rotateY(-qm).translate(px, py - 0.08, pz), '#6f665d'); }
    add(new THREE.CylinderGeometry(5.4, 5.6, 0.4, 28).translate(cx, y + 0.05, cz), '#d8b74a');
    add(new THREE.CylinderGeometry(5.0, 5.0, 0.45, 28).translate(cx, y + 0.1, cz), '#7a6a4a');
    for (let i = 0; i < 40; i++) { const r = 4.4 * Math.sqrt(hash2(i * 1.7)), q = hash2(i * 3.1) * Math.PI * 2;
      add(new THREE.IcosahedronGeometry(0.45 + hash2(i) * 0.3, 0).translate(cx + Math.cos(q) * r, y + 0.6, cz + Math.sin(q) * r), i % 5 == 0 ? '#c2a14a' : i % 3 ? '#6f8a44' : '#8f9a52'); } }

  // --- Von der Ahe's east face on the mall (Street View): white piers framing tall brown brick panels over a glazed
  // ground floor, and a flight of steps up to its door
  { const x = 1579.15, y = hy(1580, -545);
    // (the piers and brick panels are drawn all round the building in academicQuad.js)
    // a broad flight up from the mall to the lobby (Street View): a landing, seven risers, three steel handrails
    const zc = -544.45, W = 11, R = 0.16, T = 0.42, x0 = 1579.3;
    box(x0 + 1, zc, 2, W, y - 0.4, y + 7 * R, '#d8d3c8');
    for (let i = 0; i < 7; i++) box(x0 + 2 + i * T + T / 2, zc, T, W, y - 0.4, y + (7 - i - 0.5) * R, '#d8d3c8');
    for (const dz of [-W / 2 + 0.3, -1.6, W / 2 - 0.3]) { const xa = x0 + 2, xb = x0 + 2 + 7 * T;
      add(new THREE.BoxGeometry(Math.hypot(xb - xa, 7 * R), 0.05, 0.05).rotateZ(-Math.atan2(7 * R, xb - xa)).translate((xa + xb) / 2, y + 3.5 * R + 0.9, zc + dz), '#aeb3b5');
      box(x0 + 1, zc + dz, 2, 0.05, y + 7 * R + 0.85, y + 7 * R + 0.92, '#aeb3b5');
      for (const x of [xa, (xa + xb) / 2, xb]) box(x, zc + dz, 0.05, 0.05, y + (7 - (x - xa) / T) * R, y + (7 - (x - xa) / T) * R + 0.92, '#aeb3b5'); }
    // blue bins and bike rack by the door
    for (const dz of [-3.2, 2.8]) box(1580.6, zc + dz, 0.6, 0.6, y + 7 * R, y + 7 * R + 1.0, '#2c3f73'); }

  // Palm North: two seating terraces separated by the long rectangular green.
  // Follow the grade instead of resting a flat lawn above the sloping paving.
  {
    const surface = (x0,z0,x1,z1,c,lift) => {
      const geo = new THREE.PlaneGeometry(x1-x0,z1-z0,Math.ceil(x1-x0),Math.ceil(z1-z0))
        .rotateX(-Math.PI/2).translate((x0+x1)/2,0,(z0+z1)/2);
      const p = geo.attributes.position;
      for (let i=0; i<p.count; i++) p.setY(i,hy(p.getX(i),p.getZ(i))+lift);
      add(geo,c);
    };
    for (const [x,z,X,Z] of [[1774.5,-625.9,1793,-599.9],[1779,-562.8,1787.5,-550]]) {
      surface(x-0.35,z-0.35,X+0.35,Z+0.35,'#f0e3cb',0.052);
      surface(x,z,X,Z,'#92a85b',0.084);
    }
    // Sandstone panels on Palm Walk, with the centre open all the way to Doheny.
    for (let i=0;i<20;i++) for (let j=0;j<4;j++) {
      const x=1737+i*3.1, z=-592.62+j*2.54;
      surface(x,z,x+3.06,z+2.5,(i+j)%2 ? '#d9c4a8' : '#ddc9af',0.045);
    }
    const bed = (x,z,w,d) => {
      surface(x-w/2,z-d/2,x+w/2,z+d/2,'#876948',0.065);
      for (let i=0;i<Math.ceil(w*d*0.67);i++) {
        const px=x+(hash2(x+i)-0.5)*(w-0.7), pz=z+(hash2(z+i*17)-0.5)*(d-0.7);
        add(new THREE.IcosahedronGeometry(0.48,0).scale(1.2,0.82,1).translate(px,hy(px,pz)+0.38,pz),
          ['#587340','#808d50','#65804a','#86956c','#98535a'][i%5]);
      }
    };
    for (const spec of [[1784,-629.4,18,2.5],[1798,-622,3.6,18],[1799,-601.4,3.4,14],
      [1799,-577,3.5,11],[1765,-621,2,18],[1792,-559,3,10],[1824,-580.9,10,1.7]]) bed(...spec);
    // Low outdoor tables, benches and burnt-orange parasols.
    const table = (x,z,shade) => {
      const y=hy(x,z);
      box(x,z,1.85,0.86,y+0.72,y+0.8,'#9e7551');
      for (const s of [-1,1]) {
        box(x,z+s*0.83,1.85,0.4,y+0.4,y+0.49,'#ac825a');
        box(x+s*0.66,z,0.09,2,y+0.32,y+0.41,C.rail);
        box(x+s*0.66,z,0.1,0.56,y-0.12,y+0.73,C.rail);
      }
      if (!shade) return;
      add(new THREE.CylinderGeometry(0.04,0.055,2.7,6).translate(x,y+1.35,z),C.rail);
      add(new THREE.ConeGeometry(1.95,0.58,8).translate(x,y+2.76,z),'#cf602e');
      add(new THREE.CylinderGeometry(1.95,1.95,0.065,8).translate(x,y+2.47,z),'#9b4627');
    };
    for (const x of [1777.5,1783.5,1789.5]) {
      table(x,-636.5,x!==1777.5); table(x,-596.2,x===1789.5);
    }
    table(1834,-575.8,true); table(1834,-570.6,true);
    // Hanging fabric on steel frames in the shaded west lounge.
    for (const z of [-624,-618,-612]) {
      const y=hy(1761,z);
      for (const s of [-1,1]) box(1761+s*2,z,0.1,0.12,y-0.2,y+1.37,C.rail);
      const cloth=new THREE.PlaneGeometry(4,1.25,12,2).rotateX(-Math.PI/2), p=cloth.attributes.position;
      for (let i=0;i<p.count;i++) {
        const u=p.getX(i), v=p.getZ(i);
        p.setXYZ(i,1761+u,y+0.51+0.19*u*u+0.28*v*v,z+v*(1-0.41*Math.abs(u)));
      }
      add(cloth,z===-618 ? '#b4553d' : '#456579');
    }
    // Broad canopies west of the ARC and in the grove beside North Hall.
    for (const [x,z,r] of [[1821,-638,5],[1824,-626,5],[1822,-617,4],[1824,-556,5.3],
      [1828,-545,5],[1836,-537,4],[1762,-603,2.8],[1763,-635,2.6],[1778,-553,2.4]]) {
      const y=hy(x,z);
      add(new THREE.CylinderGeometry(0.15,0.31,5.6,7).translate(x,y+2.7,z),'#74634b');
      for (let j=0;j<5;j++) add(new THREE.IcosahedronGeometry(r*0.72,1).scale(1,0.88,1)
        .translate(x+Math.cos(j*2.4)*r*0.48,y+5.7+j*0.38,z+Math.sin(j*2.4)*r*0.48),j%2 ? '#476838' : '#587344');
    }
    // Shorter palms frame the tower; the longer palm rows end at the west court.
    for (const z of [-604,-599,-595,-583,-578,-574]) palm(k,1797,hy(1797,z),z,7.5+hash2(z)*2);
    // along Ignatian Circle (aerial): dry gravel beds of low shrubs, grasses and agaves between the walk and both halls
    for (const [z0, z1] of [[-662, -599], [-575, -517]]) for (let z = z0; z < z1; z += 1.2) { const x = 1739.5, ty = hy(x, z), k = hash2(z * 7.1);
      box(x, z + 0.6, 4.2, 1.2, ty - 0.2, ty + 0.06, '#c9b99c');
      if (k < 0.45) add(new THREE.IcosahedronGeometry(0.45 + k, 0).scale(1, 0.6, 1).translate(x - 0.8 + hash2(z) * 1.6, ty + 0.3, z + 0.6), k < 0.2 ? '#7d8a5a' : '#5f7448');
      else if (k < 0.7) for (let j = 0; j < 7; j++) add(new THREE.ConeGeometry(0.1, 0.8, 3).translate(0, 0.4, 0).rotateZ(0.7).rotateY(j * 0.9).translate(x + 0.6, ty + 0.06, z + 0.6), '#8f9a83');
      else if (k < 0.8) for (let j = 0; j < 12; j++) add(new THREE.ConeGeometry(0.04, 0.9, 3).translate(0, 0.45, 0).rotateZ(0.25).rotateY(j * 0.52).translate(x - 0.9, ty + 0.06, z + 0.6), '#b7a77c'); } }

  // --- Palm Walk: the long east-west walk from Hannon Library past Lawton Plaza, across Ignatian Circle and along
  // Von der Ahe, past Malone and Foley Annex and across Ignatian Circle to Doheny Hall, lined on both sides with tall palms (satellite). Gaps at the road crossing
  { const zs = [-583.2, -590.6];
    for (let x = 1386; x <= 1771; x += 7.2) { if ((x > 1477 && x < 1500) || (x > 1717 && x < 1738)) continue; // gaps at the two road crossings
      for (const z0 of zs) { const z = z0 + (x > 1490 ? -0.6 : 0), H = 15 + ((x * 7 + z0) % 3), y = hy(x, z); palm(k, x, y, z, H);
        if (x > 1738) box(x,z,1.55,1.55,y-0.15,y+0.084,'#786149'); } }
  }

  // --- Foley's reflecting pool (a long turquoise basin along the building's west face, stone coping, two rows of
  // water jets), a strip of grey paving with white circles beside it with black-umbrella tables, GO LIONS letters in the water; the Lair's patio in
  // Malone's courtyard, with its glass front and sign; a row of palms along the walk between Malone and Foley
  { const P = POOLF, py = Math.max(hy(P.x0, P.z0), hy(P.x1, P.z1), hy(P.x0, P.z1), hy(P.x1, P.z0)) + 0.35;
    const mx = (P.x0 + P.x1) / 2, mz = (P.z0 + P.z1) / 2, W = P.x1 - P.x0, D = P.z1 - P.z0;
    box(mx, mz, W, D, py - 1.2, py - 0.3, '#2f8f95');                                              // basin
    for (const [x, z, w, d] of [[mx, P.z0 - 0.3, W + 1.2, 0.6], [mx, P.z1 + 0.3, W + 1.2, 0.6], [P.x0 - 0.3, mz, 0.6, D], [P.x1 + 0.3, mz, 0.6, D]])
      box(x, z, w, d, py - 1.2, py, '#e3d9c4');                                                     // coping
    box((P.x0 + P.x1) / 2, (P.z0 + P.z1) / 2, P.x1 - P.x0, P.z1 - P.z0, py - 0.25, py - 0.12, '#3fb3b5');       // water
    // the jets: two rows of vertical spouts, each a clear column with a falling crown and a ring of foam on the water
    { const mist = new THREE.MeshBasicMaterial({ color: '#eef9fc', transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide });
      const foam = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7, depthWrite: false });
      const wy = py - 0.12;
      for (let z = P.z0 + 1.5; z < P.z1; z += 3) for (let x = P.x0 + 2.25; x < P.x1; x += 4.5) {
        const H = 2.2 + ((Math.round(z) & 1) ? 0.4 : 0);
        add(new THREE.CylinderGeometry(0.12, 0.12, 0.15, 8).translate(x, wy + 0.02, z), '#cfc9bb');                          // nozzle
        g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, H, 8, 1, true).translate(x, wy + H / 2, z), mist));      // column
        g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 1).scale(1.3, 0.8, 1.3).translate(x, wy + H, z), mist)); // spray at the top
        g.add(new THREE.Mesh(new THREE.ConeGeometry(0.7, H * 0.85, 12, 1, true).translate(x, wy + H * 0.5, z), new THREE.MeshBasicMaterial({ color: '#e3f4f8', transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }))); // falling veil
        g.add(new THREE.Mesh(new THREE.RingGeometry(0.2, 0.75, 16).rotateX(-Math.PI / 2).translate(x, wy + 0.015, z), foam)); // foam ring
      }
    }
    // GO LIONS: big silver letters standing in the water near the west edge, read from the lawn
    { const L = new THREE.Mesh(new THREE.PlaneGeometry(16, 2).rotateY(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: lionsTexture(), transparent: true, alphaTest: 0.4, toneMapped: false }));
      L.position.set(P.x0 + 1.2, py + 0.85, mz); g.add(L);
      const S = new THREE.Mesh(new THREE.PlaneGeometry(16, 2).rotateY(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: lionsTexture('#9aa2a6'), transparent: true, alphaTest: 0.4, toneMapped: false }));
      S.position.set(P.x0 + 1.4, py + 0.85, mz); g.add(S); }
    for (let x = 1625; x < 1633; x += 2) for (let z = P.z0 - 1; z < P.z1 + 1; z += 2) { const y = hy(x + 1, z + 1);  // circle-patterned paving
      box(x + 1, z + 1, 1.98, 1.98, y - 0.5, y + 0.06, '#8f8d88');
      add(new THREE.CylinderGeometry(0.85, 0.85, 0.02, 16).translate(x + 1, y + 0.07, z + 1), '#e9e6df'); }
    for (let i = 0; i < 5; i++) { const x = 1628.5, z = P.z0 + 3 + i * 6.5, y = hy(x, z) + 0.08;
      add(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 10).translate(x, y + 0.75, z), '#2d3331');
      add(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 5).translate(x, y + 1.2, z), '#ccc');
      add(new THREE.ConeGeometry(1.4, 0.5, 8).translate(x, y + 2.5, z), '#2b2c2e');
      for (let j = 0; j < 4; j++) box(x + Math.cos(j * 1.57) * 0.85, z + Math.sin(j * 1.57) * 0.85, 0.42, 0.42, y + 0.4, y + 0.46, '#8a8f93'); }
    // the Lair: glass front on Malone's south-facing wall inside the courtyard (z = -616, x 1653-1670), canopy, sign
    const L = LAIR, ly = hy(1661, -614);
    box(1661.5, -615.8, 16.5, 0.3, ly, ly + 3.4, '#3e5560'); for (let x = 1654; x <= 1669; x += 2.5) box(x, -615.6, 0.15, 0.2, ly, ly + 3.4, '#22282a');
    box(1661.5, -614.2, 17.5, 3.2, ly + 3.5, ly + 3.75, '#2f3d5c');
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.0), new THREE.MeshBasicMaterial({ map: lairTexture(), toneMapped: false, fog: true }));
    sign.position.set(1661.5, ly + 4.4, -615.55); g.add(sign); box(1661.5, -615.75, 8.4, 0.1, ly + 3.8, ly + 5.0, '#22282a');
    // the dining patio, an L round Malone's corner (aerial): an upper arm against the tall wing's south face and a
    // larger lower arm in front of the Lair; black metal tables with four seats under red umbrellas, square tree planters
    const table = (x, z, umb) => { const y = hy(x, z) + 0.06;
      add(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 12).translate(x, y + 0.75, z), '#26292b');
      add(new THREE.CylinderGeometry(0.05, 0.08, 0.75, 6).translate(x, y + 0.37, z), '#26292b');
      for (let j = 0; j < 4; j++) { const q = j * Math.PI / 2 + 0.4, sx = x + Math.cos(q) * 0.95, sz = z + Math.sin(q) * 0.95;
        box(sx, sz, 0.42, 0.42, y + 0.42, y + 0.47, '#2b2e30'); box(x + Math.cos(q) * 1.15, z + Math.sin(q) * 1.15, 0.42, 0.05, y + 0.47, y + 0.85, '#2b2e30', -q + Math.PI / 2); }
      if (umb) { add(new THREE.CylinderGeometry(0.035, 0.035, 2.5, 5).translate(x, y + 1.25, z), '#e9e6df');
        add(new THREE.ConeGeometry(1.5, 0.5, 8).translate(x, y + 2.55, z), '#c8392b'); } };
    for (const [x, z] of [[1634.6, -622.8], [1638.6, -621.6], [1635.4, -618.6], [1638.4, -618.6], [1641.6, -619], // upper arm
                          [1644.5, -612.5], [1649, -612.5], [1645, -607.5], [1648.5, -603], [1644.5, -601.5], // lower arm
                          [1657.5, -611.5], [1662, -612.5], [1657, -603], [1661.5, -606.5], [1666, -603.5], [1662, -600.8]])
      table(x, z, true);
    for (const [x, z] of [[1652.5, -607], [1667, -611]]) { const y = hy(x, z);                       // tree planters
      box(x, z, 3.2, 3.2, y - 0.2, y + 0.55, '#f2efe8'); box(x, z, 2.8, 2.8, y + 0.4, y + 0.6, '#6b4f3a');
      add(new THREE.CylinderGeometry(0.1, 0.14, 3, 6).translate(x, y + 2, z), '#7a6650');
      add(new THREE.IcosahedronGeometry(1.8, 0).scale(1, 0.85, 1).translate(x, y + 4.2, z), '#5d7d3c'); }
    // along Palm Walk the patio sits up behind a white wall topped by glass panels, with steps and a ramp at its west
    // end beside a long planter of agaves lettered STUDENT PLAZA
    { const wy = hy(1657, -597), glass = new THREE.MeshBasicMaterial({ color: '#d6e8ec', transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide });
      box(1659.5, -597.3, 21, 0.5, wy - 0.4, wy + 0.9, '#f2efe8');                                  // the wall
      g.add(new THREE.Mesh(new THREE.BoxGeometry(21, 1.1, 0.04).translate(1659.5, wy + 1.45, -597.3), glass));
      for (let x = 1649.5; x <= 1670; x += 2.1) box(x, -597.3, 0.06, 0.06, wy + 0.9, wy + 2.0, '#cfd3d4');
      box(1659.5, -597.3, 21, 0.1, wy + 1.98, wy + 2.04, '#cfd3d4');
      for (let i = 0; i < 4; i++) box(1646.8, -596.2 + i * 0.4 - 1.6, 4.4, 0.4, wy - 0.4, wy + 0.22 * (i + 1), '#e4e0d7'); // steps
      box(1644.2, -598, 0.25, 4, wy, wy + 1.0, '#f2efe8');                                          // ramp rail wall
      // the patio's stepped west edge: white walls with glass panels above the lawn (with the lion), and a step down
      // from the upper arm to the lower
      for (const [x0, z0, x1, z1] of [[1633.2, -625.4, 1633.2, -616.6], [1633.2, -616.6, 1643.2, -616.6], [1643.2, -614.6, 1643.2, -598.5]]) {
        const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = Math.max(0.5, Math.abs(x1 - x0)), d = Math.max(0.5, Math.abs(z1 - z0)), y = hy(cx, cz);
        box(cx, cz, w, d, y - 0.5, y + 0.7, '#f2efe8');
        g.add(new THREE.Mesh(new THREE.BoxGeometry(w > 0.5 ? w : 0.04, 1.0, d > 0.5 ? d : 0.04).translate(cx, y + 1.2, cz), glass));
        box(cx, cz, w > 0.5 ? w : 0.1, d > 0.5 ? d : 0.1, y + 1.68, y + 1.74, '#cfd3d4'); }
      // one L-shaped ramp (top-down aerial): from the walk along Malone it runs south down the outside of the upper
      // patio's west wall, turns at the corner and runs east along its south wall into the lower patio, between low
      // white walls with steel handrails; two planter beds sit west of its top, beside the terrace walk
      { const W = 1.5, xA = 1632.45, zA = -625.4, zC = -615.6, xE = 1643.2, yA = hy(xA, -627) + 0.05, yE = hy(1645, -614) + 0.05;
        const L1 = zC - zA, L2 = xE - xA, yC = yA + (yE - yA) * L1 / (L1 + L2);
        const leg = (x0, z0, x1, z1, y0, y1) => { const L = Math.hypot(x1 - x0, z1 - z0), r = Math.atan2(x1 - x0, z1 - z0), a = -Math.atan2(y1 - y0, L), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, cy = (y0 + y1) / 2;
          add(new THREE.BoxGeometry(W, 0.3, L + W * 0.5).rotateX(a).rotateY(r).translate(cx, cy - 0.15, cz), '#dcd7cc');
          add(new THREE.BoxGeometry(W, 0.8, L).rotateY(r).translate(cx, Math.min(y0, y1) - 0.6, cz), '#e4e0d7');
          for (const sgn of [-1, 1]) { const ox = Math.cos(r) * sgn * (W / 2 + 0.12), oz = -Math.sin(r) * sgn * (W / 2 + 0.12);
            add(new THREE.BoxGeometry(0.24, 0.9, L + 0.3).rotateX(a).rotateY(r).translate(cx + ox, cy + 0.3, cz + oz), '#f2efe8');
            add(new THREE.CylinderGeometry(0.03, 0.03, L, 6).rotateX(Math.PI / 2 + a).rotateY(r).translate(cx + ox * 0.8, cy + 0.95, cz + oz * 0.8), '#aeb3b5');
            for (let t = 0.05; t < 1; t += 0.3) box(x0 + (x1 - x0) * t + ox * 0.8, z0 + (z1 - z0) * t + oz * 0.8, 0.05, 0.05, y0 + (y1 - y0) * t, y0 + (y1 - y0) * t + 0.95, '#aeb3b5'); } };
        leg(xA, zA, xA, zC, yA, yC); leg(xA, zC, xE, zC, yC, yE);
        for (const [x0, x1] of [[1622.8, 1627], [1627.2, 1631.4]]) { const x = (x0 + x1) / 2, z = -622.75, y = hy(x, z);
          box(x, z, x1 - x0, 4.3, y - 0.2, y + 0.5, '#f2efe8'); box(x, z, x1 - x0 - 0.3, 4.0, y + 0.42, y + 0.55, '#4a3a2c');
          for (let i = 0; i < 14; i++) add(new THREE.IcosahedronGeometry(0.35 + hash2(x + i) * 0.2, 0).translate(x + (hash2(i * 3 + x) - 0.5) * (x1 - x0 - 1), y + 0.75, z + (hash2(i * 7 + z) - 0.5) * 3.2), i % 4 ? '#4f6a36' : '#6d7a3f'); }
        // the garden bed between the walk and the upper patio: rocks, shrubs and grasses
        { const x = 1641.5, z = -627.4, y = hy(x, z); box(x, z, 9.5, 5.8, y - 0.2, y + 0.45, '#f2efe8'); box(x, z, 9.1, 5.4, y + 0.4, y + 0.5, '#6b5440');
          for (let i = 0; i < 26; i++) { const px = x + (hash2(i * 5.1) - 0.5) * 8.4, pz = z + (hash2(i * 9.7) - 0.5) * 4.8;
            if (i % 3 == 0) add(new THREE.DodecahedronGeometry(0.3 + hash2(i) * 0.2, 0).scale(1, 0.6, 1).translate(px, y + 0.6, pz), '#cbc4b6');
            else add(new THREE.IcosahedronGeometry(0.4 + hash2(i + 2) * 0.35, 0).translate(px, y + 0.85, pz), i % 5 == 1 ? '#a8798d' : '#5c7440'); } } }
      const py = hy(1641, -596);
      box(1641.5, -596.5, 5.0, 2.6, py - 0.3, py + 0.95, '#f2efe8'); box(1641.5, -596.5, 4.6, 2.2, py + 0.9, py + 1.0, '#6b4f3a');
      for (let x = 1639.6; x < 1644; x += 0.9) for (const z of [-597.2, -595.9]) for (let j = 0; j < 5; j++)
        add(new THREE.ConeGeometry(0.08, 0.75, 3).translate(0, 0.37, 0).rotateZ(0.6).rotateY(j * 1.26 + x).translate(x, py + 1.0, z), j % 2 ? '#4b6b40' : '#5c7a48');
      const lbl = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.42), new THREE.MeshBasicMaterial({ map: plazaTexture(), transparent: true, toneMapped: false }));
      lbl.position.set(1641.5, py + 0.45, -595.18); g.add(lbl); }
    // Palm Walk east of the Lair to Ignatian Circle (Street View): along Malone's low south wing a white pergola heavy
    // with vines shades a terrace of black tables and pots of red cordyline; the palms stand in square tree wells; bike
    // racks, benches and bannered lamp posts line the south edge, where SUVs park on a strip in front of Foley Annex
    { const vy = hy(1694, -593);
      for (let x = 1671; x <= 1716; x += 3.75) for (const z of [-591.9]) { box(x, z, 0.35, 0.35, vy, vy + 3.1, '#f2efe8'); }
      box(1693.5, -591.9, 46, 0.3, vy + 3.0, vy + 3.3, '#f2efe8'); box(1693.5, -594.6, 46, 0.3, vy + 3.0, vy + 3.3, '#f2efe8');
      for (let x = 1671.5; x < 1716; x += 1.25) box(x, -593.3, 0.12, 3.2, vy + 3.3, vy + 3.45, '#f2efe8');            // joists
      for (let x = 1672; x < 1716; x += 2.2) add(new THREE.IcosahedronGeometry(1.6, 0).scale(1, 0.55, 1.1).translate(x + Math.sin(x) * 0.4, vy + 3.6, -593.2), (Math.round(x) % 3) ? '#4f7a36' : '#5f8a3e'); // vines
      for (let x = 1673; x < 1716; x += 7.5) add(new THREE.IcosahedronGeometry(0.7, 0).scale(0.8, 1.6, 0.8).translate(x, vy + 2.2, -592.1), '#527d38'); // vines down the posts
      for (let x = 1675; x < 1715; x += 7.5) { // tables and cordylines under it
        const y = hy(x, -589.5) + 0.06; add(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 12).translate(x, y + 0.75, -589.5), '#26292b');
        add(new THREE.CylinderGeometry(0.05, 0.08, 0.75, 6).translate(x, y + 0.37, -589.5), '#26292b');
        for (let j = 0; j < 4; j++) { const q = j * Math.PI / 2 + 0.4; box(x + Math.cos(q) * 0.9, -589.5 + Math.sin(q) * 0.9, 0.42, 0.42, y + 0.42, y + 0.47, '#2b2e30'); }
        const px = x + 3.5, py = hy(px, -592.8); add(new THREE.CylinderGeometry(0.45, 0.35, 0.7, 10).translate(px, py + 0.35, -592.8), '#d9d2c3');
        for (let j = 0; j < 9; j++) add(new THREE.ConeGeometry(0.06, 1.0, 3).translate(0, 0.5, 0).rotateZ(0.5).rotateY(j * 0.7).translate(px, py + 0.7, -592.8), j % 2 ? '#8e2e3c' : '#a8404a'); }
      { const y = hy(1690, -593.6); box(1690, -594.2, 1.4, 0.6, y, y + 1.9, '#b8322f'); box(1690, -593.88, 0.9, 0.04, y + 0.9, y + 1.5, '#d9e2e4'); } // red ATM / vending box
    }
    for (let x = 1614.4; x <= 1716; x += 7.2) { if ((x > 1477 && x < 1500) || (x > 1717 && x < 1738)) continue;            // tree wells
      for (const z of [-583.8, -591.2]) { const y = hy(x, z); box(x, z, 1.6, 1.6, y - 0.2, y + 0.04, '#7a5f45'); } }
    for (let x = 1676; x < 1716; x += 2.4) { const y = hy(x, -581.6);                                                        // bike racks
      add(new THREE.TorusGeometry(0.4, 0.03, 4, 10, Math.PI).translate(x, y, -581.6), '#b9bcbd'); }
    for (const x of [1680.5, 1695, 1709.5]) { const y = hy(x, -580.4); box(x, -580.4, 1.8, 0.45, y + 0.4, y + 0.48, '#a66b3a'); // benches
      box(x - 0.7, -580.4, 0.08, 0.4, y, y + 0.4, '#2b2e30'); box(x + 0.7, -580.4, 0.08, 0.4, y, y + 0.4, '#2b2e30'); box(x, -580.18, 1.8, 0.06, y + 0.48, y + 0.9, '#a66b3a'); }
    for (const x of [1685, 1700, 1715]) { const y = hy(x, -585.6);                                                           // bannered lamp posts
      add(new THREE.CylinderGeometry(0.08, 0.1, 5.2, 6).translate(x, y + 2.6, -585.6), '#2c3133');
      box(x, -585.1, 0.04, 0.8, y + 3.2, y + 4.6, '#1f2b4a'); for (const dx of [-0.03, 0.03]) box(x + dx, -585.1, 0.02, 0.6, y + 3.5, y + 4.2, '#e9e6df'); }
    { const y = hy(1708, -582.6); box(1708, -582.6, 20, 0.45, y - 0.3, y + 0.75, '#f2efe8');                               // planter wall in front of the Annex lot
      for (let x = 1699; x < 1717; x += 1.3) add(new THREE.IcosahedronGeometry(0.55, 0).scale(1, 0.7, 1).translate(x, y + 0.9, -582.6), x % 2.6 < 1.3 ? '#4f6d3c' : '#5d7a44');
      for (const x of [1702, 1707.5, 1713]) { const cy = hy(x, -578.5); // dark SUVs nosed in
        box(x, -578.5, 2.0, 4.7, cy + 0.35, cy + 1.15, '#1c1f22'); box(x, -578.3, 1.85, 2.8, cy + 1.15, cy + 1.85, '#22272b');
        box(x, -578.3, 1.87, 2.6, cy + 1.25, cy + 1.75, '#3d4a52');
        for (const [dx, dz] of [[-0.85, -1.5], [0.85, -1.5], [-0.85, 1.5], [0.85, 1.5]]) add(new THREE.CylinderGeometry(0.38, 0.38, 0.28, 10).rotateZ(Math.PI / 2).translate(x + dx, cy + 0.38, -578.5 + dz), '#111'); }
    }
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

  // --- Seaver's mall frontage (Street View): a deep border of low shrubs along its west face, clumps of red cordyline
  // and grasses, and small trees in the lawn before it; concrete joints scored across the mall's two walks
  { const bed = (x0, z0, x1, z1) => { for (let z = z0 + 0.8; z < z1; z += 1.3) for (let j = 0; j < 2; j++) { const x = x0 + 0.7 + j * (x1 - x0 - 1.4), i = Math.round(z * 3 + j * 7), y = hy(x, z);
        if (hash2(i) < 0.12) { const c = j => j % 3 ? '#8e2a3a' : '#6d2433'; for (let q = 0; q < 9; q++) add(new THREE.ConeGeometry(0.07, 1.3, 3).translate(0, 0.65, 0).rotateZ(0.3 + 0.4 * hash2(q + i)).rotateY(q * 2.4).translate(x, y, z), c(q)); }
        else add(new THREE.IcosahedronGeometry(0.55 + hash2(i + 1) * 0.35, 0).scale(1.2, 0.75, 1).translate(x, y + 0.4, z + hash2(i + 2) * 0.4), hash2(i + 3) < 0.3 ? '#6f8a4a' : hash2(i + 3) < 0.65 ? '#4f6b3a' : '#5d7a3e'); } };
    bed(1621.6, -498.5, 1625.2, -461); bed(1616, -459.5, 1619.1, -446.5); bed(1621.6, -445.5, 1625, -414);
    for (const z of [-492, -474, -436, -422]) { const x = 1620.4, y = hy(x, z);
      add(new THREE.CylinderGeometry(0.12, 0.17, 2.6, 6).translate(x, y + 1.3, z), '#6f5d48'); add(new THREE.IcosahedronGeometry(1.7, 0).scale(1, 0.85, 1).translate(x, y + 3.4, z), '#5a7a3c'); }
    for (const x0 of [1590, 1611.5]) for (let z = -578; z < -400; z += 3) box(x0 + 2.25, z, 4.5, 0.06, hy(x0 + 2.25, z) + 0.02, hy(x0 + 2.25, z) + 0.075, '#bdb6a8'); }

  g.add(k.mesh(material, 0));
  // the flags, each a softly rippled cloth hung from its pole
  const flagTex = f => { const c = document.createElement('canvas'); c.width = 192; c.height = 120; const x = c.getContext('2d');
    if (f == 'us') { for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#f4f1ea' : '#b22234'; x.fillRect(0, i * 120 / 13, 192, 120 / 13 + 1); }
      x.fillStyle = '#3c3b6e'; x.fillRect(0, 0, 80, 65); x.fillStyle = '#f4f1ea'; for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) x.fillRect(5 + j * 12.5, 5 + i * 12, 3, 3); }
    else if (f == 'ca') { x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, 192, 120); x.fillStyle = '#b8323b'; x.fillRect(0, 104, 192, 16); x.fillRect(14, 10, 18, 18);
      x.fillStyle = '#6b4a2e'; x.beginPath(); x.ellipse(98, 66, 40, 18, 0, 0, 7); x.fill(); x.fillRect(64, 74, 10, 16); x.fillRect(120, 74, 10, 16); x.fillStyle = '#7a9a4a'; x.fillRect(46, 90, 100, 5); }
    else { x.fillStyle = '#9e1b32'; x.fillRect(0, 0, 192, 120); x.fillStyle = '#1f3a73'; x.fillRect(0, 0, 192, 18); x.fillRect(0, 102, 192, 18);
      x.fillStyle = '#f4f1ea'; x.font = 'bold 44px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('LMU', 96, 62); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  for (const [x, y, z, f] of flags) { const geo = new THREE.PlaneGeometry(2.2, 1.4, 12, 1), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) + 1.1) * 2.6) * 0.12 * (p.getX(i) + 1.1) / 2.2);
    geo.translate(1.15, 0, 0); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: flagTex(f), side: THREE.DoubleSide, toneMapped: false, color: '#e6d2c0' }));
    m.rotation.y = Math.PI - 0.4; m.position.set(x - 1.1, y, z); g.add(m); }
  return g;
}

function palm(k, x, y, z, H) {
  k.add(new THREE.CylinderGeometry(0.22, 0.32, H, 7).translate(x, y + H / 2, z), '#8a7a63');
  if (H > 14) for (let j = 0; j < 9; j++) { const q = (j + 0.5) / 9 * Math.PI * 2; k.add(new THREE.ConeGeometry(0.5, 3.6, 4).scale(1, 1, 0.25).translate(0, 1.8, 0).rotateX(Math.PI / 2 - 0.25).rotateY(-q + Math.PI / 2).translate(x, y + H + 0.2, z), '#6f8c47'); } // a fuller, upturned inner crown
  for (let j = 0; j < 11; j++) { const q = j / 11 * Math.PI * 2; k.add(new THREE.ConeGeometry(0.5, 4, 4).scale(1, 1, 0.25).translate(0, 2, 0).rotateX(Math.PI / 2 + 0.55).rotateY(-q + Math.PI / 2).translate(x, y + H, z), j % 2 ? '#6d8a45' : '#5d7d3c'); }
}

// a chain-link fence (posts, top rail, a translucent mesh panel), optional dark windscreen on its lower part
function fence(k, x0, z0, x1, z1, y, h, col, screen) {
  const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(z1 - z0, x1 - x0), n = Math.max(1, Math.round(L / 3));
  for (let i = 0; i <= n; i++) k.add(new THREE.CylinderGeometry(0.04, 0.04, h, 5).translate(x0 + (x1 - x0) * i / n, y + h / 2, z0 + (z1 - z0) * i / n), col);
  k.box((x0 + x1) / 2, (z0 + z1) / 2, L, 0.06, y + h - 0.06, y + h, col, a);
  k.box((x0 + x1) / 2, (z0 + z1) / 2, L, 0.06, y + 1.0, y + 1.06, col, a);
  if (screen) k.box((x0 + x1) / 2, (z0 + z1) / 2, L, 0.02, y, y + Math.min(h, 2.2), screen, a);
}

const hash2 = x => { const s = Math.sin(x * 127.1) * 43758.5453; return s - Math.floor(s); };
function plaqueTexture(text, sub) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#4a4038'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '600 46px Georgia, serif'; g.fillText(text, 256, 44, 500); g.font = '600 34px Georgia, serif'; g.fillText(sub, 256, 100);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function regentsTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#3a3530'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '600 40px Georgia, serif'; if (g.letterSpacing !== undefined) g.letterSpacing = '3px'; g.fillText('REGENTS TERRACE', 256, 42);
  g.font = '600 34px Georgia, serif'; g.fillText('1958', 256, 100);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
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

function lionsTexture(col = '#eef0f0') {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = col; x.font = 'bold 118px Georgia, "Times New Roman", serif'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  if (x.letterSpacing !== undefined) x.letterSpacing = '28px';
  x.fillText('GO LIONS', 512, 122);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function plazaTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 64; const x = c.getContext('2d');
  x.fillStyle = '#6f6b63'; x.font = '600 34px Georgia, "Times New Roman", serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  if (x.letterSpacing !== undefined) x.letterSpacing = '4px';
  x.fillText('STUDENT PLAZA', 256, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
