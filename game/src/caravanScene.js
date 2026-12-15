// caravanScene.js — Plate V: CARAVAN CROSSING (dunes, camels, palms, tents).
import { objectList, scatterRow, scatterField } from './plateObjects.js';
import { rngRange } from './rng.js';

export function buildCaravanObjects(rng) {
  const o = objectList();
  o.add('sun', 496, 78, 1.25, 1);
  scatterRow(o, rng, 'cloud', 4, 56, 400, 36, 84, 0.75, 1.1, [0, 1], null);
  scatterRow(o, rng, 'gull', 5, 70, 360, 60, 120, 0.7, 0.95, [0, 1], 'gulls');
  o.add('palm', 72, 268, 1.4, 0);
  o.add('palm', 516, 258, 1.3, 1, { flip: true });
  o.add('palm', 292, 224, 0.95, 2);
  o.add('tent', 150, 330, 1.2, 1);
  o.add('tent', 440, 336, 1.15, 2, { flip: true });
  o.add('camel', 118, 412, 1.25, 0);
  o.add('camel', 268, 428, 1.1, 1);
  o.add('camel', 414, 414, 1.2, 2, { flip: true });
  o.add('camel', 522, 438, 0.85, 0, { flip: true });
  scatterRow(o, rng, 'jar', 9, 44, 536, 356, 380, 0.75, 1.0, [0, 1, 2, 3], 'jars');
  scatterRow(o, rng, 'crate', 6, 56, 524, 446, 460, 0.8, 1.0, [0, 1, 2], 'crates');
  scatterField(o, rng, 'rock', 9, 36, 544, 300, 456, 0.65, 1.0, [0, 1], null);
  scatterField(o, rng, 'flower', 8, 44, 536, 392, 452, 0.65, 0.9, [0, 1, 2], 'flowers');
  o.add('flag', 292, 300, 1.05, 0);
  o.add('sign', 44, 452, 0.9, 2);
  o.add('lantern', 348, 452, 0.9, 1, { group: 'lanterns' });
  for (let i = 0; i < 3; i++) o.add('dune', 110 + i * 180 + rngRange(rng, -14, 14), 252, rngRange(rng, 1.1, 1.5), i % 2);
  return o.list;
}
