# Deducto — Object Library Specification

**Specification version:** 0.1.38  
**Status:** Draft for user review — 12-category taxonomy, initial footprint standard, per-object location eligibility, visual-only variants, seven-definition migration pilot, all seven pilot footprints, pilot room eligibility, pilot location-type restrictions and context-dependent duplicate/quantity policy approved; Armchair and Sofa placement, provisional orientation and context-dependent quantity rules, plus Single Bed and Double Bed wall-placement preference and provisional four-direction orientation approved for testing; Single Bed context-dependent quantity approved; Double Bed context-dependent quantity and Bookshelf wall-placement preference, provisional four-direction orientation and context-dependent quantity approved for testing; Coffee Table placement, orientation and context-dependent quantity, plus Rug furniture-overlap behavior, provisional four-direction orientation and context-dependent quantity approved for testing; common cardinal-orientation semantics approved; context-dependent quantity policy and six contextual factors approved; artwork review and migration validation pending  
**Branch:** `homepage-development`  
**Related contract:** `docs/deducto-object-footprint-and-cell-interaction-contract.md`  
**Related schema:** `public/games/deducto/schemas/object-library-definition.schema.json`

## 1. Purpose

The Object Library is the authoritative catalogue of reusable, placeable objects available to Deducto investigations. It provides a single validated definition for each object type so that Object Placement, Character Placement, investigation generation, rendering, and debugging tools use the same object identity and rules.

The library defines reusable defaults. When an object is placed in a particular investigation, the Object Placement Generator resolves those defaults into the placed-object record defined by the Object Footprint and Cell Interaction Contract.

The library must not decide building geometry, room dimensions, architectural cell classifications, or character row/column rules. Those remain owned by their existing systems.

## 2. Scope and separation

### 2.1 Included: placeable scene objects

The Object Library covers floor-level objects and props that may be placed within eligible rooms, corridors, or outdoor areas. Examples include:
- Furniture: sofas, armchairs, beds, chairs, tables, desks, bookshelves, wardrobes.
- Fixtures and appliances: kitchen appliances, bathroom fixtures, laundry equipment.
- Household objects: lamps, baskets, books, televisions, clocks and similar props.
- Decorative objects: plants, vases, ornaments and rugs.
- Outdoor objects: benches, fountains, trees, planters and garden objects.
- Investigation objects: evidence, clues, hidden objects and mystery props.
- Spy objects: cameras, listening devices and other investigation equipment.

An object may belong to one primary category and have multiple descriptive tags.

### 2.2 Excluded: architectural components

Doors, windows, walls, archways, structural pillars, banister rails and staircases are architectural components, not ordinary floor props. Their geometry, openings, connections, reserved cells and cross-floor relationships must remain under the Building Layout / architectural systems.

The existing icon catalogue includes several such entries. They must be audited and mapped to their authoritative architectural definitions; they must not be copied into the placeable-object records merely because an illustration exists.

### 2.4 Wall-mounted decorations are a separate system

Paintings, mirrors and comparable decorative pieces intended to attach to a wall are **not floor-level Object Library entries**. They belong to a separate Wall Decoration Library / wall-mounted decoration system.

This separation is based on placement domain and interaction, not merely visual category:

- Wall-mounted decorations attach to an eligible wall surface and are positioned using wall/architectural references.
- They do not occupy, reserve, block or make playable any floor-grid cells.
- They must not interfere with the playable-grid overlay, character placement or floor-level object footprints.
- Their artwork metadata must describe wall attachment, scale, anchor/alignment and rendering order independently of floor-object footprint metadata.
- A wall-mounted decoration is not an architectural component: it does not create, remove or alter a wall, doorway, window, opening, structural element or building connection. Those remain owned by the architectural systems.
- Freestanding lamps, plants, busts, clocks and similar items remain floor-level objects when their placement is on the floor or on a floor-level object's surface. A visually similar item may require a separate definition if its placement domain or interaction differs.

The initial wall-decoration scope includes paintings and mirrors. Additional wall-mounted decorative types may be added after their placement and rendering rules are defined. They must not be migrated into the floor-level Object Library solely because a legacy icon catalogue groups them with other decorative objects.

### 2.3 Presentation and gameplay are separate

The Object Library stores logical and visual definitions independently:
- Logical footprint and interaction mode govern placement and gameplay.
- Artwork metadata governs the appearance and alignment of the illustration.
- Artwork pixels, transparency, visual bounds and shadows never determine cell ownership or availability.

The approved room-rendering benchmark and the slightly elevated cartoon furniture illustration direction remain the visual standards. Every object artwork asset must be reviewed for viewpoint and consistency before being marked production-ready.

## 3. Object identity and catalogue organization

Each definition must have:
- A permanent, unique `object_library_id` (lowercase kebab-case recommended).
- A human-readable `display_name`.
- Exactly one `primary_category`.
- Zero or more `tags`.
- A `definition_version` for controlled changes.
- A `lifecycle_status`.

Proposed lifecycle values:
- `draft`: being defined or reviewed.
- `approved`: permitted for generator use.
- `archived`: retained for compatibility/history but unavailable for new placements.

An object must not become available to random or handcrafted investigation generation until its definition is approved. Existing catalogue IDs should be preserved where practical to avoid unnecessary reference breakage; any rename or merge must be handled as an explicit migration.

## 4. Approved primary categories

The user approved the following **12 primary categories** on December 9, 2026. These replace the previous nine-category taxonomy; they are primary categories, not subcategories.

| Category ID | Display name | Typical contents |
|---|---|---|
| `seating` | Seating | Armchairs, sofas, chairs, benches and stools |
| `beds_and_sleeping` | Beds and Sleeping | Single beds, double beds, other beds and sleep-related furnishings |
| `tables_and_surfaces` | Tables and Surfaces | Coffee tables, dining tables, desks and other freestanding surfaces |
| `storage_and_shelving` | Storage and Shelving | Bookshelves, cupboards, wardrobes, cabinets and shelving |
| `kitchen_and_dining` | Kitchen and Dining | Placeable kitchen and dining equipment, utensils and dining props |
| `bathroom_and_laundry` | Bathroom and Laundry | Placeable bathroom accessories and laundry equipment |
| `decorative_objects` | Decorative Objects | Rugs, plants, vases, ornaments and decorative props |
| `lighting` | Lighting | Placeable lamps and lighting objects |
| `appliances` | Appliances | Placeable household appliances not better classified as kitchen/dining or bathroom/laundry equipment |
| `architectural_features` | Architectural Features | Future non-structural, placeable architectural details only; this category does not own building geometry or structural components |
| `outdoor_objects` | Outdoor Objects | Garden furniture, planters, fountains and other eligible outdoor props |
| `mystery_and_evidence_objects` | Mystery and Evidence Objects | Evidence, clues, hidden objects, mystery props and investigation/spy equipment |

Each definition has exactly one primary category and may also use descriptive tags. Category assignment must follow the object's primary purpose; tags may describe secondary uses.

**Architectural boundary:** The Architectural Features category does not authorize ordinary Object Library definitions for walls, doors, windows, staircases, structural pillars, banister rails or other building components. Those remain owned by the Building Layout / architectural systems. A future non-structural decorative or functional feature may use this category only if it is explicitly defined as a placeable object and passes the relevant placement contract.

Existing icon-library categories do not map one-to-one. Preserve existing IDs and artwork paths, then migrate entries deliberately into the new taxonomy. Do not delete or replace artwork merely to make the catalogue consistent. The former `furniture`, `household`, `decorative`, `outdoor_and_garden`, `evidence_and_mystery`, `spy_and_investigation` and `storage` groupings must be mapped into the new primary categories; they are no longer valid primary-category values.

## 5. Definition record

Each placeable object definition should contain the following groups.

### 5.1 Identity

- `object_library_id`: permanent unique ID.
- `display_name`: human-readable name.
- `description`: optional concise explanation.
- `primary_category`: one approved category.
- `tags`: optional searchable descriptors.
- `definition_version`: version of this definition.
- `lifecycle_status`: draft, approved or archived.

### 5.2 Placement eligibility

- `allowed_location_types`: explicit allowlist of eligible location classes: `room`, `corridor`, and/or `outdoor_area`.
- `room_type_eligibility`: explicit `allowlist` or `all_room_types` rule for room placements.
- `excluded_room_types`: optional exclusions.
- `placement_domain`: floor-level object or a future explicitly defined special placement domain.
- `required_clearance`: optional additional clearance cells around the logical footprint, if the object requires them.
- `placement_group`: optional grouping used for compatibility rules (for example, a multi-part fixture set).

**Approved rule:** Corridors and outdoor areas are not automatically eligible for every object. Each object definition must explicitly list every permitted location type. An object may be placed in a corridor or outdoor area only when that location type is included in its own `allowed_location_types` value. Room suitability must also be explicit; the generator must not infer suitability solely from the object's name or category.

For example, a hallway table may explicitly allow `corridor`; a garden bench may explicitly allow `outdoor_area`; a bedroom wardrobe may be restricted to `room` and appropriate room types. The generator must reject placement in any location type not listed for that object.

**Approved seven-object pilot eligibility:** The user approved the pilot matrix on December 9, 2026. All seven pilot objects are restricted to `room`; none may be placed in `corridor` or `outdoor_area`. Room-type eligibility is also explicit:

| Pilot object | Allowed location types | Room-type eligibility |
|---|---|---|
| Armchair | `room` | `allowlist`: `living-room`, `sitting-room`, `drawing-room`, `family-room` |
| Sofa | `room` | `allowlist`: `living-room`, `sitting-room`, `drawing-room`, `family-room` |
| Single Bed | `room` | `allowlist`: `bedroom` |
| Double Bed | `room` | `allowlist`: `bedroom` |
| Bookshelf | `room` | `allowlist`: `library`, `study` |
| Coffee Table | `room` | `allowlist`: `living-room`, `sitting-room`, `drawing-room`, `family-room` |
| Rug | `room` | `all_room_types` |

These are eligibility permissions, not mandatory furnishing requirements. Eligibility does not require an object to appear in every permitted room. Rug remains a `walkable_overlay`: its footprint is visual coverage only and does not reserve cells or prevent furniture placement.

The approved pilot room-type identifiers are defined in the **Deducto Room Type Catalogue** at `docs/deducto-room-type-catalogue.md`. Room instance identity (`room_id`), standardized room purpose (`room_type_id`) and player-facing `display_name` are separate fields. The existing `room-generator.js` list is a prototype and is not authoritative.

Room-type eligibility is represented by an explicit object:
- `mode: "allowlist"` requires one or more `room_type_ids`.
- `mode: "all_room_types"` has no `room_type_ids` and permits placement in any room type registered in the Room Type Catalogue.
- This rule applies only when `allowed_location_types` includes `room`; it does not grant corridor or outdoor-area eligibility.

The seven approved pilot identifiers are `living-room`, `sitting-room`, `drawing-room`, `family-room`, `bedroom`, `library` and `study`.


### 5.3 Logical footprint

The user approved **rectangular footprints as the initial Object Library standard** on December 9, 2026.

- `footprint.shape`: `rectangle` only for the initial implementation.
- `footprint.width` and `footprint.height`: positive integer dimensions.
- `footprint.anchor`: local anchor coordinate used to map the definition to board coordinates.
- `footprint.allowed_orientations`: explicit allowed rotations/orientations.

For a rectangle, every cell in its width-by-height extent is part of the logical footprint. The resolved placed-object record must emit every absolute occupied coordinate; the anchor alone is never sufficient.

Irregular/masked footprints are deferred. They must not be used by the initial library or accepted by its initial schema. They may be proposed later when a concrete object requires them, with explicit transform rules and tests before approval.

The logical footprint is authoritative. Artwork bounds, transparency, shadows and overhang never alter the footprint or cell availability.


### 5.3.1 Cardinal orientation semantics

**Approved December 9, 2026:** The four cardinal orientation values have a shared semantic convention across the seven-object pilot. `north`, `east`, `south` and `west` identify the object's facing or reference direction; they are not merely arbitrary rotation labels.

- For beds, the reference direction identifies the direction of the headboard.
- For wall-aligned objects, the reference direction identifies the object's orientation relative to the wall.
- For square objects such as the Double Bed and Rug, rotation changes artwork orientation but does not change the logical footprint dimensions or cell coverage.
- For non-square objects, the selected orientation must transform the logical footprint consistently with the object's reference direction.

This convention defines orientation meaning only. It does not, by itself, specify which edge of a bed contains the headboard in the artwork or how that edge is encoded in a machine-readable definition. That representation remains to be specified before final pilot records are authored.


### 5.3.2 Bed artwork headboard reference edge

**Approved December 9, 2026:** The default, unrotated artwork orientation for both Single Bed and Double Bed uses the **North edge** as the headboard edge. Applying East, South or West orientation rotates the headboard reference edge to the corresponding cardinal edge. This is an artwork/orientation reference convention; it does not change the approved logical footprint dimensions or interaction mode. For the Double Bed, the logical footprint remains 2×2 in every orientation.

### 5.4 Gameplay interaction

- `interaction_mode`: one of the three approved values:
  - `blocking`
  - `character_occupiable`
  - `walkable_overlay`
- `character_capacity`: maximum number of characters permitted on the object. Current approved rule: 1 for character-occupiable furniture and 0 for all other modes.
- `interaction_notes`: optional explanation of any special placement behavior.

The existing contract's derived booleans must be calculated from `interaction_mode`, not independently authored in the library:
- blocking: `is_occupiable=false`, `blocks_placement=true`, `blocks_character_placement=true`.
- character_occupiable: `is_occupiable=true`, `blocks_placement=true`, `blocks_character_placement=false`.
- walkable_overlay: all three booleans false.

Do not assign an interaction mode based only on an object's category. Each object definition requires an explicit gameplay decision.

### 5.5 Artwork and rendering

- `artwork.asset_id`: stable reference to the selected artwork asset.
- `artwork.asset_path`: repository path to the asset.
- `artwork.format`: approved image format.
- `artwork.viewpoint`: expected slightly elevated floor-plan viewpoint.
- `artwork.transparent_background`: whether transparent background is expected.
- `artwork.canvas_width` and `artwork.canvas_height`: source pixel dimensions.
- `artwork.render_anchor`: normalized x/y anchor within the artwork canvas.
- `artwork.default_scale`: default rendering scale, independent of footprint dimensions.
- `artwork.visual_bounds`: optional normalized visual bounds.
- `artwork.render_layer`: intended visual layer, such as floor_overlay, furniture or fixture.
- `artwork.asset_status`: draft, needs_review, approved or unavailable.
- `artwork.notes`: optional visual review notes.

Artwork approval is independent of gameplay approval. An object may have a valid logical definition while its illustration is still unavailable or awaiting review. The generator must not silently substitute an unrelated icon as production artwork.

### 5.6 Generation and placement constraints

Optional structured constraints may include:
- Minimum/maximum quantity per room, building or investigation, as applicable.
- Explicit duplicate/repetition policy, including any room-type or room-context conditions.
- Compatibility or composition rules that limit repetitive combinations of similar objects while allowing complementary object types.
- Whether the object is mandatory for a room type or building template.
- Whether it belongs to a set or requires another object.
- Minimum separation from another object or architectural feature.
- Whether it may be placed adjacent to a wall.
- Whether it must align to a wall or room edge.
- Whether it may be rotated.
- Whether it may be selected by random generation.
- Whether it may be selected by handcrafted investigation design.

These fields should be added only where a real generator rule needs them. Free-text notes are not a substitute for machine-readable constraints. **Approved duplicate/quantity principle (December 9, 2026):** There is no blanket rule that duplicates are always allowed or always prohibited. Repetition is object-specific and may also depend on room type, room size, room purpose and furnishing context. The default is to avoid unnecessary repetition; a definition or explicit room-context rule must permit repeated instances where appropriate. For example, a large ballroom may require multiple chairs, while a sitting room should use a considered mix of complementary seating (such as couches and armchairs) rather than repetitive copies of one item. An entrance or hallway should not receive repeated evidence bags or other redundant props. Exact minimums, maximums and compatibility rules remain to be defined for each relevant object and context. Do not invent quantity limits for objects that have not yet been reviewed.


### 5.6.1 Placement preference strength

**Approved December 9, 2026:** Placement preferences use three explicit strength values:

- `none`: no preference is applied.
- `preferred`: the generator should favour the condition when practical, but may select another placement that remains valid.
- `required`: the placement must satisfy the condition; placements that do not satisfy it are invalid.

This distinction prevents soft composition guidance from being treated as a hard placement restriction. It applies to relevant placement conditions such as wall alignment, headboard placement and seating-arrangement composition. A `preferred` condition must never override footprint validity, location eligibility, collision checks, architectural restrictions or other mandatory validation rules.

The current schema must be extended to represent this strength explicitly before final pilot records are authored. Existing `wall_alignment` values alone do not fully express this approved distinction.


### 5.6.2 Machine-readable wall alignment

**Approved December 9, 2026:** Wall alignment is represented by two separate properties: `condition` and `strength`. The condition describes the relationship (`any` or `adjacent`); the strength describes how it is enforced (`none`, `preferred` or `required`). For example, `{ "condition": "adjacent", "strength": "preferred" }` means the object should preferably be placed beside a wall, but another valid placement is allowed. This structure has been added to the Object Library Definition JSON Schema. It replaces the previous flat `wall_alignment` enumeration.


### 5.6.3 Machine-readable quantity policy

**Approved December 9, 2026:** Object quantity is represented by `generation.quantity_policy`, with one of three modes:

- `single_only`: at most one instance is permitted in the applicable scope.
- `contextual`: the permitted quantity is resolved from relevant room and investigation context, including factors already approved for the object such as room size, purpose, furnishing context, intended occupancy, map/board constraints and investigation theme. No fixed numeric range is declared by this mode.
- `fixed_range`: the definition supplies explicit `minimum_quantity` and `maximum_quantity` values.

The JSON Schema requires both numeric bounds for `fixed_range` and disallows those bounds for `single_only` and `contextual`. Semantic validation must additionally ensure the minimum does not exceed the maximum. This policy replaces the previous flat `minimum_quantity`, `maximum_quantity` and `duplicates_allowed` fields; those fields are no longer part of the schema.

The `single_only` mode describes a hard quantity ceiling of one. It must not be selected merely because a definition has not yet had its repetition rules reviewed. Where approved behavior depends on context, use `contextual` rather than inventing a fixed limit.


### 5.6.4 Contextual quantity factors

**Approved December 9, 2026:** The contextual quantity policy may use the following six factors:

1. `room_type_and_purpose`
2. `room_dimensions_and_available_floor_space`
3. `intended_room_occupancy`
4. `existing_furniture_and_object_composition`
5. `building_layout_and_board_constraints`
6. `investigation_theme_and_story_requirements`

These factors are available to the contextual quantity system; this does not mean every object must use all six. Each contextual object definition selects the relevant factors for its own quantity decisions. The JSON Schema requires at least one selected factor when `quantity_policy.mode` is `contextual`, validates selections against the six approved identifiers, and prohibits `contextual_factors` for `single_only` and `fixed_range` policies.

## 6. Object sets and variants

**Approved rule:** Object variants may change visual appearance only. Permitted variant differences include artwork asset, colour, material, upholstery or display name, provided the gameplay definition remains identical.

A visual variant must not override:
- Logical footprint, dimensions or allowed orientations.
- Interaction mode or character capacity.
- Allowed location types or room-type eligibility.
- Placement constraints or generation eligibility.

If a proposed variant requires any gameplay or placement difference, it must be represented as a separate Object Library definition with its own identity, version and validation. It is not a visual variant.

Multi-part object sets (for example, a table and separately placed chairs) must remain separate objects unless a future composite-object contract is approved. Do not infer that chairs are included in a table's footprint.

## 7. Validation requirements

Object Library validation must verify:

1. IDs are unique and stable.
2. Required identity fields are present.
3. Category and lifecycle values are from approved enumerations.
4. Every approved object has a valid logical rectangular footprint.
5. Footprint dimensions and anchors are valid.
6. Allowed orientations are supported and transforms preserve the footprint.
7. Interaction mode is one of the approved three modes.
8. Character capacity agrees with interaction mode.
9. Every object explicitly declares permitted location types and valid room-type identifiers.
10. Placement is rejected when the target location type is not in the object's allowlist.
11. Architectural components are not registered as ordinary floor props.
12. Artwork references resolve when asset status is approved.
13. Artwork metadata does not redefine logical footprint or interaction.
14. Random-generation eligibility is false unless the object is approved.
15. Visual variants do not override any gameplay or placement properties.
16. Any machine-readable placement constraints are internally consistent.

JSON Schema validates record shape and selected field constraints. Cross-record uniqueness, reference resolution, supported transforms, room suitability and artwork file checks require semantic validation.

## 8. Existing catalogue migration

The existing `public/games/deducto/assets/icon-library.js` contains 111 catalogue entries. It is a legacy icon/illustration catalogue, not yet the authoritative Object Library.

Migration should proceed in controlled passes:
1. Inventory and preserve all current IDs and asset paths.
2. Identify architectural components and move their references to the relevant architectural systems.
3. Map remaining entries into the approved 12 primary categories, preserving existing IDs and asset paths.
4. Verify each logical footprint against the actual object and gameplay use.
5. Assign interaction modes object by object; do not infer them from names.
6. Set each object's allowed location types and room-type eligibility explicitly.
7. Review artwork suitability against the approved illustration style and viewpoint.
8. Mark each definition draft, approved or archived.
9. Generate the first validated library data file and test it against the schema.
10. Only then connect Object Placement Generator and rendering tools to the new library.

No existing icon or asset should be deleted, renamed or overwritten as part of this migration without a separate approval.

## 9. Seven-definition pilot — initial legacy audit

The initial repository audit confirms the following legacy catalogue records and artwork references on `homepage-development`. These are migration references only; they do not constitute approval of final Object Library properties.

| Pilot definition | Primary category | Legacy ID | Approved logical footprint | Legacy footprint reference | Legacy room reference | Artwork reference | Audit status |
|---|---|---|---:|---|---|---|---|
| Armchair | Seating | `armchair` | 1×1 | 1×1 | `living-room` | `/assets/images/deducto/icon-images/armchair.webp` | Standalone file exists |
| Sofa | Seating | `sofa` | 2×1 | 2×1 | `living-room` | `/assets/images/deducto/icon-images/sofa.webp` | Standalone file exists |
| Single Bed | Beds and Sleeping | `single-bed` | 1×2 | 1×2 | `bedroom` | `/assets/images/deducto/icon-images/bed-single.webp` | Standalone file exists |
| Double Bed | Beds and Sleeping | `double-bed` | 2×2 | 2×2 | `bedroom` | `/assets/images/deducto/icon-images/bed-double.webp` | Standalone file exists |
| Bookshelf | Storage and Shelving | `bookshelf` | 2×1 | 2×1 | `library` | `/assets/images/deducto/icon-images/bookshelf.webp` | Standalone file exists |
| Coffee Table | Tables and Surfaces | `coffee-table` | 2×1 | 2×1 | `living-room` | `/assets/images/deducto/icon-images/coffee-table.webp` | Standalone file exists |
| Rug | Decorative Objects | No legacy object record | 2×2 (approved) | Not established | Not established | `rug-n2s.webp` and `rug-w2e.png` in `public/assets/images/deducto/icon-images/` | Two legacy orientation assets exist; both require replacement due to background/edge defects |

The six standalone files were verified in `public/assets/images/deducto/icon-images/`. The legacy catalogue stores image paths under `/assets/images/deducto/icon-images/`; the repository path therefore begins at `public/assets/images/deducto/icon-images/`.

The six legacy footprint values were reviewed and approved as the Object Library logical footprints on December 9, 2026. Rug's 2×2 logical footprint was separately proposed and approved on the same date. The legacy room values are not used as the approved eligibility matrix. The approved room-type permissions are recorded in Section 5.2; the legacy `library` reference is mapped to the Library room type for this pilot. Stable machine-readable room-type identifiers still require confirmation against the authoritative room-type catalogue.

The legacy icon catalogue contains two standalone Rug orientation assets: `rug-n2s.webp` and `rug-w2e.png`. The initial specification's statement that Rug artwork is embedded as an SVG was incorrect. The two files are preserved in place pending approved replacement work; do not delete or overwrite them during the audit.

The user approved the following interaction-mode assignments for the seven pilot definitions on December 9, 2026: Armchair, Sofa, Single Bed and Double Bed use `character_occupiable`; Bookshelf and Coffee Table use `blocking`; Rug uses `walkable_overlay`. This approval fixes the interaction mode for each pilot definition. The user subsequently approved the seven logical footprints recorded in the pilot table. The pilot room-type eligibility and location-type restrictions were approved on December 9, 2026, as recorded in Section 5.2. Placement constraints and artwork suitability remain pending. The rug artwork source remains unresolved.

### 9.1 Seven-object visual acceptance audit — December 9, 2026

The seven pilot artwork references were fetched from `homepage-development` and visually inspected against the six approved acceptance criteria. This was a source-asset inspection, not yet a live board-rendering test. Consequently, gameplay-scale legibility and exact footprint fit remain provisional until each asset is tested in the Placement Lab at its intended grid size.

| Pilot object | Illustration style | Perspective | Footprint / gameplay scale | Transparency | Technical quality | Audit result |
|---|---|---|---|---|---|---|
| Armchair | Pass | Conditional — predominantly frontal | Conditional — 1×1 fit requires Placement Lab check | Appears transparent | Fail — visible stray purple rectangular bands at right image edge | Replacement Required |
| Sofa | Pass | Conditional — predominantly frontal | Conditional — 2×1 fit requires Placement Lab check | Appears transparent | Fail — visible stray purple rectangular bands at right image edge | Replacement Required |
| Single Bed | Pass | Pass — elevated view with visible bed surface | Conditional — 1×2 fit requires Placement Lab check | Appears transparent | Pass — no obvious clipping or stray edge elements | Needs Review pending gameplay-scale check |
| Double Bed | Pass | Pass — elevated view with visible bed surface | Conditional — 2×2 fit requires Placement Lab check | Appears transparent | Pass — no obvious clipping or stray edge elements | Needs Review pending gameplay-scale check |
| Bookshelf | Pass | Conditional — predominantly frontal | Conditional — 2×1 fit requires Placement Lab check | Appears transparent | Pass — no obvious clipping or stray edge elements | Needs Review pending gameplay-scale check |
| Coffee Table | Pass | Pass — tabletop and front/legs visible | Conditional — 2×1 fit requires Placement Lab check | Appears transparent | Fail — visible stray purple rectangular bands at right image edge | Replacement Required |
| Rug | Pass — two related designs | Conditional — orientation images differ in perspective | Conditional — 2×2 logical overlay needs Placement Lab check | Fail — N-S asset shows extraneous coloured background regions; W-E PNG has a solid white background | Fail — inconsistent background treatment and edge contamination | Replacement Required |

**Audit interpretation and preservation rules**

- The armchair, sofa and coffee-table files have clear rectangular colour fragments extending to the right image boundary. These are visible source-image defects, not a reason to redesign the furniture. Replace only these three affected assets, retaining their existing filenames and paths where practical.
- Both Rug orientation assets fail the transparency/background test. The W-E PNG has a solid white field; the N-S WebP contains visible non-rug coloured regions around the object. The two orientations should be replaced with a consistent matched pair, preserving the existing two asset paths where practical.
- Single Bed, Double Bed and Bookshelf pass the source-image technical inspection. Keep these files. Their perspective and footprint suitability must still be confirmed in the actual game at normal gameplay scale; do not replace them based solely on the current source preview.
- No artwork has been changed or deleted as part of this audit.
- The six tests remain distinct. A final `Approved` status requires the asset to pass the live gameplay-scale and footprint checks, not merely look good in isolation.
## 10. Proposed implementation sequence

1. Review and approve the library's scope and taxonomy.
2. Review and approve the definition fields and footprint model.
3. Review and approve the placement eligibility model.
4. Review the interaction-mode assignment process.
5. Create the authoritative JSON schema and initial library data.
6. Migrate the approved seven-definition pilot: armchair, sofa, single bed, double bed, bookshelf, coffee table and rug.
7. Validate the pilot definitions and artwork references.
8. Expand the library category by category.
9. Integrate the approved library with Object Placement and rendering only after validation.

## 11. Remaining work and implementation boundary

The seven-definition migration pilot is approved. The initial audit confirms six standalone artwork files and identifies embedded legacy SVG artwork for Rug; individual definitions, placement constraints and artwork suitability still require inspection and validation. All seven pilot logical footprints, interaction modes and eligibility permissions are approved.

Approval of the pilot does not authorize generator integration or changes to the current placement engine. Object Placement integration remains deferred until the pilot definitions and artwork references have been validated and approved.

## 12. Decision record

### December 9, 2026 — Primary category taxonomy approved (superseded)

The user initially approved a nine-category taxonomy, including Storage as a distinct category. This taxonomy was subsequently replaced by the 12-category taxonomy below; the former values are retained here only as decision history and are no longer valid primary-category values.

### December 9, 2026 — 12-category primary taxonomy approved

The user approved twelve primary categories: Seating; Beds and Sleeping; Tables and Surfaces; Storage and Shelving; Kitchen and Dining; Bathroom and Laundry; Decorative Objects; Lighting; Appliances; Architectural Features; Outdoor Objects; and Mystery and Evidence Objects. These replace the previous nine primary categories and are not subcategories. Architectural Features is limited to future non-structural placeable features; walls, doors, windows, staircases and other true architectural components remain owned by the Building Layout / architectural systems. Investigation and spy equipment is included in Mystery and Evidence Objects. This approval establishes taxonomy only; individual object assignments still require deliberate migration and validation.

### December 9, 2026 — Seven-object visual audit recorded

The seven pilot artwork references were inspected against the six approved visual acceptance criteria. Armchair, Sofa and Coffee Table show stray rectangular image fragments at the right edge and are marked Replacement Required. Both Rug orientation assets (`rug-n2s.webp` and `rug-w2e.png`) fail the background/transparency test and are marked Replacement Required. Single Bed, Double Bed and Bookshelf are retained; they pass the source-image technical inspection but remain Needs Review until their intended grid fit and normal gameplay-scale legibility are verified in the Placement Lab. This was a source-asset inspection, not a live rendering test. No files were replaced, overwritten or deleted during the audit.
### December 9, 2026 — Seven pilot primary-category assignments approved

The user approved the primary-category assignments for the seven-definition pilot: Armchair and Sofa → Seating; Single Bed and Double Bed → Beds and Sleeping; Bookshelf → Storage and Shelving; Coffee Table → Tables and Surfaces; Rug → Decorative Objects. These are primary-category assignments under the approved 12-category taxonomy. They do not alter the pilot footprints, interaction modes, room eligibility, artwork references or asset-review status.

### December 9, 2026 — Initial footprint standard approved

The user approved rectangular footprints as the initial standard for Object Library definitions. Irregular/masked footprints are deferred and are excluded from the initial schema. This decision does not authorize generator integration or changes to the current placement engine.

### December 9, 2026 — Per-object location eligibility approved

The user approved explicit per-object location eligibility. Every object definition must list its permitted location types. Corridor and outdoor placements are permitted only when the relevant location type is explicitly included for that object; no global permission or category-based inference applies. This decision does not authorize generator integration or changes to the current placement engine.

### December 9, 2026 — Visual-only object variants approved

The user approved variants that alter visual appearance only. Any change to footprint, interaction, location eligibility or placement/generation rules requires a separate Object Library definition with its own identity and validation.

### December 9, 2026 — Seven-definition migration pilot approved

The user approved the initial migration pilot comprising **Armchair, Sofa, Single Bed, Double Bed, Bookshelf, Coffee Table and Rug**. Single and Double Beds are separate Object Library definitions, not visual variants, so the pilot can test different multi-cell footprints. The approved pilot footprints are: Armchair 1×1; Sofa 2×1; Single Bed 1×2; Double Bed 2×2; Bookshelf 2×1; Coffee Table 2×1; and Rug 2×2. The six existing legacy footprint values were retained, and Rug's 2×2 footprint was newly proposed. The selection exercises all three approved interaction modes: `character_occupiable`, `blocking` and `walkable_overlay`. The approval establishes pilot scope only; individual object properties must be determined through legacy catalogue and asset inspection, then validated. It does not authorize integration with the Object Placement Generator or changes to the existing placement engine.


### December 9, 2026 — Seven pilot logical footprints approved

The user approved the following authoritative logical footprints for the seven-definition migration pilot:

| Object | Approved footprint |
|---|---:|
| Armchair | 1×1 |
| Sofa | 2×1 |
| Single Bed | 1×2 |
| Double Bed | 2×2 |
| Bookshelf | 2×1 |
| Coffee Table | 2×1 |
| Rug | 2×2 |

The six existing legacy footprint values were retained. Rug's 2×2 footprint is a new Object Library decision because no legacy object definition or footprint was found. All seven use rectangular footprints. These dimensions describe logical grid occupancy, not artwork bounds. The Rug remains a `walkable_overlay`; its 2×2 footprint does not reserve cells or prevent furniture placement. This approval does not authorize Object Placement Generator integration or changes to the existing placement engine.


### December 9, 2026 — Seven-object pilot eligibility approved

The user approved the room-type and location-type eligibility matrix in Section 5.2. All seven pilot objects are restricted to `room`; `corridor` and `outdoor_area` are not permitted for any pilot object. Armchair, Sofa and Coffee Table are eligible for Living Room, Sitting Room, Drawing Room and Family Room. Single Bed and Double Bed are eligible for Bedroom. Bookshelf is eligible for Library and Study. Rug is eligible for any room type and remains a `walkable_overlay`. These permissions describe where an object may be selected, not a requirement to furnish every eligible room. Stable machine-readable room-type identifiers must be confirmed before authoring final data records. This approval does not authorize generator integration or changes to the current placement engine.


### December 9, 2026 — Context-dependent duplicate and quantity policy approved

The user decided against a universal duplicate policy. Whether an object may appear more than once in a room must be determined by the object and, where relevant, the room's type, size, purpose and furnishing context. The default generation behavior should avoid unnecessary repetition; repeated instances require an explicit object-level or room-context permission. Examples include multiple chairs in a large ballroom, a varied combination of couches and armchairs in a sitting room, and avoiding repeated evidence bags or other redundant props in an entrance or hallway. Specific per-object quantity limits and compatibility rules remain to be defined. This approval does not authorize generator integration or changes to the current placement engine.


### December 9, 2026 — Armchair placement and provisional orientation approved for testing

The user approved independent Armchair placement anywhere within an eligible room when placement validation passes; placement as part of a seating arrangement is also allowed, but proximity to a Sofa or Coffee Table is not mandatory. The user agreed to test all four cardinal orientations. No facing direction is mandatory; the generator may use a soft preference to face a seating arrangement or room focal point. Orientation does not change the 1×1 footprint or interaction rules. This is a provisional, test-first decision and must be revisited if generated results are unsatisfactory.


### December 9, 2026 — Armchair context-dependent quantity rule approved

The user approved allowing multiple Armchairs in a room when justified by room size, purpose and furnishing context. The generator should avoid unnecessary repetition and maintain a considered furniture composition. No fixed numeric maximum is set at this stage; quantity must be resolved contextually. This rule is provisional for testing and does not authorize generator integration or changes to the current placement engine.


### December 9, 2026 — Sofa placement, provisional orientation and contextual quantity approved for testing

The user approved independent Sofa placement anywhere within an eligible room when its full 2×1 footprint fits and placement validation passes. Placement as part of a seating arrangement is also allowed, but proximity to an Armchair or Coffee Table is not mandatory. All four cardinal orientations may be tested; no facing direction is mandatory, although a soft preference toward a seating arrangement or room focal point is permitted. Multiple Sofas may be placed only when room size, purpose and furnishing context justify them; unnecessary repetition should be avoided in favour of complementary seating composition. These rules are provisional for testing and must be revisited if results are unsatisfactory.


### December 9, 2026 — Single Bed wall-placement preference approved for testing

The user approved positioning a Single Bed against a wall by default. This is a generator preference rather than an absolute constraint: alternative placements are permitted when the room layout makes wall placement unsuitable or impractical. The full approved 1×2 footprint must fit within an eligible Bedroom and pass standard placement validation. This decision does not establish a new allowed-orientation set or alter the object's interaction rules. The preference is provisional for testing and should be revisited if generated results are unsatisfactory.


### December 9, 2026 — Single Bed four-direction orientation approved for testing

The user approved testing all four cardinal orientations for the Single Bed. The generator should prefer positioning the headboard against a wall where the room layout allows, but this is a soft preference rather than a mandatory constraint. The 1×2 logical footprint must transform consistently with the selected orientation; artwork alignment does not redefine cell ownership. This orientation behavior is provisional and should be revisited if generated results are unsatisfactory.


### December 9, 2026 — Single Bed context-dependent quantity approved for testing

The user approved allowing multiple Single Beds in a Bedroom when its size, purpose and furnishing context justify them. The generator should avoid unnecessary repetition and consider the intended occupancy of the room. No fixed numeric maximum is established at this stage. This quantity rule is provisional for testing and does not authorize generator integration or changes to the current placement engine.


### December 9, 2026 — Double Bed wall-placement and provisional orientation approved for testing

The user approved using the same initial wall-placement and orientation approach for Double Beds as for Single Beds: normally position the bed against a wall, prefer the headboard against a wall where room layout allows, and permit all four cardinal orientations for testing. Wall placement and headboard alignment are soft preferences, not absolute requirements. The full 2×2 logical footprint must fit within an eligible Bedroom and transform consistently with the selected orientation. This decision does not establish a Double Bed quantity rule. These behaviors are provisional for testing and should be revisited if generated results are unsatisfactory.


### December 9, 2026 — Double Bed context-dependent quantity approved for testing

The user approved allowing more than one Double Bed in a Bedroom when the room permits it and the wider map, board and investigation theme support that arrangement. Quantity must therefore consider available room space, building/map layout, board constraints and theme, while preserving the room's intended use and furnishing composition. Each bed's complete 2×2 footprint must fit and pass standard placement validation. No fixed numeric maximum is established; the practical limit is contextual. This rule is provisional for testing and does not authorize generator integration or changes to the current placement engine.


### December 9, 2026 — Bookshelf wall-placement preference approved for testing

The user approved positioning Bookshelves against walls by default, with the generator favouring placement along a wall rather than in the middle of a room. Wall placement is a preference, not an absolute requirement; alternatives are permitted when room layout or investigation design makes wall placement unsuitable or impractical. The full 2×1 footprint must fit within an eligible Library or Study and pass standard placement validation. This decision does not establish an orientation set or quantity rule. The preference is provisional for testing and should be revisited if generated results are unsatisfactory.


### December 9, 2026 — Bookshelf four-direction orientation approved for testing

The user approved testing all four cardinal orientations for Bookshelves so they can be positioned against any suitable wall. The 2×1 logical footprint must transform consistently with the selected orientation; artwork alignment does not redefine cell ownership. This orientation behavior is provisional and should be revisited if generated results are unsatisfactory. This decision does not establish a Bookshelf quantity rule.


### December 9, 2026 — Bookshelf context-dependent quantity approved for testing

The user approved allowing multiple Bookshelves in a Library or Study when room size, purpose and design justify them. The generator should avoid unnecessary repetition and preserve a considered room composition. No fixed numeric maximum is established at this stage; quantity is contextual. This rule is provisional for testing and does not authorize generator integration or changes to the current placement engine.


### December 9, 2026 — Coffee Table seating-arrangement placement preference approved for testing

The user approved placing Coffee Tables generally as part of a seating arrangement, with the generator preferring a position near a Sofa or Armchair rather than independently in an otherwise empty area of the room. This is a composition preference and does not override footprint validity, room eligibility, collision checks or other placement constraints. The full 2×1 footprint must fit within an eligible room. This decision does not establish a Coffee Table orientation set or quantity rule. The preference is provisional for testing and should be revisited if generated results are unsatisfactory.


### December 9, 2026 — Coffee Table four-direction orientation approved for testing

The user approved testing all four cardinal orientations for Coffee Tables so the generator can position them appropriately within different seating arrangements. The 2×1 logical footprint must transform consistently with the selected orientation; artwork alignment does not redefine cell ownership. This orientation behavior is provisional and should be revisited if generated results are unsatisfactory. This decision does not establish a Coffee Table quantity rule.


### December 9, 2026 — Coffee Table context-dependent quantity approved for testing

The user approved allowing multiple Coffee Tables in a room when there are multiple distinct seating areas and the room's size and layout justify them. The generator should avoid unnecessary repetition and associate each table with a coherent seating arrangement. No fixed numeric maximum is established at this stage; quantity is contextual. This rule is provisional for testing and does not authorize generator integration or changes to the current placement engine.


### December 9, 2026 — Rug and furniture overlap approved

The user approved allowing Rugs to overlap furniture, including Sofas, Armchairs and Coffee Tables. Rug remains a `walkable_overlay`: its approved 2×2 footprint defines visual coverage only and does not reserve cells or block object or character placement. Furniture and characters continue to use the underlying logical floor cells. Rendering tests must verify that the Rug appears beneath furniture and does not obscure furniture or the persistent playable-grid overlay. This decision does not establish a Rug orientation set or quantity rule.


### December 9, 2026 — Rug four-direction orientation approved for testing

The user approved testing all four cardinal orientations for Rugs. Rotation is permitted only as a visual transformation that preserves the Rug's 2×2 visual coverage; it does not change the `walkable_overlay` interaction or underlying cell availability. This orientation behavior is provisional and should be revisited if artwork or rendering tests show that rotation is unsuitable. This decision does not establish a Rug quantity rule.


### December 9, 2026 — Rug context-dependent quantity approved for testing

The user approved allowing multiple Rugs in a room when its size, layout and design justify them, including separate Rugs defining distinct seating or functional areas. The generator should avoid unnecessary repetition and ensure each Rug contributes meaningfully to the room composition. No fixed numeric maximum is established at this stage; quantity is contextual. This rule is provisional for testing and does not authorize generator integration or changes to the current placement engine.


### December 9, 2026 — Common cardinal-orientation convention approved

The user approved a shared meaning for all four cardinal orientation values across the seven-object pilot. North, East, South and West identify an object's facing or reference direction. For beds, the direction identifies the headboard direction. For wall-aligned objects, it identifies the relevant orientation relative to the wall. For square objects such as the Double Bed and Rug, rotation changes artwork orientation but preserves the logical footprint and cell coverage. The convention defines orientation semantics but does not yet define the machine-readable headboard-edge representation or artwork alignment metadata. Those details remain to be specified. This approval does not authorize generator integration or changes to the current placement engine.


### December 9, 2026 — North headboard edge approved for bed artwork

The user approved North as the standard headboard edge in the default, unrotated artwork for both Single Bed and Double Bed. Rotating the bed moves the headboard reference edge to the selected cardinal direction. This convention does not change the approved logical footprints (Single Bed 1×2; Double Bed 2×2), interaction modes or other placement rules. This approval does not authorize generator integration or changes to the current placement engine.


### December 9, 2026 — Three-level placement preference strength approved

The user approved a three-level preference-strength model for placement conditions: `none` (no preference), `preferred` (favour when practical but allow another valid placement), and `required` (mandatory condition). This model applies to relevant conditions such as wall alignment, headboard placement and seating-arrangement composition. Preferences never override mandatory footprint, eligibility, collision or architectural validation. The schema must be extended to represent this distinction before final pilot records are authored. This approval does not authorize generator integration or changes to the current placement engine.


### December 9, 2026 — Wall alignment condition/strength schema approved

The user approved representing wall alignment with separate `condition` and `strength` properties. `condition` describes the relationship (`any` or `adjacent`); `strength` uses `none`, `preferred` or `required`. The Object Library Definition JSON Schema was updated to use this structure, replacing the former flat enumeration. This schema change does not authorize generator integration or changes to the current placement engine.


### December 9, 2026 — Three-mode quantity policy approved

The user approved three quantity-policy modes: `single_only`, `contextual` and `fixed_range`. `single_only` permits at most one instance in the applicable scope; `contextual` resolves quantity from relevant room and investigation context without declaring a fixed numeric range; `fixed_range` requires explicit minimum and maximum quantities. The Object Library Definition JSON Schema was updated to add `generation.quantity_policy` and remove the previous flat `minimum_quantity`, `maximum_quantity` and `duplicates_allowed` fields. Schema rules require both bounds for `fixed_range` and prohibit them for the other two modes. Semantic validation must also verify that the minimum does not exceed the maximum. This approval does not authorize generator integration or changes to the current placement engine.


### December 9, 2026 — Six contextual quantity factors approved

The user approved making all six factors available to contextual quantity decisions: room type and purpose; room dimensions and available floor space; intended room occupancy; existing furniture and object composition; building layout and board constraints; and investigation theme and story requirements. An individual object definition may select the relevant subset rather than being forced to use every factor. The Object Library Definition JSON Schema was updated with the six stable factor identifiers and requires at least one selected factor for `contextual` quantity policies. It disallows the field for `single_only` and `fixed_range` policies. This approval does not authorize generator integration or changes to the current placement engine.


### December 9, 2026 — Room-type identifiers and all-room-types eligibility approved

The user approved seven stable room-type identifiers for the Object Library pilot: `living-room`, `sitting-room`, `drawing-room`, `family-room`, `bedroom`, `library` and `study`. Their standard display names and definitions are maintained in `docs/deducto-room-type-catalogue.md`. These classify room purpose and are distinct from unique room-instance IDs and player-facing display names.

The user also approved representing the Rug's permission to appear in any room through a separate `room_type_eligibility` rule with mode `all_room_types`, rather than inventing an `any-room` room type. Explicit room lists use mode `allowlist` and stable `room_type_ids`. This approval does not authorize generator integration or changes to the current placement engine.



### December 12, 2026 — Wall-mounted decorations separated from the floor-level Object Library

The user approved treating paintings and mirrors as wall-mounted decorations in a separate Wall Decoration Library / wall-mounted decoration system. They are not floor-level Object Library entries and do not occupy, reserve, block or change the availability of floor-grid cells. Wall decorations attach to eligible wall surfaces using architectural wall references. They are decorative items, not architectural components: they do not create or alter walls, openings, doors, windows, structural elements or building connections. The initial candidate artwork list and outstanding definition requirements are recorded in `docs/deducto-wall-decoration-library-specification.md`. Mounting, alignment, scale, eligibility, quantity, collision and rendering rules remain to be defined. This approval does not authorize generator integration or changes to the current placement engine.
