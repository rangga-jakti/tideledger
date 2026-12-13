// TIDELEDGER render: one 1280x480 canvas. Dusk harbor cross-section on the
// left, the tide ledger panel on the right. The five-hook gangline hangs
// through five labeled depth bands so the mechanic reads in a single frame:
// water, line, fish on the hooks, counted catch, log and shop value.

import { SPECIES, SPOTS, ZONES, BAITS, ORDERS, UPGRADES, DEPTH_BANDS, STAMPS, inventoryLine } from "./data.js";
import { clockText, seasonOf, weatherOf, spotOf, zoneOf, baitOf, upgradeLevel, chainBonus } from "./world.js";

export const W = 1280, H = 480, SCENE_W = 872, SURFACE = 152;
export const bandY = i => 204 + i * 54;

const INK = "#0b1626", PAPER = "#f6ead2", GOLD = "#f2b84b", TEAL = "#2dd4bf";
const RED = "#fb5e5e", GREEN = "#7ee787", MUTED = "#9fb4c8";

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function panel(c, x, y, w, h, fill) {
  c.fillStyle = fill || "rgba(9,22,38,0.985)";
  rr(c, x, y, w, h, 10); c.fill();
  c.strokeStyle = "rgba(242,184,75,0.55)"; c.lineWidth = 1.5; c.stroke();
}
function text(c, str, x, y, size, color, align, bold) {
  c.font = (bold ? "800 " : "600 ") + size + "px system-ui, sans-serif";
  c.fillStyle = color || PAPER;
  c.textAlign = align || "left";
  c.textBaseline = "middle";
  c.fillText(str, x, y);
}
function bar(c, x, y, w, h, frac, color, back) {
  c.fillStyle = back || "rgba(255,255,255,0.14)";
  rr(c, x, y, w, h, h / 2); c.fill();
  c.fillStyle = color;
  rr(c, x, y, Math.max(h, w * Math.max(0, Math.min(1, frac))), h, h / 2); c.fill();
}

export function drawFish(c, sp, x, y, size, flip, t, glow) {
  const dir = flip ? -1 : 1;
  const wig = Math.sin(t * 6 + x * 0.05) * 0.08;
  c.save();
  c.translate(x, y);
  c.scale(dir, 1);
  c.rotate(wig);
  if (glow) {
    const g = c.createRadialGradient(0, 0, 2, 0, 0, size * 1.5);
    g.addColorStop(0, "rgba(242,184,75,0.55)");
    g.addColorStop(1, "rgba(242,184,75,0)");
    c.fillStyle = g;
    c.beginPath(); c.arc(0, 0, size * 1.5, 0, 6.29); c.fill();
  }
  const hue = sp.hue;
  const body = "hsl(" + hue + ",72%," + (sp.mark === "ghost" ? 82 : 56) + "%)";
  const dark = "hsl(" + hue + ",70%,32%)";
  const s = size;
  c.fillStyle = dark;
  c.beginPath();
  if (sp.shape === "ray") {
    c.moveTo(-s * 1.1, 0); c.quadraticCurveTo(0, -s * 0.75, s * 1.05, 0);
    c.quadraticCurveTo(0, s * 0.55, -s * 1.1, 0);
  } else if (sp.shape === "eel") {
    c.moveTo(-s * 1.25, s * 0.18);
    c.quadraticCurveTo(-s * 0.4, -s * 0.42, s * 0.55, -s * 0.12);
    c.quadraticCurveTo(s * 1.05, 0, s * 0.55, s * 0.2);
    c.quadraticCurveTo(-s * 0.4, s * 0.42, -s * 1.25, s * 0.18);
  } else {
    const tall = sp.shape === "round" ? 0.62 : sp.shape === "flat" ? 0.72 : 0.44;
    c.moveTo(-s, 0);
    c.quadraticCurveTo(-s * 0.2, -s * tall, s * 0.72, -s * tall * 0.55);
    c.quadraticCurveTo(s * 1.08, 0, s * 0.72, s * tall * 0.55);
    c.quadraticCurveTo(-s * 0.2, s * tall, -s, 0);
  }
  c.fill();
  c.fillStyle = body;
  c.beginPath();
  c.ellipse(s * 0.08, 0, s * 0.78, s * (sp.shape === "long" ? 0.3 : 0.42), 0, 0, 6.29);
  c.fill();
  // tail
  c.fillStyle = dark;
  c.beginPath();
  c.moveTo(-s * 0.82, 0);
  c.lineTo(-s * 1.28, -s * 0.42);
  c.lineTo(-s * 1.18, 0);
  c.lineTo(-s * 1.28, s * 0.42);
  c.closePath(); c.fill();
  // dorsal fin, spines for spiky families
  c.beginPath();
  if (sp.shape === "spiky") {
    for (let i = 0; i < 5; i++) {
      const fx = -s * 0.5 + i * s * 0.26;
      c.moveTo(fx, -s * 0.34); c.lineTo(fx + s * 0.1, -s * 0.72); c.lineTo(fx + s * 0.2, -s * 0.34);
    }
  } else {
    c.moveTo(-s * 0.25, -s * 0.38);
    c.quadraticCurveTo(s * 0.15, -s * 0.78, s * 0.42, -s * 0.36);
    c.quadraticCurveTo(s * 0.05, -s * 0.24, -s * 0.25, -s * 0.38);
  }
  c.fill();
  // pattern marks
  c.save();
  c.beginPath(); c.ellipse(s * 0.08, 0, s * 0.78, s * 0.42, 0, 0, 6.29); c.clip();
  if (sp.mark === "stripes" || sp.mark === "prism") {
    for (let i = 0; i < 4; i++) {
      c.fillStyle = sp.mark === "prism"
        ? "hsl(" + ((hue + i * 70) % 360) + ",85%,62%)" : "rgba(10,20,35,0.5)";
      c.fillRect(-s * 0.45 + i * s * 0.34, -s * 0.5, s * 0.15, s);
    }
  } else if (sp.mark === "spots" || sp.mark === "ink") {
    c.fillStyle = sp.mark === "ink" ? "rgba(12,14,40,0.65)" : "rgba(255,255,255,0.75)";
    for (let i = 0; i < 7; i++) {
      c.beginPath();
      c.arc(-s * 0.5 + (i % 4) * s * 0.34, -s * 0.2 + Math.floor(i / 4) * s * 0.36, s * 0.09, 0, 6.29);
      c.fill();
    }
  } else if (sp.mark === "gold" || sp.mark === "crown") {
    c.fillStyle = "rgba(255,214,90,0.85)";
    c.fillRect(-s * 0.7, -s * 0.12, s * 1.5, s * 0.24);
  }
  c.restore();
  if (sp.mark === "crown") {
    c.fillStyle = GOLD;
    c.beginPath();
    c.moveTo(s * 0.42, -s * 0.52); c.lineTo(s * 0.5, -s * 0.86); c.lineTo(s * 0.62, -s * 0.58);
    c.lineTo(s * 0.74, -s * 0.9); c.lineTo(s * 0.84, -s * 0.5);
    c.closePath(); c.fill();
  }
  // eye and mouth
  c.fillStyle = "#fff";
  c.beginPath(); c.arc(s * 0.58, -s * 0.12, s * 0.13, 0, 6.29); c.fill();
  c.fillStyle = INK;
  c.beginPath(); c.arc(s * 0.62, -s * 0.12, s * 0.07, 0, 6.29); c.fill();
  c.strokeStyle = "rgba(10,20,35,0.7)"; c.lineWidth = Math.max(1.5, s * 0.05);
  c.beginPath(); c.arc(s * 0.88, s * 0.08, s * 0.12, 0.4, 2.2); c.stroke();
  c.restore();
}

function drawSky(c, g) {
  const zone = zoneOf(g);
  const grad = c.createLinearGradient(0, 0, 0, SURFACE);
  grad.addColorStop(0, "#1b2a52");
  grad.addColorStop(0.55, "#5b3a6e");
  grad.addColorStop(1, "#e8763f");
  c.fillStyle = grad;
  c.fillRect(0, 0, SCENE_W, SURFACE);
  // stars and moon
  c.fillStyle = "rgba(255,255,255,0.8)";
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % SCENE_W, y = (i * 37) % 74;
    c.fillRect(x, y, i % 5 === 0 ? 2.4 : 1.4, 1.4);
  }
  const moonX = 742, moonY = 46;
  const mg = c.createRadialGradient(moonX, moonY, 4, moonX, moonY, 64);
  mg.addColorStop(0, "rgba(255,240,200,0.85)");
  mg.addColorStop(1, "rgba(255,240,200,0)");
  c.fillStyle = mg;
  c.beginPath(); c.arc(moonX, moonY, 64, 0, 6.29); c.fill();
  c.fillStyle = "#fdf3d0";
  c.beginPath(); c.arc(moonX, moonY, 21, 0, 6.29); c.fill();
  c.fillStyle = "rgba(210,190,150,0.7)";
  c.beginPath(); c.arc(moonX - 7, moonY - 4, 4.5, 0, 6.29); c.fill();
  c.beginPath(); c.arc(moonX + 8, moonY + 7, 3.4, 0, 6.29); c.fill();
  // far headland, harbor houses, lighthouse
  c.fillStyle = "#2c2a55";
  c.beginPath();
  c.moveTo(430, SURFACE); c.lineTo(560, 92); c.lineTo(680, SURFACE); c.closePath(); c.fill();
  c.fillStyle = "#241f47";
  for (let i = 0; i < 9; i++) {
    const x = 596 + i * 31, h = 20 + ((i * 13) % 26);
    c.fillRect(x, SURFACE - h, 25, h);
    c.beginPath();
    c.moveTo(x - 2, SURFACE - h); c.lineTo(x + 12, SURFACE - h - 10); c.lineTo(x + 27, SURFACE - h);
    c.closePath(); c.fill();
    c.fillStyle = "#ffd98a";
    c.fillRect(x + 5, SURFACE - h + 7, 4, 5);
    c.fillRect(x + 15, SURFACE - h + 13, 4, 5);
    c.fillStyle = "#241f47";
  }
  const lx = 830;
  c.fillStyle = "#e8e0cc";
  c.beginPath();
  c.moveTo(lx - 8, SURFACE); c.lineTo(lx - 5, 66); c.lineTo(lx + 5, 66); c.lineTo(lx + 8, SURFACE);
  c.closePath(); c.fill();
  c.fillStyle = "#c94f4f";
  c.fillRect(lx - 6.5, 92, 13, 12);
  c.fillRect(lx - 7.5, 122, 15, 12);
  c.fillStyle = "#ffe9a8";
  c.beginPath(); c.arc(lx, 60, 7, 0, 6.29); c.fill();
  const beam = c.createLinearGradient(lx, 60, lx - 240, 130);
  beam.addColorStop(0, "rgba(255,233,168,0.4)");
  beam.addColorStop(1, "rgba(255,233,168,0)");
  c.fillStyle = beam;
  c.beginPath();
  c.moveTo(lx, 56); c.lineTo(lx - 250, 108); c.lineTo(lx - 250, 150); c.lineTo(lx, 66);
  c.closePath(); c.fill();
  text(c, zone.name.toUpperCase(), 18, 72, 13, "rgba(246,234,210,0.9)", "left", true);
}

function drawWater(c, g) {
  const grad = c.createLinearGradient(0, SURFACE, 0, H);
  grad.addColorStop(0, "#1d6f8e");
  grad.addColorStop(0.35, "#14506e");
  grad.addColorStop(0.72, "#0d3350");
  grad.addColorStop(1, "#071c33");
  c.fillStyle = grad;
  c.fillRect(0, SURFACE, SCENE_W, H - SURFACE);
  // depth band separators and labels
  for (let i = 0; i < 5; i++) {
    const y = bandY(i);
    c.strokeStyle = i === g.aimDepth && g.mode === "ready"
      ? "rgba(242,184,75,0.65)" : "rgba(255,255,255,0.13)";
    c.lineWidth = i === g.aimDepth && g.mode === "ready" ? 2 : 1;
    c.setLineDash([7, 7]);
    c.beginPath(); c.moveTo(212, y + 30); c.lineTo(SCENE_W - 8, y + 30); c.stroke();
    c.setLineDash([]);
    text(c, DEPTH_BANDS[i].name + " " + DEPTH_BANDS[i].meters, SCENE_W - 14, y - 18, 12,
      i === g.aimDepth ? GOLD : "rgba(200,225,245,0.75)", "right", i === g.aimDepth);
  }
  // light rays and moon glitter
  c.fillStyle = "rgba(255,220,150,0.07)";
  for (let i = 0; i < 5; i++) {
    const x = 300 + i * 118 + Math.sin(g.time * 0.4 + i) * 8;
    c.beginPath();
    c.moveTo(x, SURFACE); c.lineTo(x + 34, SURFACE); c.lineTo(x + 86, H); c.lineTo(x + 10, H);
    c.closePath(); c.fill();
  }
  c.strokeStyle = "rgba(255,240,200,0.5)";
  c.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const y = SURFACE + 8 + i * 9;
    const w = 16 + ((i * 29) % 44);
    const x = 742 - w / 2 + Math.sin(g.time * 2 + i * 1.7) * 7;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke();
  }
  // surface waves
  c.strokeStyle = "rgba(190,240,255,0.85)";
  c.lineWidth = 2.5;
  c.beginPath();
  for (let x = 0; x <= SCENE_W; x += 8) {
    const y = SURFACE + Math.sin(x * 0.045 + g.time * 2.4) * 2.6;
    if (x === 0) c.moveTo(x, y); else c.lineTo(x, y);
  }
  c.stroke();
  // current arrows: the tide ledger made visible
  const dir = g.currentDir;
  for (let i = 0; i < 5; i++) {
    const y = bandY(i) + 16;
    for (let k = 0; k < 3; k++) {
      const speed = 26 + Math.abs(spotOf(g).current) * 5;
      let x = 250 + ((k * 210 + g.time * speed * dir) % 600 + 600) % 600;
      c.strokeStyle = "rgba(45,212,191,0.55)";
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(x, y); c.lineTo(x + 26 * dir, y);
      c.lineTo(x + 18 * dir, y - 5); c.moveTo(x + 26 * dir, y); c.lineTo(x + 18 * dir, y + 5);
      c.stroke();
    }
  }
  // seabed, rocks, weed, bubbles
  c.fillStyle = "#0a2438";
  c.beginPath();
  c.moveTo(0, H);
  for (let x = 0; x <= SCENE_W; x += 44) c.lineTo(x, H - 12 - ((x * 7) % 17));
  c.lineTo(SCENE_W, H); c.closePath(); c.fill();
  for (let i = 0; i < 14; i++) {
    const x = 226 + i * 48, hgt = 26 + ((i * 23) % 40);
    c.strokeStyle = "hsl(" + (140 + (i % 4) * 18) + ",55%,34%)";
    c.lineWidth = 3.4;
    c.beginPath();
    c.moveTo(x, H - 8);
    c.quadraticCurveTo(x + Math.sin(g.time * 1.6 + i) * 9, H - hgt * 0.6, x + Math.sin(g.time + i * 2) * 12, H - hgt);
    c.stroke();
  }
  c.fillStyle = "rgba(210,240,255,0.5)";
  for (let i = 0; i < 26; i++) {
    const x = 240 + ((i * 97) % 600);
    const y = H - ((g.time * (12 + (i % 5) * 4) + i * 53) % 300);
    c.beginPath(); c.arc(x, y, 1.6 + (i % 3), 0, 6.29); c.fill();
  }
}

function ambientFish(c, g) {
  for (let i = 0; i < 13; i++) {
    const depth = i % 5;
    const speed = 13 + (i % 4) * 6;
    const span = 640;
    const raw = (i * 149 + g.time * speed * (i % 2 ? 1 : -1)) % span;
    const x = 238 + ((raw + span) % span);
    const y = bandY(depth) + Math.sin(g.time * 1.8 + i * 2.1) * 7 - 4;
    const sp = SPECIES[(i * 23 + g.day * 7 + depth * 11) % 96];
    c.globalAlpha = 0.5;
    drawFish(c, sp, x, y, 13 + (i % 3) * 4, i % 2 === 0, g.time + i, false);
    c.globalAlpha = 1;
  }
}

function drawDockAndAngler(c, g) {
  // dock planks and posts
  c.fillStyle = "#5a3d26";
  c.fillRect(0, SURFACE - 6, 218, 13);
  c.fillStyle = "#6e4c2f";
  for (let x = 4; x < 214; x += 26) c.fillRect(x, SURFACE - 6, 21, 4);
  c.fillStyle = "#3f2a18";
  c.fillRect(26, SURFACE + 6, 13, 118);
  c.fillRect(176, SURFACE + 6, 13, 142);
  // crate, bucket, coiled rope, ledger book on the dock
  c.fillStyle = "#7a5636"; c.fillRect(18, SURFACE - 38, 42, 32);
  c.strokeStyle = "#4c331d"; c.lineWidth = 2.4; c.strokeRect(18, SURFACE - 38, 42, 32);
  c.beginPath(); c.moveTo(18, SURFACE - 38); c.lineTo(60, SURFACE - 6); c.stroke();
  c.fillStyle = "#8fa3b5";
  c.beginPath();
  c.moveTo(74, SURFACE - 30); c.lineTo(104, SURFACE - 30); c.lineTo(99, SURFACE - 6); c.lineTo(79, SURFACE - 6);
  c.closePath(); c.fill();
  drawFish(c, SPECIES[18], 89, SURFACE - 33, 15, false, g.time, false);
  c.strokeStyle = "#c9a86a"; c.lineWidth = 3.4;
  c.beginPath(); c.ellipse(196, SURFACE - 12, 17, 6, 0, 0, 6.29); c.stroke();
  c.beginPath(); c.ellipse(196, SURFACE - 17, 13, 5, 0, 0, 6.29); c.stroke();
  // angler
  const ax = 138, ay = SURFACE - 6;
  const lean = g.mode === "fighting" ? -0.14 : g.mode === "casting" ? Math.sin(g.time * 9) * 0.06 : 0;
  c.save();
  c.translate(ax, ay);
  c.rotate(lean);
  c.strokeStyle = "#22314d"; c.lineWidth = 9; c.lineCap = "round";
  c.beginPath(); c.moveTo(0, -38); c.lineTo(-11, 0); c.stroke();
  c.beginPath(); c.moveTo(0, -38); c.lineTo(13, 0); c.stroke();
  c.strokeStyle = "#b84a39"; c.lineWidth = 15;
  c.beginPath(); c.moveTo(0, -76); c.lineTo(2, -38); c.stroke();
  c.strokeStyle = "#e8b08a"; c.lineWidth = 7;
  c.beginPath(); c.moveTo(2, -68); c.lineTo(34, -56); c.stroke();
  c.beginPath(); c.moveTo(2, -64); c.lineTo(28, -44); c.stroke();
  c.fillStyle = "#e8b08a";
  c.beginPath(); c.arc(3, -90, 12.5, 0, 6.29); c.fill();
  c.fillStyle = "#2c4a6e";
  c.beginPath(); c.arc(3, -94, 13, Math.PI, 0); c.fill();
  c.fillRect(3, -96, 24, 4.5);
  c.fillStyle = INK;
  c.beginPath(); c.arc(9, -90, 1.9, 0, 6.29); c.fill();
  c.restore();
  // rod, bending under tension
  const bend = g.mode === "fighting" ? g.tension * 0.0035 : g.mode === "casting" ? 0.12 : 0.03;
  const handX = ax + 32, handY = ay - 54;
  const tipX = 300, tipY = 74 + bend * 130;
  c.strokeStyle = "#3a2a1a"; c.lineWidth = 4.4; c.lineCap = "round";
  c.beginPath();
  c.moveTo(handX - 22, handY + 12);
  c.quadraticCurveTo(238, 58 + bend * 60, tipX, tipY);
  c.stroke();
  c.fillStyle = GOLD;
  c.beginPath(); c.arc(handX + 4, handY + 8, 7, 0, 6.29); c.fill();
  return { tipX, tipY };
}

function lineXFor(g) {
  if (g.mode === "fighting") return 566 - Math.max(0, 52 - g.distance) * 2.2;
  if (g.mode === "caught") return 330;
  return 566;
}

function drawGangline(c, g, tip) {
  if (g.mode === "ready" || g.mode === "shop" || g.mode === "map" ||
      g.mode === "journal" || g.mode === "dayend" || g.mode === "help") {
    // idle line hanging from the rod tip with the bell float
    c.strokeStyle = "rgba(246,234,210,0.75)"; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(tip.tipX, tip.tipY);
    c.quadraticCurveTo(430, 128, 566, SURFACE + 4); c.stroke();
    drawFloat(c, g, 566, SURFACE + 4);
    return;
  }
  const lx = lineXFor(g);
  const tensionColor = g.tension > 82 ? RED : g.tension > 58 ? GOLD : "rgba(246,234,210,0.9)";
  c.strokeStyle = tensionColor;
  c.lineWidth = g.mode === "fighting" ? 2.6 : 1.9;
  c.beginPath();
  c.moveTo(tip.tipX, tip.tipY);
  c.quadraticCurveTo((tip.tipX + lx) / 2, Math.min(tip.tipY, SURFACE) - 6, lx, SURFACE + 2);
  c.stroke();
  drawFloat(c, g, lx, SURFACE + 2);
  // vertical gangline through the five depth bands
  c.beginPath();
  c.moveTo(lx, SURFACE + 2);
  c.lineTo(lx, bandY(4) + 8);
  c.stroke();
  const hooks = g.mode === "caught"
    ? g.haul.map((f, i) => ({ depth: f.depth, state: "hooked", fish: f, index: i }))
    : g.hooks;
  hooks.forEach((hook, i) => {
    const y = g.mode === "caught" ? 196 + i * 56 : bandY(hook.depth);
    const sway = Math.sin(g.time * 2.2 + hook.depth * 1.4) * (g.mode === "fighting" ? 13 : 5);
    const hx = lx + sway;
    // branch line and hook
    c.strokeStyle = tensionColor; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(lx, y - 8); c.lineTo(hx + 26, y); c.stroke();
    c.beginPath(); c.arc(hx + 30, y + 5, 6, 0.4, 4.6); c.stroke();
    if (hook.state === "hooked" && hook.fish) {
      const sp = hook.fish.species;
      const star = i === 0;
      const size = star ? 40 : 27 + (hook.depth % 3) * 3;
      drawFish(c, sp, hx + 26 + size * 0.72, y + 4, size, true, g.time * 1.6 + i, star);
      if (star && (g.mode === "fighting" || g.mode === "caught")) {
        const label = "CATCH  " + sp.name + "  " + hook.fish.weightKg + "kg  " + hook.fish.value + "g";
        c.font = "800 14px system-ui, sans-serif";
        const w = c.measureText(label).width + 22;
        panel(c, Math.min(hx + 66, SCENE_W - w - 8), y - 52, w, 27, "rgba(90,52,8,0.94)");
        text(c, label, Math.min(hx + 66, SCENE_W - w - 8) + w / 2, y - 38, 14, "#ffe9a8", "center", true);
      } else {
        text(c, sp.name, hx + 58, y - 24, 12, "rgba(246,234,210,0.92)", "left", true);
      }
    } else if (hook.state === "biting") {
      const pulse = 1 + Math.sin(g.time * 16) * 0.25;
      c.fillStyle = GOLD;
      c.beginPath(); c.arc(hx + 30, y, 9 * pulse, 0, 6.29); c.fill();
      text(c, "!", hx + 30, y + 1, 16, INK, "center", true);
      if (hook.fish) drawFish(c, hook.fish.species, hx + 74, y + 8, 25, true, g.time * 2, false);
    } else {
      // baited empty hook with a worm curl
      c.strokeStyle = "#e88bb0"; c.lineWidth = 3;
      c.beginPath();
      c.arc(hx + 30, y + 8, 5, 0, 4.2);
      c.stroke();
    }
    text(c, "H" + (hook.depth + 1), lx - 12, y - 8, 11.5, MUTED, "right", true);
  });
  if (g.mode === "bite") {
    text(c, "BITE!", lx, SURFACE - 34, 30, GOLD, "center", true);
    bar(c, lx - 62, SURFACE - 18, 124, 9, g.biteWindow / 1.4, GOLD);
  }
}

function drawFloat(c, g, x, y) {
  const bob = Math.sin(g.time * 3.1) * 2.4 + (g.mode === "bite" ? Math.sin(g.time * 22) * 3.4 : 0);
  c.fillStyle = "#e8452c";
  c.beginPath(); c.arc(x, y + bob, 8, Math.PI, 0); c.fill();
  c.fillStyle = "#fdf6e3";
  c.beginPath(); c.arc(x, y + bob, 8, 0, Math.PI); c.fill();
  c.fillStyle = GOLD;
  c.beginPath(); c.arc(x, y + bob - 11, 4.6, 0, 6.29); c.fill();
  c.strokeStyle = "rgba(190,240,255,0.65)"; c.lineWidth = 1.8;
  c.beginPath(); c.ellipse(x, y + 7, 20 + Math.sin(g.time * 2.6) * 4, 4.6, 0, 0, 6.29); c.stroke();
  c.beginPath(); c.ellipse(x, y + 9, 34 + Math.sin(g.time * 2.1) * 5, 6.4, 0, 0, 6.29); c.stroke();
}

function drawSplashes(c, g) {
  for (const p of g.splash) {
    c.fillStyle = "rgba(210,242,255," + Math.min(0.95, p.life) + ")";
    c.beginPath();
    c.arc(p.x * SCENE_W, p.y * H, p.size, 0, 6.29);
    c.fill();
  }
  if (g.mode === "fighting") {
    const lx = lineXFor(g);
    c.strokeStyle = "rgba(220,246,255,0.8)"; c.lineWidth = 2.2;
    for (let i = 0; i < 7; i++) {
      const a = -0.4 - i * 0.32;
      const r = 24 + ((g.time * 60 + i * 17) % 30);
      c.beginPath();
      c.moveTo(lx + Math.cos(a) * 10, SURFACE + 4);
      c.lineTo(lx + Math.cos(a) * r, SURFACE + 4 + Math.sin(a) * r * 0.8);
      c.stroke();
    }
  }
}

function drawTopHud(c, g) {
  panel(c, 12, 6, 430, 42, "rgba(9,22,38,0.78)");
  text(c, "TIDELEDGER", 26, 21, 22, GOLD, "left", true);
  text(c, "five hooks, one line, every release flips the current", 26, 39, 11.5, PAPER, "left", false);
  const chips = [
    "DAY " + g.day + "  " + clockText(g),
    seasonOf(g).name.toUpperCase(),
    weatherOf(g).name.toUpperCase(),
    "COINS " + g.coins + "g",
  ];
  let x = 452;
  for (const chip of chips) {
    c.font = "800 12px system-ui, sans-serif";
    const w = c.measureText(chip).width + 18;
    if (x + w > SCENE_W - 8) break;
    panel(c, x, 14, w, 25, "rgba(9,22,38,0.78)");
    text(c, chip, x + w / 2, 27, 12, PAPER, "center", true);
    x += w + 7;
  }
  if (g.mode === "casting") {
    panel(c, 250, 68, 372, 34);
    text(c, "CAST POWER", 266, 85, 13, PAPER, "left", true);
    bar(c, 356, 78, 196, 14, g.power, g.power > 0.74 && g.power < 0.9 ? GREEN : GOLD);
    c.fillStyle = "rgba(126,231,135,0.5)";
    c.fillRect(356 + 196 * 0.75, 76, 196 * 0.14, 18);
  }
  if (g.mode === "fighting") {
    panel(c, 238, 66, 404, 46);
    text(c, "LINE TENSION " + Math.round(g.tension) + "%", 254, 82, 14,
      g.tension > 82 ? RED : PAPER, "left", true);
    bar(c, 254, 94, 250, 12, g.tension / 110,
      g.tension > 82 ? RED : g.tension > 58 ? GOLD : TEAL);
    c.fillStyle = RED;
    c.fillRect(254 + 250 * 0.91, 92, 3, 16);
    text(c, "CHAIN x" + g.chain, 522, 82, 17, GOLD, "left", true);
    text(c, "fish stamina", 522, 100, 11.5, MUTED, "left", false);
    bar(c, 590, 94, 40, 10, Math.max(0, g.stamina) / 90, GREEN);
  }
  if (g.mode === "ready") {
    panel(c, 238, 68, 420, 34, "rgba(9,22,38,0.72)");
    text(c, "AIM " + DEPTH_BANDS[g.aimDepth].name + "  ·  BAIT " + baitOf(g).name +
      "  ·  hold SPACE to cast", 448, 85, 13, PAPER, "center", true);
  }
}

function drawLedgerPanel(c, g) {
  const x = SCENE_W + 10, w = W - SCENE_W - 20;
  panel(c, x, 10, w, H - 20, "rgba(10,24,42,0.97)");
  let y = 34;
  text(c, "TIDE LEDGER", x + 16, y, 21, GOLD, "left", true);
  text(c, "DAY " + g.day, x + w - 16, y, 15, PAPER, "right", true);
  y += 24;
  text(c, inventoryLine(), x + 16, y, 11, MUTED, "left", false);
  y += 22;
  // counted catch and day worth, the two numbers the brief demands
  panel(c, x + 14, y, 176, 48, "rgba(242,184,75,0.14)");
  text(c, "CATCH COUNTED", x + 26, y + 14, 11.5, MUTED, "left", true);
  text(c, g.dayCatch + " today · " + g.catchCount + " total", x + 26, y + 33, 16, PAPER, "left", true);
  panel(c, x + 200, y, 176, 48, "rgba(45,212,191,0.13)");
  text(c, "DAY WORTH", x + 212, y + 14, 11.5, MUTED, "left", true);
  text(c, g.dayValue + "g · coins " + g.coins + "g", x + 212, y + 33, 16, TEAL, "left", true);
  y += 58;
  // tide debt system
  text(c, "TIDE DEBT " + g.tideDebt + "  ·  current " + (g.currentDir > 0 ? "EAST >>>" : "<<< WEST") +
    "  ·  prices x" + g.priceSwing.toFixed(2), x + 16, y, 13.5, TEAL, "left", true);
  y += 15;
  bar(c, x + 16, y, w - 32, 9, Math.min(1, g.tideDebt / 20), TEAL);
  y += 20;
  // rigboard: five hooks, five depths, one bait
  text(c, "RIGBOARD · " + baitOf(g).name, x + 16, y, 13.5, GOLD, "left", true);
  text(c, "best chain x" + g.bestChain, x + w - 16, y, 12, PAPER, "right", true);
  y += 16;
  for (let i = 0; i < 5; i++) {
    const hook = g.hooks.find(h => h.depth === i);
    const state = hook ? hook.state : "ready";
    const label = "H" + (i + 1) + " " + DEPTH_BANDS[i].name;
    text(c, label, x + 16, y + 8, 12, i === g.aimDepth ? GOLD : PAPER, "left", i === g.aimDepth);
    const stateText = hook && hook.fish && state === "hooked"
      ? hook.fish.species.name + " " + hook.fish.value + "g"
      : state.toUpperCase();
    text(c, stateText, x + w - 16, y + 8, 12,
      state === "hooked" ? GREEN : state === "biting" ? GOLD : MUTED, "right", state === "hooked");
    y += 17;
  }
  y += 4;
  // harbor orders
  text(c, "HARBOR ORDERS · " + g.ordersDone + " filled", x + 16, y, 13.5, GOLD, "left", true);
  y += 18;
  for (const oid of g.activeOrders.slice(0, 3)) {
    const o = ORDERS[oid];
    text(c, o.giver + ": " + o.count + "x " + SPECIES[o.species].name, x + 16, y, 12, PAPER, "left", false);
    text(c, o.reward + "g", x + w - 16, y, 12, TEAL, "right", true);
    y += 16;
  }
  y += 2;
  // catch log
  text(c, "CATCH LOG", x + 16, y, 13.5, GOLD, "left", true);
  text(c, "journal " + Object.keys(g.journal).length + "/96 · stamps " +
    Object.keys(g.stampsEarned).length + "/40", x + w - 16, y, 11.5, MUTED, "right", false);
  y += 18;
  const rows = g.log.slice(0, 3);
  if (rows.length === 0) {
    text(c, "No fish written up yet. Cast, haul, decide.", x + 16, y, 12, MUTED, "left", false);
    y += 18;
  }
  for (const row of rows) {
    text(c, (row.kept ? "KEPT " : "FREED ") + row.name + " " + row.kg + "kg",
      x + 16, y, 12, row.kept ? PAPER : TEAL, "left", false);
    text(c, row.kept ? "+" + row.value + "g" : "debt +1", x + w - 16, y, 12,
      row.kept ? GREEN : TEAL, "right", true);
    y += 16;
  }
  // message and controls pinned to the bottom
  panel(c, x + 14, H - 86, w - 28, 40, "rgba(242,184,75,0.12)");
  wrapText(c, g.message, x + 24, H - 74, w - 48, 13, PAPER);
  text(c, "SPACE cast/reel · ↑↓ aim · Q/E bait · S shop · M map · J journal · H help",
    x + w / 2, H - 28, 11, MUTED, "center", false);
}

function wrapText(c, str, x, y, maxW, size, color) {
  c.font = "600 " + size + "px system-ui, sans-serif";
  const words = str.split(" ");
  let line = "", lines = [];
  for (const word of words) {
    if (c.measureText(line + word).width > maxW && line) { lines.push(line); line = ""; }
    line += word + " ";
  }
  lines.push(line);
  lines.slice(0, 2).forEach((l, i) => text(c, l.trim(), x, y + i * 16, size, color, "left", false));
}

function drawCaughtCard(c, g) {
  panel(c, 196, 96, 480, 300);
  text(c, "HAUL ON THE DOCK · CHAIN x" + g.haul.length, 436, 122, 19, GOLD, "center", true);
  text(c, "Keep for coins, or release to write tide debt and flip prices.", 436, 146, 12.5, MUTED, "center", false);
  let y = 176;
  g.haul.forEach((fish, i) => {
    const keep = g.keepFlags[i];
    panel(c, 216, y - 20, 440, 42, keep ? "rgba(126,231,135,0.13)" : "rgba(45,212,191,0.16)");
    drawFish(c, fish.species, 262, y + 1, 24, false, g.time + i, i === 0);
    text(c, (i + 1) + ". " + fish.species.name, 302, y - 6, 14.5, PAPER, "left", true);
    text(c, fish.species.rarity + " · " + DEPTH_BANDS[fish.depth].name + " · " + fish.weightKg + "kg",
      302, y + 12, 11.5, MUTED, "left", false);
    text(c, keep ? "KEEP +" + fish.value + "g" : "RELEASE debt+1", 640, y + 1, 14,
      keep ? GREEN : TEAL, "right", true);
    y += 48;
  });
  const keptValue = g.haul.reduce((s, f, i) => s + (g.keepFlags[i] ? f.value : 0), 0);
  text(c, "Kept value " + keptValue + "g + chain bonus " + chainBonus(g, g.haul.length) +
    "g · press 1-5 to toggle, ENTER to write the ledger", 436, y + 8, 13, PAPER, "center", true);
}

function drawShop(c, g) {
  panel(c, 60, 34, 1160, 412);
  text(c, "DOCKSIDE SHOP · gear that changes the cast", 92, 66, 24, GOLD, "left", true);
  text(c, "coins " + g.coins + "g · day worth " + g.dayValue + "g · prices x" + g.priceSwing.toFixed(2),
    1188, 66, 15, TEAL, "right", true);
  text(c, "12 upgrades x 5 ranks = 60 ranks. ↑↓ choose, ENTER buy, S or ESC back to the water.",
    92, 92, 13, MUTED, "left", false);
  UPGRADES.forEach((up, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 92 + col * 382, y = 122 + row * 72;
    const level = upgradeLevel(g, up.id);
    const cost = Math.round(up.price * (1 + level * 0.85));
    panel(c, x, y, 362, 60, i === g.shopIndex ? "rgba(242,184,75,0.2)" : "rgba(255,255,255,0.05)");
    text(c, up.name, x + 14, y + 18, 15, PAPER, "left", true);
    text(c, level >= 5 ? "RANK 5 MAX" : cost + "g", x + 348, y + 18, 14,
      level >= 5 ? GREEN : GOLD, "right", true);
    text(c, up.desc, x + 14, y + 40, 12, MUTED, "left", false);
    for (let r = 0; r < 5; r++) {
      c.fillStyle = r < level ? GOLD : "rgba(255,255,255,0.18)";
      c.beginPath(); c.arc(x + 286 + r * 15, y + 40, 5, 0, 6.29); c.fill();
    }
  });
  text(c, "Bait shelf: " + BAITS.length + " baits (6 bases x 4 cures). Q/E cycles bait at the dock. Current: " +
    baitOf(g).name + " (" + baitOf(g).price + "g, pull x" + baitOf(g).pull.toFixed(2) + ")",
    92, 424, 13, PAPER, "left", false);
}

function drawMap(c, g) {
  panel(c, 60, 34, 1160, 412);
  text(c, "SPOT MAP · 36 spots, 6 zones, spots and times matter", 92, 66, 24, GOLD, "left", true);
  text(c, "day " + g.day + " · " + seasonOf(g).name + " · " + weatherOf(g).name, 1188, 66, 15, TEAL, "right", true);
  ZONES.forEach((zone, z) => {
    const x = 92 + z * 192;
    const locked = g.day < zone.unlockDay;
    text(c, zone.name, x + 86, 100, 13.5, locked ? MUTED : GOLD, "center", true);
    text(c, locked ? "opens day " + zone.unlockDay : "fee " + zone.fee + "g", x + 86, 118, 11.5, MUTED, "center", false);
    for (let s = 0; s < 6; s++) {
      const spot = SPOTS[z * 6 + s];
      const y = 136 + s * 46;
      panel(c, x, y, 172, 38,
        spot.id === g.mapIndex ? "rgba(242,184,75,0.22)" :
        spot.id === g.spot ? "rgba(45,212,191,0.18)" : "rgba(255,255,255,0.05)");
      text(c, spot.name, x + 10, y + 13, 12.5, locked ? MUTED : PAPER, "left", true);
      text(c, "depth " + (spot.depthBias + 1) + " · current " + (spot.current >= 0 ? "+" : "") + spot.current +
        " · x" + spot.richness.toFixed(2), x + 10, y + 28, 11, MUTED, "left", false);
    }
  });
  const sel = SPOTS[g.mapIndex];
  text(c, "Selected: " + sel.name + " (" + ZONES[sel.zone].name + "), richest at " +
    DEPTH_BANDS[sel.depthBias].name + ". Arrows choose, ENTER travel, M or ESC back.",
    92, 428, 13.5, PAPER, "left", false);
}

function drawJournal(c, g) {
  panel(c, 60, 34, 1160, 412);
  const found = Object.keys(g.journal).length;
  text(c, "SPECIES JOURNAL · " + found + "/96 found, 384 seasonal variants", 92, 66, 24, GOLD, "left", true);
  text(c, "stamps " + Object.keys(g.stampsEarned).length + "/40 · orders filled " + g.ordersDone,
    1188, 66, 15, TEAL, "right", true);
  for (let i = 0; i < 96; i++) {
    const col = i % 12, row = Math.floor(i / 12);
    const x = 104 + col * 94, y = 116 + row * 40;
    const sp = SPECIES[i];
    const count = g.journal[i] || 0;
    panel(c, x - 40, y - 17, 84, 34, count ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.02)");
    c.globalAlpha = count ? 1 : 0.28;
    drawFish(c, sp, x - 14, y, 15, false, g.time + i, false);
    c.globalAlpha = 1;
    text(c, count ? "x" + count : "?", x + 24, y, 12, count ? GOLD : MUTED, "center", true);
  }
  const stamps = STAMPS.slice(0, 10).map((s, i) =>
    (g.stampsEarned[i] ? "★ " : "☆ ") + s.name).join("   ");
  text(c, stamps, 92, 408, 12.5, PAPER, "left", false);
  text(c, "12 families x 8 patterns. J or ESC back to the water.", 92, 430, 12.5, MUTED, "left", false);
}

function drawDayEnd(c, g) {
  panel(c, 240, 52, 800, 376);
  text(c, "DAY " + g.day + " WRITTEN UP", 640, 92, 30, GOLD, "center", true);
  text(c, "The ledger shows what the day was worth.", 640, 122, 14, MUTED, "center", false);
  const rows = [
    ["Fish counted today", g.dayCatch + "  (total " + g.catchCount + ")"],
    ["Coins earned today", g.dayValue + "g  (purse " + g.coins + "g)"],
    ["Released into the current", g.dayReleased + "  (tide debt " + g.tideDebt + ")"],
    ["Best chain", "x" + g.bestChain + "  ·  perfect hooksets " + g.perfects],
    ["Journal", Object.keys(g.journal).length + "/96 species · stamps " +
      Object.keys(g.stampsEarned).length + "/40"],
    ["Orders filled", g.ordersDone + " of " + ORDERS.length + " harbor orders"],
    ["Tomorrow", "day " + (g.day + 1) + ", new season, new weather, prices reset"],
  ];
  let y = 154;
  for (const [k, v] of rows) {
    text(c, k, 330, y, 15, MUTED, "left", false);
    text(c, v, 950, y, 15.5, PAPER, "right", true);
    y += 30;
  }
  if (g.lastCatch) {
    drawFish(c, g.lastCatch.species, 470, y + 14, 30, false, g.time, true);
    text(c, "Last written: " + g.lastCatch.species.name + " " + g.lastCatch.weightKg + "kg",
      700, y + 14, 13.5, PAPER, "center", false);
  }
  text(c, "Press ENTER for the next day.", 640, 404, 15, GOLD, "center", true);
}

function drawHelp(c, g) {
  panel(c, 240, 52, 800, 376);
  text(c, "HOW TIDELEDGER PLAYS", 640, 90, 27, GOLD, "center", true);
  const lines = [
    "One line carries five hooks at five depths. Aim a depth band with ↑↓,",
    "pick bait with Q/E, hold and release SPACE to cast into the gold zone.",
    "When the bell float rings, press SPACE fast: a perfect hookset hooks",
    "every biting hook at once and starts a chain.",
    "In the fight, hold SPACE to reel and release when tension runs red.",
    "Snap the line past the red mark, or let it go slack and lose the haul.",
    "On the dock, toggle each fish KEEP or RELEASE with 1-5, then ENTER.",
    "Keeping pays coins and fills harbor orders. Releasing writes tide",
    "debt: the current flips and harbor prices swing for the next casts.",
    "S shop (12 upgrades x 5 ranks) · M map (36 spots) · J journal (96 species)",
    "Days run 06:00 to 18:00. Seasons, weather and spots change the bite.",
  ];
  let y = 132;
  for (const line of lines) { text(c, line, 640, y, 15, PAPER, "center", false); y += 25; }
  text(c, inventoryLine(), 640, y + 12, 12.5, TEAL, "center", true);
  text(c, "H or ESC to return.", 640, 404, 14, GOLD, "center", true);
}

export function draw(c, g) {
  c.clearRect(0, 0, W, H);
  drawSky(c, g);
  drawWater(c, g);
  ambientFish(c, g);
  const tip = drawDockAndAngler(c, g);
  drawGangline(c, g, tip);
  drawSplashes(c, g);
  drawTopHud(c, g);
  drawLedgerPanel(c, g);
  if (g.mode === "caught") drawCaughtCard(c, g);
  if (g.mode === "shop") drawShop(c, g);
  if (g.mode === "map") drawMap(c, g);
  if (g.mode === "journal") drawJournal(c, g);
  if (g.mode === "dayend") drawDayEnd(c, g);
  if (g.mode === "help") drawHelp(c, g);
}
