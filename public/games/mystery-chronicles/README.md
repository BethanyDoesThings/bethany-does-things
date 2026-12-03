# Mystery Chronicles

A clean, independent development page for the next generation of Bethany Does Things mystery games.

## Development route

- Preview path: `/games/mystery-chronicles/`
- Branch: `mystery-chronicles-development`
- Existing `/games/mystery-grid/` remains untouched as the legacy reference and fallback.

## Current baseline

- Reuses the existing Bethany Does Things site navigation and logo.
- Has an independent operation-title generator.
- Has New Puzzle, Reset Puzzle, Clear Selections and Check Puzzle controls.
- Includes Easy, Standard, Hard and Extra Hard selection.
- Includes a temporary Test Winner button.
- Uses no MysteryGrid scripts, storage keys, case formats or legacy solver code.

## Important prototype boundary

The current 6 × 6 scene map is a temporary UI/control test surface, not a decision about the final game rules or board dimensions. The Check Puzzle control deliberately reports that validation is not implemented yet. The Test Winner button tests only the victory-state UI; it does not claim to solve or validate a case.

## Next implementation stages

1. Agree on the first mystery format and its player objective.
2. Define a generic scene, entity, clue and constraint data model.
3. Build a deterministic solver and validation fixtures.
4. Add procedural operation/case generation and clue generation.
5. Connect the player interface to real case state and solution checking.
6. Reintroduce selected legacy artwork and libraries only where useful, with explicit compatibility adapters rather than direct legacy dependencies.
