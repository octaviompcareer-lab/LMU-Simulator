// planting.js: single trees whose place is known from the satellite photo, added to the ones on the map before trees.js
// scatters the rest of the campus's planting round them. [x, z, kind, scale]; kinds as in trees.js: 0 broad, 1 conifer,
// 2 fan palm, 3 pine, 4 eucalyptus.
export const PLANTED = [
  // the Sunken Garden: two palms out on the lawn, and the dark old trees that close its corners
  [1575.6, -694.1, 2, 0.9], [1630.9, -696.5, 2, 0.9],
  [1663, -700, 0, 2.3], [1668, -686, 0, 2.6], [1682, -694, 0, 2.7], [1697, -700, 0, 2.6], [1708, -690, 0, 2.4], [1692, -680, 0, 2.7], [1676, -671, 0, 2.4], [1700, -670, 0, 2.3], [1712, -677, 0, 2.1], [1661, -672, 0, 2.0],
  [1514, -707, 0, 2.5], [1524, -711, 0, 2.2], [1506, -694, 0, 2.2], [1503, -679, 0, 2.6], [1509, -668, 0, 2.4], [1499, -663, 0, 2.0],
  // beside the chapel: dark evergreens and a grove of eucalyptus to the west, a big spreading tree by the tower
  [1631, -793, 0, 1.6], [1628, -776, 0, 1.7], [1634, -786, 1, 1.9], [1634, -808, 0, 2.6], [1640, -822, 0, 2.7], [1629, -824, 0, 2.4], [1638, -836, 0, 2.2],
  [1584, -790, 0, 1.6], [1582, -780, 0, 1.4], [1572, -816, 4, 1.4], [1566, -822, 4, 1.3], [1577, -822, 4, 1.45], [1562, -815, 4, 1.2], [1558, -764, 0, 1.7], [1569, -760, 0, 1.4], [1580, -760, 0, 1.1],
  // Lot W's eucalyptus
  [1642, -776, 4, 1.35], [1645, -796, 4, 1.25], [1669, -770, 4, 1.3], [1676, -800, 4, 1.4], [1671, -757, 0, 1.6],
  // McKay's pines, the big trees on the bend below it, the row along Hughes Terrace
  ...[1441, 1452, 1461, 1469, 1477, 1486, 1495].map((x, i) => [x + 2, -368 - (i % 2) * 2, 3, 1.15 + (i % 3) * 0.12]),
  [1508, -363, 0, 2.2], [1523, -364, 0, 1.9], [1507, -381, 0, 2.3], [1518, -380, 0, 2.2], [1530, -381, 0, 1.8], [1428, -352, 0, 1.9], [1441, -342, 0, 1.7], [1428, -404, 0, 1.7], [1427, -390, 0, 1.6],
  // Tenderich's west side and Fordham Road: a deep, dark screen
  ...Array.from({ length: 15 }, (_, i) => [1421.5 + (i % 3) * 2.2, -334 + i * 6.2, i % 5 === 3 ? 3 : 0, 1.7 + (i % 4) * 0.22]),
  // W 80th Street: a line of big trees outside the lots
  ...Array.from({ length: 15 }, (_, i) => [1424 + i * 10.4, -86.5 + (i % 2) * 1.4, 0, 1.7 + (i % 3) * 0.25]),
  // Pereira: fan palms at the entry, trees in the courtyard
  [1747, -447, 2, 1.15], [1747, -461, 2, 1.25], [1746, -437, 2, 1.0], [1746, -473, 2, 1.1], [1786, -464, 0, 1.6], [1788, -452, 0, 1.3], [1782, -442, 0, 1.4], [1788, -470, 0, 1.5], [1746, -488, 2, 0.9],
  // Hannon Field's east edge along Loyola Blvd
  ...Array.from({ length: 9 }, (_, i) => [1581 + (i % 2), -352 + i * 9.6, 0, 1.6 + (i % 3) * 0.2]),
  // Xavier and Arrupe: magnolias on the lawn, palms along the front
  [1520, -742, 0, 1.9], [1509, -735, 0, 2.1], [1497, -728, 0, 1.8], [1530, -754, 0, 1.6], [1486, -712, 2, 1.0], [1492, -719, 2, 1.1], [1516, -757, 2, 1.0], [1521, -763, 2, 1.1], [1470, -700, 0, 2.2], [1452, -688, 0, 2.3], [1461, -683, 0, 2.0],
  // the Bird Nest's palms
  [1713, -862, 2, 1.0], [1739, -864, 2, 1.1], [1712, -877, 2, 0.95], [1740, -877, 2, 1.0],
  // Leavey Road below Leavey 6: pines on the bank
  ...Array.from({ length: 13 }, (_, i) => [1166 + i * 8.6, -336 + i * 0.4 + (i % 2) * 3, i % 3 === 2 ? 0 : 3, 1.0 + (i % 4) * 0.13]),
  // McCarthy and Rains: palms along the brick plaza
  ...Array.from({ length: 9 }, (_, i) => [1276 + i * 6.2, -491 - i * 6.6, 2, 0.95 + (i % 3) * 0.1]),
  ...Array.from({ length: 6 }, (_, i) => [1300 + i * 5.4, -538 - i * 6.3, 2, 0.95 + (i % 2) * 0.12]),
];
