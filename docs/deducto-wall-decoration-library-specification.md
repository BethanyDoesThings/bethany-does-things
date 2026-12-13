# Deducto — Wall Decoration Library Specification

**Specification version:** 0.1.0  
**Status:** Draft — system separation and hybrid display policy approved; detailed placement, mounting and rendering rules remain open  
**Branch:** `homepage-development`  
**Related specification:** `docs/deducto-object-library-specification.md`

## 1. Purpose

The Wall Decoration Library is the separate catalogue for decorative items designed to attach to wall surfaces, initially paintings and mirrors. It keeps wall-mounted decoration placement independent from floor-level Object Library footprints and gameplay cell interactions.

This document records the approved system boundary and an initial candidate asset list. It does not authorize renderer integration or assign unapproved mounting, placement, scale or generation rules.

## 2. Approved system boundary

- Paintings, mirrors and comparable wall-attached decorative pieces belong to the Wall Decoration Library, not the floor-level Object Library.
- Wall decorations attach to an eligible wall surface and use architectural wall references for placement.
- They do not occupy, reserve, block or change the availability of floor-grid cells.
- They must not obscure or interfere with the playable-grid overlay or character placement.
- A wall decoration is not an architectural component. It cannot create, remove or alter walls, openings, doors, windows, structural elements or building connections.
- Freestanding objects remain in the floor-level Object Library when placed on the floor, even if their appearance is decorative.
- Built-in architectural fixtures and wall construction details require classification by the relevant architectural system; they must not be assumed to be ordinary wall decorations.

## 3. Approved display policy

Deducto will use a hybrid presentation for wall decorations:

- Wall decorations may appear directly on the main top-down mansion map when they are appropriate to the available wall space and the room context.
- This applies to ordinary paintings and mirrors as well as distinctive pieces; main-map visibility is not restricted to a specially selected category of decorations.
- The complete set of decorations assigned to a room must also be available in that room's separate room-detail view.
- A decoration that cannot be placed appropriately on the main map may remain represented in the room-detail view without being forced onto an unsuitable wall position.
- Main-map display must preserve map readability and must not interfere with architectural features, playable-grid overlays or gameplay.

The exact tests for wall-space suitability, clearances, sizing, alignment, density and rendering order remain to be defined. Lighting is not a visual factor in room presentation: room lighting must not change the appearance, brightness, colour, contrast or visibility of wall decorations or other room artwork. One placement constraint is approved: wall decorations may only use solid wall sections and must not overlap doorways, windows or other architectural features. This policy approves the intended presentation and this specific constraint, not the remaining implementation details.

## 4. Initial candidate artwork

The following six extracted sprites are identified as wall-decoration candidates from the Living Room Furniture spritesheet v2:

| Candidate ID | Display name | Artwork file | Initial visual type |
|---|---|---|---|
| `framed-flower-art` | Framed Flower Artwork | `framed_flower_art.webp` | Framed picture |
| `ornate-wall-mirror` | Ornate Wall Mirror | `ornate_wall_mirror.webp` | Wall mirror |
| `oval-landscape-mirror` | Oval Landscape Mirror | `oval_landscape_mirror.webp` | Wall mirror |
| `painting-cottage-landscape` | Cottage Landscape Painting | `painting_cottage_landscape.webp` | Framed picture |
| `painting-mountain-landscape` | Mountain Landscape Painting | `painting_mountain_landscape.webp` | Framed picture |
| `portrait-dog` | Dog Portrait | `portrait_dog.webp` | Framed portrait |

These are candidate records only. The artwork extraction and visual grouping do not establish production approval, asset-path availability in the repository, or placement eligibility.

## 5. Definition fields to establish

Before these candidates can be approved for generation or rendering, the Wall Decoration Library must define and validate:

- Permanent unique decoration ID and definition version.
- Lifecycle status: draft, approved or archived.
- Artwork asset path, format, transparency and visual bounds.
- Wall attachment / anchor reference and alignment.
- Supported wall orientation and any allowed rotation.
- Size or scale constraints relative to wall dimensions.
- Room-type and location eligibility.
- Placement constraints, including clearance from doors, windows, corners and other wall-mounted items.
- Rendering layer and overlap rules for walls, windows, doors, furniture and other decorations.
- Contextual quantity and duplicate policy.

These fields are a work list, not approved values. They must be decided explicitly and validated against architectural geometry.

## 6. Integration boundary

The Wall Decoration Library must remain separate from:

- The floor-level Object Library and its rectangular object footprints.
- The Object Placement Generator and floor-cell interaction model.
- Building Layout Generator geometry and architectural ownership.

Integration may occur only after the initial candidate definitions, mounting contract and renderer behavior have been reviewed and approved. Wall decoration artwork must never be used to infer floor-cell ownership.

## 7. Decision record

### December 12, 2026 — Wall-mounted decorations separated from the floor-level Object Library

The user approved treating paintings and mirrors as wall-mounted decorations in a separate system, rather than as floor-level Object Library entries. The initial candidate artwork list contains four framed pictures/portraits and two mirrors. This separation does not classify wall decorations as architectural components and does not authorize floor-grid occupancy, generator integration or renderer integration. Mounting, alignment, eligibility, scale, quantity and collision rules remain to be defined.

### December 12, 2026 — Hybrid wall-decoration display approved

The user approved the hybrid presentation: ordinary paintings and mirrors, along with distinctive wall decorations, may appear on the main mansion map whenever appropriate to the available wall space and room context. The room-detail view must retain the complete room decoration collection. Items must not be forced onto unsuitable wall positions. Specific suitability, clearance, sizing, alignment, density and rendering rules remain open for later design.

### December 12, 2026 — Solid-wall placement constraint approved

The user approved restricting wall decorations to suitable solid wall sections. Paintings, mirrors and other wall decorations must not overlap doorways, windows or other architectural features. Detailed clearance distances and the remaining placement rules are still to be established. A further constraint is approved: wall decorations must leave a small clearance from wall corners and must not be positioned directly against a corner. The exact clearance distance remains to be established. A further constraint is approved: neighbouring wall decorations must have visible spacing between them; they must not overlap or appear crowded. The minimum spacing distance remains to be established. A further rule is approved: wall decorations may use different sizes, provided each piece fits the available solid wall section and remains visually proportional to the room. Exact size ranges and scaling rules remain to be established. A further positioning rule is approved: decorations need not be centred on a wall section. They may be positioned off-centre when the room layout or the arrangement of other decorations makes that more appropriate, while respecting all approved clearance and spacing constraints.

### December 12, 2026 — Wall-corner clearance approved

The user approved leaving a small clearance between wall decorations and wall corners. Decorations must not be placed directly against a corner. The exact clearance distance remains open and must be defined later.

### December 12, 2026 — Spacing between wall decorations approved

The user approved requiring visible space between neighbouring wall decorations. Paintings, mirrors and other decorations must not overlap or appear crowded. The minimum spacing distance remains to be established.

### December 12, 2026 — Variable wall-decoration sizes approved

The user approved allowing wall decorations in different sizes. Each decoration must fit its available solid wall section and remain visually proportional to the room. Exact size ranges and scaling rules remain open for later definition.

### December 12, 2026 — Context-sensitive, off-centre positioning approved

The user approved allowing wall decorations to be positioned off-centre when the room layout or other decorations make that more appropriate. Decorations are not required to be centred on their available wall sections. All approved solid-wall, architectural-clearance, corner-clearance and inter-decoration spacing constraints continue to apply. A further orientation rule is approved: a decoration may be oriented to match the wall on which it is mounted, while the artwork itself remains upright and correctly oriented for viewing. This does not authorize arbitrary rotation of the artwork.

### December 12, 2026 — Wall alignment with upright artwork approved

The user approved allowing wall decorations to orient to match the wall they are mounted on, while keeping the artwork itself upright and correctly oriented for viewing. The mounting/display orientation must adapt to the wall; the artwork must not appear rotated or sideways. Detailed orientation values and rendering behavior remain to be specified. A further quantity rule is approved: multiple wall decorations may appear in the same room when sufficient suitable wall space is available and all solid-wall, architectural-clearance, corner-clearance and inter-decoration spacing rules are satisfied. No fixed room-wide maximum has been established.

### December 12, 2026 — Multiple wall decorations per room approved

The user approved allowing multiple paintings, mirrors and other eligible wall decorations in one room, provided there is sufficient suitable wall space and all approved placement, clearance and spacing rules are respected. No fixed maximum number per room is established by this decision.

### December 12, 2026 — Room-informed decoration selection approved

The user approved using room type and purpose to influence wall-decoration selection, while retaining variety and allowing occasional unexpected choices. Any unexpected selection must still be appropriate to the room and comply with all approved placement and clearance constraints. Specific room-to-decoration suitability data and selection weights remain to be defined. Visual variations are approved: the same decoration artwork may have alternate visual treatments, such as different frame colours or frame styles, to add variety. A visual variation must not silently change the decoration's identity, wall-mounting behavior, dimensions, eligibility or placement rules; any such gameplay or placement change requires a separate definition and approval. A further arrangement rule is approved: the system may create matching or coordinated sets, such as complementary paintings or a coordinated pair of mirrors, when suitable wall space permits. Sets must respect all approved spacing, clearance, sizing and room-suitability rules; matching sets are optional rather than mandatory.

### December 12, 2026 — Coordinated wall-decoration sets approved

The user approved allowing matching or coordinated wall-decoration sets, including complementary paintings and coordinated pairs of mirrors, when suitable wall space permits. Sets are optional and must comply with all approved room-suitability, sizing, spacing and clearance rules. A further density rule is approved: some suitable wall sections may intentionally remain undecorated. The system must not attempt to fill every available wall section; empty walls are acceptable and help avoid an overly crowded or artificial appearance.

### December 12, 2026 — Empty wall sections approved

The user approved allowing some suitable wall sections to remain undecorated. The decoration system must not attempt to fill every available wall section. Empty walls are acceptable and should be part of natural variation in room presentation.

### December 12, 2026 — Lighting excluded from room appearance

The user clarified that lighting will not affect the visual appearance of rooms. Wall decorations must not be dimmed, brightened, recoloured or made less visible based on room lighting. Room lighting is not part of the visual presentation system.

### December 12, 2026 — Wall-decoration visual variations approved

The user approved visual variations for wall decorations. Examples include alternate frame colours and frame styles for the same artwork. Variations are visual-only and must not silently alter decoration identity, mounting behavior, dimensions, room eligibility or placement rules. Any non-visual change requires a separate definition and approval.

### December 12, 2026 — Generator-first testing with handcrafted-map fallback

The user prefers testing whether the generator can successfully select and apply wall-decoration visual variations. This should be evaluated through controlled testing before deciding on a final production workflow. If generator-driven decoration selection and placement do not produce acceptable results, the fallback is to build the maps as complete handcrafted layouts rather than forcing an unsuitable automated result. This is a testing direction, not authorization to integrate or modify the generator at this stage.

### December 12, 2026 — Fireplaces treated as fixed architectural-layout features for the current project

For the current Deducto project, fireplaces are to be built into the map according to the approved architectural layout. They are not movable or floor-level placeable objects. Their exact architectural representation and ownership should be handled by the relevant building/map architecture specifications, not by the Wall Decoration Library. Classification and support for fireplaces in future builds may be revisited separately.

### December 12, 2026 — Predefined fireplace positions approved for current project

The user confirmed that fireplaces in the current project should have predefined positions within each architectural map layout. Fireplace positions are to be specified as part of the architectural layout for each mansion design, not selected or moved freely by the placement generator. Different architectural layouts may define different fireplace positions. Fireplaces remain fixed map features and are not movable floor-level objects. Future-build fireplace behavior may be reconsidered separately.
