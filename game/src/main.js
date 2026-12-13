// TIDELEDGER bootstrap and game loop: fixed-step updates for casting,
// waiting, the bite window and the tension fight, then one canvas draw.

import { newGame, updateWaiting, updateFight, updateParticles, loadGame, say } from "./world.js";
import { draw, W, H } from "./render.js";
import { attachInput } from "./input.js";
import { stageShot } from "./shots.js";
import * as sfx from "./audio.js";

const canvas = document.getElementById("game");
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext("2d");

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed")) || 20261213;
const g = newGame(seed);
const shot = params.get("shot");
if (shot) {
  canvas.style.cursor = "none";
  document.body.style.cursor = "none";
  stageShot(g, shot);
} else if (loadGame(g)) {
  say(g, "Ledger reopened on day " + g.day + ". Hold SPACE to cast.");
}
// Screenshot scenes are frozen renders: no input may disturb the staged
// state (a stray click must not advance the day-end ledger).
const keys = shot ? { space: false } : attachInput(g, canvas);
window.__tideledger = g;

let last = performance.now();
let reelClickAt = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!g.frozen) {
    g.time += dt;
    if (g.mode === "casting") {
      g.power += dt * 1.15 * g.powerDir;
      if (g.power >= 1) { g.power = 1; g.powerDir = -1; }
      if (g.power <= 0) { g.power = 0; g.powerDir = 1; }
    } else if (g.mode === "waiting") {
      const before = g.mode;
      updateWaiting(g, dt);
      if (before === "waiting" && g.mode === "bite") sfx.soundBite();
    } else if (g.mode === "bite") {
      g.biteWindow -= dt;
      if (g.biteWindow <= 0) {
        g.mode = "ready";
        g.hooks = [];
        g.escaped++;
        say(g, "Too slow. The bell stops, the hooks come up empty.");
      }
    } else if (g.mode === "fighting") {
      const result = updateFight(g, dt, keys.space);
      if (keys.space && now - reelClickAt > 130) {
        reelClickAt = now;
        sfx.soundReel();
      }
      if (result === "snapped") sfx.soundSnap();
      if (result === "landed") sfx.soundSplash();
    }
    updateParticles(g, dt);
  }
  draw(ctx, g);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
