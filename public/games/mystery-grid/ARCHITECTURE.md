# Mystery Grid — Architecture Refactor Plan

Status: preparation baseline  
Working branch: `mystery-grid-architecture`  
Branch point: `homepage-development` at `4ec3480c41a83fd1e523e3bc20008818cf2030c6`  
Production branch: `main` — do not modify.

## Why this refactor exists

Mystery Grid is being developed as an original scene-based deduction game. The implementation should retain the existing Preparation Lab, art libraries, floor textures, room generation, and useful validation work while removing assumptions that unnecessarily lock the game to one six-character Target/Spy puzzle format.

This is a staged refactor, not a rewrite of all files at once.

## Existing implementation inventory

Current files under `public/games/mystery-grid/assets/` include:

- `building-generator.js` — creates building footprints and difficulty-based room layouts.
- `scene-generator.js` — maps building cells to rooms, room types, environments, and floor textures.
- `decoration-generator.js` — selects objects, footprints, room eligibility, and occupiable versus blocking behavior.
- `case-generator.js` — currently creates a fixed six-person case and places one Target/Spy pair in one shared room plus four single occupants in separate rooms.
- `clue-validation-engine.js` — currently solves that fixed six-person model and supports a limited clue vocabulary (person-room, person-cell, object/person adjacency, distance, direction, Target and Spy identity).
- `character-library.js`, `icon-library.js`, `theme-library.js`, and `floor-texture-library.js` — reusable content libraries.
- `case-engine.js` — older fixed-layout engine; verify whether any live page still depends on it before deprecating it.
- `index.html` — player interface and orchestration.
- `preparation-lab/index.html` — authoring interface and settings stored in browser localStorage.

## Confirmed architectural constraints in current code

1. The current case generator requires at least six characters and five usable rooms.
2. It hard-codes six people, one Target, one Spy, and four Associates.
3. The Target and Spy share a room; each other person occupies a separate room.
4. The placement routine requires all six people to occupy different rows and columns.
5. The generator creates objects to cover every playable cell outside the six characters' exclusion rows and columns.
6. The clue solver refuses anything other than six people and five usable rooms, and its uniqueness result is based on the current role/room/exact-cell model.
7. The player UI also contains six-person assumptions, row/column exclusions, and Target/Spy controls.
8. Scene geometry and decoration are already separate modules. Preserve this boundary and improve the data contract rather than recombining them.

These are the first major seams to address. Do not simply remove the six-person rules: replace them with explicit, configurable case rules and a solver that understands those rules.

## Target module boundaries

Keep browser-native JavaScript modules compatible with the existing static-site setup. Avoid introducing a build system or backend requirement for the core engine.

- `scene-model.js` — normalized grid, cells, regions, boundaries, connections, and topology.
- `object-model.js` — object definitions, footprints, occupiability, blocking, tags, and room eligibility.
- `entity-model.js` — characters, attributes, roles, evidence, and case objectives.
- `constraint-registry.js` — typed rule definitions and evaluation contracts.
- `constraint-solver.js` — candidate domains, propagation, backtracking, and solution enumeration.
- `clue-generator.js` — generates player-facing clues from formal predicates and a known solution.
- `case-validator.js` — geometry, entity, object, rule, solution, clue, and uniqueness validation.
- `difficulty-analyzer.js` — reasoning depth, clue interaction, branching, and redundancy indicators.
- `case-generator.js` — orchestrates generation only; it should not contain all solver or rule logic.
- `player-controller.js` — player state and input; rendering remains separate.
- Existing content libraries remain reusable.

Names can be adjusted after inspecting all dependencies. The important part is the separation of responsibilities and stable data contracts.

## First rule families to support

Build the engine around typed, composable constraints:

- assignment and legal-cell constraints;
- configurable row, column, and geometric restrictions;
- region occupancy (exactly, at least, at most, together, separate);
- adjacency and relative-position rules;
- object footprint and object-character relationships;
- character attributes, categories, and eligibility;
- region groups and territory counts;
- special-cell and restricted-zone rules;
- logical connections/passages;
- later, evidence-specific and other original case mechanics.

Do not make any one rule (including row/column uniqueness or a fixed Target/Spy relationship) a hidden global assumption.

## Object and decoration contract

- Geometry is generated before decoration.
- Decorative assets do not change legal positions unless their data explicitly declares a gameplay effect.
- Gameplay objects declare a footprint, covered cell IDs, occupancy behavior, blocking behavior, tags, and allowed character categories.
- Occupancy and blocking are separate properties.
- Multi-cell footprints must be validated against the scene topology and room boundaries.
- Keep floor texture and decorative presentation independent from logical constraints.

## Solver and validation contract

- A case must have at least one complete valid assignment.
- A standard generated case must have exactly one solution.
- Uniqueness checking should enumerate up to two solutions to distinguish zero, one, and multiple solutions.
- Clues must map to formal predicates understood by the solver.
- The clue set, not hidden answer data, must determine the unique solution.
- Validation failure must return reproducible diagnostics and the generation seed.
- Never publish a case that has not passed all mandatory validation gates.

## Safe implementation sequence

1. Audit live script dependencies, Preparation Lab settings, and current data shapes.
2. Add deterministic test fixtures for existing behavior before changing it.
3. Normalize the scene and object data contracts without changing the player experience.
4. Extract the current six-person/Target-Spy rules into an explicit legacy case profile so existing puzzles remain playable.
5. Build a generic constraint registry and solver behind the existing API.
6. Add a generic case profile and prove it with small hand-authored fixtures.
7. Move clue generation to formal predicates and verify unique solutions independently.
8. Refactor the Preparation Lab to author the new model while preserving old saved drafts and JSON exports.
9. Update the player interface to render case-defined entities and objectives rather than fixed six-person controls.
10. Add new original mechanics incrementally; run seeded regression tests after each addition.

## Safety and branch policy

- Work only on `mystery-grid-architecture` for this refactor until explicitly agreed otherwise.
- The branch was created from `homepage-development`; it does not include the unmerged reconciliation PR branch.
- Leave the open draft reconciliation PR #2 and its head branch untouched while this work proceeds.
- Do not merge, rebase, close, or modify reconciliation PRs as part of this task.
- Never push these changes to `main`.
- Keep existing assets and Preparation Lab behavior unless a tested replacement is ready.

## First task when implementation resumes

Perform the dependency audit and establish baseline tests. In particular, confirm which scripts are loaded by the player page, which modules are used by the Preparation Lab, whether `case-engine.js` is still referenced, and which saved `mysteryGridRules` keys must remain backward-compatible. Then refactor one boundary at a time.
