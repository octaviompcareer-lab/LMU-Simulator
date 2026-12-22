// leaveyArea.js: ground detail for the Leavey side of campus (Leavey 4-6, O'Malley, McCarthy, Rains), from an aerial
// photo: the walks are terracotta pavers rather than the usual pale concrete, the central lawn between O'Malley and
// McCarthy (Meissner Field) runs to its full size with brick plazas round it, and the apartment courtyards are planted. Applied to the data before the ground is painted.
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
  // Meissner Field, the big lawn between O'Malley and McCarthy, and the brick plazas round it: the walk along McCarthy,
  // the wide square it opens into, the diagonal plaza up to the library between McCarthy and Rains (satellite)
  const brick = r => data.areas.push({ k: 'paving', c: '#bf8069', rings: [r] });
  brick([1235.6, -520, 1239, -524, 1259.5, -501.5, 1256.5, -492, 1270, -492, 1292, -506, 1284, -520, 1290, -528, 1310, -528, 1331, -556, 1337, -552, 1309, -517, 1298, -498, 1262, -471, 1256, -478, 1248, -478, 1234, -464, 1222, -436, 1207, -436, 1220, -464, 1213, -472, 1220, -471.6, 1257, -498]);
  data.areas.push({ k: 'grass', name: 'Meissner Field', rings: [[1202, -528, 1216, -533, 1236, -524, 1235.4, -519.5, 1256.5, -497.6, 1220, -471.6, 1211, -479, 1199.5, -497, 1202, -504, 1213.5, -520, 1212, -526]] });
  data.areas.push({ k: 'paving', c: '#d3bfa2', rings: [Array.from({ length: 20 }, (_, i) => [1192 + Math.cos(i / 10 * Math.PI) * 5.2, -487.5 + Math.sin(i / 10 * Math.PI) * 5.2]).flat()] });
  data.areas.push({ k: 'paving', name: 'Parking Lot', rings: [[1228, -352, 1243, -361, 1251, -347, 1236, -338]] }); // the small lot at Drollinger's south-west corner
  for (const b of data.buildings) if (COURTYARDS.includes(b.id)) for (const r of b.rings.slice(1)) data.areas.push({ k: 'grass', rings: [r] });
}
