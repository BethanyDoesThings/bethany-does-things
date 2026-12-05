(function (root) {
  'use strict';

  function validate(board) {
    const errors = [];
    if (!board || typeof board !== 'object') return { ok: false, errors: ['Generated board is required.'] };
    const width = board.width;
    const height = board.height;
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
      errors.push('Generated board dimensions are invalid.');
      return { ok: false, errors };
    }
    if (!Array.isArray(board.cells) || board.cells.length !== width * height) {
      errors.push('Board must contain exactly ' + (width * height) + ' cells.');
      return { ok: false, errors };
    }

    const seen = new Set();
    const maskRows = board.footprint && board.footprint.maskRows;
    if (!Array.isArray(maskRows) || maskRows.length !== height || maskRows.some(row => typeof row !== 'string' || row.length !== width || !/^[01]+$/.test(row))) {
      errors.push('Board footprint mask is missing or does not match board dimensions.');
    }
    if (!board.coordinateSystem || board.coordinateSystem.origin !== 'top-left' || board.coordinateSystem.indexing !== 'zero-based') {
      errors.push('Board does not use the shared top-left, zero-based coordinate system.');
    }
    let playableCells = 0;
    let externalEmptyCells = 0;
    board.cells.forEach(cell => {
      if (!Number.isInteger(cell.row) || !Number.isInteger(cell.column) || cell.row < 0 || cell.row >= height || cell.column < 0 || cell.column >= width) {
        errors.push('Cell has an invalid coordinate: ' + (cell.id || 'unknown') + '.');
        return;
      }
      const key = cell.row + ',' + cell.column;
      if (seen.has(key)) errors.push('Duplicate board coordinate: ' + key + '.');
      seen.add(key);
      if (cell.id !== 'r' + cell.row + 'c' + cell.column) errors.push('Cell ' + key + ' has an inconsistent identifier.');
      if (cell.x !== cell.column || cell.y !== cell.row) errors.push('Cell ' + key + ' has inconsistent x/y coordinates.');
      const maskPlayable = Array.isArray(maskRows) && maskRows[cell.row]?.[cell.column] === '1';
      if (cell.playable !== maskPlayable || cell.footprintIncluded !== maskPlayable) errors.push('Cell ' + key + ' does not match the footprint mask.');
      if (cell.playable) playableCells++;
      if (cell.classification === 'external-empty') externalEmptyCells++;
      if (cell.classification === 'external-empty' && cell.playable) errors.push('External cell ' + key + ' cannot be playable.');
      if (cell.classification === 'open-floor' && !cell.playable) errors.push('Interior cell ' + key + ' must be playable.');
      if (!['open-floor', 'external-empty'].includes(cell.classification)) errors.push('Cell ' + key + ' has an unsupported initial classification.');
    });

    if (seen.size !== width * height) errors.push('Board coordinate coverage is incomplete.');
    if (playableCells !== board.playableCellCount) errors.push('Playable cell count does not match the generated cells.');
    if (externalEmptyCells !== board.externalEmptyCellCount) errors.push('External empty cell count does not match the generated cells.');
    if (playableCells + externalEmptyCells !== width * height) errors.push('Every board coordinate must be either playable or external empty.');

    return {
      ok: errors.length === 0,
      errors,
      summary: { width, height, totalCells: width * height, playableCells, externalEmptyCells }
    };
  }

  const api = Object.freeze({ version: '1.0.0', validate });
  root.DeductoBoardValidator = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
