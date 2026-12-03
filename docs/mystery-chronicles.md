# Mystery Chronicles

**Project:** Bethany Does Things 2.0  
**Document type:** Living design and planning document  
**Status:** Early concept / design in progress  
**Last updated:** 3 December 2026

This document is the central place to capture Mystery Chronicles ideas, decisions, mechanics, scenarios and future development requirements. Update it as the design evolves so important decisions do not get lost in conversations.

---

## 1. Vision

Mystery Chronicles is a light-hearted spy and mystery investigation experience built around the Mystery Grid puzzle engine.

Each investigation has:

- **A target or victim:** the person at the centre of the incident (for example, someone to protect, someone who has disappeared, or someone affected by a theft or sabotage).
- **A mystery character to identify:** the culprit, infiltrator, thief, saboteur or other person the player must identify by solving the puzzle.
- **A scene and cast:** a location, characters, objects and relevant evidence.
- **A deduction challenge:** the player uses the Mystery Grid and the available clues to identify the correct character.

The story provides context; the Mystery Grid provides the logical deduction challenge. The answer must be provable from the clues, not guessed from appearance or personality.

The overall tone should be playful, quirky and accessible, while still offering clever and satisfying mysteries. Individual investigations can vary in subject: espionage, theft, murder mysteries, disappearances, sabotage and other story types.

## 2. Investigation creation modes

Both modes use the same underlying case format, Mystery Grid engine and validation system.

### 2.1 Handcrafted Investigations

Bethany designs the story, important characters and key details. The generator helps build the scene and puzzle around those creative decisions.

Intended uses:

- Story-driven investigations and advanced puzzles.
- Special one-off cases.
- Seasonal and holiday-themed investigations.
- Carefully authored multi-stage or unusual challenges.

### 2.2 Random Investigations

The system creates new investigations by combining compatible content from approved libraries.

Intended uses:

- Replayable investigations for players.
- A steady supply of fresh puzzle combinations.
- Varied casts, locations, objects, incidents and clues.

Random generation must remain constrained by the case rules and pass validation before a case is presented as playable.

## 3. Five content libraries

The generator will draw from five separate, expandable libraries.

1. **Character Library** — character identities, names, appearances, personalities, attributes, roles and reusable character concepts.
2. **Location Library** — settings, buildings, rooms, areas and scene layouts.
3. **Object Library** — furniture, props, valuables, spy equipment, evidence items and objects with gameplay relevance.
4. **Scenario Library** — story premises and incident types, such as espionage, theft, murder, disappearance and sabotage.
5. **Clue Library** — reusable clue structures and deduction patterns, expressed in ways the puzzle rules can validate.

The libraries should be modular so new content can be added without rewriting the generator.

## 4. Character generation approach

Use a hybrid character-generation model.

**Initial approach:**
- Create a reusable library of designed characters.
- Randomize compatible attributes, roles and backstories.
- Support varied combinations while preserving each character's identity and consistency.
- Ensure character attributes used by clues correspond to real, structured data.

**Future possibility:**
- Add fully generated characters, including new names, appearances, personalities and backstories.

Fully generated characters are a later enhancement, not a requirement for the first playable investigation.

## 5. First reference investigation

### Operation: The Missing Microchip

**Status:** Scenario concept approved as the first reference case. Detailed cast and scene design have not started.

**Premise:** Professor Poppy Wren has developed a revolutionary miniature computer chip. During a private demonstration at her mansion, someone attempts to steal the prototype. Intelligence reports indicate that an undercover spy has infiltrated the gathering. The player investigates the mansion, uses the available evidence and solves the Mystery Grid to identify the infiltrator.

**Key roles:**
- **Target:** Professor Poppy Wren, the inventor whose prototype is at risk.
- **Mystery character:** One of the other people at the gathering is secretly the infiltrator and must be identified by the player.

**Initial prototype proposal:**
- Six characters total: Professor Poppy Wren and five other characters.
- One of the five other characters is the infiltrator.
- A private technology demonstration provides the reason for the group to be together.

The six-character cast and gathering details are proposed starting parameters for the prototype and can be refined during design.

## 6. Validation and quality principles

Every generated or handcrafted case must be checked before it is considered ready to play.

At minimum:
- All required characters and entities exist exactly once.
- The scene geometry, regions, object footprints and occupancy rules are valid.
- Every clue is true of the intended hidden solution.
- Clues are represented by formal rules the solver understands.
- The available clues produce exactly one solution when the case is intended to have a single answer.
- The unique solution identifies the intended mystery character.
- The case is readable and fair for a human player.
- The case passes regression checks before publication.

A mathematically unique answer is necessary but not sufficient: clue wording and the player experience must also be playtested.

## 7. Relationship to the Mystery Grid Preparation Lab

The Preparation Lab remains the authoring and testing environment, separate from the public player experience.

It should eventually support:
- Selecting handcrafted or random generation.
- Choosing scenario themes and generation parameters.
- Managing and expanding the five libraries.
- Creating and editing characters, locations, objects, scenarios and clues.
- Generating a hidden solution and clue set.
- Running solver and uniqueness validation.
- Previewing the case as a player would see it.
- Saving and exporting a versioned case package.

Keep the initial workflow portable and avoid requiring paid backend services for the first working version.

## 8. Design decisions log

| Date | Decision |
|---|---|
| 3 Dec 2026 | Mystery Chronicles will use a light-hearted spy/mystery theme, while individual investigations may cover different incident types. |
| 3 Dec 2026 | Each investigation centres on a target or victim and a mystery character the player must identify through the puzzle. |
| 3 Dec 2026 | Support two modes: Handcrafted Investigations and Random Investigations. |
| 3 Dec 2026 | Both modes share the same underlying game engine, case format and validation system. |
| 3 Dec 2026 | Use five separate libraries: Characters, Locations, Objects, Scenarios and Clues. |
| 3 Dec 2026 | Character generation starts with a reusable character library plus randomized compatible attributes and backstories. Fully generated characters may be added later. |
| 3 Dec 2026 | Operation: The Missing Microchip is the first reference investigation concept. |\n| 3 Dec 2026 | Mystery Grid Program – Design Specification v1.0 is the starting technical/gameplay reference; player-facing rules will be developed and tested separately. |\n| 3 Dec 2026 | Maintain a separate working draft of the Mystery Chronicles Official Playing Instructions and promote only agreed, playtested rules to the final guide. |



## 10. Gameplay rules and official playing instructions

The existing **Mystery Grid Program – Design Specification v1.0 (2 December 2026)** is the starting technical and gameplay reference for Mystery Chronicles. It provides the underlying scene, character, object, constraint, clue, solver and validation concepts. It is a design/technical specification, not a finished player instruction manual.

A separate living draft is being developed at [Mystery Chronicles — Official Playing Instructions](mystery-chronicles-playing-instructions.md). We will use the specification as a foundation, discuss and adjust the player-facing rules during design, and playtest them with the first reference investigation. Only agreed and tested rules should be promoted to the final official instructions. The draft must clearly distinguish confirmed rules from open questions.

The initial gameplay foundations include scene-based deduction, valid grid cells and named regions, explicit character placement and object occupancy rules, character attributes and eligibility, clues that map to formal constraints, and a unique provable answer for standard single-answer cases. The player interaction details remain to be designed.

## 11. Open design work

These items are intentionally undecided and should be filled in as the project develops.

- [ ] Define the player role and mission briefing experience.
- [ ] Define the investigation flow from briefing to final identification.
- [ ] Design the first case's cast and character data.
- [ ] Design the first case's location and scene layout.
- [ ] Decide how evidence is discovered and presented to the player.
- [ ] Define how clues connect story evidence to formal Mystery Grid rules.
- [ ] Define generation controls and difficulty settings.
- [ ] Define how handcrafted cases can override or customize generated elements.
- [ ] Define the case review, validation and publishing workflow.
- [ ] Plan seasonal and holiday investigation support.

---

**Working rule:** Capture new decisions here as they are made. Mark proposals as proposals until agreed, and record significant changes in the design decisions log.
