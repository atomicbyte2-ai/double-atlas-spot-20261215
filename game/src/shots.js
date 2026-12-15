// shots.js — staged screenshot states driven through the REAL marking path:
// seeded plates, scripted finds via markAt, real hint seals, real records.
function completePlate(game, api, index, { secondsLeft, mistakes, hints }) {
  api.startScene(game, index);
  game.elapsed = 0;
  const diffs = game.differences.slice();
  diffs.forEach((d, i) => {
    game.elapsed += 4;
    if (i === diffs.length - 1) {
      game.secondsLeft = secondsLeft;
      game.mistakes = mistakes;
      game.hintsUsed = hints;
      game.seals = 3 - hints;
      game.notchesLost = Math.min(2, mistakes);
    }
    api.markAt(game, d.x, d.y);
  });
}

export function stageShot(name, game, api) {
  game.shotMode = true;
  if (name === 'cover') {
    api.startScene(game, 3); // Plate IV, 9 differences
    api.useHintSeal(game); // seals 3 -> 2
    const mirrored = game.differences.find((d) => d.kind === 'MIRRORED');
    const others = game.differences.filter((d) => d !== mirrored).slice(0, 3);
    const times = [0, 20, 23, 26]; // combos 1,1,2,3 -> last find +200 MIRRORED
    [...others, mirrored].forEach((d, i) => {
      game.elapsed = times[i];
      api.markAt(game, d.x, d.y);
    });
    game.secondsLeft = 84;
    game.floats = game.floats.slice(-1);
    if (game.floats[0]) game.floats[0].age = 0.15;
    return { focus: { x: mirrored.x, y: mirrored.y } };
  }
  if (name === 'loupe') {
    api.startScene(game, 2); // Plate III, 8 differences
    game.elapsed = 0;
    game.differences.slice(0, 3).forEach((d) => { game.elapsed += 5; api.markAt(game, d.x, d.y); });
    api.useHintSeal(game); // pulse breathes on an unfound difference
    game.hintAge = 0.7;
    game.secondsLeft = 72;
    game.loupeOn = true;
    game.loupeCharge = 6;
    game.floats = [];
    const target = game.hintTarget || game.differences.find((d) => !d.found);
    return { focus: { x: Math.max(120, Math.min(460, target.x)), y: Math.max(120, Math.min(350, target.y)) } };
  }
  if (name === 'board') {
    completePlate(game, api, 0, { secondsLeft: 41, mistakes: 0, hints: 0 });
    completePlate(game, api, 1, { secondsLeft: 33, mistakes: 1, hints: 1 });
    completePlate(game, api, 2, { secondsLeft: 26, mistakes: 2, hints: 1 });
    game.unlocked = 4;
    game.screen = 'board';
    game.banner = null;
    return {};
  }
  if (name === 'results') {
    const plan = [
      { secondsLeft: 41, mistakes: 0, hints: 0 },
      { secondsLeft: 33, mistakes: 1, hints: 1 },
      { secondsLeft: 26, mistakes: 2, hints: 1 },
      { secondsLeft: 38, mistakes: 0, hints: 1 },
      { secondsLeft: 22, mistakes: 2, hints: 2 },
      { secondsLeft: 31, mistakes: 1, hints: 1 },
    ];
    plan.forEach((opts, i) => completePlate(game, api, i, opts));
    game.screen = 'results';
    game.banner = null;
    return {};
  }
  return {};
}
