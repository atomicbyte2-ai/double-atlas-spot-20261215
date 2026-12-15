// observatoryScene.js — Plate IV: OBSERVATORY NIGHT (domes, telescopes, stars).
import { objectList, scatterRow, scatterField } from './plateObjects.js';
import { rngRange } from './rng.js';

export function buildObservatoryObjects(rng) {
  const o = objectList();
  o.add('moon', 84, 82, 1.25, 0);
  scatterField(o, rng, 'star', 26, 26, 554, 22, 210, 0.5, 1.0, [0, 1, 2], 'stars');
  o.add('dome', 150, 292, 1.6, 0);
  o.add('dome', 430, 282, 1.35, 1);
  o.add('telescope', 292, 330, 1.3, 0);
  o.add('telescope', 512, 356, 0.95, 1, { flip: true });
  o.add('telescope', 66, 368, 0.9, 2);
  for (let i = 0; i < 5; i++) o.add('house', 70 + i * 112 + rngRange(rng, -8, 8), 420, rngRange(rng, 0.7, 0.9), i % 4);
  scatterRow(o, rng, 'window', 12, 44, 536, 398, 446, 0.7, 0.95, [0, 1, 2], 'windows');
  scatterRow(o, rng, 'lantern', 7, 48, 532, 448, 462, 0.75, 0.95, [0, 1, 2], 'lanterns');
  for (let i = 0; i < 5; i++) o.add('pine', 44 + i * 124 + rngRange(rng, -12, 12), 330, rngRange(rng, 0.8, 1.1), i % 3);
  o.add('flag', 150, 176, 1.0, 2);
  o.add('flag', 430, 186, 0.9, 0, { flip: true });
  o.add('sign', 292, 452, 0.9, 1);
  scatterField(o, rng, 'rock', 6, 40, 540, 380, 452, 0.65, 0.95, [0, 1], null);
  return o.list;
}
