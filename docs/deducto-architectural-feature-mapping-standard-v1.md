# Deducto Architectural Feature Mapping Standard (AFMS) v1.0

**Status:** Approved implementation standard; editor implementation in development branch.  
**Applies to:** The Playable Square Editor and saved Deducto board maps.  
**Branch:** `homepage-development`

## 1. Purpose

AFMS provides a permanent, coordinate-based registry for architectural features visible in a floor-plan image. These features can later become structured sources for Deducto clue generation and independent solution validation.

Examples include fireplaces, staircases, entrances, exits, doorways, archways, columns, gardens, courtyards, fountains and named architectural landmarks.

## 2. Authority and separation

1. Playable Square Data (PSDS) remains authoritative for board dimensions, square coordinates, geographic-area ownership, playability, classification and placement permissions.
2. Architectural Feature data is stored separately from the per-square PSDS records.
3. Mapping, editing, moving or deleting an architectural feature must not silently change a square's room/area assignment, playability, classification, fixed-feature field or placement permissions.
4. The existing `fixedFeature` square field retains its existing meaning for fixed structural occupancy. It is not the AFMS registry.
5. Artwork remains a visual layer. The grid and its coordinates remain authoritative.
6. The complete AFMS registry is included in the saved map JSON under the top-level `architecturalFeatures` property. The existing Map Library persists the complete JSON; no new database or paid service is required.
7. A feature may carry `charactersCanStand` (boolean), edited as "Characters can stand here". `false` closes every footprint square to characters and to generated objects when a board is loaded. `true`, or no value, changes nothing: the square's PSDS permissions apply. The value is never inferred from a feature's name or type, and the PSDS records are not rewritten.

## 3. Geographic area types

A floor may contain three geographic-area types:

- **Room** — an enclosed or named interior room.
- **Corridor** — an interior circulation area.
- **Exterior** — a mapped outdoor area such as a garden, courtyard, terrace or grounds.

Exterior is a geographic-area classification, not a synonym for an unassigned or void square. Exterior squares remain part of the fixed board grid and may be marked occupiable or unoccupiable according to their PSDS permissions.

An architectural feature may be associated with one area, multiple areas, or the board generally. The editor derives the area association from the selected footprint unless the mapper explicitly chooses Board-wide / unassigned.

## 4. Feature footprint mapping

The editor must support:

- **Single-square mapping:** one selected coordinate identifies a point-like feature.
- **Multi-square mapping:** multiple selected coordinates define the feature's footprint.
- **Click-and-drag rectangle:** dragging across the grid selects a rectangular footprint.
- **Irregular footprint:** Shift-click adds or removes individual squares, allowing non-rectangular footprints.

Every footprint cell records the authoritative square ID, Excel-style coordinate, and zero-based x/y grid position. Feature footprints must remain within board bounds.

Selecting a feature from the floor's feature list highlights its complete footprint and loads its details for editing. Features can be updated or deleted independently from PSDS.

## 5. Feature record

Each feature record contains:

- `id`: stable floor-scoped feature ID;
- `type`: controlled feature category;
- `name`: mapper-provided display name;
- `footprint`: one or more square references;
- `areaAssociation`: derived or explicitly board-wide geographic association;
- `orientation`: optional cardinal or intercardinal direction;
- `notes`: optional human-authored context;
- `mappingMethod`: single-square, drag-rectangle or shift-click-multi;
- `createdAt` and `updatedAt`: timestamps.

Feature IDs use a stable floor prefix and sequential suffix, for example `AF-GF-001`. Editing an existing feature preserves its ID.

## 6. Controlled feature categories

The initial editor catalogue includes:

- Fireplace
- Staircase / Stairs
- Entrance
- Exit
- Doorway / Passage
- Archway
- Column / Pillar
- Garden / Outdoor zone
- Courtyard
- Fountain / Water feature
- Architectural landmark
- Other feature

The category list may be extended without changing the PSDS square record.

## 7. Spatial semantics for future clue use

The feature registry is intended to support structured spatial relationships. The clue generator and independent solver must eventually use the same shared definitions.

- **Adjacent / beside:** squares share an edge; diagonal contact does not count.
- **Adjacent to a multi-square feature:** the union of edge-neighbour squares around every footprint cell, excluding cells inside the feature's own footprint.
- **Distance between features:** minimum Manhattan distance between any pair of footprint cells.
- **Directional relationship:** calculated from the board coordinate system (columns increase west-to-east; rows increase north-to-south). Directional wording must be explicit and consistent.
- **Within an area:** determined from the feature's area association and the PSDS geographic-area IDs.

These are future shared spatial rules; mapping a feature does not by itself create or approve a clue. Free-text notes are descriptive metadata and must not be treated as verified spatial facts by the solver.

## 8. Validation

The editor validates the active floor's feature data for:

- unique feature IDs;
- non-empty feature names and footprints;
- in-bounds footprint coordinates;
- valid square IDs matching the authoritative grid coordinates;
- supported feature types and mapping methods;
- valid geographic-area references.

Feature validation is additive to existing PSDS validation. It must not weaken or replace coordinate coverage, square-ID, geographic-area reference or playability checks.

Overlapping feature footprints are permitted in this initial standard because two distinct architectural concepts may intentionally share a coordinate. The feature records remain independent.

## 9. Editor workflow

1. Load or define the floor-plan image and calibrate the grid as usual.
2. Complete or preserve the existing Playable Square mapping.
3. Switch to Architectural Feature Mapping mode.
4. Select one square, Shift-click individual squares, or drag a rectangular region.
5. Choose a feature category, provide a name, optionally set orientation and notes, then add the feature.
6. Select a feature from the floor list to inspect or edit its footprint.
7. Repeat for other floors.
8. Validate and export or save the complete map to the Map Library.

The existing Playable Square Editor functions remain available in Playable Square Mapping mode.

## 10. Implementation boundary and acceptance tests

AFMS does not currently connect architectural features to the clue generator or solver. That integration is a later task after the registry is stable.

Acceptance tests:

1. Map a single-square fireplace and confirm the coordinate and square ID are correct.
2. Map a multi-square staircase and confirm every footprint cell is retained.
3. Create a rectangular footprint by dragging.
4. Create an irregular footprint with Shift-click additions/removals.
5. Edit and delete a feature without changing its ID or unrelated PSDS records.
6. Map an Exterior geographic area and assign exterior squares.
7. Switch floors and confirm each floor retains its own feature registry.
8. Export and save a board, then verify the complete `architecturalFeatures` object is retained.
9. Confirm that adding, editing and deleting features does not alter the underlying PSDS square data.

**Current status:** The editor has a first implementation of the feature mode, per-floor feature registry, footprint selection, editing, deletion, highlighting and JSON export/save integration. Browser interaction, save/reopen persistence and the acceptance tests above still require verification.