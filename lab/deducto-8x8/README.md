# Deducto 8 × 8 puzzle test

A separate experiment. Nothing on the site loads these files, and no existing file was changed.

It asks: judged only from the clue sentences and the visible board, does a puzzle have exactly one answer that can be reached without guessing?

- `boards.cjs`: six test layouts, in the square format the saved-board loader produces
- `clues.cjs`: writes clue sentences, and reads them back using only the sentence and the board
- `deduce.cjs`: solves by named rules, never by guessing
- `audit.cjs`: independent check that tries every arrangement
- `generate.cjs`: places people and items, chooses clues, and applies the final gate
- `supply.cjs`: keeps trying placements until a puzzle passes, as the game would
- `sample.cjs`: prints one puzzle

It reuses the game's character placement, item library, room rule, truth check and solver.

```
node --test lab/deducto-8x8/check.test.cjs
node lab/deducto-8x8/generate.cjs plain 16 30     # clue mix, items, placements per board
node lab/deducto-8x8/supply.cjs plain 16 0 50     # clue mix, items, board number, puzzles
node lab/deducto-8x8/sample.cjs "Five rooms" 1
```

Clue mixes are listed in `VARIANTS` in `generate.cjs`. The boards are test layouts, not boards from the Map Library.
