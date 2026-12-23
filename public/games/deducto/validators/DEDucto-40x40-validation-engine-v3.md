# Deducto 40×40 Validation Engine v3.0

Status: architecture baseline; implementation is staged and must not be treated as gameplay-approved until the acceptance tests pass.

## Goals
- Preserve fresh randomized character and object placement for every investigation.
- Independently solve from the public board, object evidence, and player-facing clues. The hidden generated arrangement is used only for clue truth checks and final comparison, never as a solver shortcut.
- Support the 40-character / 40-row / 40-column Underground Bunker first.
- Keep object-relative clues as the initial clue vocabulary. Character-relative clues remain disabled in the 40×40 generator until separately tested.
- Treat timeout, worker failure, malformed inputs, and incomplete search as INCONCLUSIVE/FAIL, never as approval.

## Separate responsibilities

### A. Placement and clue truth audit
1. Accept the generated placements as the reference answer.
2. Check that there is exactly one character per row and column.
3. Check room occupancy and culprit/victim requirements.
4. Check every generated object-relative clue directly against the reference placement and object footprint.
5. Check that the final clue identifies the victim and is last.
6. Return a compact audit report. This stage does not search alternative arrangements.

### B. Independent deduction
1. Build one domain per character from eligible cells on the active floor.
2. Apply object-relative clue constraints to domains.
3. Enforce all-different row and column constraints with a single matching computation per axis and generalized arc-consistency filtering. Do not run a fresh full matching for every candidate edge.
4. Apply culprit/victim shared-room constraints and any safe room occupancy constraints.
5. Propagate until stable.
6. If unresolved, branch on the smallest domain, preferring a variable/coordinate with the highest constraint impact.
7. Stop after finding two complete valid arrangements (MULTIPLE), exhausting the search tree (UNIQUE or NONE), or reaching a clearly reported budget (INCONCLUSIVE).

## Efficient all-different propagation
For each axis:
- Build a bipartite graph from characters to coordinate values represented in their domains.
- Find one maximum matching.
- If no matching covers every character, the node is inconsistent.
- Build the alternating directed graph: unmatched edges character → coordinate; matched edges coordinate → character.
- Compute strongly connected components and reachability to any free coordinate.
- Retain a candidate coordinate only if its edge is matched, belongs to an alternating cycle, or participates in an alternating path to a free coordinate.
- Prune unsupported coordinate values from the character's cell domain.
- Repeat only when another constraint changes domains.

This replaces the expensive repeated forced-edge matching calls. For a balanced 40-variable/40-value axis there are no free values, so supported unmatched edges are identified by alternating cycles.

## Search strategy
- Use iterative propagation and minimum-remaining-values branching.
- Order branches by constraint impact, not by hidden solution position.
- Cache immutable coordinate/room/object indexes for one investigation.
- Avoid repeated construction of large maps and repeated scans of all cells in inner loops.
- Keep separate counters for propagation passes, matching calls, matching edges, domain removals, search nodes, backtracks, and elapsed time.
- Use a deterministic per-run budget and report the budget reached. Never silently convert a cutoff into UNIQUE.

## Clue generation
- Build only clues that are true of the fresh randomized arrangement.
- Start with positive object-relative clues; avoid bulk negative clues that merely say a character is not in a room containing an object.
- Select clues by their expected reduction of candidate domains, while maintaining variety across characters and objects.
- Do not require one clue per character if row/column propagation can establish that character.
- Run independent uniqueness validation after each meaningful batch, not after every individual clue.
- If the search is INCONCLUSIVE, do not add arbitrary clues and call it solved. Increase the search budget only in controlled tiers, and retain the INCONCLUSIVE state if the final tier is exhausted.
- Final victim-identification clue is appended last and separately checked.

## Approval contract
APPROVED only when all are true:
- placement audit passes;
- every clue is true of the generated arrangement;
- independent solver exhausts the search and returns exactly one solution;
- that solution matches the generated arrangement;
- the final victim clue is valid and last;
- no coordinate-based clue leakage exists.

Statuses:
- NONE: no valid arrangement; reject/regenerate.
- MULTIPLE: at least two valid arrangements; add discriminating clues or regenerate.
- UNIQUE: exhaustive proof of exactly one arrangement; continue final checks.
- INCONCLUSIVE: search budget, runtime, or worker failure; never approve.

## Staged implementation and acceptance
1. Implement and unit-test efficient all-different filtering independently.
2. Integrate it into the solver behind a versioned worker URL.
3. Add small synthetic tests: forced coordinate, Hall set, impossible matching, alternating-cycle support, free-coordinate support.
4. Add 40×40 stress tests with known unique, multiple, and impossible arrangements.
5. Add clue truth-audit tests for every object relation and multi-cell object footprint.
6. Only then connect the new engine to Generate Investigation and test repeated randomized bunker runs.

## Explicit non-goals
- Do not change the map artwork, grid, object placement rules, character randomization, or smaller-board profiles in this stage.
- Do not use the hidden placement to seed domains, order branches, or decide uniqueness.
- Do not approve a puzzle because it reached a clue count or search budget.
