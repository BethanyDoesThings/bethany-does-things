# Deducto Asset Audit — Initial Inspection

**Status:** Initial repository and visual inspection completed; audit remains in progress  
**Branch:** `homepage-development`  
**Repository revision inspected:** `1477bf1d071bd8e69101ca29259675d75fd99dcc`  
**Audit purpose:** Identify which existing assets can support the approved illustrated architectural floor-plan renderer, which need modification, and which should be produced in code or replaced with new artwork.

## 1. Scope and method

The audit follows the approved responsibility matrix in `docs/deducto-architectural-rendering-prototype.md`.

The repository tree was inspected at the branch revision above. The Deducto icon folder contains **111 image files** under `public/assets/images/deducto/icon-images/`. Twelve legacy floor/wall texture files were found under `assets/images/mystery-grid/textures/`.

Fourteen representative Deducto assets were downloaded and visually inspected. Their pixel dimensions, file formats, file sizes and transparency were read from the image headers and repository tree. This is a first inspection batch, not certification of all 111 icons or all twelve textures.

## 2. Initial findings

### 2.1 Existing Deducto icon artwork

The inspected icons share a polished, colourful cartoon illustration style with dark outlines and transparent backgrounds. However, the representative furniture and architectural assets are predominantly front-facing or three-quarter perspective illustrations, rather than overhead floor-plan illustrations.

That distinction is important: placing the existing sofa, bed, door, window or staircase sprites directly onto a top-down architectural map would create an inconsistent viewing angle and make object footprints difficult to read.

| Asset | Dimensions | Format | Alpha | Visual assessment | Floor-plan status |
|---|---:|---|---|---|---|
| `sofa.webp` | 392 × 273 | WebP | Yes | Front/three-quarter sofa illustration | Needs replacement or a new overhead variant |
| `armchair.webp` | 273 × 273 | WebP | Yes | Front-facing chair illustration | Needs replacement or a new overhead variant |
| `bed-double.webp` | 367 × 302 | WebP | Yes | Front-facing bed illustration | Needs replacement or a new overhead variant |
| `bed-single.webp` | 286 × 320 | WebP | Yes | Front-facing bed illustration | Needs replacement or a new overhead variant |
| `dining-chair.webp` | 163 × 271 | WebP | Yes | Upright/front-facing chair illustration | Needs replacement or a new overhead variant |
| `dining-table.webp` | 398 × 304 | WebP | Yes | Perspective dining table with chairs | Needs a standalone overhead table and separate chair assets |
| `door-inside.webp` | 1024 × 1536 | WebP | Yes | Front-facing door panel | Use SVG geometry for the floor-plan door; artwork is not suitable as-is |
| `door-outside.webp` | 1024 × 1536 | WebP | Yes | Front-facing exterior door panel | Use SVG geometry for the floor-plan door; artwork is not suitable as-is |
| `window.webp` | 1084 × 1352 | WebP | Yes | Front-facing window illustration | Use SVG geometry for the floor-plan opening/frame; artwork is not suitable as-is |
| `window-arched.webp` | 1038 × 1374 | WebP | Yes | Front-facing arched window illustration | Use SVG geometry for the floor-plan opening/frame; artwork is not suitable as-is |
| `staircase.webp` | 1193 × 1190 | WebP | Yes | Perspective staircase illustration | Use structured SVG geometry for flights/landing/rails |
| `toilet.webp` | 895 × 1491 | WebP | Yes | Front-facing toilet illustration | Needs an overhead fixture variant |
| `bathroom-vanity.png` | 1070 × 1470 | PNG | Yes | Front-facing vanity illustration | Needs an overhead fixture variant |
| `kitchen-counter.webp` | 319 × 312 | WebP | Yes | Front-facing counter/cabinet illustration | Needs modular overhead counter/cabinet artwork or code geometry |

**Initial classification:** The inspected assets are available and useful as style references or for non-floor-plan interface use, but they are not approved for direct use as overhead floor-plan sprites. Do not discard, move, rename or overwrite them.

### 2.2 Existing floor and wall textures

The repository contains these twelve legacy texture files:

| Texture | Format | Repository file size | Initial status |
|---|---|---:|---|
| Carpet | PNG | 2,498,689 bytes | Not visually inspected |
| Ceramic tiles | PNG | 2,093,719 bytes | Not visually inspected |
| Concrete pavers | PNG | 3,249,328 bytes | Not visually inspected |
| Dirt | PNG | 2,693,970 bytes | Not visually inspected |
| Grass | PNG | 2,672,694 bytes | Not visually inspected |
| Gravel | PNG | 3,347,784 bytes | Not visually inspected |
| Marble floor | PNG | 2,143,380 bytes | Not visually inspected |
| Sand | PNG | 2,877,393 bytes | Not visually inspected |
| Stone tiles | PNG | 3,425,584 bytes | Not visually inspected |
| Brick wall | WebP | 1,079,046 bytes | Not visually inspected |
| Stone wall | WebP | 1,309,252 bytes | Not visually inspected |
| Wooden planks | PNG | 2,002,668 bytes | Visually inspected; not suitable as a seamless repeating floor tile in its current form |

The inspected wooden-plank image depicts individual raised/bevelled boards with dark gaps, decorative fasteners and strong baked highlights. It reads as a decorative board or panel rather than a seamless floor material. It should not be repeated directly across a room without modification.

The legacy `floor-texture-library.js` includes a texture catalogue, but its `style()` helper currently produces CSS patterns and an inline SVG wood pattern rather than using the catalogue's image URLs as the rendered floor material. This legacy library is a reference only; it is not yet an approved Deducto rendering dependency.

**Performance concern:** Several texture PNGs exceed 2 MB each. Any selected floor material should be optimized, cropped/tiled appropriately and tested for first-render performance before being added to the Deducto page.

### 2.3 Exact duplicate files

The Git tree contains exact blob duplicates for the inspected icon collection across these locations:

- `assets/images/mystery-grid/icon-images/`
- `public/assets/images/mystery-grid/icon-images/`
- `public/assets/images/deducto/icon-images/`

The matching blob hashes show that the same artwork is stored at multiple paths. This is an exact-content duplication finding, not a recommendation to remove files. Deducto and MysteryGrid must remain separate projects; no consolidation or deletion is authorized by this audit.

A complete duplicate report should be generated from all image blobs before any future asset cleanup.

## 3. Current Mansion Board Lab rendering findings

The current `public/games/deducto/mansion-board-lab.html` remains a handcrafted architectural review page, not output from the Building Layout Generator.

The current page already demonstrates:
- A 40 × 40 coordinate grid.
- Separate room and corridor floor regions.
- SVG wall strokes, with a stronger exterior-wall treatment.
- Doorway openings and door-swing drawings.
- Window openings and frame/glazing drawings.
- A U-shaped grand-staircase visual with a reserved opaque base.
- Ground-floor and upper-floor views.
- Room labels and a grid visibility toggle.

The following limitations remain:
- Room, corridor, doorway, window and staircase coordinates are manually defined in the page.
- Window positions are hard-coded by floor in the rendering prototype.
- Room floors are currently solid colour fills; the page does not yet render the approved reusable floor textures.
- Furniture, bathroom fixtures and decorative objects are not yet rendered in the floor plan.
- The upper floor is a handcrafted prototype, not a validated generated floor plan.
- The latest preview deployment could not be independently opened during this audit, so the latest visual changes still require browser verification.

The underlying architecture and gameplay coordinates must remain independent of this presentation work.

## 4. Artwork-versus-code recommendations

Based on the inspected files and the approved rendering responsibility matrix:

| Element | Recommended route | Current assessment |
|---|---|---|
| Room geometry, grid and labels | SVG/code | Existing prototype foundation |
| Interior/exterior walls and junctions | SVG/code | Existing prototype foundation; needs structured reusable geometry |
| Door openings, leaves and swing arcs | SVG/code | Prototype exists; should be data-driven |
| Window openings, frames and glazing | SVG/code | Prototype exists; currently hard-coded |
| Stair flights, landings and railings | SVG/code | Current prototype is a visual stand-in; formal geometry remains separate |
| Floor surfaces | Reusable SVG/CSS patterns or optimized seamless textures | Existing PNGs need inspection and likely optimization/rework |
| Sofas, beds, chairs and tables | Placement code plus overhead artwork | New overhead artwork is required for the inspected categories |
| Bathroom fixtures | Placement code plus overhead artwork | New overhead artwork is required for inspected fixtures |
| Kitchen counters/cabinets | Modular code geometry plus overhead artwork | Existing inspected counter is front-facing |
| Plants and decorative objects | Placement code plus suitable overhead artwork | Remaining assets need visual inspection |
| Shadows and highlights | SVG/CSS | Code-driven; avoid heavy filters |
| Grid/debug overlays and selection markers | Code | No artwork required |

## 5. Recommended next work

1. Complete the visual audit of the remaining Deducto icon assets, especially furniture, fixtures, plants, evidence and decorative objects.
2. Inspect all floor and wall textures for dimensions, transparency, tileability, visual consistency and optimization potential.
3. Generate a complete exact-duplicate report. Preserve all MysteryGrid and Deducto paths until a separate approved asset-management decision.
4. Define the first overhead artwork requirements, including declared footprint, anchor point, orientation, scale limits and occupancy/blocking behaviour.
5. Build the isolated one-room SVG rendering prototype using the approved architecture-first approach. Keep the renderer separate from the Building Layout Generator and gameplay logic.
6. Review the one-room prototype before expanding to a complete mansion rendering.

## 6. Audit boundaries

- All repository development remains on `homepage-development`.
- Do not modify production `main`.
- Do not overwrite or delete legacy MysteryGrid assets.
- Do not treat an uninspected file as visually approved.
- Do not use an asset merely because its filename appears appropriate.
- Every artwork asset used by the renderer must have explicit footprint and placement metadata.
- Keep the first prototype lightweight and independently testable.
