# Board Builder

`/games/deducto/builder/` makes and edits boards for the Map Library. Add `?editMapId=<id>` to open a saved board.

It reads and writes the same saved-map format as `playable-square-editor.html`, so a board can be opened in either.

- `board-data.js`: the saved format, room changes, and plain-language checks. No page code, so it is tested in Node.
- `builder.js`, `builder.css`, `index.html`: the page

On screen the picture keeps its shape and the grid is a box on it. Saved maps hold a square grid and a picture stretched to fit it, so `toMap` and `fromMap` convert between the two.

The page has no furniture step. Furniture and blocked squares made in `playable-square-editor.html` are shown and kept when a board is saved here.

Tests: `node --test tests/deducto/builder.test.cjs`
