# TIDELEDGER

Five hooks, one line, every release flips the current and reprices the
harbor: keep a fish for coins, or free it to write tide debt that
reverses the harbor current and swings the price of every fish, order
and upgrade on the dock. 96 species x 4 seasons = 384 variants.

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/rangga-jakti/tideledger/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/rangga-jakti/tideledger/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

An original browser fishing game on one 1280x480 canvas: 96 species
(12 families x 8 patterns) x 4 seasons = 384 seasonal variants,
36 named spots in 6 zones (Ferryman's Third Step to Sailor's Last Argument), 24 baits (6 bases x 4 cures), 60 harbor orders,
12 upgrades x 5 ranks, 40 ledger stamps, 18 weathers, 5 depth bands.
No libraries, no network, no external assets: hand-written JavaScript,
canvas art and a WebAudio synth.

## How to play

Serve the game and open it in desktop Chrome:

```
node serve.ts
```

Then open http://localhost:8080. `?seed=` picks the water.
`?shot=cover|shop|map|dayend` stages a deterministic screenshot scene
through the same world functions a player uses.

## Controls

| Input | Action |
| --- | --- |
| Hold and release SPACE | Cast into the gold power zone |
| SPACE when the bell rings | Set all biting hooks at once |
| Hold SPACE in the fight | Reel; release when tension runs red |
| Up / Down | Aim a depth band |
| Q / E or mouse wheel | Cycle bait |
| 1-5 then ENTER | Toggle keep or release per fish, write the ledger |
| S | Dockside shop, 12 upgrades x 5 ranks |
| M | Spot map, 36 spots in 6 zones |
| J | Species journal, 96 species and 40 stamps |
| H | Help |
| N | Mute or unmute the WebAudio synth |

## The tide ledger

One line carries five hooks at five depths: Surface, Shallows,
Midwater, Deep and Abyss Edge. A perfect hookset lands every biting
hook as a chain, and the fight is reading tension against fish surges:
snap past the red mark, or let the line go slack and lose the haul.

The fight punishes both bad hands. A shuddering line telegraphs a surge
run: reel through it and tension spikes toward a snap, rest too long and
the line goes slack until the haul shakes free. Headless playtest
(node playtest.js, real world functions): a skilled hand that reads
tension and surge warnings landed 2160 hauls with 9 escaped and 0
snapped; a greedy hand reeling to 82% through surges snapped 4 and lost
5 of 288; a timid hand resting at 30% lost 6 of 288 escaped. Chains of
3 or more hooks landed 1965 times.

On the dock each fish is a decision. Keeping pays coins, fills harbor
orders and feeds the journal. Releasing writes tide debt: the current
arrows in the water flip direction and harbor prices swing, so freeing
a cheap fish can make the next rare catch worth far more. Days run
06:00 to 18:00, seasons and weather change the bite, and the day-end
ledger shows exactly what the day was worth, beside a journal mini-grid
of every species found and tomorrow's harbor orders.

Sound is a hand-written WebAudio synth in game/src/audio.js, no audio
files and no network: cast whoosh, bite bell plip, reel clicks, splash
noise, surge snap crack, release wash, buy and stamp chimes, and the
ledger coin chime when a haul is written up. Press N to mute.

## Source layout

```
game/
  index.html        the page: one canvas, no network request
  src/
    data.js         species, spots, baits, orders, upgrades, stamps
    world.js        state, casting, gangline fight, tide ledger economy
    render.js       harbor scene, fish art, ledger panel, shop, map
    input.js        keyboard and mouse
    audio.js        WebAudio synth: cast whoosh, bite bell, reel clicks,
                    splash, snap crack, coin chime; N mutes
    shots.js        deterministic screenshot scenes
    main.js         bootstrap and game loop
playtest.js         headless playtest of the real world functions
main.ts             hand-in program: copies game/ and screenshots/,
                    writes dossier.json with vendor/makefun-game.ts
```

Original art, names and sounds. Built by Mirangga Jakti.
