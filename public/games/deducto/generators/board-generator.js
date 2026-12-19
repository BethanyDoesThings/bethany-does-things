(function (root) {
  'use strict';

  function generate(boardConfig, dependencies = {}) {
    const configApi = dependencies.config || root.DeductoBoardConfig;
    const footprintApi = dependencies.footprints || root.DeductoFootprintLibrary;
    const validator = dependencies.validator || root.DeductoBoardValidator;
    if (!configApi || !footprintApi || !validator) throw new Error('Board generator dependencies are not loaded.');

    const configCheck = configApi.validateBoardConfig(boardConfig);
    if (!configCheck.ok) throw new Error('Invalid board configuration: ' + configCheck.errors.join(' '));

    const footprint = footprintApi.getFootprint(boardConfig.footprint.id);
    const footprintCheck = footprintApi.validateFootprint(footprint);
    if (!footprintCheck.ok) throw new Error('Invalid footprint: ' + footprintCheck.errors.join(' '));
    if (footprint.width !== boardConfig.dimensions.width || footprint.height !== boardConfig.dimensions.height) {
      throw new Error('Footprint ' + footprint.id + ' must match the selected ' + boardConfig.dimensions.width + 'x' + boardConfig.dimensions.height + ' board.');
    }
    if (boardConfig.footprint.rotation && !footprint.rotationAllowed) throw new Error('Footprint ' + footprint.id + ' cannot be rotated.');
    if (boardConfig.footprint.mirror && !footprint.mirrorAllowed) throw new Error('Footprint ' + footprint.id + ' cannot be mirrored.');

    const maskRows = footprintApi.transformMask(footprint.maskRows, boardConfig.footprint.rotation, boardConfig.footprint.mirror);
    const { width, height, totalCells } = boardConfig.dimensions;
    if (maskRows.length !== height || maskRows.some(row => row.length !== width)) {
      throw new Error('Transformed footprint dimensions do not match the board.');
    }

    const cells = [];
    let playableCellCount = 0;
    let externalEmptyCellCount = 0;
    for (let row = 0; row < height; row++) {
      for (let column = 0; column < width; column++) {
        const playable = maskRows[row][column] === '1';
        if (playable) playableCellCount++;
        else externalEmptyCellCount++;
        cells.push({
          id: 'r' + row + 'c' + column,
          row,
          column,
          x: column,
          y: row,
          footprintIncluded: playable,
          classification: playable ? 'open-floor' : 'external-empty',
          playable,
          blocked: false,
          reserved: false,
          roomId: null,
          floor: 0
        });
      }
    }

    const board = {
      schemaVersion: '1.0',
      generator: { name: 'board-generator', version: '1.0.0' },
      boardId: boardConfig.id,
      boardSize: boardConfig.boardSize || boardConfig.profile,
      difficulty: boardConfig.difficulty || 'standard',
      characterCount: boardConfig.characterCount ?? null,
      profile: boardConfig.boardSize || boardConfig.profile,
      width,
      height,
      rows: height,
      columns: width,
      totalCells,
      coordinateSystem: boardConfig.coordinateSystem,
      playableSquareMask: maskRows,
      footprint: {
        id: footprint.id,
        name: footprint.name,
        category: footprint.category,
        rotation: boardConfig.footprint.rotation,
        mirror: boardConfig.footprint.mirror,
        maskRows
      },
      playableCellCount,
      externalEmptyCellCount,
      cells
    };

    const validation = validator.validate(board);
    if (!validation.ok) throw new Error('Generated board failed validation: ' + validation.errors.join(' '));
    board.validation = { passed: true, errors: [], warnings: [] };
    board.summary = validation.summary;
    return board;
  }

  const api = Object.freeze({ version: '1.0.0', generate });
  root.DeductoBoardGenerator = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
