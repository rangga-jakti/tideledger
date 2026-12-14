// TIDELEDGER sound: tiny WebAudio synth, no audio files, no network. Cast
// whoosh, bite bell plip, reel clicks, splash noise, snap crack, release
// wash and a ledger coin chime, all generated. N toggles mute in input.js;
// screenshot mode never attaches input, so shots stay silent and safe.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }
export function toggleMuted() { muted = !muted; return muted; }

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain || 0.08, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

function noise(dur, gain, filterFreq) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = filterFreq || 900;
  const amp = ac.createGain();
  amp.gain.value = gain || 0.06;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
}

export function soundCast() { noise(0.35, 0.05, 1400); tone(320, 0.3, "sine", 0.03, 720); }
export function soundSplash() { noise(0.4, 0.09, 700); }
export function soundBite() { tone(1560, 0.35, "triangle", 0.09); tone(2090, 0.4, "triangle", 0.06); }
export function soundHook() { tone(220, 0.18, "square", 0.05, 440); noise(0.2, 0.07, 1000); }
export function soundReel() { tone(900 + Math.random() * 300, 0.05, "square", 0.018); }
export function soundSnap() { noise(0.25, 0.12, 2600); tone(140, 0.4, "sawtooth", 0.06, 60); }
export function soundCoin() { tone(1320, 0.12, "triangle", 0.07); setTimeout(() => tone(1760, 0.2, "triangle", 0.07), 90); }
export function soundRelease() { noise(0.5, 0.07, 520); tone(520, 0.45, "sine", 0.05, 260); }
export function soundBuy() { tone(880, 0.12, "triangle", 0.07); setTimeout(() => tone(1174, 0.18, "triangle", 0.07), 80); }
export function soundStamp() { tone(1046, 0.16, "triangle", 0.08); setTimeout(() => tone(1568, 0.28, "triangle", 0.08), 110); }
