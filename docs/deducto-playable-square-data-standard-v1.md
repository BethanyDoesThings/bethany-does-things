# Deducto Playable Square Data Standard (PSDS) v1.0

**Status:** Foundational standards approved; editor prototype in development.  
**Initial test configuration:** MNS-001 Central Hall Mansion.  
**Implementation boundary:** Separate development tool; existing generators and production systems remain unchanged.

## Approved rules

1. Use Excel-style column letters and one-based row numbers (A01, B01 … Z01, AA01).
2. Every square on a board has identical dimensions. Rooms may have different shapes and sizes; squares may not be stretched.
3. Every artwork variation must carry a machine-readable alignment reference to the authoritative board coordinates.
4. Playable Square Data is authoritative. Artwork cannot change coordinates, room ownership or placement permissions.
5. Board dimensions remain fixed rectangular profiles: 8×8, 12×12, 16×16, 20×20 and 40×40 (Extra Hard).

## Data layers

- Board definition: identity, profile, dimensions, coordinate origin and uniform square geometry.
- Floor/space map: floor IDs, rooms, corridors, exterior areas and stable IDs.
- Playable square map: one record for every coordinate, including non-playable external cells and fixed structural cells.
- Artwork association: artwork identity and coordinate-alignment metadata, stored independently for each floor.
- Runtime state: current placements and occupancy remain separate from static configuration.

## Square record

Each square stores a stable ID, column/row coordinate, zero-based x/y position, space assignment, playable state, classification, fixed feature, placement permissions and an initially empty occupancy record.

Placement permissions are independent of occupancy. Six permission flags cover characters and the five existing object classifications: Occupying, Blocking, Walkable, Wall-mounted and Structural.

## Prototype behavior

The editor provides board profile selection, Ground/Upper floor switching, single-square and Shift-click multi-selection, room/corridor assignment, custom space creation, playable/non-playable and fixed-structure marking, permission editing, coordinate validation and JSON export.

The preloaded MNS-001 floor rectangles and corridors are editable starter geometry imported from the existing architectural lab. They are not an approved final construction blueprint. The editor does not connect to or modify the existing placement generator.

## Validation boundary

A passing editor validation confirms coordinate coverage, unique square IDs, valid space references and consistency between playable state and classification. It does not certify architectural connectivity, room-size requirements, artwork alignment, object-footprint fit or investigation solvability. Those require later validators.

## Files

- public/games/deducto/playable-square-editor.html
- public/games/deducto/schemas/playable-square-data.schema.json
- docs/deducto-playable-square-data-standard-v1.md


## Visual Board Alignment Mode

The editor can load a local PNG, JPEG, WebP or AVIF board image beneath the coordinate grid. The image layer can be positioned horizontally and vertically, resized in width and height, and adjusted for opacity. Each floor keeps its own artwork association. The overlay grid remains the fixed rectangular board; artwork is a visual layer and cannot create, remove or resize playable squares.

The exported artwork association records the source filename, floor and board IDs, board dimensions, normalized position and size percentages, opacity, and the authority rule. The image bytes are not embedded in the JSON export; retain the source image separately and keep its filename or asset reference stable.

Initial alignment is a manual calibration aid. It does not yet validate architectural features against room boundaries, detect perspective distortion, or certify that artwork and board coordinates match. Use top-down artwork with a clear board footprint; the alignment controls currently stretch the image into the calibration frame, so avoid non-uniform resizing where preserving proportions is important.


## Exterior geographic areas

The editor now supports Exterior as a third geographic-area type alongside Room and Corridor. Exterior squares remain ordinary coordinates in the fixed grid; their playability and placement permissions are still determined by their individual PSDS records. Exterior is not equivalent to an unassigned or void square.

## Architectural Feature Mapping extension

Permanent architectural landmarks are recorded separately under the top-level `architecturalFeatures` registry. They are not written into or substituted for the PSDS square record's `fixedFeature` field. The registry stores named feature footprints and references back to authoritative square IDs and coordinates.

See [Deducto Architectural Feature Mapping Standard (AFMS) v1.0](deducto-architectural-feature-mapping-standard-v1.md) for the feature record, selection workflow, area associations, validation and future spatial semantics for clue generation. This extension preserves the existing PSDS authority boundary: feature edits must not alter square ownership, playability, classification or placement permissions.
