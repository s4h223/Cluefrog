# 🐸 Cluefrog

**Think smart. Leap far. Don't fall.**

![Cluefrog gameplay](docs/preview.png)

Cluefrog is a daily pixel-art riddle game. Everyone gets the same six riddles each day. Each riddle is one leap across a night-time pond, and the goal is to travel as far as possible.

- **Clues cost distance.** Every riddle has 60 seconds and five clues, from cryptic to obvious. Answering on clue 1 is worth 10m, then 8, 6, 4 and 2.
- **Momentum multiplies.** Each correct answer in a row adds +0.5x (1x → 3.5x). Six first-clue answers in a row gives the maximum of **135m**.
- **Don't fall.** A wrong answer or an expired clock drops the frog in the water. You get one life buoy a day: it keeps your distance, resets momentum to 1x and scores 0 for that riddle. A second fall ends the run.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # rules, answer matching, daily rotation, share format
npm run build      # production build in dist/
```

No account and no backend are needed to play.

## How it's built

| Area | Where |
| --- | --- |
| Rules (distances, multiplier, 135m cap) | `src/game/constants.ts` |
| Run state machine (start → leap → summary → revive → over), refresh-safe timers | `src/game/run.ts` |
| Answer normalisation, synonyms and typo tolerance | `src/game/answer.ts` |
| Riddle library | `src/game/puzzles/library.ts` |
| Deterministic daily selection and hand-curated days | `src/game/puzzles/daily.ts` |
| localStorage persistence, stats, streaks and achievements | `src/game/storage.ts` |
| Pond renderer (canvas, low-res, nearest-neighbour scaled) | `src/render/pond.ts` |
| Procedural pixel frog with squash & stretch poses | `src/render/frog.ts` |
| Journey replay and 1080×1920 scorecard | `src/render/journey.ts`, `src/render/scorecard.ts` |
| Chiptune sound effects (WebAudio, no audio files) | `src/audio/sfx.ts` |
| Optional leaderboard server | `server/leaderboard.mjs` |

Stack: React 19, TypeScript, Tailwind CSS 4 and Vite. The pond is drawn on a small canvas (about 120–180 px tall) and scaled up with `image-rendering: pixelated`, so nothing is anti-aliased.

### Daily puzzles

- Puzzle **#001 is 6 December 2026**. The number advances at local midnight, the way Wordle does.
- `DAILY_OVERRIDES` in `daily.ts` pins specific riddles to a specific day. Puzzle #001 uses the launch set: Screenshot, Autocorrect, QR Code, Read Receipt, CAPTCHA, Digital Footprint.
- Every other day takes one riddle from each difficulty tier (1–6). Each tier has its own fixed shuffle, so every device gets the same riddles.
- **To add riddles**, append to `RIDDLES` in `library.ts`. Give each one a new id, a tier, five clues, an explanation, and optionally `accept` (synonyms) and `reject` (near-miss words the typo matcher must refuse). The tests check every riddle's accept and reject lists.

### Answer matching

Answers are compared case-insensitively. Accents, punctuation and spacing are ignored ("wi-fi" = "WiFi"), as are leading fillers like "it's a…" and articles. Simple plurals are accepted. Small typos are forgiven only on longer words: none for 5 letters or fewer, 1 for 6–8 letters, 2 for 9 or more. A typo only counts when the first letter matches, so "watch" never passes for "match".

### Persistence and fairness

- Run state is saved to localStorage after every action. When you lock in an answer, the result is saved before the animation plays, so refreshing can't replay or undo a guess.
- The clock is stored as a start timestamp. Refreshing doesn't reset it, and if it ran out while the tab was closed, it counts as a timeout when you return.
- A finished daily run can't be restarted.
- If a daily run is left unfinished past midnight, it's closed out and recorded the next time the game opens.

### Practice mode

Practice mode is unlimited. It picks one random riddle per tier and never includes today's daily riddles. Practice runs never touch stats, streaks, achievements or leaderboards.

## Leaderboards: what's real

Cluefrog never shows made-up players or scores.

- **Without a server** (the default), the Daily and Weekly tabs are clearly labelled *offline* and show only your own results on this device.
- The **Friends** tab works without a server: paste a friend's share text and their result is saved locally next to yours.
- **With a server**, global daily and weekly (ISO-week cumulative) boards go live:

```bash
node server/leaderboard.mjs                     # :8787, stores JSON in server/data/
VITE_CLUEFROG_API=http://localhost:8787 npm run build
```

The server has no dependencies. It keeps only the first score per player per puzzle and rejects distances the rules can't produce. It has **no authentication**, so treat it as a friendly-competition reference, not anti-cheat.

## Achievements and skins

| Achievement | Unlocks skin |
| --- | --- |
| First Splash: finish a daily run | Mossback |
| Golden Leap: solve on clue 1 | Gilded |
| Untouchable: six rounds, no falls | Moonlit |
| Maximum Momentum: leap at 3.5x | Ember |
| Centurion: 100m+ in a day | Glowfrog |
| Pond Legend: 135m | Pond Legend (crown) |
| Comeback Kid: finish after reviving | Lifeguard |
| Seven Seas: 7-day streak | Old Salt |

Achievements are earned in daily runs only. Skins are cosmetic and never affect gameplay.

## Accessibility

- The game follows the OS reduced-motion setting, and Settings can override it. Reduced motion removes screen shake and flashes, cuts most particles and shortens animations.
- The game is fully keyboard-playable: Enter leaps, Esc closes dialogs. Timers and clues are announced to screen readers.
- Sound can be muted from the header, and the setting is saved.
