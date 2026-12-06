# 🐸 Cluefrog

**Think smart. Leap far. Don't fall.**

![Cluefrog gameplay](docs/preview.png)

Cluefrog is a daily pixel-art riddle game. Everyone gets the same six riddles each day. Each riddle is one leap across a night-time pond, and the goal is to travel as far as possible.

- **Fewer clues, farther leap.** Every riddle has 60 seconds and five clues, from cryptic to obvious. Solving on clue 1 is worth 10m, then 8, 6, 4 and 2.
- **Keep guessing.** A wrong guess doesn't end anything. It takes 2m off that riddle's leap (never below 2m), and you guess again. Repeating a guess you already tried costs nothing.
- **Out of time = no leap.** If the clock runs out, the frog stays on its pad, momentum resets, and you move on. You always play all six riddles.
- **Momentum multiplies.** Each correct answer in a row adds +0.5x (1x → 3.5x). Six first-clue answers in a row with no wrong guesses gives the maximum of **135m**.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # rules, answer matching, daily rotation, share format
npm run build      # production build in dist/
```

No account, sign-in or server. Everything (today's run, stats, streaks, unlocks) is saved in the browser's local storage.

## How it's built

| Area | Where |
| --- | --- |
| Rules (distances, wrong-guess penalty, multiplier, 135m cap) | `src/game/constants.ts` |
| Run state machine (start → guess → leap → next riddle → over), refresh-safe timers | `src/game/run.ts` |
| Answer normalisation, synonyms and typo tolerance | `src/game/answer.ts` |
| Riddle library | `src/game/puzzles/library.ts`, `src/game/puzzles/month1.ts` |
| Deterministic daily selection and hand-curated days | `src/game/puzzles/daily.ts` |
| localStorage persistence, stats, streaks and achievements | `src/game/storage.ts` |
| Pond renderer (canvas, low-res, nearest-neighbour scaled) | `src/render/pond.ts` |
| Procedural pixel frog with squash & stretch poses | `src/render/frog.ts` |
| Journey replay and 1080×1920 scorecard | `src/render/journey.ts`, `src/render/scorecard.ts` |
| Chiptune sound effects (WebAudio, no audio files) | `src/audio/sfx.ts` |

Stack: React 19, TypeScript, Tailwind CSS 4 and Vite. The pond is drawn on a small canvas (about 120–180 px tall) and scaled up with `image-rendering: pixelated`, so nothing is anti-aliased.

### Daily puzzles

- Puzzle **#001 is 6 December 2026**. The number advances at local midnight, the way Wordle does.
- `DAILY_OVERRIDES` in `daily.ts` pins specific riddles to a specific day. Puzzle #001 uses the launch set: Screenshot, Autocorrect, QR Code, Read Receipt, CAPTCHA, Digital Footprint.
- Puzzles **#002 to #031** are hand-scheduled from `src/game/puzzles/month1.ts`: 180 riddles, 30 per tier, one tier-1 to tier-6 set per day.
- After that, each day takes one riddle per tier from the remaining library. Each tier has its own fixed shuffle, so every device gets the same riddles.
- **To add riddles**, append to `RIDDLES` in `library.ts`. Give each one a new id, a tier, five clues (most cryptic first), and optionally `accept` (synonyms) and `reject` (near-miss words the typo matcher must refuse). The tests check every riddle's accept and reject lists, that no two riddles share an answer, and that no clue contains its own answer.

### Answer matching

Answers are compared case-insensitively. Accents, punctuation and spacing are ignored ("wi-fi" = "WiFi"), as are leading fillers like "it's a…" and articles. Simple plurals are accepted. Small typos are forgiven only on longer words: none for 5 letters or fewer, 1 for 6–8 letters, 2 for 9 or more. A typo only counts when the first letter matches, so "watch" never passes for "match".

### Persistence and fairness

- Run state is saved to localStorage after every action, including every wrong guess. A correct answer is saved before the animation plays, so refreshing can't replay or undo a guess.
- The clock is stored as a start timestamp. Refreshing doesn't reset it, and if it ran out while the tab was closed, that riddle counts as no leap when you return.
- A finished daily run can't be restarted.
- If a daily run is left unfinished past midnight, it's closed out and recorded the next time the game opens.

### Practice mode

Practice mode is unlimited. It picks one random riddle per tier and never includes today's daily riddles. Practice runs never touch stats, streaks or achievements.

## Achievements and skins

| Achievement | Unlocks skin |
| --- | --- |
| First Splash: finish a daily run | Mossback |
| Golden Leap: solve on clue 1 | Gilded |
| Untouchable: solve all six with no wrong guesses | Moonlit |
| Maximum Momentum: leap at 3.5x | Ember |
| Centurion: 100m+ in a day | Glowfrog |
| Pond Legend: 135m | Pond Legend (crown) |
| Never Give Up: solve a riddle after 3+ wrong guesses | Stubborn |
| Seven Seas: 7-day streak | Old Salt |

Achievements are earned in daily runs only. Skins are cosmetic and never affect gameplay.

## Accessibility

- The game follows the OS reduced-motion setting, and Settings can override it. Reduced motion removes screen shake and flashes, cuts most particles and shortens animations.
- The game is fully keyboard-playable: Enter submits a guess, Esc closes dialogs. Timers and clues are announced to screen readers.
- Sound can be muted from the header, and the setting is saved.
