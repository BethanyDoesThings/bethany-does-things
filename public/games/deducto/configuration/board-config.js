(function (root) {
  'use strict';

  const COORDINATE_SYSTEM = Object.freeze({
    origin: 'top-left',
    xDirection: 'right',
    yDirection: 'down',
    indexing: 'zero-based'
  });

  const BOARD_PROFILES = Object.freeze({
    easy: Object.freeze({ id: 'easy', width: 6, height: 6, label: 'Easy' }),
    standard: Object.freeze({ id: 'standard', width: 8, height: 8, label: 'Standard' }),
    intermediate: Object.freeze({ id: 'intermediate', width: 12, height: 12, label: 'Intermediate' }),
    advanced: Object.freeze({ id: 'advanced', width: 16, height: 16, label: 'Advanced' }),
    large: Object.freeze({ id: 'large', width: 20, height: 20, label: 'Large' }),
    'extra-hard': Object.freeze({ id: 'extra-hard', width: 40, height: 40, label: 'Extra Hard' })
  });

  function createBoardConfig(options = {}) {
    const profileId = options.profile || 'standard';
    const profile = BOARD_PROFILES[profileId];
    if (!profile) throw new Error('Unknown Deducto board profile: ' + profileId);

    const width = options.width ?? profile.width;
    const height = options.height ?? profile.height;
    if (width !== profile.width || height !== profile.height) {
      throw new Error('Board dimensions must match the ' + profile.label + ' profile (' + profile.width + 'x' + profile.height + ').');
    }

    const footprintId = options.footprintId || 'rectangle-' + width + 'x' + height;
    const rotation = options.rotation ?? 0;
    const mirror = options.mirror ?? false;
    if (![0, 90, 180, 270].includes(rotation)) throw new Error('Footprint rotation must be 0, 90, 180 or 270 degrees.');
    if (typeof mirror !== 'boolean') throw new Error('Footprint mirror must be a boolean.');

    return Object.freeze({
      schemaVersion: '1.0',
      id: 'board-' + profileId,
      profile: profileId,
      dimensions: Object.freeze({ width, height, totalCells: width * height }),
      footprint: Object.freeze({ id: footprintId, rotation, mirror }),
      coordinateSystem: COORDINATE_SYSTEM,
      rules: Object.freeze({
        externalEmptyCellsPlayable: false,
        internalEmptyCellsAllowed: false,
        allowMultiCellObjects: true
      })
    });
  }

  function validateBoardConfig(config) {
    const errors = [];
    if (!config || typeof config !== 'object') return { ok: false, errors: ['Board configuration is required.'] };
    const profile = BOARD_PROFILES[config.profile];
    if (!profile) errors.push('Unknown board profile: ' + config.profile);
    if (!config.dimensions || !Number.isInteger(config.dimensions.width) || !Number.isInteger(config.dimensions.height)) {
      errors.push('Board width and height must be integers.');
    } else if (profile && (config.dimensions.width !== profile.width || config.dimensions.height !== profile.height)) {
      errors.push('Board dimensions do not match the selected board profile.');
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
    version: '1.0.0',
    coordinateSystem: COORDINATE_SYSTEM,
    profiles: BOARD_PROFILES,
    createBoardConfig,
    validateBoardConfig
  });

  root.DeductoBoardConfig = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
