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
  // tail: forked for most, a whip for rays, a fin fringe for eels,
  // flowing ribbons for koi
  c.fillStyle = dark;
  if (sp.shape === "ray") {
    c.strokeStyle = dark; c.lineWidth = Math.max(2, s * 0.09); c.lineCap = "round";
    c.beginPath();
    c.moveTo(-s * 1.0, 0);
    c.quadraticCurveTo(-s * 1.7, s * 0.3, -s * 2.15, -s * 0.12);
    c.stroke();
    c.fillStyle = "rgba(255,255,255,0.65)";
    for (let i = 0; i < 5; i++) {
      c.beginPath();
      c.arc(-s * 0.55 + i * s * 0.3, -s * 0.16 + (i % 2) * s * 0.3, s * 0.07, 0, 6.29);
      c.fill();
    }
  } else if (sp.shape === "eel") {
    c.strokeStyle = dark; c.lineWidth = Math.max(2, s * 0.12); c.lineCap = "round";
    c.beginPath();
    c.moveTo(-s * 1.1, s * 0.16);
    c.quadraticCurveTo(-s * 1.6, -s * 0.3, -s * 2.0, s * 0.22);
    c.stroke();
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const fx = -s * 0.9 + i * s * 0.3;
      c.moveTo(fx, -s * 0.3); c.lineTo(fx + s * 0.14, -s * 0.52); c.lineTo(fx + s * 0.28, -s * 0.28);
    }
    c.fill();
  } else if (sp.shape === "koi") {
    c.globalAlpha = 0.75;
    c.beginPath();
    c.moveTo(-s * 0.8, 0);
    c.quadraticCurveTo(-s * 1.5, -s * 0.55, -s * 1.75, -s * 0.1);
    c.quadraticCurveTo(-s * 1.35, s * 0.1, -s * 1.7, s * 0.5);
    c.quadraticCurveTo(-s * 1.3, s * 0.45, -s * 0.8, s * 0.18);
    c.closePath(); c.fill();
    c.globalAlpha = 1;
  } else {
    c.beginPath();
    c.moveTo(-s * 0.82, 0);
    c.lineTo(-s * 1.3, -s * 0.46);
    c.lineTo(-s * 1.18, 0);
    c.lineTo(-s * 1.3, s * 0.46);
    c.closePath(); c.fill();
  }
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
  // belly light, scale arcs, gill curve and pectoral fin: the fish reads
  // as a body, not a flat icon
  c.save();
  c.beginPath(); c.ellipse(s * 0.08, 0, s * 0.78, s * 0.42, 0, 0, 6.29); c.clip();
  c.fillStyle = "rgba(255,246,220,0.4)";
  c.beginPath(); c.ellipse(s * 0.1, s * 0.34, s * 0.66, s * 0.24, 0, 0, 6.29); c.fill();
  c.strokeStyle = "rgba(10,20,35,0.28)"; c.lineWidth = Math.max(1, s * 0.035);
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.arc(-s * 0.42 + i * s * 0.3, s * 0.05, s * 0.2, -1.1, 1.1);
    c.stroke();
  }
  c.restore();
  c.strokeStyle = "rgba(10,20,35,0.55)"; c.lineWidth = Math.max(1.4, s * 0.05);
  c.beginPath(); c.arc(s * 0.42, 0, s * 0.3, -1.15, 1.15); c.stroke();
  c.fillStyle = dark;
  c.globalAlpha = 0.85;
  c.beginPath();
  c.moveTo(s * 0.3, s * 0.18);
  c.quadraticCurveTo(s * 0.02, s * 0.55, -s * 0.18, s * 0.5);
  c.quadraticCurveTo(s * 0.05, s * 0.22, s * 0.3, s * 0.18);
  c.fill();
  c.globalAlpha = 1;
  // family signatures: lantern lure, koi whiskers, jaw teeth, flat disc fins
  if (sp.family === 0 || sp.family === 11) {
    c.strokeStyle = dark; c.lineWidth = Math.max(1.6, s * 0.06); c.lineCap = "round";
    c.beginPath();
    c.moveTo(s * 0.55, -s * 0.4);
    c.quadraticCurveTo(s * 0.95, -s * 0.95, s * 1.18, -s * 0.62);
    c.stroke();
    const lg = c.createRadialGradient(s * 1.18, -s * 0.58, 1, s * 1.18, -s * 0.58, s * 0.5);
    lg.addColorStop(0, "rgba(255,236,160,0.95)");
    lg.addColorStop(1, "rgba(255,236,160,0)");
    c.fillStyle = lg;
    c.beginPath(); c.arc(s * 1.18, -s * 0.58, s * 0.5, 0, 6.29); c.fill();
    c.fillStyle = "#fff3c4";
    c.beginPath(); c.arc(s * 1.18, -s * 0.58, s * 0.13, 0, 6.29); c.fill();
  }
  if (sp.shape === "koi") {
    c.strokeStyle = "rgba(246,234,210,0.9)"; c.lineWidth = Math.max(1.3, s * 0.045);
    c.beginPath();
    c.moveTo(s * 0.95, s * 0.08);
    c.quadraticCurveTo(s * 1.3, s * 0.2, s * 1.42, s * 0.44);
    c.moveTo(s * 0.92, -s * 0.04);
    c.quadraticCurveTo(s * 1.28, -s * 0.12, s * 1.44, -s * 0.3);
    c.stroke();
  }
  if (sp.family === 1 || sp.family === 8) {
    c.fillStyle = "#fdf6e3";
    for (let i = 0; i < 4; i++) {
      const tx = s * 0.68 + i * s * 0.11;
      c.beginPath();
      c.moveTo(tx, s * 0.1); c.lineTo(tx + s * 0.05, s * 0.26); c.lineTo(tx + s * 0.1, s * 0.1);
      c.closePath(); c.fill();
    }
  }
  if (sp.shape === "flat") {
    c.fillStyle = dark; c.globalAlpha = 0.8;
    c.beginPath();
    c.moveTo(-s * 0.6, -s * 0.55);
    c.quadraticCurveTo(s * 0.2, -s * 0.95, s * 0.7, -s * 0.5);
    c.quadraticCurveTo(s * 0.1, -s * 0.42, -s * 0.6, -s * 0.55);
    c.fill();
    c.beginPath();
    c.moveTo(-s * 0.6, s * 0.55);
    c.quadraticCurveTo(s * 0.2, s * 0.95, s * 0.7, s * 0.5);
    c.quadraticCurveTo(s * 0.1, s * 0.42, -s * 0.6, s * 0.55);
    c.fill();
    c.globalAlpha = 1;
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
  // rising bubble columns: ringed, varied sizes, readable at thumbnail
  for (let i = 0; i < 20; i++) {
    const x = 240 + ((i * 97) % 600) + Math.sin(g.time * 2 + i * 1.9) * 4;
    const y = H - 14 - ((g.time * (14 + (i % 5) * 5) + i * 53) % 292);
    const r = 2 + (i % 4) * 1.3;
    c.strokeStyle = "rgba(215,244,255,0.75)"; c.lineWidth = 1.4;
    c.beginPath(); c.arc(x, y, r, 0, 6.29); c.stroke();
    c.fillStyle = "rgba(255,255,255,0.85)";
    c.beginPath(); c.arc(x - r * 0.35, y - r * 0.35, Math.max(0.8, r * 0.28), 0, 6.29); c.fill();
  }
  // surface sparkle: short bright dashes riding the wave line
  c.strokeStyle = "rgba(255,246,214,0.9)"; c.lineWidth = 2.2; c.lineCap = "round";
  for (let i = 0; i < 10; i++) {
    const x = 232 + ((i * 61 + Math.floor(g.time * 30)) % 620);
    const y = SURFACE + 5 + (i % 3) * 4 + Math.sin(x * 0.045 + g.time * 2.4) * 2.2;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 10 + (i % 3) * 5, y); c.stroke();
  }
}

// depth labels drawn after the ambient school, on dark pills, so fish,
// glow and the CATCH banner can never eat the band names
function drawDepthLabels(c, g) {
  for (let i = 0; i < 5; i++) {
    const y = bandY(i);
    const label = DEPTH_BANDS[i].name + " " + DEPTH_BANDS[i].meters;
    c.font = "800 15px system-ui, sans-serif";
    const lw = c.measureText(label).width + 18;
    c.fillStyle = "rgba(7,24,42,0.85)";
    rr(c, SCENE_W - 8 - lw, y - 31, lw, 26, 13); c.fill();
    c.strokeStyle = "rgba(190,240,255,0.35)"; c.lineWidth = 1.2; c.stroke();
    text(c, label, SCENE_W - 17, y - 18, 15,
      i === g.aimDepth ? GOLD : "rgba(224,242,255,0.97)", "right", true);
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
    // background school in three size classes so the water feels stocked
    const sizeClass = [11, 16, 22, 14][i % 4];
    c.globalAlpha = sizeClass > 20 ? 0.58 : 0.48;
    drawFish(c, sp, x, y, sizeClass, i % 2 === 0, g.time + i, false);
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
  c.strokeStyle = "#5d7186"; c.lineWidth = 2.2;
  c.beginPath(); c.arc(89, SURFACE - 30, 15, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
  c.fillStyle = "rgba(45,212,191,0.5)";
  c.fillRect(76, SURFACE - 31, 26, 3.4);
  drawFish(c, SPECIES[18], 89, SURFACE - 34, 15, false, g.time, false);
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
  c.beginPath(); c.moveTo(0, -38); c.lineTo(-11, -4); c.stroke();
  c.beginPath(); c.moveTo(0, -38); c.lineTo(13, -4); c.stroke();
  // wader boots with a gold trim line
  c.fillStyle = "#17352b";
  c.fillRect(-18, -9, 15, 9); c.fillRect(7, -9, 16, 9);
  c.fillStyle = GOLD;
  c.fillRect(-18, -9, 15, 2.2); c.fillRect(7, -9, 16, 2.2);
  // oilskin jacket: body, collar, zipper, pocket, belt
  c.fillStyle = "#b84a39";
  c.beginPath();
  c.moveTo(-10, -78); c.lineTo(13, -78); c.lineTo(11, -36); c.lineTo(-8, -36);
  c.closePath(); c.fill();
  c.fillStyle = "#8f3527";
  c.fillRect(-9, -46, 20, 5);
  c.fillRect(3, -62, 8, 9);
  c.strokeStyle = "#f6ead2"; c.lineWidth = 2;
  c.beginPath(); c.moveTo(2, -77); c.lineTo(2, -47); c.stroke();
  c.fillStyle = "#f2b84b";
  c.beginPath(); c.moveTo(-6, -80); c.lineTo(11, -80); c.lineTo(3, -71); c.closePath(); c.fill();
  c.strokeStyle = "#a03e2e"; c.lineWidth = 8; c.lineCap = "round";
  c.beginPath(); c.moveTo(8, -70); c.lineTo(30, -58); c.stroke();
  c.beginPath(); c.moveTo(6, -64); c.lineTo(25, -46); c.stroke();
  c.fillStyle = "#e8b08a";
  c.beginPath(); c.arc(33, -57, 4.6, 0, 6.29); c.fill();
  c.beginPath(); c.arc(27, -44, 4.6, 0, 6.29); c.fill();
  c.beginPath(); c.arc(3, -85, 12.5, 0, 6.29); c.fill();
  // wide-brim sou'wester hat with band
  c.fillStyle = "#2c4a6e";
  c.beginPath(); c.ellipse(3, -92, 22, 5, -0.06, 0, 6.29); c.fill();
  c.beginPath(); c.arc(3, -92, 12.5, Math.PI, 0); c.fill();
  c.fillStyle = GOLD;
  c.fillRect(-9, -95, 25, 3.4);
  c.fillStyle = INK;
  c.beginPath(); c.arc(9, -85, 1.9, 0, 6.29); c.fill();
  c.strokeStyle = "rgba(11,22,38,0.65)"; c.lineWidth = 1.8;
  c.beginPath(); c.arc(10, -79, 4, 0.3, 2.4); c.stroke();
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
      const size = star ? 45 : 31 + (hook.depth % 3) * 3;
      drawFish(c, sp, hx + 26 + size * 0.72, y + 4, size, true, g.time * 1.6 + i, star);
      if (star && (g.mode === "fighting" || g.mode === "caught")) {
        const label = "CATCH  " + sp.name + "  " + hook.fish.weightKg + "kg  " + hook.fish.value + "g";
        c.font = "800 16px system-ui, sans-serif";
        const w = c.measureText(label).width + 26;
        // banner hangs left of the star fish so the Surface depth pill
        // at the right edge stays fully readable
        const bx = Math.max(228, Math.min(hx - 30, SCENE_W - w - 150));
        panel(c, bx, y - 58, w, 31, "rgba(90,52,8,0.94)");
        text(c, label, bx + w / 2, y - 42, 16, "#ffe9a8", "center", true);
      } else {
        c.font = "800 15px system-ui, sans-serif";
        const w = c.measureText(sp.name).width + 20;
        const px = Math.min(hx + 52, SCENE_W - w - 8);
        c.fillStyle = "rgba(9,22,38,0.85)";
        rr(c, px, y - 38, w, 25, 12); c.fill();
        c.strokeStyle = "rgba(242,184,75,0.45)"; c.lineWidth = 1.2; c.stroke();
        text(c, sp.name, px + w / 2, y - 25, 15, PAPER, "center", true);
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
    // foam ring plus droplet fan where the gangline breaks the surface
    c.strokeStyle = "rgba(235,250,255,0.9)"; c.lineWidth = 2.6;
    c.beginPath(); c.ellipse(lx, SURFACE + 6, 30, 6, 0, 0, 6.29); c.stroke();
    c.strokeStyle = "rgba(190,240,255,0.55)"; c.lineWidth = 2;
    c.beginPath(); c.ellipse(lx, SURFACE + 8, 48, 8.5, 0, 0, 6.29); c.stroke();
    c.strokeStyle = "rgba(220,246,255,0.85)"; c.lineWidth = 2.4; c.lineCap = "round";
    for (let i = 0; i < 7; i++) {
      const a = -0.25 - i * 0.36;
      const r = 30 + ((g.time * 70 + i * 19) % 38);
      c.beginPath();
      c.moveTo(lx + Math.cos(a) * 12, SURFACE + 4);
      c.lineTo(lx + Math.cos(a) * r, SURFACE + 4 + Math.sin(a) * r * 0.85);
      c.stroke();
      c.fillStyle = "rgba(235,250,255,0.95)";
      c.beginPath();
      c.arc(lx + Math.cos(a) * (r + 5), SURFACE + 2 + Math.sin(a) * r * 0.85, 2.4, 0, 6.29);
      c.fill();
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
    panel(c, 238, 64, 404, 56);
    text(c, "LINE TENSION " + Math.round(g.tension) + "%", 254, 80, 16,
      g.tension > 82 ? RED : PAPER, "left", true);
    text(c, "SNAP", 504, 80, 13, RED, "right", true);
    bar(c, 254, 92, 250, 19, g.tension / 110,
      g.tension > 82 ? RED : g.tension > 58 ? GOLD : TEAL);
    // red snap zone at the right end of the bar, from 100% to the cap
    const snapX = 254 + 250 * (100 / 110);
    c.fillStyle = "rgba(251,94,94,0.55)";
    c.fillRect(snapX, 92, 254 + 250 - snapX, 19);
    c.fillStyle = "#fff";
    c.fillRect(snapX - 1, 90, 3, 23);
    text(c, "CHAIN x" + g.chain, 518, 81, 24, GOLD, "left", true);
    text(c, "fish stamina", 518, 104, 12, MUTED, "left", false);
    bar(c, 596, 98, 36, 12, Math.max(0, g.stamina) / 90, GREEN);
    if (g.surgeWarn > 0 || g.surgeBurst > 0) {
      const bursting = g.surgeBurst > 0;
      panel(c, 660, 64, 196, 56, bursting ? "rgba(120,20,20,0.94)" : "rgba(120,74,8,0.94)");
      text(c, bursting ? "SURGE RUN!" : "SURGE COMING", 758, 83, 21,
        bursting ? "#ffd7d7" : "#ffe9a8", "center", true);
      text(c, bursting ? "ease off or snap" : "line shuddering...", 758, 105, 12.5,
        PAPER, "center", false);
    }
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
  let y = 30;
  text(c, "TIDE LEDGER", x + 16, y, 22, GOLD, "left", true);
  text(c, "DAY " + g.day, x + w - 16, y, 16, PAPER, "right", true);
  y += 20;
  text(c, inventoryLine(), x + 16, y, 11.5, MUTED, "left", false);
  y += 18;
  // counted catch and day worth, the two numbers the brief demands
  panel(c, x + 14, y, 176, 44, "rgba(242,184,75,0.14)");
  text(c, "CATCH COUNTED", x + 26, y + 13, 12, MUTED, "left", true);
  text(c, g.dayCatch + " today \u00b7 " + g.catchCount + " total", x + 26, y + 31, 17, PAPER, "left", true);
  panel(c, x + 200, y, 176, 44, "rgba(45,212,191,0.13)");
  text(c, "DAY WORTH", x + 212, y + 13, 12, MUTED, "left", true);
  text(c, g.dayValue + "g \u00b7 coins " + g.coins + "g", x + 212, y + 31, 17, TEAL, "left", true);
  y += 52;
  // tide debt system
  text(c, "TIDE DEBT " + g.tideDebt + "  \u00b7  current " + (g.currentDir > 0 ? "EAST >>>" : "<<< WEST") +
    "  \u00b7  prices x" + g.priceSwing.toFixed(2), x + 16, y, 14, TEAL, "left", true);
  y += 13;
  bar(c, x + 16, y, w - 32, 9, Math.min(1, g.tideDebt / 20), TEAL);
  y += 18;
  // rigboard: five hooks, five depths, one bait
  text(c, "RIGBOARD \u00b7 " + baitOf(g).name, x + 16, y, 14, GOLD, "left", true);
  text(c, "best chain x" + g.bestChain, x + w - 16, y, 12.5, PAPER, "right", true);
  y += 15;
  for (let i = 0; i < 5; i++) {
    const hook = g.hooks.find(h => h.depth === i);
    const state = hook ? hook.state : "ready";
    const label = "H" + (i + 1) + " " + DEPTH_BANDS[i].name;
    text(c, label, x + 16, y + 7, 12.5, i === g.aimDepth ? GOLD : PAPER, "left", i === g.aimDepth);
    const stateText = hook && hook.fish && state === "hooked"
      ? hook.fish.species.name + " " + hook.fish.value + "g"
      : state.toUpperCase();
    text(c, stateText, x + w - 16, y + 7, 12.5,
      state === "hooked" ? GREEN : state === "biting" ? GOLD : MUTED, "right", state === "hooked");
    y += 15;
  }
  y += 8;
  // harbor orders
  text(c, "HARBOR ORDERS \u00b7 " + g.ordersDone + " filled", x + 16, y, 14, GOLD, "left", true);
  y += 16;
  for (const oid of g.activeOrders.slice(0, 3)) {
    const o = ORDERS[oid];
    text(c, o.giver + ": " + o.count + "x " + SPECIES[o.species].name, x + 16, y, 12.5, PAPER, "left", false);
    text(c, o.reward + "g", x + w - 16, y, 12.5, TEAL, "right", true);
    y += 15;
  }
  y += 2;
  // catch log: four full rows, clear of the message box below
  text(c, "CATCH LOG", x + 16, y, 14, GOLD, "left", true);
  text(c, "journal " + Object.keys(g.journal).length + "/96 \u00b7 stamps " +
    Object.keys(g.stampsEarned).length + "/40", x + w - 16, y, 12, MUTED, "right", false);
  y += 16;
  const rows = g.log.slice(0, 4);
  if (rows.length === 0) {
    text(c, "No fish written up yet. Cast, haul, decide.", x + 16, y, 12.5, MUTED, "left", false);
    y += 15;
  }
  for (const row of rows) {
    text(c, (row.kept ? "KEPT " : "FREED ") + row.name + " " + row.kg + "kg",
      x + 16, y, 12.5, row.kept ? PAPER : TEAL, "left", false);
    text(c, row.kept ? "+" + row.value + "g" : "debt +1", x + w - 16, y, 12.5,
      row.kept ? GREEN : TEAL, "right", true);
    y += 15;
  }
  // message and controls pinned to the bottom, never under the log
  panel(c, x + 14, H - 84, w - 28, 38, "rgba(242,184,75,0.12)");
  wrapText(c, g.message, x + 24, H - 72, w - 48, 13, PAPER);
  text(c, "SPACE cast/reel \u00b7 \u2191\u2193 aim \u00b7 Q/E bait \u00b7 S/M/J screens \u00b7 H help \u00b7 N mute",
    x + w / 2, H - 27, 11, MUTED, "center", false);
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
  panel(c, 16, 14, 1248, 452);
  text(c, "DOCKSIDE SHOP · gear that changes the cast", 48, 54, 26, GOLD, "left", true);
  text(c, "coins " + g.coins + "g · day worth " + g.dayValue + "g · prices x" + g.priceSwing.toFixed(2),
    1232, 54, 16, TEAL, "right", true);
  text(c, "12 upgrades x 5 ranks = 60 ranks. ↑↓ choose, ENTER buy, S or ESC back to the water.",
    48, 82, 13.5, MUTED, "left", false);
  UPGRADES.forEach((up, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 48 + col * 408, y = 106 + row * 80;
    const level = upgradeLevel(g, up.id);
    const cost = Math.round(up.price * (1 + level * 0.85));
    panel(c, x, y, 388, 68, i === g.shopIndex ? "rgba(242,184,75,0.2)" : "rgba(255,255,255,0.05)");
    text(c, up.name, x + 14, y + 18, 15, PAPER, "left", true);
    text(c, level >= 5 ? "RANK 5 MAX" : cost + "g", x + 374, y + 18, 14,
      level >= 5 ? GREEN : GOLD, "right", true);
    text(c, up.desc, x + 14, y + 44, 12.5, MUTED, "left", false);
    for (let r = 0; r < 5; r++) {
      c.fillStyle = r < level ? GOLD : "rgba(255,255,255,0.18)";
      c.beginPath(); c.arc(x + 308 + r * 16, y + 44, 5.5, 0, 6.29); c.fill();
    }
  });
  text(c, "Bait shelf: " + BAITS.length + " baits (6 bases x 4 cures). Q/E cycles bait at the dock. Current: " +
    baitOf(g).name + " (" + baitOf(g).price + "g, pull x" + baitOf(g).pull.toFixed(2) + ")",
    48, 442, 13.5, PAPER, "left", false);
}

function drawMap(c, g) {
  panel(c, 16, 14, 1248, 452);
  text(c, "SPOT MAP · 36 spots, 6 zones, spots and times matter", 48, 54, 26, GOLD, "left", true);
  text(c, "day " + g.day + " · " + seasonOf(g).name + " · " + weatherOf(g).name, 1232, 54, 16, TEAL, "right", true);
  ZONES.forEach((zone, z) => {
    const x = 48 + z * 203;
    const locked = g.day < zone.unlockDay;
    text(c, zone.name, x + 93, 88, 14.5, locked ? MUTED : GOLD, "center", true);
    text(c, locked ? "opens day " + zone.unlockDay : "fee " + zone.fee + "g", x + 93, 106, 12, MUTED, "center", false);
    for (let s = 0; s < 6; s++) {
      const spot = SPOTS[z * 6 + s];
      const y = 122 + s * 50;
      panel(c, x, y, 186, 42,
        spot.id === g.mapIndex ? "rgba(242,184,75,0.22)" :
        spot.id === g.spot ? "rgba(45,212,191,0.18)" : "rgba(255,255,255,0.05)");
      text(c, spot.name, x + 10, y + 15, 13, locked ? MUTED : PAPER, "left", true);
      text(c, "depth " + (spot.depthBias + 1) + " · current " + (spot.current >= 0 ? "+" : "") + spot.current +
        " · x" + spot.richness.toFixed(2), x + 10, y + 31, 11.5, MUTED, "left", false);
    }
  });
  const sel = SPOTS[g.mapIndex];
  text(c, "Selected: " + sel.name + " (" + ZONES[sel.zone].name + "), richest at " +
    DEPTH_BANDS[sel.depthBias].name + ". Arrows choose, ENTER travel, M or ESC back.",
    48, 444, 14, PAPER, "left", false);
}

function drawJournal(c, g) {
  panel(c, 16, 14, 1248, 452);
  const found = Object.keys(g.journal).length;
  text(c, "SPECIES JOURNAL · " + found + "/96 found, 384 seasonal variants", 48, 54, 26, GOLD, "left", true);
  text(c, "stamps " + Object.keys(g.stampsEarned).length + "/40 · orders filled " + g.ordersDone,
    1232, 54, 16, TEAL, "right", true);
  for (let i = 0; i < 96; i++) {
    const col = i % 12, row = Math.floor(i / 12);
    const x = 96 + col * 99, y = 108 + row * 42;
    const sp = SPECIES[i];
    const count = g.journal[i] || 0;
    panel(c, x - 44, y - 18, 88, 36, count ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.02)");
    c.globalAlpha = count ? 1 : 0.28;
    drawFish(c, sp, x - 14, y, 15, false, g.time + i, false);
    c.globalAlpha = 1;
    text(c, count ? "x" + count : "?", x + 24, y, 12, count ? GOLD : MUTED, "center", true);
  }
  const stamps = STAMPS.slice(0, 10).map((s, i) =>
    (g.stampsEarned[i] ? "★ " : "☆ ") + s.name).join("   ");
  text(c, stamps, 48, 436, 13, PAPER, "left", false);
  text(c, "12 families x 8 patterns. J or ESC back to the water.", 1232, 436, 12.5, MUTED, "right", false);
}

function drawDayEnd(c, g) {
  panel(c, 16, 14, 1248, 452);
  text(c, "DAY " + g.day + " WRITTEN UP", 640, 64, 32, GOLD, "center", true);
  text(c, "The ledger shows what the day was worth.", 640, 94, 14.5, MUTED, "center", false);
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
  // left: journal mini-grid, every found species lit; right: tomorrow
  const found = Object.keys(g.journal).length;
  panel(c, 44, 118, 224, 252, "rgba(255,255,255,0.045)");
  text(c, "JOURNAL " + found + "/96", 156, 140, 15, GOLD, "center", true);
  text(c, "96 species x 4 seasons", 156, 159, 11.5, MUTED, "center", false);
  for (let i = 0; i < 96; i++) {
    const gx = 62 + (i % 12) * 16.4, gy = 182 + Math.floor(i / 12) * 19;
    const has = (g.journal[i] || 0) > 0;
    c.fillStyle = has ? "hsl(" + SPECIES[i].hue + ",75%,60%)" : "rgba(255,255,255,0.13)";
    c.beginPath(); c.ellipse(gx, gy, 6.4, 3.6, 0, 0, 6.29); c.fill();
    if (has) {
      c.beginPath();
      c.moveTo(gx - 6, gy); c.lineTo(gx - 10, gy - 3.4); c.lineTo(gx - 10, gy + 3.4);
      c.closePath(); c.fill();
    }
  }
  text(c, "stamps " + Object.keys(g.stampsEarned).length + "/40 written", 156, 348, 12.5, TEAL, "center", true);
  panel(c, 1012, 118, 224, 252, "rgba(255,255,255,0.045)");
  text(c, "TOMORROW", 1124, 140, 15, GOLD, "center", true);
  text(c, "day " + (g.day + 1) + " harbor orders", 1124, 159, 11.5, MUTED, "center", false);
  let oy = 192;
  for (const oid of g.activeOrders.slice(0, 3)) {
    const o = ORDERS[oid];
    drawFish(c, SPECIES[o.species], 1052, oy, 17, false, g.time + oid, false);
    text(c, o.count + "x " + SPECIES[o.species].name, 1080, oy - 8, 12, PAPER, "left", true);
    text(c, o.giver + " pays " + o.reward + "g", 1080, oy + 9, 11.5, TEAL, "left", false);
    oy += 52;
  }
  text(c, "prices reset at dawn,", 1124, 330, 12, MUTED, "center", false);
  text(c, "tide debt carries over", 1124, 348, 12, MUTED, "center", false);
  let y = 128;
  for (const [k, v] of rows) {
    text(c, k, 292, y, 16, MUTED, "left", false);
    text(c, v, 988, y, 16.5, PAPER, "right", true);
    y += 31;
  }
  if (g.lastCatch) {
    drawFish(c, g.lastCatch.species, 470, y + 14, 30, false, g.time, true);
    text(c, "Last written: " + g.lastCatch.species.name + " " + g.lastCatch.weightKg + "kg",
      700, y + 14, 13.5, PAPER, "center", false);
  }
  const nextOrders = g.activeOrders.slice(0, 3).map(oid => {
    const o = ORDERS[oid];
    return o.count + "x " + SPECIES[o.species].name + " (" + o.reward + "g)";
  }).join("   \u00b7   ");
  text(c, "Tomorrow's orders: " + nextOrders, 640, 402, 13, TEAL, "center", false);
  text(c, "Press ENTER for the next day.", 640, 434, 16, GOLD, "center", true);
}

function drawHelp(c, g) {
  panel(c, 16, 14, 1248, 452);
  text(c, "HOW TIDELEDGER PLAYS", 640, 62, 29, GOLD, "center", true);
  const lines = [
    "One line carries five hooks at five depths. Aim a depth band with ↑↓,",
    "pick bait with Q/E, hold and release SPACE to cast into the gold zone.",
    "When the bell float rings, press SPACE fast: a perfect hookset hooks",
    "every biting hook at once and starts a chain.",
    "In the fight, hold SPACE to reel and release when tension runs red.",
    "A shuddering line warns of a surge run: ease off or snap, rest too",
    "long and the haul goes slack and shakes free. Both losses are real.",
    "Snap the line past the red mark, or let it go slack and lose the haul.",
    "On the dock, toggle each fish KEEP or RELEASE with 1-5, then ENTER.",
    "Keeping pays coins and fills harbor orders. Releasing writes tide",
    "debt: the current flips and harbor prices swing for the next casts.",
    "S shop (12 upgrades x 5 ranks) · M map (36 spots) · J journal (96 species)",
    "Sound is a tiny WebAudio synth: cast whoosh, bite bell, reel clicks,",
    "snap crack, coin chime. Press N to mute. Days run 06:00 to 18:00.",
  ];
  let y = 100;
  for (const line of lines) { text(c, line, 640, y, 15, PAPER, "center", false); y += 23; }
  text(c, inventoryLine(), 640, y + 8, 12.5, TEAL, "center", true);
  text(c, "H or ESC to return.", 640, 452, 15, GOLD, "center", true);
}

export function draw(c, g) {
  c.clearRect(0, 0, W, H);
  drawSky(c, g);
  drawWater(c, g);
  ambientFish(c, g);
  drawDepthLabels(c, g);
  const tip = drawDockAndAngler(c, g);
  drawSplashes(c, g);
  drawGangline(c, g, tip);
  drawTopHud(c, g);
  drawLedgerPanel(c, g);
  if (["caught", "shop", "map", "journal", "dayend", "help"].includes(g.mode)) {
    c.fillStyle = "rgba(4,12,24,0.72)";
    c.fillRect(0, 0, W, H);
  }
  if (g.mode === "caught") drawCaughtCard(c, g);
  if (g.mode === "shop") drawShop(c, g);
  if (g.mode === "map") drawMap(c, g);
  if (g.mode === "journal") drawJournal(c, g);
  if (g.mode === "dayend") drawDayEnd(c, g);
  if (g.mode === "help") drawHelp(c, g);
}
