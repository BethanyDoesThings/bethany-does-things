# Deducto Architectural Rendering Prototype

**Status:** Approved direction; prototype planning  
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

## Prototype scope: one representative room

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
