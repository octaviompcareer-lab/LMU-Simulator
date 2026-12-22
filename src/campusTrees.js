// campusTrees.js: the campus's own trees. The map has only a few dozen of the many hundreds that stand between the
// buildings, so the rest are placed here by the pattern they follow in the aerials and Street View: rows of broad shade
// trees down both sides of the roads, trees along the walks, pines, palms and small trees close to the buildings, and big
// loose crowns out on the lawns. Positions are typical, not surveyed. Areas that are planted by hand elsewhere
// (KEEP) and anything trees.js calls not free (paths, courts, lots, buildings) stay clear.
import { toPts, inside, rng } from './geom.js';

// x0, z0, x1, z1: places whose planting is built by hand in other files, or that are open in the photos
const KEEP = [
  [1484, -750, 1730, -648],   // the Sunken Garden
  [1586, -660, 1619, -374],   // Regents Terrace and the mall
  [1619, -634, 1646, -518],   // Foley's pool and the Lair's corner
  [1622, -596, 1722, -574],   // Palm Walk
  [1484, -596, 1590, -576],
  [1626, -536, 1722, -517],   // the walk behind Strub Theatre
  [1398, -592, 1468, -538],   // Lawton Plaza
  [1534, -812, 1578, -766],   // the chapel lawn
  [1578, -770, 1626, -741],   // the chapel's forecourt
  [1575, -302, 1620, -80],    // Loyola Blvd between the hedges
  [1612, -302, 1880, -78],    // Sullivan Field and the ballparks
  [1604, -366, 1640, -306],   // the sand courts by Burns
  [1735, -646, 1800, -536],   // the Palm halls' courts
  [1000, -385, 1215, -250],   // LMU Drive under the bridge
  [780, -330, 1060, 160],     // the Lincoln entrance and the drive up
  [1054, -316, 1150, -20],    // University Hall's plaza
  [1244, -492, 1404, -332],   // Drollinger Field and its parking levels
  [1200, -533, 1257, -472],   // Meissner Field
  [1207, -500, 1298, -436], [1284, -556, 1337, -498], // Leavey's brick plazas
  [1532, -366, 1578, -248],   // Hannon Field
  [1655, -500, 1700, -376],   // Life Sciences' planted court
];

// kinds (trees.js): 0 broad, 1 conifer, 2 palm, 3 pine, 4 eucalyptus
export function campusTrees(data, heightAt, free, taken) {
  const outline = data.areas.find(a => a.k === 'campus' && /Loyola Marymount/.test(a.name || ''));
  if (!outline) return [];
  const rings = outline.rings.map(toPts), r = rng(77), out = [], G = new Map();
  const key = (x, z) => Math.floor(x / 10) * 4096 + Math.floor(z / 10);
  const note = (x, z, gap) => { const k = key(x, z); if (!G.has(k)) G.set(k, []); G.get(k).push([x, z, gap]); };
  for (const [x, z] of taken) note(x, z, 5);
  const crowded = (x, z, gap) => {
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [a, b, g] of G.get(key(x + i * 10, z + j * 10)) || [])
      if (Math.hypot(a - x, b - z) < (gap + g) / 2) return true;
    return false;
  };
  const kept = (x, z) => KEEP.some(([a, b, c, d]) => x > a && x < c && z > b && z < d);
  const steep = (x, z) => Math.hypot(heightAt(x + 6, z) - heightAt(x - 6, z), heightAt(x, z + 6) - heightAt(x, z - 6)) / 12 > 0.3;
  const put = (x, z, kind, s) => {
    const crown = kind === 2 ? 1.2 : kind === 3 ? 2.2 : 2.7 * s, gap = kind === 2 ? 4.5 : crown * 1.7;
    if (!inside(rings, x, z) || kept(x, z) || crowded(x, z, gap) || steep(x, z)) return;
    if (!free(x, z, Math.min(3.6, crown * 0.8))) return;
    out.push([x, z, kind, s]); note(x, z, gap);
  };
  const along = (pts, step, off, plant) => {
    let carry = r() * step;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az); if (L < 0.01) continue;
      const ux = (bx - ax) / L, uz = (bz - az) / L;
      let t = carry;
      for (; t < L; t += step) for (const s of [-1, 1]) {
        const u = t + (r() - 0.5) * step * 0.35, o = (off + r() * 0.8) * s;
        plant(ax + ux * u - uz * o, az + uz * u + ux * o);
      }
      carry = t - L;
    }
  };
  // streets first: they set the rows
  for (const p of data.paths) if (p.k === 'road') along(toPts(p.p), 11.5, p.w / 2 + (p.w >= 6 ? 3.6 : 2.6), (x, z) => {
    const v = r(); if (v < 0.1) return; put(x, z, v < 0.76 ? 0 : v < 0.87 ? 3 : v < 0.94 ? 4 : 2, v < 0.76 ? 1.15 + r() * 0.6 : 0.95 + r() * 0.4);
  });
  // the walks
  for (const p of data.paths) if (p.k === 'path') along(toPts(p.p), 14, p.w / 2 + 2.4, (x, z) => {
    const v = r(); if (v < 0.18) return; put(x, z, v < 0.72 ? 0 : v < 0.86 ? 2 : 3, v < 0.72 ? 0.8 + r() * 0.55 : 0.8 + r() * 0.4);
  });
  // round the buildings: a few metres off each wall
  for (const b of data.buildings) {
    const ring = toPts(b.rings[0]); if (b.noMap || !inside(rings, ...ring[0])) continue;
    along([...ring, ring[0]], 10, 5, (x, z) => { const v = r(); if (v < 0.22) return; put(x, z, v < 0.6 ? 0 : v < 0.82 ? 2 : 3, v < 0.6 ? 0.7 + r() * 0.45 : 0.75 + r() * 0.35); });
  }
  // the lawns: big spreading crowns, in loose groups
  const xs = rings[0].map(p => p[0]), zs = rings[0].map(p => p[1]), S = 13;
  for (let x = Math.min(...xs); x < Math.max(...xs); x += S) for (let z = Math.min(...zs); z < Math.max(...zs); z += S) {
    const px = x + r() * S, pz = z + r() * S, group = Math.sin(px / 23) + Math.sin(pz / 19 + 1.3) + Math.sin((px - pz) / 31);
    if (group + r() * 1.6 < 0.3) continue;
    const v = r(); put(px, pz, v < 0.74 ? 0 : v < 0.88 ? 3 : 4, v < 0.74 ? 1.3 + r() * 0.8 : 1 + r() * 0.45);
  }
  return out;
}
