# Mystery Chronicles — Official Playing Instructions

**Project:** Bethany Does Things 2.0  
**Document status:** Working draft — not yet official  
**Started:** 3 December 2026  
**Game engine:** Mystery Grid (working/original program name)

> This document is being developed collaboratively. Only rules explicitly agreed and tested should be treated as final player instructions. Items marked **To decide** are open design questions.

---

## 1. What is Mystery Chronicles?

Mystery Chronicles is a light-hearted investigation game. Each case presents a target or victim, a group of characters, a scene and a mystery to solve. The player's task is to use the case information and logical clues to work out the correct character or resolve the stated objective.

The story may involve espionage, theft, murder, disappearance, sabotage or another mystery. The target/victim and the character the player must identify are distinct roles where the case calls for them.

## 2. The basic idea of play

The current design foundation describes a scene-based deduction game:

1. Enter an original investigation scene.
2. Inspect the locations, characters, objects and evidence presented in the case.
3. Read the case-specific clues.
4. Use logical constraints to determine where characters can and cannot be placed.
5. Record deductions and narrow the remaining possibilities.
6. Identify the responsible or otherwise relevant character, or complete the case's stated objective.

**To decide:** The exact player-facing sequence, how players inspect evidence, how they enter deductions, and how the final answer is submitted.

## 3. Understanding the scene and grid

The scene is represented by a grid of valid cells. A cell is a possible position in the scene. The scene may be divided into named regions, such as rooms, floors, zones or outdoor areas.

Important concepts from the design specification:

- A region is a set of cells and does not have to be rectangular.
- Some scenes may include boundaries, entrances or special logical connections.
- Logical connections can differ from ordinary physical adjacency.
- Not every visible square must necessarily be a valid character position.

**To decide:** What parts of this scene model should be explained to players, and how the board communicates valid cells, regions, boundaries and connections.

## 4. Characters and positions

Characters have identities and may have attributes such as occupation, team, access level, skill or membership. Some cases may restrict which regions or cells a character can occupy.

The design baseline proposes:
- Each required character is assigned to one legal cell.
- A cell holds at most one character unless a case explicitly allows otherwise.
- Character eligibility and case-specific restrictions must be respected.
- The game must not assume all characters are interchangeable.

**Important open rule:** The design specification does not impose a universal rule that every valid grid cell must contain a character. Each case defines its required number of characters, legal positions and occupancy conditions.

**To decide:** The exact placement interaction and whether players place every character, only selected characters, or use another deduction interface.

## 5. Objects and occupancy

Objects may cover one or more cells. Their gameplay effects must be explicit.

An object may:
- Allow a character to occupy its footprint or a designated interaction cell.
- Block character occupancy.
- Restrict which character types may use it.
- Provide an anchor for a clue.
- Have a special case rule.

Decorative artwork alone must never change where a character can legally be placed.

**To decide:** How these object behaviours are shown to players and which object interactions are part of the first playable case.

## 6. Clues and deductions

Clues are the player-visible statements, observations or evidence that help solve the case. They may describe spatial relationships, character attributes, access, object relationships, witness accounts or other case-specific information.

The design specification establishes these principles:
- Each clue must be true of the intended hidden solution.
- Each clue must correspond to a formal rule the game can evaluate.
- Clues should work together to determine the intended answer.
- A standard single-answer case must have exactly one solution based on the clues available to the player.
- Clue wording must be understandable and fair; a mathematically unique answer is not enough.
- The game should support a fair path from clues to deductions, rather than requiring unsupported guesses.

**To decide:** Clue presentation, whether clues are revealed all at once or discovered, how players mark deductions, and whether hints or explanations are available.

## 7. Solving and identifying the mystery character

The player's deductions must lead to the intended case solution. In a case such as *Operation: The Missing Microchip*, the objective is to identify the infiltrator among the characters.

The case's target/victim is part of the story and is not automatically the answer to the puzzle. The case objective must clearly state what the player is trying to identify or resolve.

**To decide:** Final accusation/answer submission, confirmation feedback, explanation of the solution and consequences of an incorrect answer.

## 8. Difficulty and fairness

Difficulty should reflect the reasoning required, not simply the grid size or number of clues.

The design baseline suggests:
- Early cases should use clear, local deductions.
- More advanced cases may combine multiple rule families.
- Clue interactions, candidate reductions, deduction steps, branching and redundancy can inform difficulty.
- Every case should be human-playtested for readability and fairness.

**To decide:** Player-facing difficulty labels, hint limits, scoring, timing and progression.

## 9. Case completion

A case is ready for players only after its scene, characters, objects, rules, clues and solution have passed validation.

For standard cases intended to have one answer:
- A valid complete assignment must exist.
- The clue set must yield exactly one solution.
- That solution must match the intended answer.
- The clue text and presentation must be checked for clarity.
- The case must pass a human playtest.

**To decide:** The completion screen, case rating, replay options, rewards and progression.

---

## 10. Decisions to make during design

- [ ] Confirm the player's role and how the mission briefing works.
- [ ] Define the exact sequence of play from briefing to case completion.
- [ ] Decide how the scene/grid is introduced and explained.
- [ ] Decide how players interact with character placements.
- [ ] Decide how players inspect characters, objects and evidence.
- [ ] Define clue display and discovery.
- [ ] Define note-taking and deduction marking.
- [ ] Define hints and help.
- [ ] Define final answer submission and incorrect-answer handling.
- [ ] Define completion, scoring and progression.
- [ ] Playtest the rules with *Operation: The Missing Microchip*.
- [ ] Revise these instructions into a concise, player-facing official guide.

---

## 11. Source and design boundary

This working draft uses **Mystery Grid Program — Design Specification v1.0 (2 December 2026)** as its initial design reference, especially its sections on the player experience (section 3), scene and entity model (section 6), rules and constraints (section 7), clues and uniqueness (section 8), validation (section 9), and difficulty (section 14).

That specification is primarily a product-design and technical architecture document, not a finished player instruction manual. It does not yet define every interaction a player performs. The open questions above must be resolved through design discussion and playtesting.

The official instructions must describe Mystery Chronicles' own original rules, terminology and presentation.
