// TIDELEDGER data tables. Every inventory number shown on screen is counted
// from these tables: 12 families x 8 patterns = 96 species, x 4 seasons =
// 384 seasonal variants, 6 zones x 6 spots = 36 spots, 6 bait bases x 4 cures
// = 24 baits, 60 harbor orders, 12 upgrades x 5 ranks, 40 ledger stamps.

export const FAMILIES = [
  { name: "Lanternfin", hue: 42, shape: "round", depth: 1, base: 18 },
  { name: "Glassjaw", hue: 190, shape: "long", depth: 2, base: 24 },
  { name: "Copperkoi", hue: 24, shape: "koi", depth: 0, base: 30 },
  { name: "Velvet Ray", hue: 268, shape: "ray", depth: 3, base: 46 },
  { name: "Thornback", hue: 96, shape: "spiky", depth: 2, base: 34 },
  { name: "Moonbelly", hue: 222, shape: "round", depth: 1, base: 28 },
  { name: "Ember Eel", hue: 8, shape: "eel", depth: 4, base: 58 },
  { name: "Paperfin", hue: 330, shape: "flat", depth: 0, base: 16 },
  { name: "Ironjaw", hue: 210, shape: "long", depth: 3, base: 52 },
  { name: "Sunspine", hue: 54, shape: "spiky", depth: 1, base: 38 },
  { name: "Mistral Trout", hue: 164, shape: "koi", depth: 2, base: 44 },
  { name: "Abyss Lantern", hue: 282, shape: "eel", depth: 4, base: 92 },
];

export const PATTERNS = [
  { name: "Plain", mark: "none", mult: 1.0, rarity: "Common" },
  { name: "Striped", mark: "stripes", mult: 1.2, rarity: "Common" },
  { name: "Spotted", mark: "spots", mult: 1.45, rarity: "Uncommon" },
  { name: "Gilded", mark: "gold", mult: 2.1, rarity: "Rare" },
  { name: "Inkback", mark: "ink", mult: 1.7, rarity: "Uncommon" },
  { name: "Prism", mark: "prism", mult: 2.8, rarity: "Epic" },
  { name: "Ghost", mark: "ghost", mult: 3.4, rarity: "Epic" },
  { name: "Crown", mark: "crown", mult: 5.0, rarity: "Legend" },
];

export const SEASONS = [
  { name: "Bloomtide", hueShift: 0, price: 1.0 },
  { name: "Emberfall", hueShift: -24, price: 1.15 },
  { name: "Frostcurrent", hueShift: 36, price: 1.3 },
  { name: "Stormbloom", hueShift: 72, price: 1.5 },
];

export const SPECIES = [];
for (let f = 0; f < FAMILIES.length; f++) {
  for (let p = 0; p < PATTERNS.length; p++) {
    const fam = FAMILIES[f];
    const pat = PATTERNS[p];
    SPECIES.push({
      id: f * 8 + p,
      family: f,
      pattern: p,
      name: pat.name + " " + fam.name,
      hue: (fam.hue + p * 9) % 360,
      shape: fam.shape,
      mark: pat.mark,
      rarity: pat.rarity,
      depth: fam.depth,
      value: Math.round(fam.base * pat.mult),
      weight: 0.4 + f * 0.22 + p * 0.13,
      fight: 0.35 + f * 0.05 + p * 0.07,
    });
  }
}

export const ZONES = [
  { name: "Harbor Steps", hue: 198, unlockDay: 1, fee: 0 },
  { name: "Reed Shallows", hue: 140, unlockDay: 1, fee: 0 },
  { name: "Copper Reef", hue: 24, unlockDay: 2, fee: 120 },
  { name: "Wreck Garden", hue: 262, unlockDay: 3, fee: 300 },
  { name: "Moon Trench", hue: 232, unlockDay: 4, fee: 650 },
  { name: "Storm Mouth", hue: 350, unlockDay: 5, fee: 1200 },
];

// Every spot is a named place with its own story, never a prefix formula:
// the ferryman's steps, a drowned ballroom, the listening deep.
const SPOT_NAMES = [
  ["Ferryman's Third Step", "Saltwife's Window", "Customs House Shadow",
   "Drowned Tollbooth", "Gull Parliament", "Nine Bells Landing"],
  ["Frog Choir Bend", "Dragonfly Nursery", "Mudhen Crossing",
   "Old Millrace Mouth", "Heron's Breakfast", "Sunken Cart Ford"],
  ["Verdigris Arch", "Coin-Diver's Scar", "Kelp Cathedral",
   "Anvil Rock", "Green Saint's Shoulder", "Wreck of the Patience"],
  ["Captain's Piano", "Broken Mast Avenue", "Porcelain Reef",
   "Anchor Graveyard", "Sailcloth Meadow", "The Drowned Ballroom"],
  ["Tide Clock Drop", "Silver Eel Stair", "Whale Fall Chapel",
   "Black Glass Shelf", "The Listening Deep", "Starless Balcony"],
  ["Thunder's Doorstep", "Foam Hammer Shoal", "Widowmaker Rip",
   "Lightning Rod Buoy", "The Boiling Gate", "Sailor's Last Argument"],
];
export const SPOTS = [];
for (let z = 0; z < ZONES.length; z++) {
  for (let s = 0; s < 6; s++) {
    SPOTS.push({
      id: z * 6 + s,
      zone: z,
      name: SPOT_NAMES[z][s],
      depthBias: (z + s) % 5,
      current: ((z * 7 + s * 3) % 9) - 4,
      richness: 0.8 + z * 0.18 + s * 0.05,
      familyBias: (z * 2 + s) % 12,
    });
  }
}

export const BAIT_BASES = ["Shrimp", "Glowworm", "Crab Paste", "Silver Fry", "Berry Mash", "Storm Moth"];
export const BAIT_CURES = ["Plain", "Honeyed", "Smoked", "Moon-Salted"];
export const BAITS = [];
for (let b = 0; b < BAIT_BASES.length; b++) {
  for (let c = 0; c < BAIT_CURES.length; c++) {
    BAITS.push({
      id: b * 4 + c,
      name: BAIT_CURES[c] + " " + BAIT_BASES[b],
      familyBias: (b * 2 + c) % 12,
      depthBias: (b + c) % 5,
      price: 4 + b * 3 + c * 5,
      pull: 0.85 + b * 0.06 + c * 0.09,
    });
  }
}

export const WEATHERS = [
  "Calm Mirror", "Soft Rain", "Harbor Fog", "Brisk Crosswind", "Amber Dusk",
  "Silver Squall", "Warm Updraft", "Cold Snap", "Lantern Mist", "Glass Swell",
  "Thunder Far Off", "Moonbright", "Salt Haze", "Quick Clouds", "Still Heat",
  "Rainbow Break", "Night Breeze", "First Frost",
].map((name, i) => ({ name, bite: 0.85 + (i % 6) * 0.09, price: 0.95 + (i % 5) * 0.08 }));

const ORDER_GIVERS = ["Mara the Cook", "Old Fen", "The Ferry Twins", "Innkeeper Soss", "Captain Ilya", "Widow Brine"];
export const ORDERS = [];
for (let i = 0; i < 60; i++) {
  const species = SPECIES[(i * 37 + 11) % 96];
  ORDERS.push({
    id: i,
    giver: ORDER_GIVERS[i % ORDER_GIVERS.length],
    species: species.id,
    count: 1 + (i % 3),
    reward: Math.round(species.value * (2.2 + (i % 4) * 0.5)),
    text: "Bring me " + (1 + (i % 3)) + " " + species.name,
  });
}

export const UPGRADES = [
  { id: "rod", name: "Harbor Rod", desc: "+cast power, +perfect window", price: 90 },
  { id: "line", name: "Braided Line", desc: "+tension limit before snap", price: 110 },
  { id: "reel", name: "Brass Reel", desc: "+reel speed, less stamina drain", price: 130 },
  { id: "hooks", name: "Barbed Hooks", desc: "+hookset, fewer escapes", price: 100 },
  { id: "boat", name: "Ledger Skiff", desc: "cheaper spot fees, richer water", price: 220 },
  { id: "lamp", name: "Tide Lamp", desc: "deep families bite sooner", price: 150 },
  { id: "box", name: "Cold Box", desc: "+kept fish value", price: 140 },
  { id: "ledger", name: "Gilt Ledger", desc: "+order rewards, +stamp value", price: 180 },
  { id: "gloves", name: "Rope Gloves", desc: "tension rises slower", price: 95 },
  { id: "float", name: "Bell Float", desc: "bite window lasts longer", price: 85 },
  { id: "net", name: "Dock Net", desc: "chain bonus +20% per rank", price: 160 },
  { id: "charm", name: "Current Charm", desc: "tide debt flips prices harder", price: 200 },
];

const STAMP_WORDS = ["First Cast", "Perfect Hook", "Chain x3", "Chain x5", "Legend Landed",
  "Night Haul", "Dawn Haul", "Full Ledger", "Order Keeper", "Deep Reader"];
export const STAMPS = [];
for (let i = 0; i < 40; i++) {
  STAMPS.push({ id: i, name: STAMP_WORDS[i % 10] + " " + ["I", "II", "III", "IV"][Math.floor(i / 10)], goal: 1 + Math.floor(i / 10) * 3 });
}

export const DEPTH_BANDS = [
  { name: "Surface", meters: "0-2m", y: 0.16 },
  { name: "Shallows", meters: "2-5m", y: 0.34 },
  { name: "Midwater", meters: "5-9m", y: 0.52 },
  { name: "Deep", meters: "9-14m", y: 0.70 },
  { name: "Abyss Edge", meters: "14-20m", y: 0.88 },
];

export function inventoryLine() {
  return SPECIES.length + " species x " + SEASONS.length + " seasons = " +
    SPECIES.length * SEASONS.length + " variants · " + SPOTS.length + " spots · " +
    BAITS.length + " baits · " + ORDERS.length + " orders";
}
