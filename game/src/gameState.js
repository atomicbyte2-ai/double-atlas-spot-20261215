// gameState.js — the expedition state machine: board, hunt, clear, results.
import { SCENES } from './sceneCatalog.js';
import { forgeDifferences, differenceAt, remainingCount } from './differenceForge.js';
import { nextCombo, pointsForFind, sceneClearBonus, gradeForScene, accuracyPercent } from './comboScoring.js';
import { applyWrongClick, candleSnuffed } from './candleTimer.js';
import { HINT_SEALS_PER_SCENE, chooseHintTarget, HINT_PULSE_SECONDS } from './hintSeals.js';
import { HINT_COST_POINTS } from './comboScoring.js';

export const LOUPE_CHARGE_SECONDS = 12;

export function createGame(baseSeed) {
  return {
    baseSeed,
    screen: 'board', // board | play | results
    sceneIndex: 0,
    unlocked: 1,
    records: SCENES.map(() => null),
    totalScore: 0,
    bestCombo: 1,
    paused: false,
    muted: false,
    shotMode: false,
    // per-scene hunt state, filled by startScene
    scene: null, left: [], right: [], differences: [],
    secondsLeft: 0, secondsTotal: 0, score: 0, combo: 1,
    lastFindAt: null, elapsed: 0, mistakes: 0, hintsUsed: 0,
    seals: HINT_SEALS_PER_SCENE, notchesLost: 0,
    loupeCharge: LOUPE_CHARGE_SECONDS, loupeOn: false,
    hintTarget: null, hintAge: 0, banner: null, bannerAge: 0,
    floats: [], particles: [], blots: [], finished: false, won: false,
  };
}

export function startScene(game, index) {
  const scene = SCENES[index];
  const forged = forgeDifferences(scene, game.baseSeed + index * 1013);
  game.sceneIndex = index;
  game.scene = scene;
  game.left = forged.left;
  game.right = forged.right;
  game.differences = forged.differences;
  game.secondsTotal = scene.seconds;
  game.secondsLeft = scene.seconds;
  game.score = 0; game.combo = 1; game.lastFindAt = null; game.elapsed = 0;
  game.mistakes = 0; game.hintsUsed = 0; game.seals = HINT_SEALS_PER_SCENE;
  game.notchesLost = 0; game.loupeCharge = LOUPE_CHARGE_SECONDS; game.loupeOn = false;
  game.hintTarget = null; game.hintAge = 0; game.banner = null;
  game.floats = []; game.particles = []; game.blots = [];
  game.finished = false; game.won = false; game.paused = false;
  game.screen = 'play';
  return game;
}

export function foundCount(game) { return game.differences.filter((d) => d.found).length; }
export function remainCount(game) { return remainingCount(game.differences); }

// Mark a panel-space point. Returns 'found' | 'wrong' | 'ignored'.
export function markAt(game, x, y, side = 'both') {
  if (game.screen !== 'play' || game.finished || game.paused) return 'ignored';
  const hit = differenceAt(game.differences, x, y);
  if (!hit) {
    game.mistakes += 1;
    game.combo = 1;
    const burned = applyWrongClick(game.secondsLeft, game.notchesLost);
    game.secondsLeft = burned.secondsLeft;
    game.notchesLost = burned.notchesLost;
    game.blots.push({ x, y, age: 0, side });
    game.floats.push({ x, y: y - 34, text: 'NOT THERE -10s', color: '#b54434', age: 0 });
    if (candleSnuffed(game.secondsLeft, game.notchesLost)) finishScene(game, false);
    return 'wrong';
  }
  hit.found = true;
  const since = game.lastFindAt === null ? null : game.elapsed - game.lastFindAt;
  game.combo = nextCombo(game.combo, since);
  game.bestCombo = Math.max(game.bestCombo, game.combo);
  game.lastFindAt = game.elapsed;
  const points = pointsForFind(hit.kind, game.combo);
  game.score += points;
  game.floats.push({ x: hit.x, y: hit.y - 40, text: `+${points} ${hit.kind}`, color: '#8a5a12', age: 0, big: true });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    game.particles.push({ x: hit.x, y: hit.y, vx: Math.cos(a) * (40 + (i % 5) * 16), vy: Math.sin(a) * 60 - 30, age: 0 });
  }
  if (game.hintTarget === hit) game.hintTarget = null;
  if (remainCount(game) === 0) finishScene(game, true);
  return 'found';
}

export function useHintSeal(game) {
  if (game.screen !== 'play' || game.finished || game.seals <= 0) return null;
  const target = chooseHintTarget(game.differences);
  if (!target) return null;
  game.seals -= 1;
  game.hintsUsed += 1;
  game.score = Math.max(0, game.score - HINT_COST_POINTS);
  game.hintTarget = target;
  game.hintAge = 0;
  return target;
}

export function finishScene(game, won) {
  if (game.finished) return;
  game.finished = true;
  game.won = won;
  let bonus = 0;
  if (won) {
    bonus = sceneClearBonus(game.secondsLeft, game.mistakes);
    game.score += bonus;
  }
  const record = {
    sceneIndex: game.sceneIndex,
    found: foundCount(game),
    total: game.differences.length,
    secondsLeft: Math.round(game.secondsLeft),
    mistakes: game.mistakes,
    hints: game.hintsUsed,
    score: game.score,
    bonus,
    won,
    grade: gradeForScene(foundCount(game), game.differences.length, game.mistakes, game.hintsUsed, game.secondsLeft, game.secondsTotal),
  };
  const previous = game.records[game.sceneIndex];
  if (!previous || record.score > previous.score) game.records[game.sceneIndex] = record;
  game.totalScore = game.records.reduce((sum, r) => sum + (r ? r.score : 0), 0);
  if (won) game.unlocked = Math.max(game.unlocked, Math.min(SCENES.length, game.sceneIndex + 2));
  game.banner = won
    ? `PLATE ${game.scene.plate} MAPPED  +${bonus} BONUS`
    : 'THE CANDLE DIED';
  game.bannerAge = 0;
  game.lastRecord = record;
}

export function expeditionTotals(game) {
  const done = game.records.filter(Boolean);
  const finds = done.reduce((s, r) => s + r.found, 0);
  const wrong = done.reduce((s, r) => s + r.mistakes, 0);
  return {
    cleared: done.filter((r) => r.won).length,
    finds,
    wrong,
    accuracy: accuracyPercent(finds, wrong),
    score: done.reduce((s, r) => s + r.score, 0),
    grades: game.records.map((r) => (r ? r.grade : '-')),
  };
}

// Advance timers, floats, particles. dt in seconds.
export function tickGame(game, dt) {
  if (game.screen !== 'play' || game.paused || game.shotMode) return;
  game.elapsed += dt;
  if (!game.finished) {
    game.secondsLeft -= dt;
    if (game.loupeOn && game.loupeCharge > 0) {
      game.loupeCharge = Math.max(0, game.loupeCharge - dt);
      if (game.loupeCharge === 0) game.loupeOn = false;
    } else if (!game.loupeOn) {
      game.loupeCharge = Math.min(LOUPE_CHARGE_SECONDS, game.loupeCharge + dt * 0.35);
    }
    if (game.secondsLeft <= 0) { game.secondsLeft = 0; finishScene(game, false); }
  }
  if (game.hintTarget) {
    game.hintAge += dt;
    if (game.hintAge > HINT_PULSE_SECONDS) game.hintTarget = null;
  }
  if (game.banner) game.bannerAge += dt;
  for (const f of game.floats) { f.age += dt; f.y -= dt * 26; }
  game.floats = game.floats.filter((f) => f.age < 1.8);
  for (const p of game.particles) { p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 190 * dt; }
  game.particles = game.particles.filter((p) => p.age < 0.85);
  for (const b of game.blots) b.age += dt;
  game.blots = game.blots.filter((b) => b.age < 1.4);
}
