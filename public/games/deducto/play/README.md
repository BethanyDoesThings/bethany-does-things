# Deducto 8 × 8 game

A separate page at `/games/deducto/play/`. It loads some existing files but changes none of them.

- `boards.js`: starter boards. Boards from the Map Library are not connected yet.
- `puzzle.js`: writes clues as sentences, picks them, and approves a case only if it has one answer reachable without guessing
- `puzzle-worker.js`, `puzzle-client.js`: make puzzles in the background
- `game.js`, `play.css`, `index.html`: the player's page
- `art/`: small copies of the existing artwork, so the page loads quickly

Reused from the existing game: placement engine, character placement, item library, character names, room rule, solver and answer check.

Test: `node --test tests/deducto/play-8x8.test.cjs`
