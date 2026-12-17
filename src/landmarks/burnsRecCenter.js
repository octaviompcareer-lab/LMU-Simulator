// Fritz B. Burns Recreation Center: the campus gym. A long cream two-storey mass with a glazed ground floor and a
// taller gym hall in the middle, a clerestory band, and a crimson entry canopy. From its OSM footprint (w1377085429).
import { kit, offset } from './kit.js';

const C = { wall: '#ead8bb', hall: '#e2cdae', trim: '#f6eddc', glass: '#4a6478', roof: '#cfc2a9', crimson: '#8e2d3c' };

export default function burnsRecCenter({ building, material }) {
  const k = kit(), { prism, box } = k, ring = building.rings[0];
  prism(ring, -1.5, 10.5, C.wall);
  prism(offset(ring, 0.12), 0.6, 4.2, C.glass);                     // storefront glass all round
  prism(offset(ring, 0.18), 4.2, 4.7, C.trim);
  prism(offset(ring, 0.25), 10.5, 11.2, C.trim);                    // parapet band
  prism(offset(ring, -0.5), 11.2, 11.3, C.roof);
  // the gym hall rising out of the middle
  const [bx0, bz0, bx1, bz1] = building.box, hx = (bx0 + bx1) / 2 + 4, hz = bz0 + 30, hw = 58, hd = 34;
  box(hx, hz, hw, hd, 10, 17.2, C.hall);
  box(hx, hz, hw + 0.25, hd + 0.25, 14, 15.8, C.glass);              // clerestory
  box(hx, hz, hw + 0.6, hd + 0.6, 17.2, 17.8, C.trim);
  box(hx, hz, hw - 1, hd - 1, 17.8, 17.9, C.roof);
  // crimson entry canopy on the south side
  box(hx, bz1 + 1.6, 14, 3.4, 4.4, 4.9, C.crimson);
  for (const x of [hx - 6, hx + 6]) box(x, bz1 + 3, 0.35, 0.35, 0, 4.4, C.trim);
  return k.mesh(material, building.base);
}
