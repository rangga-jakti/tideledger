// TIDELEDGER input: keyboard and mouse. SPACE is the one-button heart
// (cast, hookset, reel), arrows aim and navigate, letters open the shop,
// map and journal. Mouse click mirrors SPACE; wheel cycles bait.

import { BAITS, SPOTS } from "./data.js";
import {
  startCast, releaseCast, setHooks, writeLedger, buyUpgrade, travelTo,
  nextDay, say, saveGame,
} from "./world.js";
import * as sfx from "./audio.js";

export function attachInput(g, canvas) {
  const keys = { space: false };
  let returnMode = "ready";

  function openScreen(mode) {
    if (g.mode === mode) { g.mode = "ready"; return; }
    if (g.mode !== "ready") return;
    returnMode = g.mode;
    g.mode = mode;
    if (mode === "map") g.mapIndex = g.spot;
  }
  function closeScreen() { g.mode = "ready"; }

  function pressSpace() {
    if (g.mode === "ready") { startCast(g); }
    else if (g.mode === "bite") { setHooks(g); sfx.soundHook(); sfx.soundSplash(); }
    else if (g.mode === "dayend") { nextDay(g); saveGame(g); }
  }
  function releaseSpace() {
    if (g.mode === "casting") { releaseCast(g); sfx.soundCast(); setTimeout(() => sfx.soundSplash(), 260); }
  }

  window.addEventListener("keydown", e => {
    const k = e.key.toLowerCase();
    if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) e.preventDefault();
    if (e.repeat) return;
    if (k === " ") { keys.space = true; pressSpace(); return; }
    if (k === "escape") {
      if (["shop", "map", "journal", "help"].includes(g.mode)) closeScreen();
      return;
    }
    if (k === "s") { openScreen("shop"); return; }
    if (k === "m") { openScreen("map"); return; }
    if (k === "j") { openScreen("journal"); return; }
    if (k === "h" || k === "?") { openScreen("help"); return; }
    if (k === "n") {
      say(g, sfx.toggleMuted()
        ? "Sound muted. The harbor bell rests. N brings it back."
        : "Sound on: cast whoosh, bite bell, reel clicks, snap crack.");
      return;
    }
    if (k === "q" || k === "e") {
      if (g.mode === "ready") {
        g.bait = (g.bait + (k === "e" ? 1 : BAITS.length - 1)) % BAITS.length;
        say(g, "Bait: " + BAITS[g.bait].name + ", pull x" + BAITS[g.bait].pull.toFixed(2) + ".");
      }
      return;
    }
    if (g.mode === "ready" && (k === "arrowup" || k === "w")) {
      g.aimDepth = Math.max(0, g.aimDepth - 1); return;
    }
    if (g.mode === "ready" && (k === "arrowdown")) {
      g.aimDepth = Math.min(4, g.aimDepth + 1); return;
    }
    if (g.mode === "shop") {
      if (k === "arrowdown") g.shopIndex = Math.min(11, g.shopIndex + 3);
      if (k === "arrowup") g.shopIndex = Math.max(0, g.shopIndex - 3);
      if (k === "arrowright") g.shopIndex = Math.min(11, g.shopIndex + 1);
      if (k === "arrowleft") g.shopIndex = Math.max(0, g.shopIndex - 1);
      if (k === "enter") { if (buyUpgrade(g, g.shopIndex)) { sfx.soundBuy(); saveGame(g); } }
      return;
    }
    if (g.mode === "map") {
      if (k === "arrowdown") g.mapIndex = Math.min(35, g.mapIndex + 1);
      if (k === "arrowup") g.mapIndex = Math.max(0, g.mapIndex - 1);
      if (k === "arrowright") g.mapIndex = Math.min(35, g.mapIndex + 6);
      if (k === "arrowleft") g.mapIndex = Math.max(0, g.mapIndex - 6);
      if (k === "enter") { if (travelTo(g, g.mapIndex)) saveGame(g); }
      return;
    }
    if (g.mode === "caught") {
      if (["1", "2", "3", "4", "5"].includes(k)) {
        const i = Number(k) - 1;
        if (i < g.haul.length) g.keepFlags[i] = !g.keepFlags[i];
      }
      if (k === "enter") {
        const result = writeLedger(g);
        if (result) {
          if (result.released > 0) sfx.soundRelease(); else sfx.soundCoin();
          saveGame(g);
        }
      }
      return;
    }
    if (g.mode === "dayend" && k === "enter") { nextDay(g); saveGame(g); }
  });

  window.addEventListener("keyup", e => {
    if (e.key === " ") { keys.space = false; releaseSpace(); }
  });

  canvas.addEventListener("mousedown", () => { keys.space = true; pressSpace(); });
  window.addEventListener("mouseup", () => {
    if (keys.space) { keys.space = false; releaseSpace(); }
  });
  canvas.addEventListener("wheel", e => {
    if (g.mode !== "ready") return;
    e.preventDefault();
    g.bait = (g.bait + (e.deltaY > 0 ? 1 : BAITS.length - 1)) % BAITS.length;
    say(g, "Bait: " + BAITS[g.bait].name + ".");
  }, { passive: false });

  return keys;
}

export { SPOTS };
