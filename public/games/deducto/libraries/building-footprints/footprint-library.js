(function (root) {
  'use strict';

  function makeMask(width, height, includes) {
    return Array.from({ length: height }, (_, row) =>
      Array.from({ length: width }, (_, column) => includes(row, column) ? '1' : '0').join('')
    );
  }

  function rectangle(size) {
    return makeMask(size, size, () => true);
  }

  function createFootprints() {
    const footprints = {};
    [8, 12, 16, 20, 40].forEach(size => {
      const id = 'rectangle-' + size + 'x' + size;
      footprints[id] = {
        id,
        name: size + ' × ' + size + ' Rectangle',
        category: 'geometric',
        width: size,
        height: size,
        maskRows: rectangle(size),
        rotationAllowed: true,
        mirrorAllowed: true,
        minimumRoomCount: 1,
        tags: ['rectangular', 'standard']
      };
    });

    const size = 40;
    footprints['t-shaped'] = {
      id: 't-shaped',
      name: 'Uppercase T',
      category: 'letters',
      width: size,
      height: size,
      maskRows: makeMask(size, size, (r, c) => r < 12 || (c >= 14 && c < 26)),
      rotationAllowed: true,
      mirrorAllowed: true,
      minimumRoomCount: 4,
      tags: ['extra-hard', 'irregular', 'letter']
    };
    footprints['lowercase-t-shaped'] = {
      id: 'lowercase-t-shaped',
      name: 'Lowercase t',
      category: 'letters',
      width: size,
      height: size,
      maskRows: makeMask(size, size, (r, c) => (r < 8 && c >= 7 && c < 33) || (r >= 8 && c >= 15 && c < 25)),
      rotationAllowed: true,
      mirrorAllowed: true,
      minimumRoomCount: 4,
      tags: ['extra-hard', 'irregular', 'letter']
    };
    footprints['l-shaped'] = {
      id: 'l-shaped',
      name: 'L-Shaped Building',
      category: 'geometric',
      width: size,
      height: size,
      maskRows: makeMask(size, size, (r, c) => c < 12 || r >= 28),
      rotationAllowed: true,
      mirrorAllowed: true,
      minimumRoomCount: 3,
      tags: ['extra-hard', 'irregular']
    };
    footprints['cross-shaped'] = {
      id: 'cross-shaped',
      name: 'Cross-Shaped Building',
      category: 'geometric',
      width: size,
      height: size,
      maskRows: makeMask(size, size, (r, c) => (r >= 14 && r < 26) || (c >= 14 && c < 26)),
      rotationAllowed: true,
      mirrorAllowed: true,
      minimumRoomCount: 4,
      tags: ['extra-hard', 'irregular']
    };

    return Object.freeze(Object.fromEntries(Object.entries(footprints).map(([id, item]) => [id, Object.freeze({
      ...item,
      maskRows: Object.freeze(item.maskRows.slice()),
      tags: Object.freeze(item.tags.slice())
    })])));
  }

  const FOOTPRINTS = createFootprints();

  function getFootprint(id) {
    const footprint = FOOTPRINTS[id];
    if (!footprint) throw new Error('Unknown building footprint: ' + id);
    return footprint;
  }

  function listFootprints(filters = {}) {
    return Object.values(FOOTPRINTS)
      .filter(item => !filters.category || item.category === filters.category)
      .filter(item => !filters.width || item.width === filters.width)
      .map(({ maskRows, ...metadata }) => ({ ...metadata }));
  }

  function validateFootprint(footprint) {
    const errors = [];
    if (!footprint || typeof footprint !== 'object') return { ok: false, errors: ['Footprint definition is required.'] };
    if (!Number.isInteger(footprint.width) || !Number.isInteger(footprint.height) || footprint.width < 1 || footprint.height < 1) {
      errors.push('Footprint width and height must be positive integers.');
      return { ok: false, errors };
    }
    if (!Array.isArray(footprint.maskRows) || footprint.maskRows.length !== footprint.height) {
      errors.push('Footprint mask row count must match its declared height.');
      return { ok: false, errors };
    }
    footprint.maskRows.forEach((row, index) => {
      if (typeof row !== 'string' || row.length !== footprint.width || !/^[01]+$/.test(row)) {
        errors.push('Footprint mask row ' + index + ' must contain exactly ' + footprint.width + ' binary characters.');
      }
    });
    if (errors.length) return { ok: false, errors };

    const cells = new Set();
    footprint.maskRows.forEach((row, r) => [...row].forEach((value, c) => {
      if (value === '1') cells.add(r + ',' + c);
    }));
    if (!cells.size) errors.push('Footprint must contain at least one playable cell.');
    if (cells.size) {
      const first = cells.values().next().value;
      const queue = [first];
      const visited = new Set();
      while (queue.length) {
        const key = queue.pop();
        if (visited.has(key)) continue;
        visited.add(key);
        const [r, c] = key.split(',').map(Number);
        [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(([rr, cc]) => {
          const next = rr + ',' + cc;
          if (cells.has(next) && !visited.has(next)) queue.push(next);
        });
      }
      if (visited.size !== cells.size) errors.push('Building footprint must be one connected shape.');
    }
    return { ok: errors.length === 0, errors, playableCells: cells.size };
  }

  function transformMask(maskRows, rotation = 0, mirror = false) {
    if (![0, 90, 180, 270].includes(rotation)) throw new Error('Rotation must be 0, 90, 180 or 270 degrees.');
    let rows = maskRows.map(row => mirror ? [...row].reverse().join('') : row);
    const height = rows.length;
    const width = rows[0]?.length || 0;
    const turns = rotation / 90;
    for (let turn = 0; turn < turns; turn++) {
      const next = Array.from({ length: width }, (_, r) =>
        Array.from({ length: height }, (_, c) => rows[height - 1 - c][r]).join('')
      );
      rows = next;
    }
    return rows;
  }

  const api = Object.freeze({
    version: '1.0.0',
    getFootprint,
    listFootprints,
    validateFootprint,
    transformMask
  });

  root.DeductoFootprintLibrary = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
