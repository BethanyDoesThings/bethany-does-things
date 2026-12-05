'use strict';
const assert = require('node:assert/strict');
const config = require('../../public/games/deducto/configuration/board-config.js');
const footprints = require('../../public/games/deducto/libraries/building-footprints/footprint-library.js');
const validator = require('../../public/games/deducto/validators/board-validator.js');
const generator = require('../../public/games/deducto/generators/board-generator.js');

const profiles = [
  ['easy', 6],
  ['standard', 8],
  ['intermediate', 12],
  ['advanced', 16],
  ['large', 20],
  ['extra-hard', 40]
];

for (const [profile, size] of profiles) {
  const boardConfig = config.createBoardConfig({ profile });
  const board = generator.generate(boardConfig);
  assert.equal(board.width, size);
  assert.equal(board.height, size);
  assert.equal(board.totalCells, size * size);
  assert.equal(board.playableCellCount, size * size);
  assert.equal(board.externalEmptyCellCount, 0);
  assert.equal(board.cells.length, size * size);
  assert.equal(validator.validate(board).ok, true);
}

const footprintTypes = ['rectangle', 't-shaped', 'lowercase-t-shaped', 'l-shaped', 'cross-shaped'];
for (const [profile, size] of profiles) {
  for (const type of footprintTypes) {
    const footprintId = type === 'rectangle' ? `rectangle-${size}x${size}` : `${type}-${size}x${size}`;
    const board = generator.generate(config.createBoardConfig({ profile, footprintId }));
    assert.equal(board.width, size);
    assert.equal(board.height, size);
    assert.equal(board.cells.length, size * size);
    assert.ok(board.playableCellCount > 0);
    assert.equal(board.externalEmptyCellCount, size * size - board.playableCellCount);
    assert.ok(board.cells.filter(cell => cell.classification === 'external-empty').every(cell => !cell.playable));
    assert.equal(validator.validate(board).ok, true);
  }
}

const tBoard = generator.generate(config.createBoardConfig({ profile: 'extra-hard', footprintId: 't-shaped-40x40' }));
assert.equal(tBoard.cells.find(cell => cell.row === 0 && cell.column === 0).playable, true);
assert.equal(tBoard.cells.find(cell => cell.row === 39 && cell.column === 0).playable, false);
assert.equal(tBoard.cells.find(cell => cell.row === 39 && cell.column === 20).playable, true);

const lowerT = generator.generate(config.createBoardConfig({ profile: 'extra-hard', footprintId: 'lowercase-t-shaped-40x40' }));
assert.equal(lowerT.cells.find(cell => cell.row === 0 && cell.column === 0).playable, false);
assert.equal(lowerT.cells.find(cell => cell.row === 0 && cell.column === 20).playable, true);
assert.equal(lowerT.cells.find(cell => cell.row === 39 && cell.column === 20).playable, true);

const rotated = generator.generate(config.createBoardConfig({ profile: 'extra-hard', footprintId: 't-shaped-40x40', rotation: 90 }));
assert.equal(rotated.playableCellCount, tBoard.playableCellCount);
const mirrored = generator.generate(config.createBoardConfig({ profile: 'extra-hard', footprintId: 't-shaped-40x40', mirror: true }));
assert.equal(mirrored.playableCellCount, tBoard.playableCellCount);

assert.throws(() => config.createBoardConfig({ profile: 'extra-hard', width: 20, height: 20 }), /must match/);
assert.throws(() => config.createBoardConfig({ profile: 'unknown' }), /Unknown Deducto board profile/);
assert.throws(() => config.createBoardConfig({ profile: 'extra-hard', rotation: 45 }), /rotation/);
assert.throws(() => generator.generate(config.createBoardConfig({ profile: 'large', footprintId: 't-shaped-40x40' })), /must match/);

const disconnected = { id: 'bad', width: 3, height: 1, maskRows: ['101'] };
assert.equal(footprints.validateFootprint(disconnected).ok, false);

const invalidBoard = generator.generate(config.createBoardConfig({ profile: 'standard' }));
invalidBoard.cells[1].column = invalidBoard.cells[0].column;
assert.equal(validator.validate(invalidBoard).ok, false);

console.log('Deducto board system: all tests passed.');
