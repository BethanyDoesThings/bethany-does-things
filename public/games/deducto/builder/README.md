# Board Builder

`/games/deducto/builder/` makes and edits boards for the Map Library. Add `?editMapId=<id>` to open a saved board.

It reads and writes the same saved-map format as `playable-square-editor.html`, so a board can be opened in either.

- `board-data.js`: the saved format, room changes, and plain-language checks. No page code, so it is tested in Node.
- `builder.js`, `builder.css`, `index.html`: the page

On screen the picture keeps its shape and the grid is a box on it. Saved maps hold a square grid and a picture stretched to fit it, so `toMap` and `fromMap` convert between the two.

The page has no furniture step. Furniture and blocked squares made in `playable-square-editor.html` are shown and kept when a board is saved here.

Tests: `node --test tests/deducto/builder.test.cjs`

## Picture standard

`PICTURE` in `board-data.js` holds the standard, and the Picture step shows it as the "Picture guide". A picture should be a 3:2 landscape, best at 3000 × 2000 and at least 1536 × 1024 for boards under 40 × 40. The house fills a square in the middle, 92% of the picture's height. The game always draws even squares, so a grid that isn't square on the picture makes the picture look squashed. `pictureNotes` reports anything outside the standard. These notes never stop a board from being saved.
