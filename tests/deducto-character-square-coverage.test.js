const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const context = { window: {} };
vm.runInNewContext(
  fs.readFileSync(
    path.join(__dirname, '../public/games/deducto/validators/character-square-coverage-validator.js'),
    'utf8'
  ),
  context
);
const validate = context.window.DeductoCharacterSquareValidator.validate;

function fixture() {
  const cells = [];
  for (let row = 0; row < 8; row++) {
    for (let column = 0; column < 8; column++) {
      cells.push({
        row, column, floor: 'GF',
        roomId: row < 2 ? 'culprit-victim-room' : 'room-' + row,
        blocked: false, characterAllowed: true
      });
    }
  }
  const people = ['culprit', 'victim', 'a', 'b', 'c', 'd'].map(id => ({ id }));
  const placements = [
    { personId: 'culprit', index: 0 },
    { personId: 'victim', index: 9 },
    { personId: 'a', index: 18 },
    { personId: 'b', index: 27 },
    { personId: 'c', index: 36 },
    { personId: 'd', index: 45 }
  ];
  return { cells, people, placements, culpritId: 'culprit', victimId: 'victim' };
}

test('reports uncovered character-eligible squares with board coordinates', () => {
  const result = validate(fixture());
  assert.equal(result.ok, false);
  assert.deepEqual(Array.from(result.uncoveredSquares, square => square.coordinate), ['G7', 'H7', 'G8', 'H8']);
});

test('non-occupiable objects account for the squares they cover', () => {
  const input = fixture();
  input.objects = [54, 55, 62, 63].map(index => ({
    id: 'blocking-' + index, occupiable: false, cells: [index]
  }));
  const result = validate(input);
  assert.equal(result.ok, true);
  assert.equal(result.uncoveredCount, 0);
});

test('occupiable furniture does not automatically eliminate a possible character square', () => {
  const input = fixture();
  input.objects = [{ id: 'chair', occupiable: true, cells: [54] }];
  const result = validate(input);
  assert.equal(result.ok, false);
  assert.ok(Array.from(result.uncoveredSquares).some(square => square.coordinate === 'G7'));
});

test('rejects character placements that share a row or column', () => {
  const input = fixture();
  input.placements[1] = { personId: 'victim', index: 8 };
  const result = validate(input);
  assert.equal(result.ok, false);
  assert.ok(Array.from(result.errors).some(error => error.includes('share a row or column')));
});
test('formats board coordinates beyond column Z using Excel-style columns', () => {
  const input = fixture();
  input.cells[63].column = 39;
  const result = validate(input);
  assert.ok(Array.from(result.uncoveredSquares).some(square => square.coordinate === 'AN8'));
});
