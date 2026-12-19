(function (root) {
  'use strict';

  const COORDINATE_SYSTEM = Object.freeze({
    origin: 'top-left',
    xDirection: 'right',
    yDirection: 'down',
    indexing: 'zero-based'
  });

  // Board dimensions are independent of investigation difficulty.
  const BOARD_SIZES = Object.freeze({
    '8x8': Object.freeze({ id: '8x8', width: 8, height: 8, label: '8 × 8' }),
    '12x12': Object.freeze({ id: '12x12', width: 12, height: 12, label: '12 × 12' }),
    '16x16': Object.freeze({ id: '16x16', width: 16, height: 16, label: '16 × 16' }),
    '20x20': Object.freeze({ id: '20x20', width: 20, height: 20, label: '20 × 20' }),
    '40x40': Object.freeze({ id: '40x40', width: 40, height: 40, label: '40 × 40' })
  });

  const DIFFICULTY_PROFILES = Object.freeze({
    easy: Object.freeze({ id: 'easy', label: 'Easy' }),
    standard: Object.freeze({ id: 'standard', label: 'Standard' }),
    hard: Object.freeze({ id: 'hard', label: 'Hard' }),
    'extra-hard': Object.freeze({ id: 'extra-hard', label: 'Extra Hard' })
  });

  // Compatibility for older callers. New code should use boardSize and difficulty separately.
  const LEGACY_PROFILE_TO_SIZE = Object.freeze({
    easy: '8x8',
    standard: '12x12',
    intermediate: '12x12',
    advanced: '16x16',
    large: '20x20',
    'extra-hard': '40x40'
  });

  function createBoardConfig(options = {}) {
    const legacyProfile = options.profile || null;
    const boardSizeId = options.boardSize || (legacyProfile && LEGACY_PROFILE_TO_SIZE[legacyProfile]) || '8x8';
    const boardSize = BOARD_SIZES[boardSizeId];
    if (!boardSize) throw new Error('Unknown Deducto board size: ' + boardSizeId);

    const difficultyId = options.difficulty || (legacyProfile && DIFFICULTY_PROFILES[legacyProfile] ? legacyProfile : 'standard');
    const difficulty = DIFFICULTY_PROFILES[difficultyId];
    if (!difficulty) throw new Error('Unknown Deducto difficulty: ' + difficultyId);

    const width = options.width ?? boardSize.width;
    const height = options.height ?? boardSize.height;
    if (width !== boardSize.width || height !== boardSize.height) {
      throw new Error('Board dimensions must match the selected board size (' + boardSize.width + 'x' + boardSize.height + ').');
    }

    const characterCount = options.characterCount ?? null;
    if (characterCount !== null && (!Number.isInteger(characterCount) || characterCount < 1 || characterCount > width * height)) {
      throw new Error('Character count must be a positive integer no greater than the total board cell count.');
    }

    const footprintId = options.footprintId || 'rectangle-' + width + 'x' + height;
    const rotation = options.rotation ?? 0;
    const mirror = options.mirror ?? false;
    if (![0, 90, 180, 270].includes(rotation)) throw new Error('Footprint rotation must be 0, 90, 180 or 270 degrees.');
    if (typeof mirror !== 'boolean') throw new Error('Footprint mirror must be a boolean.');

    return Object.freeze({
      schemaVersion: '1.1',
      id: 'board-' + boardSizeId,
      boardSize: boardSizeId,
      difficulty: difficultyId,
      // Kept temporarily for callers that still read config.profile.
      profile: boardSizeId,
      dimensions: Object.freeze({ width, height, totalCells: width * height }),
      characterCount,
      playableSquareMask: null,
      footprint: Object.freeze({ id: footprintId, rotation, mirror }),
      coordinateSystem: COORDINATE_SYSTEM,
      rules: Object.freeze({
        externalEmptyCellsPlayable: false,
        internalEmptyCellsAllowed: false,
        allowMultiCellObjects: true,
        characterCountIndependentOfBoardDimensions: true,
        charactersMayShareNeitherRowsNorColumns: true,
        everyRowAndColumnMustContainACharacter: false
      })
    });
  }

  function validateBoardConfig(config) {
    const errors = [];
    if (!config || typeof config !== 'object') return { ok: false, errors: ['Board configuration is required.'] };
    const boardSize = BOARD_SIZES[config.boardSize || config.profile];
    if (!boardSize) errors.push('Unknown board size: ' + (config.boardSize || config.profile));
    const difficulty = DIFFICULTY_PROFILES[config.difficulty || 'standard'];
    if (!difficulty) errors.push('Unknown investigation difficulty: ' + config.difficulty);
    if (!config.dimensions || !Number.isInteger(config.dimensions.width) || !Number.isInteger(config.dimensions.height)) {
      errors.push('Board width and height must be integers.');
    } else if (boardSize && (config.dimensions.width !== boardSize.width || config.dimensions.height !== boardSize.height)) {
      errors.push('Board dimensions do not match the selected board size.');
    }
    if (config.characterCount !== null && config.characterCount !== undefined &&
        (!Number.isInteger(config.characterCount) || config.characterCount < 1 || !config.dimensions ||
         config.characterCount > config.dimensions.width * config.dimensions.height)) {
      errors.push('Character count is invalid for the selected board dimensions.');
    }
    if (config.playableSquareMask !== null && config.playableSquareMask !== undefined && !Array.isArray(config.playableSquareMask)) {
      errors.push('Playable-square mask must be an array of row strings or null.');
    }
    if (!config.footprint || typeof config.footprint.id !== 'string' || !config.footprint.id) errors.push('A footprint ID is required.');
    if (config.footprint && ![0, 90, 180, 270].includes(config.footprint.rotation)) errors.push('Footprint rotation is invalid.');
    if (config.footprint && typeof config.footprint.mirror !== 'boolean') errors.push('Footprint mirror setting must be boolean.');
    if (!config.coordinateSystem || config.coordinateSystem.origin !== 'top-left' || config.coordinateSystem.indexing !== 'zero-based') {
      errors.push('The shared top-left, zero-based coordinate system is required.');
    }
    return { ok: errors.length === 0, errors };
  }

  const api = Object.freeze({
    version: '1.1.0',
    coordinateSystem: COORDINATE_SYSTEM,
    boardSizes: BOARD_SIZES,
    difficultyProfiles: DIFFICULTY_PROFILES,
    profiles: BOARD_SIZES,
    createBoardConfig,
    validateBoardConfig
  });

  root.DeductoBoardConfig = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
