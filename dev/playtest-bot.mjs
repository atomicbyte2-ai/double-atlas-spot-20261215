// dev/playtest-bot.mjs — headless proof over the pure game logic.
// A careful bot clicks every seeded difference and must clear every plate;
// a random-click bot must burn its candle notches. Also checks every seeded
// difference sits inside its panel and is clickable at its own coordinates.
import { createGame, startScene, markAt, remainCount, foundCount } from '../game/src/gameState.js';
import { SCENES, TOTAL_DIFFERENCES } from '../game/src/sceneCatalog.js';
import { makeRng } from '../game/src/rng.js';

let failures = 0;
const check = (ok, label) => { if (!ok) { failures++; console.log(`FAIL ${label}`); } };
console.log(`plates=${SCENES.length} totalDifferences=${TOTAL_DIFFERENCES}`);

for (const seed of [1, 7, 42, 20261215, 999331]) {
  SCENES.forEach((scene, i) => {
    const game = createGame(seed);
    startScene(game, i);
    check(game.differences.length === scene.differences,
      `seed ${seed} ${scene.id}: ${game.differences.length} != ${scene.differences} differences`);
    const kinds = game.differences.map((d) => d.kind).join(',');
    for (const d of game.differences) {
      check(d.x > 0 && d.x < 580 && d.y > 0 && d.y < 470,
        `seed ${seed} ${scene.id} ${d.kind} outside panel at ${d.x},${d.y}`);
    }
    // careful bot
    let remainBefore = remainCount(game);
    for (const d of game.differences.slice()) {
      game.elapsed += 3;
      const result = markAt(game, d.x, d.y);
      check(result === 'found', `seed ${seed} ${scene.id} click on ${d.kind} gave ${result}`);
      check(remainCount(game) === remainBefore - 1, `seed ${seed} ${scene.id} remain counter lied`);
      remainBefore = remainCount(game);
    }
    check(game.finished && game.won, `seed ${seed} ${scene.id} careful bot did not clear`);
    check(foundCount(game) === scene.differences, `seed ${seed} ${scene.id} found count wrong`);
    if (seed === 20261215) {
      console.log(`careful seed=${seed} plate ${scene.plate} ${scene.name}: cleared ${foundCount(game)}/${scene.differences} score=${game.score} grade=${game.lastRecord.grade} kinds=${kinds}`);
    }
    // random bot: clicks blind spots until the candle dies
    const blind = createGame(seed);
    startScene(blind, i);
    const rng = makeRng(seed * 31 + i);
    let clicks = 0;
    while (!blind.finished && clicks < 400) {
      blind.elapsed += 1;
      markAt(blind, 20 + rng() * 540, 20 + rng() * 430);
      clicks++;
    }
    check(blind.finished && !blind.won || blind.mistakes >= 3,
      `seed ${seed} ${scene.id} random bot survived (${clicks} clicks, mistakes=${blind.mistakes})`);
    if (seed === 20261215) {
      console.log(`random  seed=${seed} plate ${scene.plate} ${scene.name}: candle dead after ${clicks} clicks, mistakes=${blind.mistakes}, found=${foundCount(blind)}/${scene.differences}`);
    }
  });
}
console.log(failures === 0 ? 'PLAYTEST BOT: ALL PASS' : `PLAYTEST BOT: ${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
