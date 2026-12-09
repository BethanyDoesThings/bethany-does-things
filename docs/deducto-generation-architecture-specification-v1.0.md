# Deducto Generation Architecture Specification

**Document status:** Approved architecture baseline  
**Version:** 1.0  
**Decision date:** December 8, 2026  
**Repository branch:** `homepage-development`  
**Scope:** End-to-end investigation generation architecture, generator contracts, validation, regeneration, architectural data, and reproducibility.

---

## 1. Purpose

This document consolidates the approved Deducto generation architecture and the eight findings from the December 8, 2026 end-to-end architecture review.

It establishes how the generation components exchange data, validate outputs, handle failures and regeneration, and preserve enough information to reproduce an investigation.

This is an architecture specification, not an implementation prescription. It defines responsibilities, contracts, and invariants without selecting unapproved implementation technologies or adding new gameplay mechanics.

## 2. Core architecture

Deducto uses four specialized generators coordinated by one Generation Orchestrator.

1. **Building Layout Generator** — creates the building's architectural structure.
2. **Object Placement Generator** — places objects within the validated building.
3. **Character Placement Generator** — places investigation characters within valid architectural and object-placement constraints.
4. **Investigation Generation** — creates the scenario, character assignments, clues, evidence, and optional secret discoveries using the validated placements.

The Generation Orchestrator coordinates the full sequence, configuration distribution, generator execution, validation progression, recovery, dependency management, generation tracking, and final readiness.

### 2.1 Standard generation sequence

```text
Generation Request and Configurations
                 |
                 v
       Generation Orchestrator
                 |
                 v
       Building Layout Generator
                 |
        Architectural Validation
                 |
                 v
       Object Placement Generator
                 |
         Object Validation
                 |
                 v
      Character Placement Generator
                 |
        Character Validation
                 |
                 v
        Investigation Generation
                 |
      Investigation Validation
                 |
                 v
       Final Generation Readiness
```

Each stage receives only the data and configuration it requires. A stage may not proceed using an output that has not passed its required validation.

### 2.2 Single orchestrator

There is one **Generation Orchestrator**. The previously discussed Investigation Orchestrator responsibilities are consolidated into it; there is no separate Investigation Orchestrator.

The Generation Orchestrator is responsible for:
1. Generation Sequence Management
2. Configuration Management
3. Generator Communication
4. Validation Management
5. Error Recovery Management
6. Generation Tracking
7. Generation Status Management
8. Final Output Management

Specialized validation engines remain independent. The Orchestrator coordinates them; it does not replace them or take ownership of their domain-specific validation decisions.

## 3. Architecture-wide rules

The following rules apply across the complete generation pipeline.

### 3.1 Read-only upstream inputs

Each generator receives upstream outputs as read-only inputs. It creates its own output and must not silently modify or rearrange upstream data.

- Object Placement cannot modify the Building Layout.
- Character Placement cannot modify the Building Layout or move placed objects.
- Investigation Generation may assign narrative significance to placed characters and objects but cannot move or rearrange them.
- The Generation Orchestrator coordinates outputs and references but does not edit generator outputs.

### 3.2 Validation gates

A generator's output is not eligible for downstream use until the required validation for that stage has passed.

A failed mandatory validation cannot be overridden by the Generation Orchestrator. Only the responsible validation system can report that its requirements have passed.

The Orchestrator records validation outcomes, controls progression, and invokes the approved recovery process where necessary.

### 3.3 Explicit architectural connectivity

Adjacency does not establish traversability.

Every traversable connection between rooms and corridors must be explicitly represented in the Building Layout output. The game and later generators must not infer a traversable connection merely because two spaces touch or are nearby.

Staircase-to-corridor links remain represented by the separate, simplified staircase connection records defined in Section 6.5.

### 3.4 Separate cell classification and placement status

Every grid cell is described using two distinct concepts:

- **Architectural classification:** what the cell physically represents, such as a room, corridor, staircase, or area outside the building footprint.
- **Placement status:** whether the cell is available, reserved, or blocked for object or character placement.

These concepts must not be collapsed into one value. For example, a cell may be architecturally part of a room while being unavailable for placement because of an architectural restriction.

All generators must interpret these concepts consistently.

### 3.5 Multi-floor character row and column rules

The Deducto rule that no two characters may occupy the same row or the same column applies independently on each floor.

- On a given floor, no two characters may share a row.
- On a given floor, no two characters may share a column.
- Characters on different floors may occupy matching row and column coordinates.
- A character occupying suitable furniture still occupies that grid position for the row and column rules.

### 3.6 Standard investigation location reference

Investigation locations use a consistent reference containing:

- `building_id`
- `floor_id`
- `room_id` or `corridor_id` (mutually exclusive)
- `coordinates` when a precise grid location is required

This reference supports both whole-space locations and precise positions. It applies to incident locations, clues, physical evidence, and secret discoveries.

### 3.7 Reproducible generation history

Every orchestration run must retain a complete history sufficient to reproduce the same investigation. The required information is defined in Section 10.

## 4. Validation ownership

Validation has two complementary layers: generator-level initial checks and independent specialized validation.

| Component | Responsibility |
|---|---|
| Building Layout Generator | Initial architectural checks |
| Architectural Validation Engine | Independent architectural validation |
| Object Placement Generator | Initial object-placement checks |
| Object Placement Validation | Independent/domain-specific object placement validation |
| Character Placement Generator | Initial character-placement checks |
| Character Placement Validation | Independent/domain-specific character placement validation |
| Investigation Generation | Initial story, clue, evidence, and solvability checks |
| Investigation Validation | Independent/domain-specific investigation validation |
| Generation Orchestrator | Coordinates validation results, progression, and recovery |

The Orchestrator cannot mark a failed validation as passed or bypass a mandatory validation gate. Validation ownership remains with the responsible validation system.

## 5. Generator contracts and data flow

Each generator has a defined input contract and output contract. Contract versions are tracked by the Generation Orchestrator. The following sections consolidate the approved contract structures.

### 5.1 Building Layout Generator

#### Inputs

The Building Layout Generator receives the approved architectural and building-generation configuration, including applicable building profile/variant information, footprint information, architectural requirements, and generation rules.

#### Output contract

The output has seven sections.

**A. Metadata**
- `generation_id`
- `generator_version`
- `configuration_version`
- `generation_seed`
- `generated_at`
- `validation_status` — `pending`, `passed`, or `failed`

**B. Building**
- `building_id`
- `building_name`
- `building_type`
- `architectural_profile_id`
- `architectural_variant_id`
- `building_footprint`
- `total_floors`
- `floor_ids`

The building footprint describes the overall building shape. Room and corridor footprints describe its internal division.

**C. Floors**
- `floor_id`
- `floor_name`
- `floor_order`
- `grid_width`
- `grid_height`
- `floor_footprint`
- `room_ids`
- `corridor_ids`
- `staircase_ids`

The building uses a shared coordinate system. Floor dimensions must accommodate the floor footprint. References must resolve, and staircase references must be consistent across floors.

**D. Rooms**
- `room_id`
- `room_type`
- `display_name`
- `floor_id`
- `primary_purpose`
- `secondary_purposes`
- `footprint_coordinates`
- `dimensions`
- `area`
- `cell_statuses`
- `boundaries`
- `entrances`
- `description`

Room footprints are explicit authoritative cell lists, contiguous horizontally/vertically, and may be irregular. An indoor room belongs to one floor. Room type and display name are separate. Distinctive room names are unique within the building; generic functional rooms may repeat. Adjacency does not establish a traversable connection. Entrances explicitly identify connections between spaces.

**E. Corridors**
- `corridor_id`
- `display_name`
- `floor_id`
- `footprint_coordinates`
- `dimensions`
- `area`
- `cell_statuses`
- `connections`
- `boundaries`
- `description`

Corridor footprints are explicit authoritative cell lists, continuous horizontally/vertically, and may vary in width and shape. A corridor may connect multiple architectural spaces. Adjacency does not establish traversability; connections must be explicit. Staircase-to-corridor links use the separate staircase connection records, not a duplicate general connection geometry system.

**F. Staircases**

This section contains three collections.

Physical `staircases`:
- `staircase_id`
- `display_name`
- `name_id`
- `staircase_type`
- `orientation`
- `floors_served`
- `start_position`
- `end_position`
- `description`

Floor-specific `floor_staircases`:
- `staircase_id`
- `floor_id`
- `footprint_coordinates`
- `corridor_connections`
- `description`

`staircase_connections`:
- `connection_id`
- `staircase_id`
- `corridor_id`
- `floor_id`

Staircases are decorative architectural features, not playable movement areas. No character or object may be placed on staircase cells. Staircase cells are architecturally classified as Staircase and have Reserved placement status.

Approved staircase types: `grand`, `straight`, `spiral`, `service`, `curved`, `split`.

Approved orientations: `north_south`, `east_west`, `diagonal`, `custom`. Orientation is independent of staircase type and footprint.

A physical staircase keeps one permanent `staircase_id` across all floors it serves. Staircases connect consecutive floors only. A continuous multi-floor staircase uses one ID across its served floors; separate staircases serving different floor pairs use separate IDs. The same staircase has identical footprint coordinates on every floor it serves. Different staircases may have different footprints.

Each staircase must connect to at least one corridor on every floor it serves; multiple corridor connections are allowed. A staircase may not connect directly to another staircase. Staircase connection records are simple references, not playable cells or movement geometry.

Staircase IDs use sequential identifiers such as `STA-001`, unique within a building and never reused, including after a rename. Descriptive names are unique across the building and do not use numeric suffixes. `name_id` may refer to the Architectural Naming Library.

Floor IDs follow the established convention, such as `FLOOR-B`, `FLOOR-G`, `FLOOR-2`, `FLOOR-3`, and `FLOOR-4`. `floors_served` is in ascending order.

Connection IDs use sequential identifiers such as `SCN-001`, unique and never reused. Each record identifies the staircase, corridor, and floor. The corridor must belong to the referenced floor.

Staircase configuration belongs to the architectural configuration in a dedicated Staircase Configuration section. MNS-001 profiles may provide defaults. Priority is: mandatory architectural requirements, approved architectural profile defaults, Investigation Designer custom settings, then generator preferences.

Staircase validation retains three levels:
1. Individual Staircase Validation.
2. Vertical Connectivity Validation.
3. Building Circulation Validation.

Failure handling: targeted correction up to three attempts, affected-section regeneration, then escalation if unresolved. An invalid building layout cannot proceed to Object Placement.

Staircase-related clues may describe a location as near, at the foot of, or at the top of a staircase, but a character must still be placed on a valid playable cell.

The following concepts are explicitly excluded: StaircaseConnection grid classification, playable connection cells, connection-coordinate geometry, configurable connection widths/shapes, character-placement-eligible staircase coordinates, and clue references to connection cells.

**G. Validation Results**
- `validation_level` — Room, Building Structure, or Complete Architecture
- `status` — Passed or Failed
- `checks_performed`
- `issues`
- `recovery_status`

### 5.2 Object Placement Generator

#### Inputs

The Object Placement Generator receives five categories:

1. **Building and floor information:** building ID/type, architectural profile, floor ID, dimensions, and footprint.
2. **Room information:** room IDs, type, name, purposes, footprint, dimensions, area, and cell statuses.
3. **Corridor information:** corridor IDs, name, footprint, dimensions, area, cell statuses, and connections.
4. **Architectural restrictions:** staircase footprints and Reserved cells; Reserved/Blocked room and corridor cells; entrances/doorways; and other restrictive architectural features.
5. **Object Placement configuration:** object libraries/categories, room suitability, object footprints, restrictions, required/optional objects, density, and distribution.

The complete architectural output is read-only.

#### Output contract

The output has five sections.

**A. `placement_metadata`**
- `placement_generation_id`
- `building_generation_id`
- `generator_version`
- `configuration_version`
- `generation_seed`
- `generated_at`
- `placement_status` — `pending`, `passed`, or `failed`

**B. `object_records`**
- `object_id`
- `object_library_id`
- `object_type`
- `display_name`
- optional `object_variant`
- optional `object_description`
- `placement_status`

**C. `placement_locations`**
- `floor_id`
- `room_id`, when applicable
- `corridor_id`, when applicable
- `anchor_position`
- `occupied_coordinates`
- `placement_orientation`

An object is assigned to a room or a corridor, not both. The full footprint is represented. Every occupied cell must be available and may not be Reserved, Blocked, or a staircase cell.

**D. `object_properties`**
- `footprint_width`
- `footprint_height`
- `is_occupiable`
- `blocks_placement`
- `blocks_character_placement`
- `object_category`
- optional `properties`

Furniture such as beds, sofas, and chairs may be occupiable. Properties inform Character Placement.

**E. `placement_validation_results`**
- `validation_status` — `pending`, `passed`, or `failed`
- `checks_performed`
- `placement_conflicts`
- `invalid_placements`
- `unplaced_objects`
- `recovery_attempts`
- `recovery_status`

Approved checks:
1. Valid Object Library reference.
2. Unique `object_id`.
3. Valid floor and room/corridor association.
4. Coordinates within the assigned footprint.
5. No prohibited overlap.
6. No Reserved or Blocked cells.
7. No staircase cells.
8. Dimensions match occupied coordinates.
9. Required objects are placed.

Recovery uses targeted correction up to three attempts, affected-section regeneration, and escalation when unresolved. Invalid placement cannot advance.

**Object footprint and cell interaction extension:** The canonical definitions of logical footprints, `interaction_mode`, the derived `is_occupiable` / `blocks_placement` / `blocks_character_placement` flags, non-blocking walkable overlays, visual artwork bounds, cell-level derivation and associated validation are specified in `docs/deducto-object-footprint-and-cell-interaction-contract.md`. That document extends this Section 5.2 without changing the Building Layout Generator's authoritative architectural cell data.

### 5.3 Character Placement Generator

#### Inputs

The Character Placement Generator receives six categories:

1. **Building/floor:** `building_id`, `building_generation_id`, `floor_id`, grid dimensions, and `floor_footprint`.
2. **Room information:** room ID/type/name/floor/footprint/cell statuses.
3. **Corridor information:** corridor ID/floor/footprint/cell statuses/connections.
4. **Object Placement output:** object IDs/types/locations/occupied coordinates/`is_occupiable`/`blocks_character_placement`.
5. **Character information:** `character_id`, `character_library_id`, `display_name`, `character_role`, `character_description`, `character_sprite_reference`.
6. **Character Placement configuration:** required count, permitted locations, furniture occupancy, restrictions, distribution, randomization, and relevant difficulty settings.

Architectural and object data are read-only. Character Placement cannot modify the building or move objects. Characters cannot be placed on Reserved/Blocked or staircase cells. Suitable furniture may be occupied. Deducto's row/column rules apply independently per floor.

#### Output contract

The output has five sections.

**A. `placement_metadata`**
- `character_placement_generation_id`
- `building_generation_id`
- `object_placement_generation_id`
- `generator_version`
- `configuration_version`
- `generation_seed`
- `generated_at`
- `placement_status` — `pending`, `passed`, or `failed`

**B. `character_records`**
- `character_id`
- `character_library_id`
- `display_name`
- `character_role`
- `character_description`
- `character_sprite_reference`
- `placement_status`

The library ID identifies the reusable character definition. The character ID identifies the investigation-specific instance.

**C. `placement_locations`**
- `floor_id`
- `room_id`, when in a room
- `corridor_id`, when in a corridor
- `anchor_position`
- `occupied_coordinates`
- `occupancy_type` — normal playable cell or suitable furniture

The location references a valid floor and either a room or corridor, not both. Reserved, Blocked, and staircase cells are prohibited. Furniture occupancy is permitted when suitable.

**D. `placement_properties`**
- `is_playable_position`
- `is_furniture_occupancy`
- `occupied_object_id`, when applicable
- `row_index`
- `column_index`
- optional `placement_group_id`
- optional `properties`

The row and column identify the character's occupied grid position. A furniture occupant counts as occupying that position. The temporary player marker is a UI concern, not generation output. Once a player confirms a placement during gameplay, the corresponding row and column are marked with the red X according to the established game mechanic.

**E. `placement_validation_results`**
- `validation_status` — `pending`, `passed`, or `failed`
- `checks_performed`
- `placement_conflicts`
- `invalid_placements`
- `unplaced_characters`
- `recovery_attempts`
- `recovery_status`

Approved checks:
1. Valid Character Library reference.
2. Unique `character_id`.
3. Valid floor and room/corridor association.
4. Valid coordinates.
5. No Reserved or Blocked cells.
6. No staircase cells.
7. Furniture occupancy is permitted.
8. No two characters share a row on the same floor.
9. No two characters share a column on the same floor.
10. All required characters are placed.

Recovery uses targeted correction up to three attempts, affected-section regeneration, and escalation when unresolved. Invalid placement cannot advance.

### 5.4 Investigation Generation

#### Inputs

Investigation Generation receives six categories:

1. **Building Layout output:** building identity/type/profile, floors, rooms, corridors, staircases, and architectural connections.
2. **Object Placement output:** object IDs/library references/types/names/locations/occupied coordinates/properties.
3. **Character Placement output:** character IDs/library references/names/roles/locations/anchor/occupied coordinates/properties.
4. **Master Investigation Configuration and settings:** investigation type, difficulty, required character count, complexity, story mode, clue/evidence distribution, and optional content.
5. **Shared story/investigation libraries:** templates, character relationships, motives, scenarios, clues, evidence, secret discovery content, and optional accomplices/hidden characters.
6. **Shared Generation Rules and investigation-specific requirements:** story consistency, culprit/character relationships, clue/evidence validity, solvability, secret discovery, and difficulty.

Building, object, and character outputs are read-only. Investigation Generation may assign narrative significance but cannot move or rearrange anything.

#### Output contract

The output has six sections.

**A. `investigation_metadata`**
- `investigation_id`
- `building_generation_id`
- `object_placement_generation_id`
- `character_placement_generation_id`
- `generator_version`
- `configuration_version`
- `generation_seed`
- `generated_at`
- `generation_status` — `pending`, `passed`, or `failed`

**B. `investigation_scenario`**
- `scenario_id`
- `scenario_title`
- `investigation_type`
- `scenario_summary`
- `story_background`
- `incident_description`
- `incident_location`
- `incident_floor_id`
- `story_generation_mode` — Handcrafted Investigation or Random Investigation
- `difficulty_level`

The incident location must reference an actual building location. Character and story details must remain consistent. Handcrafted Investigations preserve Bethany's authored story and characters; Random Investigations use the approved libraries. The scenario must satisfy its selected difficulty.

**C. `character_assignments`**
- `character_id`
- `investigation_role`
- `is_culprit`
- `is_victim`
- `motive`
- `relationships`
- `alibi`
- `known_information`
- `hidden_information`
- `character_story`

Each assignment references a placed character. Culprit/victim roles are appropriate to the investigation type. Relationships, motives, alibis, and hidden information must be consistent with the solution. Physical character locations do not change.

**D. Clues and physical evidence**

Separate `clue_records` and `physical_evidence_records` collections are maintained.

Clue fields:
- `clue_id`
- `clue_title`
- `clue_description`
- `clue_type`
- `discovery_location`
- `floor_id`
- `related_character_ids`
- `related_evidence_ids`
- `unlocks_information`
- optional `discovery_order`

Physical evidence fields:
- `evidence_id`
- `evidence_name`
- `evidence_description`
- `evidence_type`
- `object_id`, when an existing object applies
- `discovery_location`
- `floor_id`
- `related_character_ids`
- `significance`
- `is_required`

All character and location references must be valid. An evidence object reference must resolve when used. Clues and evidence must be consistent with the solution. Required clues/evidence must provide enough information to solve the primary investigation. Optional discoveries must not compromise primary solvability.

Investigation locations follow the standard reference in Section 3.6.

**E. Secret discoveries and secret content**

Maintain separate `secret_discovery_records` and `secret_discovery_content_records` collections.

Secret discovery fields:
- `secret_id`
- `secret_name`
- `secret_type` — hidden room, secret passage, hidden compartment, or another approved type
- `discovery_description`
- `discovery_requirement`
- `discovery_location`
- `floor_id`
- `is_optional`
- `discovery_content_ids`

Secret content fields:
- `content_id`
- `content_type` — hidden accomplice, optional evidence, or secret treasure/object
- `content_description`
- optional `character_id`
- optional `evidence_id`
- optional `object_id`
- `revealed_information`

Secret discovery is clue-directed. Revealing a secret exposes pre-generated concealed architectural space; it does not regenerate or rearrange the map. Discoveries are independent and optional, not required to solve the primary investigation.

**F. `investigation_validation_results`**
- `validation_status` — `pending`, `passed`, or `failed`
- `checks_performed`
- `story_consistency_issues`
- `clue_validation_issues`
- `evidence_validation_issues`
- `solvability_status`
- `recovery_status`

Approved checks:
1. Assignments reference placed characters.
2. Culprit/victim roles fit the investigation type.
3. Relationships, motives, and alibis are consistent.
4. Clues reference valid characters and locations.
5. Physical evidence references valid objects when applicable.
6. No clue/evidence contradicts the solution.
7. Required information is sufficient to solve the investigation.
8. Optional content does not break primary solvability.
9. Secret discovery requirements reference the correct clues/evidence.
10. Secrets reveal pre-generated spaces.
11. Difficulty requirements are satisfied.
12. The complete investigation is logically solvable.

Recovery uses targeted correction up to three attempts, affected-section regeneration, and escalation when unresolved. A failed investigation cannot proceed to gameplay.

## 6. Architectural data rules

### 6.1 Shared coordinate system

All floors use the shared building coordinate system established by the approved generation architecture. Floor dimensions accommodate their footprints. Coordinates are interpreted consistently by all generators.

### 6.2 Footprints

The building footprint describes the overall building shape. Each floor has a floor footprint. Rooms, corridors, objects, and characters use their own explicit coordinate references appropriate to their contracts.

The authoritative occupied coordinate list must represent the complete footprint of an object or architectural space; anchor coordinates alone are insufficient.

### 6.3 Architectural connectivity and entrances

Room entrances and corridor connections explicitly describe traversable relationships. A space may be adjacent to another space without being connected to it.

The Building Layout output is the authoritative source for architectural connections. Downstream systems consume these records rather than infer connectivity from visual adjacency.

### 6.4 Cell data

Architectural classification and placement status are separate data concepts. The Building Layout establishes architectural cell information and architectural restrictions. Object and Character Placement must respect placement availability and all restrictions.

### 6.5 Staircases

Staircases are reserved decorative architectural features. They do not provide playable grid positions, character positions, or object positions. Their cross-floor identity and floor-specific representation are maintained through the staircase collections in Section 5.1.

The staircase-to-corridor relationship is represented by simple connection records. It is not a second grid-based movement system.

## 7. Generation Orchestrator contracts

### 7.1 Input contract

The Orchestrator receives six sections.

**A. `investigation_configuration`**
- `master_configuration_id`
- `master_configuration_version`
- `board_configuration_id`
- `board_configuration_version`
- `difficulty_configuration_id`
- `difficulty_configuration_version`

All configurations must exist and be valid. Selected approved versions are used and retained. Each generator receives only relevant configuration. Configuration cannot silently change during a run. The Orchestrator coordinates distribution but does not modify configurations.

**B. `generator_configurations`**
- `generator_id`
- `generator_configuration_id`
- `generator_configuration_version`
- `configuration_reference`
- `configuration_status`

All four generators must have valid configurations and references. Versions are retained. Invalid configuration prevents the affected stage. The Orchestrator distributes configurations but does not edit them.

**C. `generation_rules`**
- `generation_rules_id`
- `generation_rules_version`
- `architectural_requirements`
- `validation_requirements`
- `recovery_requirements`

All applicable rules must be available before generation. Mandatory architectural requirements take priority over lower-level configuration preferences. Each generator receives relevant rules. Validation cannot be bypassed. Recovery follows the approved system. Rule versions are retained.

**D. `generator_definitions`**
- `generator_id`
- `generator_name`
- `generator_version`
- `input_contract_version`
- `output_contract_version`
- `execution_status`

All four generators must be registered. IDs must be unique. Contracts must be compatible. Unsupported versions are blocked. Availability is checked before execution.

**E. `library_references`**
- `library_id`
- `library_name`
- `library_type`
- `library_version`
- `library_reference`
- `library_status`

Required libraries must exist and be accessible. IDs are unique. Only approved content is used. Versions are retained. Each generator receives relevant libraries only. A missing required library blocks the affected stage.

**F. `generation_request`**
- `generation_request_id`
- `investigation_type`
- `difficulty_level`
- `generation_mode` — Handcrafted or Random
- `requested_character_count`
- `requested_board_size`
- `custom_settings`
- `requested_at`

The request ID is unique. Settings must be compatible. Character count must be valid and board size supported. Custom settings cannot override mandatory rules. The request is validated before generation.

### 7.2 Output contract

The Orchestrator produces five sections.

**A. `generation_metadata`**
- `orchestration_run_id`
- `generation_request_id`
- `orchestrator_version`
- `generation_seed`
- `started_at`
- `completed_at`
- `overall_status` — `pending`, `in_progress`, `awaiting_validation`, `recovering`, `completed`, or `failed`

The master seed applies to the full run. Individual generator executions have their own recorded seeds.

**B. `execution_records`**
- `execution_id`
- `generator_id`
- `generator_version`
- `execution_order`
- `execution_status`
- `started_at`
- `completed_at`
- `generation_seed`

Execution statuses: `pending`, `in_progress`, `awaiting_validation`, `completed`, `failed`, `recovering`, or `skipped`.

Execution IDs are unique. The four generators follow the approved sequence. Generator and configuration versions are recorded. Seeds support reproducibility. Completion is recorded only after validation. Failures follow recovery. A skipped stage requires a documented reason.

**C. `output_references`**
- `generator_id`
- `execution_id`
- `output_generation_id`
- `output_contract_version`
- `output_status`

Each generator output is referenced. Execution references must be valid. Output IDs must match the actual output. Only validated outputs may be passed downstream. References link outputs to the orchestration run. The Orchestrator does not modify outputs.

**D. `validation_recovery_records`**
- `validation_record_id`
- `execution_id`
- `validation_level`
- `validation_status`
- `issues_identified`
- `recovery_attempts`
- `recovery_status`

Validation statuses: `pending`, `passed`, or `failed`.

Recovery statuses: `not_required`, `in_progress`, `corrected`, `section_regenerated`, `escalated`, or `unresolved`.

Records are uniquely identified and linked to valid executions. All validation results are retained. Recovery attempts are auditable. Targeted correction is limited to three attempts before section regeneration/escalation as approved. Failed validation blocks output use. History is retained.

**E. `final_generation_results`**
- `final_result_id`
- `orchestration_run_id`
- `final_generation_status`
- `completed_generator_ids`
- `final_output_references`
- `gameplay_ready`
- `completion_summary`

Final status is `completed` or `failed`. All four generators must pass. All required outputs must exist and be linked. Investigation Validation must pass. `gameplay_ready` is true only when all required validations pass. Failed or incomplete generation cannot be marked gameplay-ready. The source run and history are retained.

## 8. Regeneration and dependency invalidation

### 8.1 Standard policy

Whenever a generator produces a replacement output, every downstream output that depends on the previous version becomes invalid and must be regenerated.

The Generation Orchestrator identifies affected downstream outputs, marks them invalid, and prevents their use until valid replacement outputs have been produced and passed their required validation.

### 8.2 Dependency table

| Replaced output | Outputs that remain valid | Outputs invalidated and requiring regeneration |
|---|---|---|
| Building Layout | None of the downstream generated outputs | Object Placement, Character Placement, Investigation |
| Object Placement | Building Layout | Character Placement, Investigation |
| Character Placement | Building Layout, Object Placement | Investigation |
| Investigation | Building Layout, Object Placement, Character Placement | Replacement Investigation only |

A regenerated output does not invalidate upstream outputs that it consumed. It invalidates downstream outputs that depended on the replaced version.

### 8.3 History

The Orchestrator records each regeneration event, the replaced output reference, affected dependent outputs, invalidation status, subsequent execution references, validation outcomes, and recovery actions. Previous output records remain part of the generation history for audit and reproducibility.

## 9. Error recovery and stage progression

The approved recovery approach is consistent across generator stages:

1. Identify and record the failed validation or generation issue.
2. Attempt targeted correction up to three times.
3. If targeted correction does not resolve the issue, regenerate the affected section.
4. If the issue remains unresolved, escalate and record the unresolved state.
5. Do not pass an invalid output to a downstream generator.

The Generation Orchestrator coordinates this process and records the attempts and results. It does not change the validation decision of the responsible validation system.

## 10. Reproducibility, versioning, and audit history

Every orchestration run must retain the information needed to reproduce the same investigation.

The retained history includes:

- Master generation seed and individual generator execution seeds.
- Generator versions.
- Input and output contract versions.
- Configuration IDs and versions, including master, board, difficulty, and generator-specific configurations.
- Library IDs and versions.
- Each generator's execution record and output reference.
- Validation results at each validation level.
- Recovery attempts, corrections, section regenerations, and escalations.
- Regeneration events and the downstream dependency invalidations they caused.
- The orchestration run and final result references.

The history must be sufficient to identify the exact inputs, versions, rules, and seeds used to produce an investigation. It supports reproducing the same investigation, debugging generation issues, comparing generator versions, and auditing how an output was produced.

## 11. Gameplay readiness requirements

An investigation is gameplay-ready only when:

1. Building Layout generation has completed and all required architectural validation has passed.
2. Object Placement generation has completed and all required object validation has passed.
3. Character Placement generation has completed and all required character validation has passed.
4. Investigation Generation has completed and investigation validation, including solvability, has passed.
5. All downstream outputs reference the current valid upstream generation outputs.
6. No unresolved mandatory validation failure remains.
7. The Orchestrator has recorded the complete final output references and run history.

A failed, incomplete, or dependency-invalidated output cannot be used to declare the investigation gameplay-ready.

## 12. Approved configuration architecture context

This specification operates within the previously approved Deducto configuration architecture:

- One master Investigation Configuration.
- Separate Board and Difficulty configurations.
- An independent Building Footprint Library with reusable footprint masks.
- A shared coordinate system across generators.
- Separate room, object, and character libraries.
- A shared Generation Rules library.
- Standardized input/output contracts for each generator.
- Validation between generation stages.
- Versioning and reproducible random generation.

Approved standard board sizes are 8×8, 12×12, 16×16, and 20×20. Extra Hard uses a 40×40 grid. The 40×40 board may use non-rectangular building footprints and thematic silhouettes by excluding cells outside the footprint.

## 13. Scope boundaries and items not defined here

This document consolidates approved architecture and contract decisions. It does not independently approve implementation technologies, database schemas, API protocols, storage formats, or new gameplay rules.

Where a detailed sub-rule, library schema, or implementation detail has not been approved, it remains subject to a later design decision rather than being inferred here.

The architecture is the approved baseline for subsequent technical design and implementation planning.
