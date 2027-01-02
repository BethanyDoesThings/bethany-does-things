# Deducto game

A separate page at `/games/deducto/play/`.

Boards come from the Map Library: save an 8 × 8, 12 × 12, 16 × 16, 20 × 20, 40 × 20 or 40 × 40 board in the editor, then choose **Approve for game** on its library card. Approving first makes a test puzzle on every floor in use. Players can read approved boards and their artwork only. With no approved boards, the starter boards are used.

- `boards.js`: starter boards, and the reader for saved boards
- `puzzle.js`: writes clues as sentences, picks them, and approves a case only if it has one answer reachable without guessing
- `puzzle-worker.js`, `puzzle-client.js`: make puzzles in the background
  - on 40 × 40 boards the same item can appear in two rooms, and its clues then name the room
- `approve.js`: the approve button on Map Library cards
- `game.js`, `play.css`, `index.html`: the player's page
- `art/`: small copies of the existing artwork, so the page loads quickly

Reused from the existing game: placement engine, character placement, item library, character names, room rule, solver and answer check.

Tests: `node --test tests/deducto/play-8x8.test.cjs tests/deducto/play-library.test.cjs`
