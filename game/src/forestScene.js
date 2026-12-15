// forestScene.js — Plate III: FOREST CAMP (tents, pines, campfire, fireflies).
import { objectList, scatterRow, scatterField } from './plateObjects.js';
import { rngRange } from './rng.js';

export function buildForestObjects(rng) {
  const o = objectList();
  o.add('moon', 508, 74, 1.05, 0);
  scatterField(o, rng, 'star', 16, 30, 550, 26, 150, 0.55, 0.95, [0, 1], 'stars');
  for (let i = 0; i < 7; i++) o.add('pine', 42 + i * 82 + rngRange(rng, -10, 10), 216, rngRange(rng, 1.0, 1.45), i % 3);
  o.add('tent', 118, 336, 1.35, 0);
  o.add('tent', 452, 330, 1.25, 1, { flip: true });
  o.add('tent', 292, 268, 0.9, 2);
  o.add('campfire', 290, 382, 1.35, 0);
  o.add('pine', 36, 392, 1.5, 1);
  o.add('pine', 548, 398, 1.45, 2);
  scatterField(o, rng, 'firefly', 14, 40, 540, 240, 430, 0.7, 1.1, [0, 1], 'fireflies');
  scatterRow(o, rng, 'mushroom', 8, 48, 532, 428, 456, 0.75, 1.05, [0, 1, 2], 'mushrooms');
  scatterField(o, rng, 'rock', 8, 40, 540, 330, 452, 0.7, 1.1, [0, 1], null);
  scatterRow(o, rng, 'crate', 4, 150, 430, 440, 456, 0.8, 0.95, [0, 1], 'crates');
  o.add('sign', 196, 446, 0.9, 0);
  o.add('lantern', 392, 446, 0.95, 1, { group: 'lanterns' });
  o.add('lantern', 172, 300, 0.85, 0, { group: 'lanterns' });
  o.add('lantern', 410, 296, 0.85, 2, { group: 'lanterns' });
  o.add('flag', 292, 214, 0.95, 1);
  return o.list;
}
