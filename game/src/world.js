// TIDELEDGER world: state, casting, the five-hook gangline fight, and the
// tide ledger economy. Keeping a fish pays coins. Releasing a fish writes
// tide debt: the current flips direction and harbor prices swing with it,
// so the keep-or-release choice is the strategic heart of every haul.

import { SPECIES, SPOTS, ZONES, BAITS, ORDERS, UPGRADES, SEASONS, WEATHERS, STAMPS } from "./data.js";

export function makeRng(seed) {
  let a = seed >>> 0 || 7;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newGame(seed) {
  const rng = makeRng(seed || 20261213);
  return {
    rng, seed: seed || 20261213, time: 0, day: 1, clock: 6 * 60,
    season: 0, weather: 4, coins: 240, mode: "ready",
    spot: 2, bait: 5, aimDepth: 2, power: 0, powerDir: 1,
    hooks: [], tension: 0, distance: 0, stamina: 0, pullPhase: 0,
    surgeTimer: 0, surgeWarn: 0, surgeBurst: 0, slackTime: 0, surges: 0,
    biteTimer: 0, biteWindow: 0, hookedAt: 0, perfect: false,
    tideDebt: 0, currentDir: 1, priceSwing: 1,
    catchCount: 0, dayCatch: 0, dayValue: 0, dayReleased: 0,
    bestChain: 0, chain: 0, totalValue: 0, log: [], haul: [], keepFlags: [],
    journal: {}, stampsEarned: {}, upgrades: {}, ordersDone: 0,
    activeOrders: [0, 7, 23], message: "Hold SPACE to cast. Five hooks, one line.",
    messageAt: 0, splash: [], floaters: [], shopIndex: 0, mapIndex: 2,
    journalPage: 0, lastCatch: null, snapped: 0, escaped: 0, perfects: 0,
    frozen: false, shotName: "",
  };
}

export function upgradeLevel(g, id) { return g.upgrades[id] || 0; }
export function clockText(g) {
  const h = Math.floor(g.clock / 60) % 24;
  const m = Math.floor(g.clock % 60);
  return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
}
export function seasonOf(g) { return SEASONS[g.season % 4]; }
export function weatherOf(g) { return WEATHERS[g.weather % WEATHERS.length]; }
export function spotOf(g) { return SPOTS[g.spot]; }
export function zoneOf(g) { return ZONES[spotOf(g).zone]; }
export function baitOf(g) { return BAITS[g.bait]; }

export function say(g, text) { g.message = text; g.messageAt = g.time; }

export function priceFor(g, species, weightKg) {
  const coldBox = 1 + upgradeLevel(g, "box") * 0.08;
  return Math.max(1, Math.round(species.value * (0.55 + weightKg * 0.18) *
    seasonOf(g).price * weatherOf(g).price * g.priceSwing * coldBox));
}

export function rollSpecies(g, depthBand) {
  const spot = spotOf(g);
  const bait = baitOf(g);
  let best = null, bestScore = -1;
  for (let i = 0; i < 14; i++) {
    const sp = SPECIES[Math.floor(g.rng() * SPECIES.length)];
    let score = g.rng();
    if (sp.depth === depthBand) score += 0.55;
    if (Math.abs(sp.depth - depthBand) === 1) score += 0.2;
    if (sp.family === spot.familyBias) score += 0.3;
    if (sp.family === bait.familyBias) score += 0.3;
    if (sp.pattern >= 6) score -= 0.45;
    if (sp.pattern === 7) score -= 0.35;
    score += spot.richness * 0.08;
    if (score > bestScore) { bestScore = score; best = sp; }
  }
  const weightKg = +(best.weight * (0.7 + g.rng() * 0.9)).toFixed(1);
  return { species: best, weightKg, value: priceFor(g, best, weightKg) };
}

export function startCast(g) {
  if (g.mode !== "ready") return;
  g.mode = "casting"; g.power = 0; g.powerDir = 1;
  say(g, "Release SPACE in the gold zone for a perfect cast.");
}

export function releaseCast(g) {
  if (g.mode !== "casting") return;
  const rod = upgradeLevel(g, "rod");
  const perfectZone = Math.abs(g.power - 0.82) < 0.07 + rod * 0.012;
  g.perfect = perfectZone;
  g.mode = "waiting";
  g.hooks = [];
  for (let i = 0; i < 5; i++) {
    g.hooks.push({ depth: i, state: "waiting", fish: null, biteAt: 0, wobble: g.rng() * 6.28 });
  }
  const lamp = 1 - upgradeLevel(g, "lamp") * 0.08;
  g.biteTimer = (1.6 + g.rng() * 2.4) / (baitOf(g).pull * weatherOf(g).bite) * lamp;
  g.clock += 12;
  say(g, perfectZone ? "PERFECT CAST. Watch the bell float." : "Cast away. Five hooks sinking to five depths.");
  addSplash(g, 0.62, 0.30, perfectZone ? 26 : 14);
}

export function updateWaiting(g, dt) {
  g.biteTimer -= dt;
  if (g.biteTimer <= 0 && g.mode === "waiting") {
    g.mode = "bite";
    g.biteWindow = 0.85 + upgradeLevel(g, "float") * 0.14;
    let bites = 0;
    for (const hook of g.hooks) {
      const nearAim = Math.abs(hook.depth - g.aimDepth) <= 1;
      const chance = (nearAim ? 0.78 : 0.34) * baitOf(g).pull * (g.perfect ? 1.2 : 1);
      if (g.rng() < chance) {
        hook.state = "biting";
        hook.fish = rollSpecies(g, hook.depth);
        bites++;
      }
    }
    if (bites === 0) {
      const hook = g.hooks[g.aimDepth];
      hook.state = "biting";
      hook.fish = rollSpecies(g, hook.depth);
      bites = 1;
    }
    say(g, bites + (bites === 1 ? " bite" : " bites at once") + "! Press SPACE to set the hooks.");
  }
}

export function setHooks(g) {
  if (g.mode !== "bite") return;
  const frac = g.biteWindow / (0.85 + upgradeLevel(g, "float") * 0.14);
  g.perfect = frac > 0.72;
  if (g.perfect) g.perfects++;
  let hooked = 0, fight = 0;
  for (const hook of g.hooks) {
    if (hook.state === "biting") {
      hook.state = "hooked"; hooked++;
      fight += hook.fish.species.fight;
    }
  }
  g.chain = hooked;
  g.bestChain = Math.max(g.bestChain, hooked);
  g.mode = "fighting";
  g.distance = 46 + hooked * 7;
  g.stamina = 34 + fight * 26;
  g.tension = 34;
  g.pullPhase = 0;
  g.surgeTimer = 1.4 + g.rng() * 1.8;
  g.surgeWarn = 0; g.surgeBurst = 0; g.slackTime = 0;
  say(g, (g.perfect ? "PERFECT HOOKSET. " : "Hooked. ") +
    "Hold SPACE to reel, release when tension runs red.");
}

export function updateFight(g, dt, reeling) {
  const line = upgradeLevel(g, "line");
  const reel = upgradeLevel(g, "reel");
  const gloves = upgradeLevel(g, "gloves");
  g.pullPhase += dt * (1.5 + g.chain * 0.22);
  const surge = Math.max(0, Math.sin(g.pullPhase)) ** 2;
  // Surge runs: the haul telegraphs a run (line shudders, SURGE warning),
  // then lunges. Reeling through a lunge spikes tension fast enough to
  // snap a greedy hand; resting through it lets the fish take line.
  g.surgeTimer -= dt;
  if (g.surgeTimer <= 0.55 && g.surgeBurst <= 0) g.surgeWarn = 0.55;
  if (g.surgeTimer <= 0) {
    g.surgeBurst = 0.55 + g.rng() * 0.35;
    g.surgeWarn = 0;
    g.surges++;
    g.surgeTimer = 2.0 + g.rng() * 2.2 - Math.min(0.7, g.chain * 0.12);
  }
  const bursting = g.surgeBurst > 0;
  if (bursting) g.surgeBurst -= dt;
  if (reeling) {
    g.slackTime = 0;
    g.distance -= dt * (8.6 + reel * 1.1) * (bursting ? 0.35 : 1);
    g.tension += dt * (17 - gloves * 1.6 + surge * 15 + g.chain * 1.7 +
      (bursting ? 58 + g.chain * 5 : 0));
    g.stamina -= dt * (5.2 + reel * 0.5);
  } else {
    // Slack is not free: after a short grace the haul shakes at the hooks
    // and takes line faster and faster, so a timid hand loses it escaped.
    g.slackTime += dt;
    const slack = Math.max(0, g.slackTime - 1.1);
    g.tension -= dt * (bursting ? 13 : 24);
    g.distance += dt * (1.1 + surge * 2.4 + (bursting ? 5.5 : 0) + slack * 4.2);
    g.stamina -= dt * 1.2;
  }
  g.tension = Math.max(0, Math.min(118, g.tension));
  const snapAt = 100 + line * 4;
  if (g.tension >= snapAt) {
    g.snapped++; g.mode = "ready"; g.hooks = []; g.chain = 0;
    say(g, "LINE SNAPPED at " + Math.round(g.tension) + "% tension. The ledger writes a loss.");
    return "snapped";
  }
  if (g.distance > 86) {
    g.escaped++; g.mode = "ready"; g.hooks = []; g.chain = 0;
    say(g, "Slack line. The haul shook free into the current.");
    return "escaped";
  }
  if (g.distance <= 0 || g.stamina <= 0) return landHaul(g);
  return "";
}

export function landHaul(g) {
  g.haul = g.hooks.filter(h => h.state === "hooked" && h.fish)
    .map(h => ({ ...h.fish, depth: h.depth }));
  g.keepFlags = g.haul.map(() => true);
  g.mode = "caught";
  g.clock += 18;
  const total = g.haul.reduce((s, f) => s + f.value, 0);
  say(g, "HAUL LANDED: " + g.haul.length + " fish, " + total + "g if kept. 1-5 toggle, ENTER writes the ledger.");
  addSplash(g, 0.55, 0.32, 34);
  return "landed";
}

export function chainBonus(g, count) {
  const net = 1 + upgradeLevel(g, "net") * 0.2;
  return Math.round(Math.max(0, count - 1) * 14 * net);
}

export function writeLedger(g) {
  if (g.mode !== "caught") return null;
  let keptValue = 0, kept = 0, released = 0;
  const keptSpecies = [];
  g.haul.forEach((fish, i) => {
    g.journal[fish.species.id] = (g.journal[fish.species.id] || 0) + 1;
    g.catchCount++; g.dayCatch++;
    if (g.keepFlags[i]) {
      kept++; keptValue += fish.value; keptSpecies.push(fish.species.id);
      g.log.unshift({ day: g.day, name: fish.species.name, kg: fish.weightKg, value: fish.value, kept: true });
    } else {
      released++;
      g.log.unshift({ day: g.day, name: fish.species.name, kg: fish.weightKg, value: fish.value, kept: false });
    }
  });
  const bonus = chainBonus(g, g.haul.length);
  keptValue += bonus;
  let orderPay = 0;
  for (const oid of [...g.activeOrders]) {
    const order = ORDERS[oid];
    const have = keptSpecies.filter(id => id === order.species).length;
    if (have >= order.count) {
      orderPay += Math.round(order.reward * (1 + upgradeLevel(g, "ledger") * 0.1));
      g.ordersDone++;
      g.activeOrders = g.activeOrders.filter(x => x !== oid);
      g.activeOrders.push((oid + 17 + g.day * 3) % ORDERS.length);
      say(g, "ORDER FILLED for " + order.giver + ": +" + orderPay + "g.");
    }
  }
  g.coins += keptValue + orderPay;
  g.dayValue += keptValue + orderPay;
  g.totalValue += keptValue + orderPay;
  g.dayReleased += released;
  if (released > 0) {
    const charm = 1 + upgradeLevel(g, "charm") * 0.25;
    g.tideDebt += released;
    g.currentDir = -g.currentDir;
    g.priceSwing = Math.max(0.65, Math.min(1.9,
      1 + Math.sin(g.tideDebt * 1.7) * 0.34 * charm + released * 0.05));
    say(g, "Released " + released + ". Tide debt " + g.tideDebt +
      ": current flips " + (g.currentDir > 0 ? "EAST" : "WEST") +
      ", harbor prices x" + g.priceSwing.toFixed(2) + ".");
  } else {
    say(g, "Kept " + kept + " for " + keptValue + "g" +
      (bonus ? " (chain bonus +" + bonus + "g)" : "") + ". Cast again.");
  }
  g.lastCatch = g.haul[0] || null;
  g.haul = []; g.hooks = []; g.chain = 0; g.mode = "ready";
  earnStamps(g);
  if (g.clock >= 18 * 60) endDay(g);
  return { kept, released, keptValue, orderPay };
}

export function earnStamps(g) {
  const checks = [
    g.catchCount >= 1, g.perfects >= 1, g.bestChain >= 3, g.bestChain >= 5,
    Object.keys(g.journal).length >= 10, g.dayCatch >= 8, g.ordersDone >= 1,
    g.tideDebt >= 5, g.totalValue >= 1000, Object.keys(g.journal).length >= 24,
  ];
  checks.forEach((ok, i) => { if (ok) g.stampsEarned[i] = true; });
  STAMPS.forEach((s, i) => {
    if (i >= 10 && g.catchCount >= s.goal * 14) g.stampsEarned[i] = true;
  });
}

export function endDay(g) {
  g.mode = "dayend";
  say(g, "Day " + g.day + " written up: " + g.dayCatch + " caught, " + g.dayValue + "g earned.");
}

export function nextDay(g) {
  g.day++; g.clock = 6 * 60; g.dayCatch = 0; g.dayValue = 0; g.dayReleased = 0;
  g.season = (g.day - 1) % 4;
  g.weather = Math.floor(g.rng() * WEATHERS.length);
  g.priceSwing = 1 + (g.rng() - 0.5) * 0.3;
  g.mode = "ready";
  say(g, "Day " + g.day + ", " + seasonOf(g).name + ", " + weatherOf(g).name + ". The water is waiting.");
}

export function buyUpgrade(g, index) {
  const up = UPGRADES[index];
  const level = upgradeLevel(g, up.id);
  if (level >= 5) { say(g, up.name + " is already rank 5."); return false; }
  const cost = Math.round(up.price * (1 + level * 0.85));
  if (g.coins < cost) { say(g, "Not enough coins for " + up.name + " (" + cost + "g)."); return false; }
  g.coins -= cost;
  g.upgrades[up.id] = level + 1;
  say(g, up.name + " rank " + (level + 1) + " bought for " + cost + "g. " + up.desc + ".");
  return true;
}

export function travelTo(g, spotId) {
  const spot = SPOTS[spotId];
  const zone = ZONES[spot.zone];
  if (g.day < zone.unlockDay) { say(g, zone.name + " opens on day " + zone.unlockDay + "."); return false; }
  const fee = Math.round(zone.fee * (1 - upgradeLevel(g, "boat") * 0.12));
  if (spotId !== g.spot && g.coins < fee) { say(g, "Need " + fee + "g boat fee for " + spot.name + "."); return false; }
  if (spotId !== g.spot) g.coins -= fee;
  g.spot = spotId; g.mode = "ready";
  say(g, "Now fishing " + spot.name + ", " + zone.name + ". Current " +
    (spot.current >= 0 ? "+" : "") + spot.current + ", richest at depth " + (spot.depthBias + 1) + ".");
  return true;
}

export function addSplash(g, x, y, count) {
  for (let i = 0; i < count; i++) {
    g.splash.push({
      x, y, vx: (g.rng() - 0.5) * 0.24, vy: -(0.08 + g.rng() * 0.22),
      life: 0.7 + g.rng() * 0.7, size: 1.5 + g.rng() * 3.5,
    });
  }
}

export function updateParticles(g, dt) {
  for (const p of g.splash) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += dt * 0.55; p.life -= dt;
  }
  g.splash = g.splash.filter(p => p.life > 0);
}

export function saveGame(g) {
  try {
    localStorage.setItem("tideledger-save", JSON.stringify({
      day: g.day, coins: g.coins, catchCount: g.catchCount, totalValue: g.totalValue,
      journal: g.journal, upgrades: g.upgrades, tideDebt: g.tideDebt,
      bestChain: g.bestChain, ordersDone: g.ordersDone, spot: g.spot, bait: g.bait,
    }));
  } catch (e) { /* storage unavailable: play on without saving */ }
}

export function loadGame(g) {
  try {
    const raw = localStorage.getItem("tideledger-save");
    if (!raw) return false;
    const s = JSON.parse(raw);
    Object.assign(g, {
      day: s.day || 1, coins: s.coins ?? 240, catchCount: s.catchCount || 0,
      totalValue: s.totalValue || 0, journal: s.journal || {}, upgrades: s.upgrades || {},
      tideDebt: s.tideDebt || 0, bestChain: s.bestChain || 0,
      ordersDone: s.ordersDone || 0, spot: s.spot || 2, bait: s.bait || 5,
    });
    g.season = (g.day - 1) % 4;
    return true;
  } catch (e) { return false; }
}
