// TIDELEDGER headless playtest: drives the real world functions through
// full days of casts, fights, ledger writes, shop buys and travel, and
// asserts the inventory counts the screenshots claim. Run: node playtest.js

import { SPECIES, SPOTS, BAITS, ORDERS, UPGRADES, STAMPS, SEASONS } from "./game/src/data.js";
import {
  newGame, startCast, releaseCast, updateWaiting, setHooks, updateFight,
  writeLedger, buyUpgrade, travelTo, nextDay,
} from "./game/src/world.js";

function assert(cond, label) {
  if (!cond) { console.error("FAIL:", label); process.exit(1); }
  console.log("ok:", label);
}

assert(SPECIES.length === 96, "96 species = 12 families x 8 patterns");
assert(SPECIES.length * SEASONS.length === 384, "384 seasonal variants");
assert(SPOTS.length === 36, "36 spots = 6 zones x 6");
assert(BAITS.length === 24, "24 baits = 6 bases x 4 cures");
assert(ORDERS.length === 60, "60 harbor orders");
assert(UPGRADES.length === 12, "12 upgrades x 5 ranks");
assert(STAMPS.length === 40, "40 ledger stamps");

let landed = 0, snapped = 0, escaped = 0, chains = 0, releasedTotal = 0;
for (let seed = 1; seed <= 30; seed++) {
  const g = newGame(seed * 7919);
  for (let day = 0; day < 3; day++) {
    let casts = 0;
    while (g.mode !== "dayend" && casts < 40) {
      casts++;
      g.aimDepth = casts % 5;
      g.bait = (seed + casts) % BAITS.length;
      startCast(g);
      g.power = 0.82;
      releaseCast(g);
      let guard = 0;
      while (g.mode === "waiting" && guard++ < 600) updateWaiting(g, 0.05);
      assert(g.mode === "bite", "bite arrives seed " + seed);
      setHooks(g);
      assert(g.mode === "fighting" && g.chain >= 1, "hooks set, chain " + g.chain);
      if (g.chain >= 3) chains++;
      guard = 0;
      while (g.mode === "fighting" && guard++ < 4000) {
        // Skilled reading: ease off before the red and never reel through
        // a telegraphed surge run.
        const reel = g.tension < 72 && g.surgeBurst <= 0 && g.surgeWarn <= 0;
        const result = updateFight(g, 0.05, reel);
        if (result === "snapped") snapped++;
        if (result === "escaped") escaped++;
      }
      if (g.mode === "caught") {
        landed++;
        g.keepFlags = g.haul.map((f, i) => i % 3 !== 2);
        const before = g.currentDir;
        const result = writeLedger(g);
        releasedTotal += result.released;
        if (result.released > 0) {
          assert(g.currentDir === -before, "release flips the current");
          assert(g.priceSwing >= 0.65 && g.priceSwing <= 1.9, "price swing bounded");
        }
      }
    }
    if (g.mode === "dayend") nextDay(g);
    if (g.coins > 400) buyUpgrade(g, day % UPGRADES.length);
    if (g.day >= 2) travelTo(g, (seed * 3 + day * 7) % SPOTS.length);
  }
  assert(g.catchCount > 0, "seed " + seed + " counted catches: " + g.catchCount);
}
console.log("skilled hauls landed:", landed, "snapped:", snapped, "escaped:", escaped,
  "chains>=3:", chains, "released:", releasedTotal);
assert(landed > 200, "most fights land with tension reading");
assert(chains > 20, "multi-hook chains happen often");

// The fight must punish both bad hands, not just reward the good one:
// a greedy hand reels into the red and through surge runs and snaps,
// a timid hand rests too long, goes slack, and loses the haul escaped.
function cohort(strategy, label) {
  let land = 0, snap = 0, esc = 0, fights = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const g = newGame(seed * 104729);
    for (let cast = 0; cast < 24 && g.mode !== "dayend"; cast++) {
      g.aimDepth = cast % 5;
      startCast(g); g.power = 0.82; releaseCast(g);
      let guard = 0;
      while (g.mode === "waiting" && guard++ < 600) updateWaiting(g, 0.05);
      if (g.mode !== "bite") break;
      setHooks(g); fights++;
      guard = 0;
      while (g.mode === "fighting" && guard++ < 4000) {
        const r = updateFight(g, 0.05, strategy(g));
        if (r === "snapped") snap++;
        if (r === "escaped") esc++;
      }
      if (g.mode === "caught") { land++; writeLedger(g); }
    }
  }
  console.log(label, "fights:", fights, "landed:", land, "snapped:", snap, "escaped:", esc);
  return { land, snap, esc, fights };
}
// Greedy: reels to 90% and ignores surge warnings, with human reaction
// lag (a fresh decision every 150ms, not every 50ms tick).
let greedyHold = true, greedyTick = 0;
const greedy = cohort(g => {
  if (greedyTick++ % 3 === 0) greedyHold = g.tension < 82;
  return greedyHold;
}, "greedy hand");
const timid = cohort(g => g.tension < 30, "timid hand");
assert(greedy.snap > 0, "greedy reeling snaps the line sometimes");
assert(timid.esc > 0, "timid slack loses hauls escaped sometimes");
assert(landed / (landed + snapped + escaped) > greedy.land / greedy.fights,
  "reading tension beats greedy reeling");
console.log("PLAYTEST PASS");
