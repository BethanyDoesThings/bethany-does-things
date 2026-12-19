'use strict';
const assert = require('node:assert/strict');
const config = require('../../public/games/deducto/configuration/board-config.js');
const footprints = require('../../public/games/deducto/libraries/building-footprints/footprint-library.js');
const validator = require('../../public/games/deducto/validators/board-validator.js');
const generator = require('../../public/games/deducto/generators/board-generator.js');

const sizes = [
  ['8x8', 8],
  ['12x12', 12],
  ['16x16', 16],
  ['20x20', 20],
  ['40x40', 40]
];
const difficulties = ['easy', 'standard', 'hard', 'extra-hard'];

// Every board size can be paired with every difficulty independently.
for (const [boardSize, size] of sizes) {
  for (const difficulty of difficulties) {
    const boardConfig = config.createBoardConfig({ boardSize, difficulty });
    const board = generator.generate(boardConfig);
    assert.equal(board.width, size);
    assert.equal(board.height, size);
    assert.equal(board.totalCells, size * size);
    assert.equal(board.playableCellCount, size * size);
    assert.equal(board.externalEmptyCellCount, 0);
    assert.equal(board.cells.length, size * size);
    assert.equal(boardConfig.difficulty, difficulty);
    assert.equal(boardConfig.characterCount, null);
    assert.equal(board.boardSize, boardSize);
    assert.equal(board.difficulty, difficulty);
    assert.equal(board.characterCount, null);
    assert.deepEqual(board.playableSquareMask, board.footprint.maskRows);
    assert.equal(validator.validate(board).ok, true);
  }
}

const footprintTypes = ['rectangle', 't-shaped', 'lowercase-t-shaped', 'l-shaped', 'cross-shaped'];
for (const [boardSize, size] of sizes) {
  for (const type of footprintTypes) {
    const footprintId = type === 'rectangle' ? `rectangle-${size}x${size}` : `${type}-${size}x${size}`;
    const board = generator.generate(config.createBoardConfig({ boardSize, difficulty: 'hard', footprintId }));
    assert.equal(board.width, size);
    assert.equal(board.height, size);
    assert.equal(board.cells.length, size * size);
    assert.ok(board.playableCellCount > 0);
    assert.equal(board.externalEmptyCellCount, size * size - board.playableCellCount);
    assert.ok(board.cells.filter(cell => cell.classification === 'external-empty').every(cell => !cell.playable));
    assert.equal(validator.validate(board).ok, true);
  }
}

const tBoard = generator.generate(config.createBoardConfig({ boardSize: '40x40', difficulty: 'extra-hard', footprintId: 't-shaped-40x40' }));
assert.equal(tBoard.cells.find(cell => cell.row === 0 && cell.column === 0).playable, true);
assert.equal(tBoard.cells.find(cell => cell.row === 39 && cell.column === 0).playable, false);
assert.equal(tBoard.cells.find(cell => cell.row === 39 && cell.column === 20).playable, true);

const lowerT = generator.generate(config.createBoardConfig({ boardSize: '40x40', footprintId: 'lowercase-t-shaped-40x40' }));
assert.equal(lowerT.cells.find(cell => cell.row === 0 && cell.column === 0).playable, false);
assert.equal(lowerT.cells.find(cell => cell.row === 0 && cell.column === 20).playable, true);
assert.equal(lowerT.cells.find(cell => cell.row === 39 && cell.column === 20).playable, true);

const rotated = generator.generate(config.createBoardConfig({ boardSize: '40x40', footprintId: 't-shaped-40x40', rotation: 90 }));
assert.equal(rotated.playableCellCount, tBoard.playableCellCount);
const mirrored = generator.generate(config.createBoardConfig({ boardSize: '40x40', footprintId: 't-shaped-40x40', mirror: true }));
assert.equal(mirrored.playableCellCount, tBoard.playableCellCount);

// Character count is an explicit investigation setting, not inferred from board dimensions.
const sparseLargeBoard = config.createBoardConfig({
  boardSize: '40x40',
  difficulty: 'hard',
  footprintId: 't-shaped-40x40',
  characterCount: 24
});
assert.equal(sparseLargeBoard.characterCount, 24);
const sparseLargeGenerated = generator.generate(sparseLargeBoard);
assert.equal(sparseLargeGenerated.characterCount, 24);
assert.equal(sparseLargeGenerated.difficulty, 'hard');
assert.equal(sparseLargeGenerated.dimensions, undefined);
assert.equal(sparseLargeGenerated.totalCells, 1600);
assert.equal(config.validateBoardConfig(sparseLargeBoard).ok, true);
assert.throws(() => config.createBoardConfig({ boardSize: '40x40', characterCount: 0 }), /Character count/);
assert.throws(() => config.createBoardConfig({ boardSize: '40x40', characterCount: 1601 }), /Character count/);

assert.throws(() => config.createBoardConfig({ boardSize: '40x40', width: 20, height: 20 }), /must match/);
assert.throws(() => config.createBoardConfig({ boardSize: 'unknown' }), /Unknown Deducto board size/);
assert.throws(() => config.createBoardConfig({ boardSize: '8x8', difficulty: 'unknown' }), /Unknown Deducto difficulty/);
assert.throws(() => config.createBoardConfig({ boardSize: '40x40', rotation: 45 }), /rotation/);
assert.throws(() => generator.generate(config.createBoardConfig({ boardSize: '20x20', footprintId: 't-shaped-40x40' })), /must match/);

// Legacy profile callers remain supported, but the obsolete 6x6 size is removed.
assert.equal(config.createBoardConfig({ profile: 'easy' }).dimensions.width, 8);
assert.equal(config.createBoardConfig({ profile: 'standard' }).dimensions.width, 8);
assert.equal(config.createBoardConfig({ profile: 'extra-hard' }).dimensions.width, 40);

const disconnected = { id: 'bad', width: 3, height: 1, maskRows: ['101'] };
assert.equal(footprints.validateFootprint(disconnected).ok, false);

const invalidBoard = generator.generate(config.createBoardConfig({ boardSize: '8x8' }));
invalidBoard.cells[1].column = invalidBoard.cells[0].column;
assert.equal(validator.validate(invalidBoard).ok, false);

console.log('Deducto board system: all tests passed.');
