# Deducto Clue Library — Formal Specification v1.0

**Status:** Foundation specification  
**Purpose:** Establish the standard structure and rules for generating, presenting and validating clues in Deducto.

## 1. Purpose

The Deducto Clue Library provides a standardized collection of clue types for constructing investigations. Players should discover character locations through deduction rather than simply being told where characters are.

Clues should help players identify candidate locations, associate rooms with their contents, establish relationships, eliminate impossible placements, combine information, and ultimately determine the culprit and victim.

The complete clue set must have exactly one valid solution.

## 2. Foundational principles

1. **Truthfulness:** Every generated clue must be consistent with the hidden solution.
2. **Logical consistency:** Player-facing wording and the solver rule must describe the same relationship.
3. **Indirect discovery:** Clues should generally help players discover locations rather than directly disclose them.
4. **Deductive value:** Clues should contribute useful information.
5. **Variety:** Use different categories where suitable clues are available.
6. **Non-redundancy:** Avoid clues that communicate substantially the same information.
7. **Progressive deduction:** Clues should eliminate possibilities and narrow placements.
8. **Unique solution:** The complete clue set must identify exactly one valid solution.
9. **Premature-reveal prevention:** Ordinary clues must not disclose the culprit/victim relationship before the designated final victim-identification clue.

## 3. Primary clue categories

### 3.1 Directional clues

**Purpose:** Establish a character's relative geographical position in relation to an object or permitted reference.

Examples:
- Sebastian was northeast of the perfume.
- Simone was south of the fireplace.
- Graham was southwest of the dining table.

**Solver requirements:** Use the authoritative board coordinate system; account for object footprints; apply identical directional interpretation during generation and validation.

Directional clues remain an established part of Deducto.

### 3.2 Indirect room-association clues

**Purpose:** Identify a character's room indirectly through an object or identifiable feature in that room.

Preferred examples:
- Sebastian was in a room containing a magnifying glass.
- Simone was in a room with a grandfather clock.
- Graham was in a room containing a fireplace.

Avoid direct room-name statements such as "Sebastian was in the Entrance Hall."

**Solver requirements:** Resolve the character's room and the referenced object's room, then confirm that they are the same. The referenced object must exist on the board.

### 3.3 Object-association clues

**Purpose:** Establish a relationship between a character and an object without necessarily revealing an exact position.

Examples:
- Sebastian was in a room containing a telescope.
- Graham was not in a room containing a piano.
- Zara was in the room with the grandfather clock.

The underlying relationship must distinguish room membership from physical proximity.

**Solver requirements:** Verify the object's identity and room, the character's room, and the applicable association or exclusion rule.

### 3.4 Proximity clues

**Purpose:** Establish physical distance or adjacency between a character and an object or another permitted reference.

Examples:
- Sebastian was beside the perfume.
- Simone was near the dining table.
- Zara was not near the telescope.

**Established definition — Beside:** A character occupies a playable square sharing one of the four edges of an object's footprint, provided that square is available for character placement. For multi-square objects, consider the available perimeter edges around the complete footprint.

**Deferred definitions:** Near, around, close to and away from remain undefined until gameplay testing establishes precise rules. Generator and solver must use identical mathematical definitions.

### 3.5 Character relationship clues

**Purpose:** Establish indirect relationships between characters without prematurely revealing the special culprit/victim relationship.

Examples:
- Sebastian was farther from the magnifying glass than Simone.
- Graham was in a different room from Zara.
- Simone was closer to the grandfather clock than Sebastian.

**Restrictions:** Avoid directly stating that two characters occupy the same room where this could reveal or strongly suggest the culprit/victim pairing. The generator must consider what a clue reveals in combination with all other clues, not merely whether it is technically true.

### 3.6 Exclusion clues

**Purpose:** Eliminate possible character locations and relationships. This is a major deduction category.

Examples:
- Sebastian was not in a room containing a fireplace.
- Zara was not near the telescope.
- Neither Graham nor Calvin was in the room containing the piano.

**Solver requirements:** Identify every candidate location contradicted by the clue, remove those candidates, recalculate affected row and column restrictions, and preserve all remaining valid candidates.

Exclusions should support cascading deduction: eliminating one character's candidate locations can also eliminate possibilities for others through the one-character-per-row-and-column rule.

### 3.7 Comparative clues

**Purpose:** Establish relative distances or positions between characters and objects.

Examples:
- Sebastian was closer to the magnifying glass than Simone.
- Graham was farther from the grandfather clock than Zara.
- The culprit was farther from the fireplace than the victim.

**Solver requirements:** Use a consistent distance calculation and compare relevant coordinates or object footprints. Room-to-room and square-to-square comparisons must not be treated as interchangeable. Exact distance methods remain to be finalized.

### 3.8 Combination clues

**Purpose:** Combine two or more relationships into a single clue requiring multiple deductions.

Examples:
- Sebastian was beside the magnifying glass but not in a room containing a fireplace.
- Simone was in a room containing a painting and farther from the dining table than Graham.
- Zara was beside the grandfather clock but not in the same room as the culprit.

**Solver requirements:** Evaluate every condition. The clue is true only when all required conditions are satisfied.

## 4. Special clue — Final victim identification

The final victim-identification clue is a special investigation event, not an ordinary location clue.

**Purpose:** Reveal the victim's identity at the designated end of the player-facing clue sequence.

Example: "Vivienne Kingsley was the victim of the incident."

Requirements:
1. The hidden solution identifies the victim internally from the beginning.
2. Earlier player-facing clues must not directly disclose the victim's identity.
3. Earlier clues must not unnecessarily disclose the culprit/victim pairing.
4. The victim-identification clue is presented at the designated end of the clue sequence.
5. It identifies the correct victim.
6. It does not contradict earlier clues.

The generator and solver may use the hidden victim identity internally throughout generation and validation. The restriction concerns what is disclosed to the player and when.

## 5. Clue generation and validation

Every clue must be independently testable.

Generation process:
1. Select a valid clue type.
2. Select required characters, objects, rooms or references.
3. Construct the underlying relationship.
4. Verify it against the hidden solution.
5. Generate player-facing wording.
6. Pass the clue to the investigation solver.
7. Confirm the solver interprets it according to its formal rule.

The machine-readable relationship definition is authoritative; wording alone must not determine solver meaning.

### Investigation approval outcomes

- **No valid solutions:** Investigation fails.
- **Multiple valid solutions:** Investigation is not ready to play.
- **Exactly one valid solution matching the hidden solution:** Investigation passes.
- **Search limit or timeout:** Investigation is inconclusive and cannot be approved.

An inconclusive search must never be treated as proof of uniqueness.

## 6. Difficulty and clue variety

Detailed difficulty balancing is intentionally deferred until a working puzzle exists and Bethany can contribute to the intended storytelling and player experience.

Difficulty may eventually influence available categories, individual clue complexity, conditions within combination clues, indirectness, exclusion and comparative reasoning, and clue quantity.

Difficulty must not simply mean generating more clues. A smaller collection of complex clues may be more challenging than a larger collection of straightforward clues.

## 7. Machine-readable clue record

Proposed record structure:

```json
{
  "id": "PROX-001",
  "category": "proximity",
  "relationship": "beside_object",
  "entities": {
    "character": "character-id",
    "object": "object-id"
  },
  "wording": "{character} was beside {object}.",
  "solverRule": {
    "type": "edge_adjacency",
    "reference": "object_footprint",
    "allowDiagonal": false
  },
  "difficultySuitability": [],
  "generationRestrictions": [],
  "validationRequired": true
}
```

This is a proposed standard, not a finalized implementation schema. Each clue should have a unique identifier, primary category, defined relationship, required entities, player-facing wording template, authoritative solver rule, generation restrictions and validation requirements. Difficulty suitability can be added once established.

## 8. Deferred design decisions

The following remain open:
1. Exact definitions of near, around, close to and away from.
2. Distance calculations for comparative clues.
3. Difficulty-specific clue availability.
4. Clue quantity and category distribution.
5. Desired ambiguity in player-facing wording.
6. Ordering and presentation of ordinary clues.
7. Whether additional special categories are needed.
8. Bethany's input on narrative style and player experience.

These decisions should be made through prototype testing and design collaboration.

## 9. Implementation direction

The Clue Library should be maintained independently of the board and placement generators.

The investigation generator selects and assembles clues from the library. The independent investigation solver interprets formal solver rules and tests the complete clue set. The player interface displays player-facing wording and only the information intended to be revealed at that stage.

Preserve the existing board generation, room mapping, object placement and character placement systems unless testing identifies a specific defect.

### Immediate development objective

Use the existing single-floor 8×8 prototype to implement and test the expanded clue system.

The first successful investigation must have valid board and placements, a known hidden solution, truthful and varied clues, working exclusion and relationship deductions, the final victim-identification clue at the appropriate point, and exactly one valid solution.

**A successful playable 8×8 investigation will establish the foundation for expanding Deducto to larger boards and more complex buildings.**
