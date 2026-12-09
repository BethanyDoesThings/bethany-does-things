# Deducto — Object Footprint and Cell Interaction Contract

**Specification version:** 1.0.0  
**Status:** Design contract — ready for review; not yet wired into generators or gameplay  
**Branch:** `homepage-development`  
**Related baseline:** `docs/deducto-generation-architecture-specification-v1.0.md`, Section 5.2  
**Related renderer:** `docs/deducto-architectural-rendering-prototype.md`

---

## 1. Purpose

Define how every placed object describes:

1. Its logical grid footprint.
2. Its independent visual artwork bounds and rendering anchor.
3. Whether it blocks object placement.
4. Whether it blocks character placement.
5. Whether a character may occupy it.
6. Whether it is a non-blocking floor/surface overlay.

This contract preserves the approved separation between architectural classification, placement status, object placement, character placement, and visual rendering. The renderer must never infer gameplay behavior from image pixels or transparent image bounds.

This specification extends the approved Object Placement Generator output contract. It does not replace the Building Layout Generator contract or authorize changes to the generator pipeline by itself.

## 2. Governing rules

- The Building Layout output and shared integer grid are authoritative.
- The Object Placement Generator receives architectural data as read-only input.
- Every placed object has a stable unique `object_id`.
- Every object has an explicit logical footprint represented by a complete list of grid coordinates.
- A multi-cell object claims every coordinate in its logical footprint; an anchor coordinate alone is never sufficient.
- The artwork's visible bounds may be larger or smaller than its logical footprint.
- Object artwork, visual bounds, labels, shadows and decorative overhang never create or remove playable cells.
- Object placement and character placement are validated independently.
- The same object data must support the standard illustrated presentation and tactical/spy presentation.
- Grid lines may be hidden in the finished scene. Grid cell records and their classifications remain available to game logic.

## 3. Object interaction modes

Every placed object must declare one `interaction_mode`.

| Interaction mode | Example | Object placement on its cells | Character placement |
|---|---|---|---|
| `blocking` | Bookshelf, coffee table, end table, fireplace, blocking plant | Blocked | Blocked |
| `character_occupiable` | Sofa, armchair, bed, suitable chair | Blocked | Allowed for one character on the object |
| `walkable_overlay` | Rug, floor mat | Not blocked by the overlay | Remains ordinary playable floor |

These modes are mutually exclusive and define the intended behavior:

### 3.1 Blocking

A blocking object reserves every cell in its logical footprint against both further object placement and character placement. Examples include a bookshelf, coffee table, end table and fireplace.

### 3.2 Character-occupiable

A character-occupiable object reserves its footprint against further object placement but permits one character to occupy the object. Only one character may occupy a given furniture object, even if its footprint spans multiple cells. Examples include a sofa, armchair, bed and suitable chair.

The character's selected coordinate must be one of the object's occupied coordinates. The character still participates in the existing floor-level row and column exclusion rules and room-sharing rules.

### 3.3 Walkable overlay

A walkable overlay is a visual floor covering, not a blocking piece of furniture. A rug may visually cover multiple cells and may sit beneath other furniture, but it does not reserve those cells, block character placement or remove their playable status.

A walkable overlay therefore does not exclusively claim its visual footprint. Its visual coverage is recorded separately from cell occupancy. It may visually overlap a blocking or character-occupiable object without creating an object-placement conflict.

A rug is not character-occupiable furniture: characters occupy the underlying floor cell, not the rug object.

## 4. Canonical object placement record

Each placed object is represented by one record with the following fields.

### 4.1 Identity and library reference

- `object_id`: stable unique placement ID within the investigation/building placement output.
- `object_library_id`: reference to the reusable Object Library definition.
- `object_type`: object type from the library.
- `display_name`: internal/display metadata; not automatically rendered as an in-room label.
- `object_variant`: optional variant reference.
- `object_description`: optional description.

### 4.2 Location and logical footprint

- `floor_id`: floor containing the object.
- `room_id` or `corridor_id`: exactly one applicable location reference.
- `anchor_position`: zero-based board coordinate identifying the object's placement anchor.
- `occupied_coordinates`: complete set of zero-based board coordinates in the object's logical footprint. Coordinates must be unique and contiguous according to the approved footprint definition.
- `placement_orientation`: approved orientation value used for the placed object.
- `footprint_width` and `footprint_height`: dimensions of the oriented footprint's bounding rectangle.

The `occupied_coordinates` list is authoritative for cell claims. Width and height describe the footprint's bounding dimensions and must agree with the coordinate extent. A footprint may be irregular if its Object Library definition explicitly supports an irregular mask.

### 4.3 Gameplay interaction

- `interaction_mode`: `blocking`, `character_occupiable`, or `walkable_overlay`.
- `is_occupiable`: retained from the approved Section 5.2 contract. True only for `character_occupiable`.
- `blocks_placement`: retained from Section 5.2. True for `blocking` and `character_occupiable`; false for `walkable_overlay`.
- `blocks_character_placement`: retained from Section 5.2. True for `blocking`; false for `character_occupiable` and `walkable_overlay`.
- `object_category`: category reference from the Object Library.
- `properties`: optional library-defined object properties.

The three booleans are derived consistently from `interaction_mode`; they must not contradict it:

| `interaction_mode` | `is_occupiable` | `blocks_placement` | `blocks_character_placement` |
|---|---:|---:|---:|
| `blocking` | false | true | true |
| `character_occupiable` | true | true | false |
| `walkable_overlay` | false | false | false |

### 4.4 Visual presentation metadata

Visual fields are separate from the logical footprint:

- `artwork_asset_id`: reference to the independent transparent illustration asset.
- `render_anchor`: optional normalized anchor within the artwork canvas; defaults must be defined by the asset.
- `visual_bounds`: optional artwork bounds in board/render coordinates, used only for rendering and hit-target presentation.
- `render_layer`: optional ordering/layer metadata for floor overlays, furniture, fixtures and decoration.
- `visual_rotation`: optional presentation transform when distinct from logical placement orientation.

The artwork may extend beyond the logical footprint, for example because of a chair back, lamp shade, plant leaves or soft shadow. Such overhang must never claim additional cells. Conversely, transparent padding in an artwork file must never shrink the logical footprint.

No furniture-name label is displayed in normal room presentation. `display_name` remains available to internal tools, accessibility metadata and debug views.

## 5. Cell-level derivation

Each board cell retains its architectural classification and its pre-object placement status. Object placement then produces a derived interaction view for downstream validation and character placement.

The derived cell view must retain at least:

- `cell_id`
- `floor_id`
- `row`, `column`
- `architectural_classification`
- `base_placement_status`
- `blocking_object_ids`: zero or more blocking object references affecting this cell.
- `occupiable_object_ids`: zero or more character-occupiable object references affecting this cell.
- `overlay_object_ids`: zero or more non-blocking surface overlay references visually covering this cell.
- `object_placement_available`
- `character_placement_available`

Derivation rules:

1. A blocking object makes its complete footprint unavailable for both object placement and character placement.
2. A character-occupiable object makes its complete footprint unavailable for additional object placement, but permits one character to occupy that object.
3. A walkable overlay does not change either availability flag and does not claim exclusive cell ownership.
4. Architectural Reserved or Blocked status always takes precedence. An object may not turn an architecturally Reserved or Blocked cell into a playable cell.
5. Staircase cells remain Reserved under the approved architectural contract and cannot receive objects or characters.
6. External-empty cells remain outside the building footprint and cannot receive objects or characters.
7. Object footprints may not overlap one another when either object is blocking or character-occupiable. Walkable overlays may overlap other object footprints because they do not reserve cells.
8. If multiple overlays cover a cell, all applicable overlay IDs are retained.
9. If a non-overlay object's footprint conflicts with an architectural restriction or another exclusive object footprint, validation fails. The generator must not silently trim the footprint.

The base architectural cell record is never overwritten by object presentation metadata. Derived availability is computed from the base cell plus all validated object records.

## 6. Examples

### 6.1 Multi-cell bookshelf

A bookshelf with a 2 × 3 logical footprint has six entries in `occupied_coordinates`. All six cells become unavailable for object placement and character placement. The illustration may include a decorative top edge or shadow outside those six cells without changing the footprint.

### 6.2 Two-seat sofa

A sofa with a 3 × 2 logical footprint reserves all six cells against other object placement. Its interaction mode is `character_occupiable`. One character may be assigned to one of those six coordinates, and no second character may occupy the same sofa.

### 6.3 Rug beneath furniture

A rug may have a visual footprint spanning 4 × 3 cells. It is a `walkable_overlay`, so it does not reserve those twelve cells. A sofa and coffee table may be placed over the rug according to their own logical footprints. The floor cells remain available for character placement unless another object or architectural restriction changes their status.

### 6.4 Coffee table and fireplace

A coffee table and fireplace use `blocking`. Every cell in each object's logical footprint is unavailable for object and character placement.

## 7. Object Library definition requirements

Reusable Object Library definitions must provide, at minimum:

- `object_library_id`
- `object_type`
- `default_footprint_width`
- `default_footprint_height`
- optional irregular footprint mask
- `allowed_orientations`
- `default_interaction_mode`
- `artwork_asset_id`
- `render_anchor`
- optional visual bounds and render layer
- room suitability and placement restrictions

The Object Library defines defaults. A placed object record captures the resolved footprint, orientation and interaction mode for that specific investigation. Any allowed per-investigation override must be explicit and validated; it must not silently contradict mandatory library restrictions.

## 8. Validation requirements

Object Placement Validation must check:

1. Every object library reference resolves.
2. Every `object_id` is unique.
3. Each object belongs to exactly one valid floor and one room/corridor as applicable.
4. Anchor and occupied coordinates are valid zero-based board coordinates.
5. The occupied coordinate set exactly matches the resolved footprint and orientation.
6. The occupied coordinate set is complete, unique and inside the assigned room/corridor footprint.
7. No exclusive object footprint overlaps another exclusive object footprint.
8. Walkable overlays do not block cells and may overlap other object footprints.
9. No object footprint intersects an architectural Reserved/Blocked cell, external-empty cell or staircase cell.
10. Interaction mode and the three derived booleans agree.
11. Character-occupiable objects support no more than one character assignment per object.
12. Visual bounds and artwork metadata do not alter logical cell claims.
13. Required objects are placed; unplaced required objects fail validation.

Existing approved recovery remains in force: targeted correction up to three attempts, affected-section regeneration, then escalation if unresolved. Invalid object placement cannot advance to Character Placement.

## 9. Compatibility and implementation boundary

The existing `placement-engine.js` is version 0.1.0 and currently stores one object ID per cell in an `objectCells` map. Its current behavior supports a single occupiable character per furniture object, but it does not yet represent non-blocking overlays that can coexist with other objects on the same cells, nor does it derive both object-placement and character-placement availability from the complete interaction contract.

Integration therefore requires a deliberate, separately validated update to the placement data model and engine. In particular, cell-to-object indexing must support multiple overlay references alongside at most one exclusive object claim. Do not patch the existing engine by treating every visual object as an exclusive blocker; that would incorrectly make rugs non-playable and prevent furniture from being placed over them.

The renderer must consume validated object records and their artwork metadata. It must not infer occupancy from SVG bounds, image transparency, visible grid lines or labels.

This contract does not change:
- Building Layout Generator output or architectural cell classification.
- The approved room/corridor connectivity rules.
- Character row/column exclusion rules.
- The one-character-per-occupiable-furniture rule.
- Investigation generation or clue logic.
- The approved standard and tactical/spy presentation relationship.

## 10. Implementation sequence

1. Review and approve this data contract.
2. Define the Object Library schema using the contract fields.
3. Define the derived per-cell interaction view and validation tests.
4. Update Object Placement Generator output to emit the resolved records.
5. Update Object Placement Validation to verify footprints and interaction modes.
6. Update Character Placement input/validation to consume the derived cell interaction view.
7. Update the placement engine to support exclusive objects, occupiable furniture and non-blocking overlays.
8. Connect the architectural renderer to the validated object records and independent artwork assets.
9. Test multi-cell blockers, occupiable furniture, rugs beneath furniture, rotated footprints, room boundaries, reserved cells and reproducible generation.

No implementation step may bypass its validation gate.


## 11. Machine-readable schemas

The initial JSON Schema files for the structural records are:

- `public/games/deducto/schemas/object-placement.schema.json` — one resolved placed-object record, including its logical footprint, interaction mode, compatibility booleans and optional independent artwork metadata.
- `public/games/deducto/schemas/cell-interaction.schema.json` — one derived cell interaction view, retaining architectural classification and base placement status alongside object references and derived availability.

JSON Schema validates record shape and selected cross-field constraints. It cannot by itself prove that an occupied-coordinate list matches a particular Object Library mask, that coordinates are contiguous and inside a room, or that two separate records do not overlap. Those remain mandatory Object Placement Validation responsibilities and must be covered by semantic tests before integration.

