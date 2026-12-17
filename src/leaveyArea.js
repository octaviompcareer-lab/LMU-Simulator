// leaveyArea.js: ground detail for the Leavey side of campus (Leavey 4-6, O'Malley, McCarthy, Rains), from an aerial
// photo: the walks are terracotta pavers rather than the usual pale concrete, the central lawn between O'Malley and
// McCarthy is kept green, and the apartment courtyards are planted. Applied to the data before the ground is painted.
import { inside, toPts } from './geom.js';

const REGION = [[1050, -615], [1345, -615], [1385, -540], [1272, -412], [1205, -318], [1050, -318]];
const TERRACOTTA = '#c68a68';
const COURTYARDS = ['r6252341', 'r6252342', 'r6252343'];

export function prepareLeavey(data) {
  for (const p of data.paths) {
    if (p.k !== 'path' && p.k !== 'steps') continue;
    const pts = toPts(p.p);
    if (pts.every(([x, z]) => inside([REGION], x, z))) { p.c = TERRACOTTA; p.w = Math.max(p.w, 2.6); }
  }
  data.areas.push({ k: 'grass', name: 'Leavey Lawn', rings: [[1223, -537, 1258, -503, 1216, -487, 1200, -509]] });
  for (const b of data.buildings) if (COURTYARDS.includes(b.id)) for (const r of b.rings.slice(1)) data.areas.push({ k: 'grass', rings: [r] });
}
