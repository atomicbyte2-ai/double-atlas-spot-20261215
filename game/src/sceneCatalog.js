// sceneCatalog.js — the six plates of the atlas: names, counts, time, kinds.
import { buildHarborObjects } from './harborScene.js';
import { buildMarketObjects } from './marketScene.js';
import { buildForestObjects } from './forestScene.js';
import { buildObservatoryObjects } from './observatoryScene.js';
import { buildCaravanObjects } from './caravanScene.js';
import { buildSnowObjects } from './snowScene.js';

export const SCENES = [
  { id: 'harbor', plate: 'I', name: 'HARBOR OF FIRST LIGHT', differences: 5, seconds: 90,
    kinds: ['VANISHED', 'APPEARED', 'RECOLOURED', 'MOVED', 'COUNTED'],
    sky: ['#f7c98b', '#f3e2c2'], ground: '#7fa8a0', ink: '#33302a', build: buildHarborObjects },
  { id: 'market', plate: 'II', name: 'MARKET AT NOON', differences: 7, seconds: 105,
    kinds: ['VANISHED', 'APPEARED', 'RECOLOURED', 'MOVED', 'RESIZED', 'COUNTED', 'MIRRORED'],
    sky: ['#a8d3e6', '#f6ecd2'], ground: '#d9b380', ink: '#33302a', build: buildMarketObjects },
  { id: 'forest', plate: 'III', name: 'FOREST CAMP', differences: 8, seconds: 115,
    kinds: ['VANISHED', 'RECOLOURED', 'MOVED', 'RESIZED', 'MIRRORED', 'COUNTED', 'APPEARED', 'RECOLOURED'],
    sky: ['#1d3557', '#3d6b6e'], ground: '#2e5339', ink: '#1d2419', build: buildForestObjects },
  { id: 'observatory', plate: 'IV', name: 'OBSERVATORY NIGHT', differences: 9, seconds: 125,
    kinds: ['MIRRORED', 'COUNTED', 'RECOLOURED', 'RESIZED', 'VANISHED', 'MOVED', 'APPEARED', 'RECOLOURED', 'COUNTED'],
    sky: ['#141b3d', '#3a4470'], ground: '#4a5578', ink: '#14182b', build: buildObservatoryObjects },
  { id: 'caravan', plate: 'V', name: 'CARAVAN CROSSING', differences: 10, seconds: 140,
    kinds: ['MIRRORED', 'RECOLOURED', 'RESIZED', 'COUNTED', 'MOVED', 'VANISHED', 'APPEARED', 'RECOLOURED', 'MIRRORED', 'COUNTED'],
    sky: ['#f2b879', '#f7e3bc'], ground: '#e0aa6e', ink: '#3a2c1c', build: buildCaravanObjects },
  { id: 'snow', plate: 'VI', name: 'SNOW VILLAGE', differences: 12, seconds: 150,
    kinds: ['COUNTED', 'RECOLOURED', 'MIRRORED', 'RESIZED', 'MOVED', 'VANISHED', 'APPEARED', 'COUNTED', 'RECOLOURED', 'RESIZED', 'MIRRORED', 'COUNTED'],
    sky: ['#22355e', '#7d9bbd'], ground: '#eef2f5', ink: '#22303f', build: buildSnowObjects },
];
export const TOTAL_DIFFERENCES = SCENES.reduce((sum, s) => sum + s.differences, 0); // 51
export function sceneByIndex(index) { return SCENES[index]; }
