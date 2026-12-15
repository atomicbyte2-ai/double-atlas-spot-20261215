// plateObjects.js — shared placement helpers for the six scene painters.
// Panel space is 580x470; every object is {id,type,x,y,s,c,flip,group}.
import { rngRange, rngInt } from './rng.js';

export const PANEL_W = 580;
export const PANEL_H = 470;

export function objectList() {
  const list = [];
  let n = 0;
  return {
    list,
    add(type, x, y, s, c, extra = {}) {
      list.push({ id: `${type}-${n++}`, type, x, y, s, c, flip: !!extra.flip, group: extra.group || null });
    },
  };
}
// A jittered row of repeated objects (gulls, stars, lanterns, jars...).
export function scatterRow(objs, rng, type, count, x0, x1, y0, y1, s0, s1, colors, group) {
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    objs.add(type, x0 + (x1 - x0) * t + rngRange(rng, -9, 9), rngRange(rng, y0, y1),
      rngRange(rng, s0, s1), colors[rngInt(rng, 0, colors.length - 1)], { group, flip: rng() < 0.4 });
  }
}
export function scatterField(objs, rng, type, count, x0, x1, y0, y1, s0, s1, colors, group) {
  for (let i = 0; i < count; i++) {
    objs.add(type, rngRange(rng, x0, x1), rngRange(rng, y0, y1),
      rngRange(rng, s0, s1), colors[rngInt(rng, 0, colors.length - 1)], { group, flip: rng() < 0.5 });
  }
}
