# Deducto Architectural Rendering Prototype

**Status:** Isolated single-room prototype implemented; awaiting visual review  
**Branch:** `homepage-development`  
**Visual benchmark:** User-supplied illustrated architectural floor-plan reference (December 8, 2026)

## Objective

Develop a rendering approach that presents Deducto buildings as richly illustrated, furnished architectural floor plans viewed from above. The building should read as a real house plan rather than a grid dressed up as a floor plan.

The supplied reference establishes the desired visual direction:
- Realistic, room-specific floor textures (wood, carpet, tile, stone and outdoor surfaces)
- Thick, clearly constructed walls with genuine openings
- Proper doors, door leaves and swing arcs
- Windows integrated into exterior wall openings
- Detailed overhead furniture, fixtures and decorative objects
- Natural shadows, highlights and subtle depth
- Outdoor landscaping where the building footprint includes exterior spaces
- A subtle playable grid aligned to the architectural coordinate system

## Non-negotiable architecture

The building model and gameplay grid remain authoritative. Rendering is a presentation layer and must never alter:
- Room dimensions, footprints or identities
- Wall and opening locations
- Door connections or circulation
- Playable-cell coordinates
- Object footprints, occupancy or collision/blocking rules
- Character placement or investigation logic

The same building geometry and grid must support both the standard illustrated architectural presentation and the separately approved tactical/spy presentation.

## Proposed rendering pipeline

1. **Building Layout Generator** produces structured architectural geometry and room/connection data.
2. **Architectural Model** stores rooms, floor regions, wall segments, openings, stairs and dimensions.
3. **Grid Conversion** maps the architectural model to Deducto's established coordinate system and marks playable cells.
4. **Architectural Validation** checks the architecture and its grid representation before rendering.
5. **Architectural Rendering System** draws floor materials, walls, doors, windows, stairs, furniture, fixtures, shadows and decorative artwork.
6. **Presentation Renderer** supports standard illustrated and tactical display modes without changing the underlying model.

## Prototype implementation (December 9, 2026)\n\nThe first isolated prototype is available at `public/games/deducto/architectural-room-prototype.html` (preview route: `/games/deducto/architectural-room-prototype.html`). It uses a test-only 12 × 10 Living Room, a procedural SVG timber floor pattern, independently drawn wall/window/door geometry, a door swing, and code-drawn overhead furniture placeholders (sofa, two armchairs, coffee table, side tables, media console and fireplace). The subtle grid, coordinate/footprint debug layer and furniture labels can be toggled independently. Selecting a cell reports its row/column and any furniture visual overlap.\n\nThe prototype is a standalone presentation experiment: it does not import or modify the Building Layout Generator, Mansion Board Lab, placement engine, board configuration, or gameplay state. The 12 × 10 dimensions and furniture positions are local test data, not approved MNS-001 room specifications.\n\nThe existing Deducto icon artwork was already audited and the representative furniture assets are front-facing/three-quarter views rather than overhead sprites. They remain unchanged and must not be used as direct top-down replacements. The initial texture audit also found the current wooden-plank PNG unsuitable for seamless repetition; the prototype therefore uses a lightweight procedural SVG timber pattern rather than adding a multi-megabyte texture.\n\n## Prototype scope: one representative room

Build a small isolated rendering prototype before changing the mansion generator or replacing the Mansion Board Lab.

The prototype should demonstrate:
- One room with a known rectangular footprint and fixed grid coordinates
- A convincing floor material rendered from a reusable texture asset
- Interior and exterior wall segments with correct thickness and junctions
- At least one real doorway opening with a door leaf and swing
- At least one real window opening with frame and glazing
- One or more overhead furniture illustrations positioned by grid coordinates
- Object shadows/highlights that create depth without obscuring cell boundaries
- A subtle grid overlay that can be toggled independently
- A debug mode showing cell coordinates, object footprints and architectural boundaries

## Technical direction

Use SVG for precise architectural geometry, layering and coordinate-aligned object placement. Use existing WebP artwork and texture assets wherever suitable. Keep artwork as separate assets rather than baking the complete room into one image.

The renderer must support transparent object artwork, texture repetition/cropping, layering order, object scale and rotation, and independent visibility of the grid/debug overlays.

## Asset audit required

Before implementing the visual prototype, inventory the repository's existing:
- Floor textures (wood, stone, carpet, concrete, marble, ceramic, grass, sand, dirt, gravel and decking)
- Furniture and household-object sprite sheets
- Doors, windows, stairs and architectural detail artwork
- Existing object placement metadata and coordinate conventions

Reuse suitable existing assets. Identify genuine gaps rather than recreating assets that already exist.

## Acceptance criteria

The first prototype is successful when:
- It looks recognizably like an illustrated architectural floor plan, not a coloured grid.
- Walls and openings are geometrically correct and independently represented.
- Flooring texture is visible and does not interfere with grid alignment.
- Furniture is recognizable from above and accurately aligned to its declared footprint.
- Hiding the grid leaves the architecture and artwork unchanged.
- Enabling debug mode reveals the exact underlying playable-cell mapping.
- Artwork does not change gameplay geometry or occupancy.

## Scope boundary

This is a rendering prototype, not a replacement for the Building Layout Generator. Do not modify production `main`. All development remains on `homepage-development`. Do not proceed to a full mansion rendering until the single-room prototype has been reviewed and approved.

## Artwork-versus-code responsibility matrix

Use this matrix during the asset audit and the one-room prototype. These are implementation recommendations, not proof that the assets currently exist.

| Element | Recommended implementation | Asset requirement |
| --- | --- | --- |
| Room shapes, dimensions and grid cells | Procedural geometry/code | None |
| Interior and exterior walls, junctions | SVG geometry/code | Optional surface textures |
| Door openings, leaves and swing arcs | SVG geometry/code | Optional decorative door skins |
| Window openings, frames and glazing | SVG geometry/code | Optional specialty-window artwork |
| Stairs, steps, landings and railings | Primarily SVG geometry/code | Optional material texture |
| Wood, carpet, stone, tile and concrete floors | Repeated, clipped and rotated textures via code | Seamless material artwork |
| Sofas, beds, chairs and tables | Object placement, transforms and hit regions via code | Overhead illustrated furniture |
| Kitchen cabinets and counters | Modular geometry combined with artwork | Countertop/cabinet materials and appliance sprites |
| Bathroom fixtures | Geometric placement with illustrated fixtures | Fixture artwork where geometric shapes are insufficient |
| Shadows, highlights and depth | SVG/CSS filters and code | Optional baked shadows within sprites |
| Plants, clutter and decorative items | Placement via code | Illustrated object artwork |
| Gardens, patios and exterior terrain | Procedural layout with tiled textures and sprites | Terrain textures and landscaping artwork |
| Playable grid, object footprint debug, selection markers | Code | None |

### Reuse rules

1. Prefer **code** for scalable, measurable, repeatable architectural shapes and interactions.
2. Prefer **artwork** for organic, irregular, recognizable or highly detailed overhead objects.
3. Use **both** when realistic surfaces or fixtures must conform to precise generated geometry.
4. Never bake a complete room into one image; rooms, doors, windows, fixtures and interactive objects must remain independently addressable.
5. Every artwork asset must declare its intended footprint, anchor, orientation, scaling limits and whether it blocks playable cells.
6. Treat the repository asset inventory as unverified until filenames, paths and suitability have been inspected.

### Asset audit outputs

Maintain an inventory with **asset path, asset type, dimensions, transparency, intended footprint, visual style, readiness and reuse notes**. Classify each required visual element as:
- **Available and usable**
- **Available but needs modification**
- **Can be produced entirely in code**
- **New artwork required**

Prioritize missing artwork for the one-room prototype before producing an extensive full-building library.


## Three-quarter furniture comparison experiment (December 9, 2026)

Following the initial overhead render review, the user approved testing a stylized three-quarter overhead furniture treatment while retaining the cartoon illustration direction.

A second isolated page has been added:
- `public/games/deducto/architectural-room-prototype-three-quarter.html`
- Preview route: `/games/deducto/architectural-room-prototype-three-quarter.html`
- Original comparison: `/games/deducto/architectural-room-prototype.html`

The second page reuses the same room dimensions, floor pattern, wall/window/door geometry, grid, furniture locations and declared test footprints. It adds a separate darker, slightly offset lower pass to the furniture illustrations and a subtle top-edge highlight to suggest visible front faces and depth. The fireplace and all architectural geometry remain unchanged.

This is a visual experiment, not a final perspective specification. It does not introduce isometric room geometry, change the architectural coordinate system, or modify object occupancy, hit regions, generator inputs or gameplay. The visible depth treatment is deliberately modest so the furniture remains legible against the square architectural grid.

### Review questions

1. Does the furniture read as cartoon-style three-quarter overhead rather than flat overhead or full isometric?
2. Are front edges and shadows strong enough to create depth without making objects look too heavy?
3. Do furniture silhouettes remain recognizable and easy to align with grid cells?
4. Does the unchanged square room architecture still feel coherent with the perspective furniture?
5. Which object types need custom three-quarter drawings rather than a shared depth treatment?

Do not integrate this treatment into the production renderer until the user has reviewed and approved the visual direction.


## Approved furniture illustration direction (December 9, 2026)

The user selected **new furniture illustrations in the established cartoon style, with a slightly elevated viewpoint**. The supplied purple armchair and loveseat images are the master style references; they are not the target camera angle to copy exactly.

### Style requirements

- Preserve the reference artwork's polished, rounded cartoon appearance.
- Use bold, clean, dark outlines and clearly separated forms.
- Retain vibrant, saturated colour, glossy highlights, smooth gradients and soft dimensional shading.
- Give furniture a slightly elevated three-quarter overhead viewpoint: enough top surface must be visible for the pieces to sit naturally in a floor plan, while their front-facing identity and recognizable silhouette remain clear.
- Keep the perspective consistent across the complete furniture and object library.
- Prioritize distinctive silhouettes and visual recognition at normal game display size.
- Furniture must identify itself visually; **do not display furniture-name labels in room scenes**. Room-name labels remain separate and are still used.
- Keep each furniture illustration as an independent transparent asset. Do not bake furniture into room or floor artwork.

### Perspective and rendering constraints

- This is a slightly elevated furniture viewpoint, not a full isometric room.
- Room walls, floor plan geometry and the playable grid retain the established architectural coordinate system.
- Object placement, anchors, declared footprints, occupancy and collision/blocking rules remain data-driven and independent of the illustration.
- Artwork may extend visually beyond its logical footprint where appropriate, but the declared footprint and hit/occupancy region must remain explicit and testable.
- Avoid artificial duplicate silhouettes or a generic offset shadow as a substitute for a properly illustrated front face.

### Prototype status

The initial code-drawn overhead furniture and the subsequent generic offset-depth experiment are exploratory only. The generic offset-depth treatment does **not** represent the approved final style and must not be promoted into the renderer. A generated armchair/loveseat style sample was produced on December 9 to explore the direction; it is a visual draft, not yet an approved production asset or repository asset.

### Next validation step

Develop a small, consistent sample set of representative furniture (starting with an armchair and loveseat/sofa) in this slightly elevated cartoon style. Review the viewpoint, silhouette readability, outline weight, shading and transparency before extending the approach across the full furniture library. Keep the sample art separate from the room prototype geometry and do not change generator or gameplay systems during this visual validation.


## Approved room-rendering benchmark and playable-cell treatment (December 9, 2026)

The user confirmed that the generated illustrated Living Room reference is **the approved visual benchmark** for Deducto's room and building presentation. It establishes the target style across all architectural environments:
- Polished, richly coloured cartoon illustrations.
- Bold, clean dark outlines, rounded recognizable silhouettes, glossy highlights and soft dimensional shading.
- Slightly elevated furniture viewpoint suitable for an architectural floor plan.
- Detailed room surfaces and decorative architectural elements.
- Room names may be displayed; furniture-name labels should not be displayed in normal room presentation.
- The finished room should not be visually cluttered by a full grid drawn across furniture and objects. The underlying coordinate grid remains authoritative for gameplay and placement.

### Underlying grid and object interaction

The architectural/playable grid is retained as structured data even when its lines are hidden in the rendered room. Every placed object must declare its full cell footprint and gameplay treatment. A multi-cell object reserves every cell in its footprint; its anchor cell alone is never sufficient.

Use distinct gameplay classifications rather than treating all furniture alike:
- **Character-occupiable furniture:** examples include sofas, armchairs and beds. These are valid character-placement surfaces according to the existing game rules.
- **Walkable floor/decorative surface:** rugs and similar floor coverings remain playable floor area and do not block movement or character placement unless a later explicit rule says otherwise.
- **Blocked / non-playable object footprint:** examples include bookshelves, end tables, coffee tables, fireplaces and plants where their placement blocks movement. Every cell covered by the object's declared footprint is marked non-playable.

The visual artwork bounds may differ from the logical footprint. Each object therefore needs explicit grid footprint, anchor, orientation, and gameplay classification independent of its transparent illustration.

### Rendering and gameplay separation

Hiding or removing visible grid lines must not remove or alter the underlying grid data. Likewise, marking cells blocked or occupiable must not depend on image pixels or visual overlap at runtime. The placement/validation system consumes the object's structured footprint and classification; the renderer simply presents the result.

Do not modify the gameplay placement engine or generator as part of this visual-reference approval. Implement the classification contract in the appropriate architecture/data-model design stage before wiring it into gameplay.
