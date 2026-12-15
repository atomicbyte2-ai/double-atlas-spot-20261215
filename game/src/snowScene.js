// snowScene.js — Plate VI: SNOW VILLAGE (roofs, chimneys, lanterns, pines).
import { objectList, scatterRow, scatterField } from './plateObjects.js';
import { rngRange } from './rng.js';

export function buildSnowObjects(rng) {
  const o = objectList();
  o.add('moon', 514, 72, 1.1, 0);
  scatterField(o, rng, 'star', 18, 28, 500, 24, 150, 0.5, 0.9, [0, 1], 'stars');
  for (let i = 0; i < 6; i++) o.add('pine', 40 + i * 100 + rngRange(rng, -10, 10), 222, rngRange(rng, 1.0, 1.4), i % 3);
  o.add('house', 104, 330, 1.3, 0);
  o.add('house', 292, 318, 1.45, 1, { flip: true });
  o.add('house', 478, 332, 1.25, 2);
  o.add('house', 196, 428, 0.95, 3);
  o.add('house', 398, 432, 0.95, 0, { flip: true });
  scatterRow(o, rng, 'window', 14, 48, 532, 300, 448, 0.7, 0.95, [0, 1, 2], 'windows');
  scatterRow(o, rng, 'lantern', 9, 44, 536, 392, 458, 0.75, 1.0, [0, 1, 2], 'lanterns');
  scatterField(o, rng, 'snowball', 12, 36, 544, 360, 460, 0.65, 1.05, [0, 1], null);
  scatterRow(o, rng, 'crate', 5, 70, 510, 446, 460, 0.8, 0.95, [0, 1], 'crates');
  o.add('lamp', 292, 452, 1.0, 1);
  o.add('sign', 44, 452, 0.9, 0);
  o.add('flag', 292, 216, 1.0, 2);
  o.add('pine', 548, 420, 1.35, 1);
  o.add('pine', 34, 424, 1.3, 2);
  return o.list;
}
