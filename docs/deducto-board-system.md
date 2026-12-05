# Deducto Board Configuration and Footprint System

**Implementation:** Phase 1 — Board Configuration Generator  
**Version:** 1.0.0  
**Branch:** homepage-development

## Files

- public/games/deducto/configuration/board-config.js — approved board profiles and shared coordinate configuration.
- public/games/deducto/libraries/building-footprints/footprint-library.js — reusable binary footprint masks and transformations.
- public/games/deducto/generators/board-generator.js — creates the normalized board cell array.
- public/games/deducto/validators/board-validator.js — validates dimensions, coordinates, mask agreement and cell classifications.
- public/games/deducto/board-configuration-lab.html — browser-based development preview.
- public/games/deducto/schemas/board-config.schema.json — JSON Schema for board configuration.
- tests/deducto/board-system.test.cjs — Node.js acceptance tests.

## Board profiles

| Profile | Dimensions | Cells |
|---|---:|---:|
| Easy | 6 × 6 | 36 |
| Standard | 8 × 8 | 64 |
| Intermediate | 12 × 12 | 144 |
| Advanced | 16 × 16 | 256 |
| Large | 20 × 20 | 400 |
| Extra Hard | 40 × 40 | 1,600 |

Board profile and difficulty are separate configuration dimensions. The Extra Hard profile is a 40 × 40 preset, not a rule that makes board size depend on difficulty.

## Initial footprint library

- Rectangular masks for all six board sizes.
- Uppercase T, lowercase t, L-shaped and cross-shaped masks for all six board sizes.
- Rotation in 90-degree increments and horizontal mirroring, where allowed.
- Irregular footprint IDs include their dimensions to prevent cross-size mismatches.

Mask convention: 1 is inside the building footprint and playable at board-generation time; 0 is outside the footprint and not playable. Room walls, furniture blockers and character reservations are assigned by later generators.

## Coordinate convention

- Origin: top-left.
- X increases left-to-right.
- Y increases top-to-bottom.
- Coordinates are zero-based.
- Every cell has a stable ID in the form r{row}c{column}.

## Browser preview

Open /games/deducto/board-configuration-lab.html on the homepage-development preview deployment. This lab is separate from the existing playable Deducto prototype and does not alter its current 8 × 8 room or placement logic.

## Automated tests

Run from the repository root:

    node tests/deducto/board-system.test.cjs

The tests cover all six board profiles and all 30 board-size/footprint combinations, plus rotations, mirroring, invalid configurations, disconnected masks and invalid board coordinates.

## Integration boundary

The new board generator is deliberately isolated in this phase. The existing room-generator.js, placement-engine.js, board-engine.js and gameplay pages are not replaced or modified. The next implementation phase will adapt the room generator to consume the normalized board output, preserving the existing gameplay rules and assets.
