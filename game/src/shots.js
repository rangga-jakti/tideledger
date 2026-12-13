// TIDELEDGER screenshot staging: ?shot=cover|shop|map|dayend builds a real
// game state through the same world functions a player uses (rollSpecies,
// priceFor, earnStamps), then freezes the clock so the render is stable.
// The screenshots are browser renders of this code, never edited images.

import { SPECIES, ORDERS } from "./data.js";
import { priceFor, earnStamps, say } from "./world.js";

function stagedFish(g, speciesId, depth, kg) {
  const species = SPECIES[speciesId];
  return { species, weightKg: kg, value: priceFor(g, species, kg), depth };
}

function seedLedger(g) {
  g.day = 3;
  g.clock = 16 * 60 + 40;
  g.season = 2;
  g.weather = 11;
  g.coins = 1284;
  g.catchCount = 47;
  g.dayCatch = 14;
  g.dayValue = 964;
  g.dayReleased = 5;
  g.totalValue = 3418;
  g.tideDebt = 9;
  g.currentDir = -1;
  g.priceSwing = 1.34;
  g.bestChain = 5;
  g.perfects = 6;
  g.ordersDone = 4;
  g.spot = 14;
  g.bait = 13;
  g.aimDepth = 2;
  g.upgrades = { rod: 2, line: 2, reel: 1, hooks: 2, lamp: 1, box: 1, ledger: 1, float: 2, net: 1 };
  g.activeOrders = [11, 29, 44];
  for (let i = 0; i < 38; i++) g.journal[(i * 13 + 5) % 96] = 1 + (i % 4);
  g.log = [
    { day: 3, name: "Crown Abyss Lantern", kg: 4.8, value: 612, kept: true },
    { day: 3, name: "Prism Mistral Trout", kg: 2.6, value: 238, kept: true },
    { day: 3, name: "Ghost Velvet Ray", kg: 3.1, value: 301, kept: false },
    { day: 3, name: "Gilded Copperkoi", kg: 1.9, value: 124, kept: true },
  ];
  earnStamps(g);
  for (let i = 0; i < 12; i++) g.stampsEarned[i] = true;
}

export function stageShot(g, name) {
  seedLedger(g);
  g.frozen = true;
  g.shotName = name;
  g.time = 12.4;
  if (name === "cover") {
    g.mode = "fighting";
    g.chain = 5;
    g.tension = 87;
    g.surgeWarn = 0.55;
    g.distance = 24;
    g.stamina = 38;
    g.hooks = [
      { depth: 0, state: "hooked", fish: stagedFish(g, 95, 0, 4.8) },
      { depth: 1, state: "hooked", fish: stagedFish(g, 53, 1, 2.2) },
      { depth: 2, state: "hooked", fish: stagedFish(g, 85, 2, 2.6) },
      { depth: 3, state: "hooked", fish: stagedFish(g, 29, 3, 3.1) },
      { depth: 4, state: "hooked", fish: stagedFish(g, 62, 4, 3.9) },
    ];
    say(g, "CHAIN x5 at 87% tension. Release now or snap the line.");
  } else if (name === "shop") {
    g.mode = "shop";
    g.shopIndex = 1;
    say(g, "Shop open. Prices ride the tide debt swing x1.34.");
  } else if (name === "map") {
    g.mode = "map";
    g.mapIndex = 14;
    say(g, "Thirty-six spots. Moon Trench water is richest at depth.");
  } else if (name === "dayend") {
    g.mode = "dayend";
    g.lastCatch = stagedFish(g, 95, 4, 4.8);
    say(g, "Day 3 written up: 14 caught, 964g earned.");
  } else if (name === "caught") {
    g.mode = "caught";
    g.haul = [
      stagedFish(g, 95, 0, 4.8), stagedFish(g, 53, 1, 2.2),
      stagedFish(g, 85, 2, 2.6), stagedFish(g, 29, 3, 3.1),
      stagedFish(g, 62, 4, 3.9),
    ];
    g.keepFlags = [true, true, false, true, false];
    say(g, "Toggle keep or release, then write the ledger.");
  }
  return g;
}

export const SHOT_NAMES = ["cover", "shop", "map", "dayend"];
export { ORDERS };
