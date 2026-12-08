# Deducto — Building Layout Generator Output Contract

**Specification version:** 0.1.0  
**Status:** Working design specification — not yet approved as a complete output contract  
**Branch:** homepage-development  
**Repository:** BethanyDoesThings/bethany-does-things  
**Related requirements:** `docs/deducto-building-requirements-library.md`; `docs/deducto-building-layouts/MNS-001-central-hall-mansion.md`

---

## 1. Purpose and scope

This document consolidates the currently approved design rules that the Building Layout Generator must represent in its output. It is a design-stage contract: it defines required data groups, architectural relationships, and validation expectations. It does not describe implementation code and does not authorize implementation.

The Building Layout Generator produces the complete architectural and playable-space layout for an investigation. Its output is the authoritative input to downstream generators, including Object Placement. It must distinguish physical architecture, playable spaces, reserved or blocked cells, terrain, and decorative scenery.

The contract remains incomplete until room, corridor, entrance, boundary, cell-classification, and remaining structural records have been fully specified and reviewed. No downstream generator contract should be finalized against an unapproved Building Layout Generator contract.

## 2. Contract-wide requirements

Every generated output must carry the universal generator contract fields:

- Investigation ID
- Contract Version
- Generator ID
- Generator Version
- Generation Seed
- Input References
- Output Data
- Validation Status
- Warnings
- Errors
- Generation Status

Generation states are: Pending, Generating, Validating, Approved, Failed, Recovery Required, and Superseded.

The output must use stable unique identifiers, the shared coordinate system, explicit references between connected entities, version information, and reproducible generation data. A downstream system must not have to infer a connection merely because two spaces are adjacent on the board.

Configuration conflicts and impossible constraints must be reported. The generator must not silently discard mandatory requirements or designer instructions.

## 3. Shared board coordinate system

- All floors, indoor rooms, corridors, outdoor areas, structures, and water-feature footprints use the same board-wide integer grid coordinate system.
- The origin is the top-left of the board; x increases to the right and y increases downward.
- Coordinates are zero-based.
- Cell identifiers use the form `r{row}c{column}`.
- Pixel positions and rendered dimensions are derived later; they are not authoritative architectural coordinates.
- Indoor and outdoor character positions share the same global row-and-column exclusion rules. Two characters cannot share a row or column merely because they are in different rooms, floors, or outdoor areas.
- A building may use a permitted non-rectangular footprint. Cells outside the selected footprint are explicitly identified rather than treated as ordinary empty playable cells.

## 4. Required output data groups

The completed contract must define records for the following groups.

### 4.1 Building identity

- Investigation ID and Building ID
- Building family and subtype
- Architectural profile/theme and variant
- Building generation seed and generator version
- Selected board profile and footprint reference
- Applicable configuration and override references

### 4.2 Building footprint

- Overall board-aligned building footprint and shape
- Dimensions and occupied coordinates
- Excluded/outside-footprint coordinates
- Relationships to detached structures and outdoor areas
- Any permitted footprint-mask reference

A footprint library is a reusable source of masks, not a mandatory template system. The generator may create a novel or unconventional footprint if all mandatory configuration and validation rules are satisfied.

### 4.3 Floor structure

- Unique Floor ID for each floor
- Floor type/name and vertical order
- Floor dimensions and occupied coordinates
- Relationships to adjacent floors
- Vertical connections serving that floor
- Explicitly isolated or inaccessible areas, where configured

Floors share the board coordinate system. A building's floor plans may differ; features such as staircases are not assumed to occupy identical coordinates on each floor.

### 4.4 Room definitions

Each room requires a unique Room ID across the entire building, including detached structures where they are part of that building layout. The room record must ultimately specify:

- Room ID and display name
- Room type and primary purpose
- Floor ID or Outdoor Area ID
- Grid footprint, boundary, dimensions, shape, and occupied coordinates
- Valid character-occupiable cells
- Blocked, reserved, or otherwise unavailable cells
- Room-level architectural attributes and relevant configuration references

A room has one distinct primary purpose. Room names and room-purpose rules are governed by the Building Requirements Library and the selected building profile. The generator must not combine unrelated purposes to force a layout to fit.


### 4.4.11 Floor vertical order and room elevation

Each indoor room inherits its vertical order from its assigned Floor ID. The floor record defines the building-wide vertical sequence and relationship between floors; the room record does not independently redefine that sequence.

For the initial release, rooms on the same floor are treated as being on the same playable elevation. Individual room-level height differences, ramps, and raised or lowered floor transitions are outside the initial release scope and may be considered in a later revision.

Outdoor terrain and floor-elevation changes remain separate from indoor floor ordering. The layout must not imply a playable elevation transition unless that feature is explicitly represented and supported by the applicable system.

### 4.4.10 Room-to-floor ownership

Every indoor room must belong to exactly one Floor ID. The room record must reference that Floor ID directly.

A room cannot belong to multiple floors. Where a physical architectural feature spans or connects floors—such as a staircase—each floor-specific space or section must be represented with its own appropriate floor relationship and linked through the feature's stable ID and explicit connection records.

Playable outdoor areas are not assigned an indoor Floor ID; they are identified through their Outdoor Area ID. Outdoor structures retain their own Structure ID and must explicitly identify the outdoor area or other space in which they are located, together with any floor/level relationship that applies to their design.

### 4.4.9 Room adjacency

The layout output must explicitly identify rooms that physically share a boundary, even when no doorway or traversable opening connects them.

A room-adjacency record must identify both Room IDs and the shared boundary segment or segments. Adjacency is based on shared horizontal or vertical grid edges; diagonal corner contact alone does not constitute room adjacency.

Room adjacency does not imply a traversable connection. Any doorway or open passage must be represented separately by the applicable Entrance and connection records. Shared boundary segments must be referenced consistently so the two room records do not create contradictory duplicate wall or boundary definitions.

### 4.4.8 Multiple room entrances

A room may have multiple entrances. There is no universal fixed maximum number of entrances per room.

Each entrance must be represented by its own unique Entrance ID and explicit connection record. The number, placement, and arrangement of entrances must satisfy the selected building profile, applicable architectural requirements, and connectivity validation.

For example, a Dining Room may have separate entrances connecting it to the Entrance Hall, Kitchen, and a garden or terrace. The generator must preserve all configured mandatory connections and report conflicts rather than silently omitting an entrance.

### 4.4.7 Room entrances

Each entrance into or out of a room must be represented as a distinct architectural connection record with its own unique Entrance ID.

An entrance record must identify:

- Entrance ID
- Connected Room ID and the ID of the other connected space, where applicable (such as another room, corridor, or outdoor area)
- Referenced room-boundary segment or segments
- Entrance type, such as single door, double door, or open doorway
- Grid position and width/footprint
- Reference to the associated Door ID when a physical door is present

Entrance records describe the connection between spaces and remain separate from the room record and the physical Door record. Door-specific properties—including door construction, leaf configuration, swing behaviour, and swing direction—belong to the Door record. An open doorway has no physical Door entity but must still be explicitly represented as an entrance connection.

The final connection schema must define endpoint references, direction/orientation where applicable, width, and how entrances are shared or referenced by both connected spaces without creating conflicting duplicate connections.

### 4.4.6 Room boundary segments

Room boundaries must be represented as individual grid-edge segments rather than as one indivisible perimeter object.

Each boundary segment must have a stable unique identifier and record its position and orientation along the room footprint. It must identify the boundary condition represented at that segment, such as:

- Solid wall
- Door opening or doorway, with a reference to the applicable Door record
- Open connection to another room, corridor, or playable space
- Exterior boundary
- Another explicitly defined architectural boundary type

Boundary segments must identify the adjacent space or exterior side where applicable, and reference connected spaces through their stable IDs. A doorway or open connection interrupts the solid boundary; it must not be represented as an ordinary solid wall at the same segment.

This segment-based representation supports irregular room footprints and allows the generator and validator to describe exactly where walls, doors, openings, and exterior edges occur. The final schema must define edge coordinates, orientation, endpoint references, and how shared boundaries between adjacent spaces are represented without contradictory duplicate records.

### 4.4.5 Room cell classifications

Every cell included in a room's footprint must receive a room-level availability classification:

1. **Playable:** A cell available for character placement and potentially object placement, subject to downstream rules and validation.
2. **Reserved:** A cell made unavailable by an architectural feature or other explicitly reserved building-layout element, such as a door footprint.
3. **Blocked:** A cell within the room footprint that is unavailable for character or object placement because of a blocking architectural or structural condition.

These classifications apply to the room's footprint cells. The final building-wide cell-classification model must define how room-level classifications relate to corridors, outdoor areas, structural features, and other cell uses, including precedence where features overlap or meet. The room record must identify the reason and associated feature for reserved or blocked cells so downstream systems do not have to infer why a cell is unavailable.

### 4.4.4 Room dimensions and area

Each room record must provide both:

- **Bounding dimensions:** The overall width and height of the smallest axis-aligned rectangle containing the room's complete grid-cell footprint.
- **Actual area:** The total number of grid cells included in the room's footprint.

The explicit list of footprint cells remains authoritative. Bounding dimensions and actual area are derived values and must agree with that footprint.

For irregular rooms, bounding dimensions must not be interpreted as meaning every cell inside the bounding rectangle belongs to the room. For example, an L-shaped room may have a 5-by-5 bounding rectangle while occupying only 18 grid cells.

### 4.4.3 Room identity, type, and display name

The room's permanent identity, room type, and player-facing display name are separate data fields.

- **Room ID:** A stable unique identifier for the room within the building, such as `ROOM-001`.
- **Room Type:** The standardized classification of the room, such as `Library`. This identifies what kind of room it is.
- **Display Name:** The human-readable name shown in the game or development tools, such as `The West Wing Library`.

Multiple rooms may share the same Room Type while retaining distinct Room IDs and Display Names. Display Names do not replace or determine the Room ID or standardized Room Type.

### 4.4.2 Room purpose

Each room must have exactly one mandatory primary purpose that defines its principal room identity and function. A room may also have zero or more optional secondary purposes where appropriate.

For example, a room may have the primary purpose "Library" and the secondary purpose "Reading Area". Secondary purposes provide additional descriptive or functional context; they do not replace or conflict with the room's primary identity.

The room record must identify the primary purpose separately from any secondary purposes. Valid room purposes and any restrictions are governed by the Building Requirements Library and the selected building profile.

### 4.4.1 Room footprint continuity

The exact set of grid cells assigned to a room is the authoritative definition of that room's footprint. Room dimensions and its bounding rectangle are derived from those cells; they are not substitutes for the explicit footprint.

Every room footprint must form one continuous connected area. Connectivity is determined by horizontal and vertical cell adjacency only. Diagonal contact alone does not establish continuity.

This rule permits irregular footprints, including L-shaped and T-shaped rooms, while preventing one Room ID from representing multiple disconnected areas. Architectural boundaries, walls, doors, and openings are represented separately from the room's cell footprint.

### 4.5 Corridors and circulation spaces

Corridors are real playable grid spaces, not merely gaps between rooms. Each corridor requires a unique Corridor ID and an explicit grid footprint.

The system must support:
- Configurable corridor width
- Straight, turning, irregular, and unconventional shapes
- Grid-based shapes that visually suggest curves
- Large intersections, open junctions, and shared circulation spaces
- Connections to rooms, other corridors, entrances, outdoor spaces, and vertical connections

All corridor-to-space connections must be explicitly recorded. Validation must ensure required circulation is connected and that no required space is unintentionally inaccessible.

### 4.5.7 Corridor-to-corridor connections

Corridors may connect to other corridors through the following arrangements:

- **Direct connection:** Two corridor spaces meet and connect directly.
- **Junction connection:** Two or more corridors connect through a separately identified Junction record.
- **Shared circulation connection:** Corridor spaces connect through a larger shared circulation space represented explicitly in the layout.

Every traversable corridor-to-corridor connection must be represented by explicit connection data identifying the connected Corridor IDs and, where applicable, the Junction ID or shared circulation-space ID. The record must identify the connection location and relevant boundary or opening segments.

Direct adjacency alone does not establish a traversable connection. The final schema must define how direct corridor connections and junction/shared-space footprints meet, and how shared cells or boundaries are represented without ambiguous ownership, duplicate connections, or contradictory cell classifications.

### 4.5.6 Corridor-to-outdoor-area connections

A corridor may connect directly to a playable outdoor area through an explicitly represented connection. Supported connection forms include:

- A doorway through an exterior wall, with a physical Door record where applicable
- An open passage without a physical door
- A gated connection, with a gate represented as an architectural feature
- A direct transition to a covered outdoor walkway or other playable outdoor circulation space

Each connection must identify the Corridor ID, Outdoor Area ID or other applicable outdoor-space ID, relevant boundary segment or segments, grid position, opening width/footprint, and connection type. Where a physical door or gate exists, the connection must reference its architectural feature record. Open connections have no physical Door entity.

These connections must be explicit; adjacency alone does not establish traversable access. The final schema must define how exterior boundaries are interrupted by entrances and how covered outdoor walkways are identified and related to outdoor-area and corridor records.

### 4.5.5 Direct corridor-to-room connections

A corridor may connect directly to a room through either:

- A physical doorway, represented by an Entrance record linked to the applicable Door record; or
- An open connection without a physical door, represented by an Entrance record identifying the connected spaces and opening.

Both connection types must be explicitly recorded and must identify the Corridor ID, Room ID, relevant boundary segment or segments, grid position, and opening width/footprint. A physical Door ID is included when a door exists; an open connection has no physical Door entity.

Direct corridor-to-room adjacency does not by itself establish a traversable connection. The explicit Entrance record is required in both cases.

### 4.5.4 Separately identified corridor junctions

A corridor junction is represented as a separately identifiable circulation space with its own unique Junction ID. The junction has an explicit grid-cell footprint and is referenced by the Corridor IDs that connect to it.

A junction is distinct from the corridor segments that meet there. Its footprint and connections must be represented explicitly so the layout and validation systems can identify where circulation routes meet, branch, or cross.

Junctions must use the shared board coordinate system and have their own cell classifications and boundary relationships. The final schema must define junction footprint continuity, how junction cells relate to corridor footprints at their connection points, and how shared cells or boundaries are represented without duplicate ownership or contradictory classifications.

### 4.5.3 Supported corridor shapes and arrangements

Corridor footprints may use any connected grid-cell arrangement that satisfies the building profile, mandatory architectural requirements, and validation rules. Supported arrangements include:

- Straight corridors
- L-shaped and U-shaped corridors
- T-junctions and cross-junctions
- Irregular and branching corridors
- Curved-looking corridors represented by connected grid cells
- Large open circulation spaces and shared junction areas

The explicit grid-cell footprint is authoritative for the corridor's shape. These forms are supported patterns, not a closed catalogue; additional connected arrangements may be used when architecturally appropriate.

Junctions and branches must be represented clearly in the corridor and connectivity data. The final schema must define whether a junction is part of one Corridor ID or a separately identified circulation space, and how corridor segments and junctions reference one another without ambiguous or duplicate connections.

### 4.5.2 Variable corridor width

Corridors support variable widths measured in grid cells. Width is derived from the corridor's explicit cell footprint and may vary along a corridor where the layout intentionally changes width.

The generator selects appropriate widths based on the building profile, architectural requirements, available space, and circulation needs. The Investigation Designer may override optional width preferences, provided the resulting layout continues to satisfy mandatory requirements and validation.

The system must support narrow passages, standard corridors, wide corridors, and grand circulation spaces. Example widths include 1 cell for a narrow passage, 2 cells for a standard corridor, 3 cells for a wide corridor, and 4 or more cells for a grand passage or large circulation space. These examples are descriptive rather than universal width assignments; applicable building profiles and configuration rules determine the appropriate values.

The corridor record must preserve the actual footprint so width changes, turns, and irregular sections can be represented accurately. A single corridor does not have to maintain one constant width throughout its entire length.

### 4.5.1 Corridor record foundation

Each corridor must have a unique Corridor ID and an explicit grid-cell footprint. The listed cells are the authoritative definition of the corridor's playable footprint. Bounding dimensions and actual area are derived from that cell list.

A corridor footprint must form one continuous connected area using horizontal and vertical cell adjacency; diagonal contact alone does not establish continuity. The corridor record must identify its Floor ID and distinguish playable cells from cells reserved or blocked by architectural features.

Corridor boundaries must be represented separately from the corridor's playable cell footprint. Boundary segments must identify their position, orientation, boundary condition, and adjacent space where applicable. Doors and open connections are represented through explicit entrance/connection records rather than inferred from proximity.

A corridor may connect multiple rooms and other corridors. The output must explicitly identify every connected space and support intersections, open junctions, shared circulation spaces, turns, and irregular corridor arrangements. A connected corridor network must not rely on adjacency alone to imply traversable connections.

The corridor record must remain distinct from room records even where a corridor adjoins or visually opens into a room. The final corridor schema will define how corridor branches and junctions are grouped or represented, how shared boundaries are referenced, and how intersections are identified without contradictory duplicate records.

### 4.6 Structural elements

Structural elements are separate architectural entities with stable IDs and defined footprints or boundary relationships. This group includes, as applicable:

- Walls and room boundaries
- Doors and open doorways
- Windows
- Exterior entrances and gates
- Staircases, flights, and landings
- Secret doors, concealed passages, and concealed architectural features
- Other approved architectural features

Walls and boundaries are not ordinary playable grid objects. A doorway is represented as an opening in the relevant boundary, with its door record linked to the spaces it connects.

The existing door design baseline remains applicable: doors have unique IDs, connected space IDs, type, width, orientation, swing behaviour/direction, and footprint. A single-leaf door uses one designated cell; a double-leaf door uses two adjacent designated cells. Door cells are unavailable for character placement. Swing arcs are visual only and do not reserve neighbouring cells. The completed contract must include the final door and boundary record schemas.

### 4.7 Room and space connectivity

The output must explicitly describe connections between:
- Rooms and corridors
- Rooms and other rooms where a direct opening exists
- Corridors and corridors
- Indoor spaces and outdoor areas
- Outdoor areas and walkways
- Structures and their surrounding playable spaces
- Floors through staircases or other approved vertical connections
- Secret spaces and their configured discovery connections

A connection record must identify both endpoints and the connection type or architectural mechanism. Adjacency alone is not proof of a traversable connection.

### 4.8 Occupancy and cell classification

The output must distinguish at least:
- Valid playable and character-occupiable cells
- Cells reserved by architectural features
- Blocked/unoccupiable cells
- Cells outside the building or playable footprint
- Decorative-only regions that do not consume playable cells

Staircase and landing cells are reserved and unavailable for character placement. Door cells are unavailable for character placement. Water-feature and structure rules are detailed below.

The final cell-classification schema, precedence rules for overlapping features, and complete handoff to Object Placement remain to be specified.

### 4.9 Validation information

The output includes validation status, results, warnings, and unresolved errors. Validation must cover individual spaces, building structure, connectivity, and the complete architectural layout. The Architectural Validation Engine validates the layout; it does not silently redesign or edit it. Invalid output must not proceed to Object Placement.

## 5. Staircase and vertical-connection requirements

### 5.1 Staircase identity and representation

- Each physical staircase has a unique Staircase ID within the building.
- A staircase may consist of multiple flights and landings.
- One Staircase ID links all of its floor sections.
- A staircase may change position, shape, and footprint between floors. Its footprints do not have to align vertically.
- Each floor section records its own footprint and the relevant flight/landing relationships.
- Staircase and landing cells are reserved and unavailable for character placement.
- Every landing must connect directly to a room or playable corridor on that floor.

### 5.2 Supported designs

The initial design supports straight, L-shaped, U-shaped, and spiral staircases, with further designs added to the staircase library over time. Footprints may vary by design, including grand, standard, service, and spiral forms.

A staircase's visual design should remain recognizable and consistent across its connected floors, even when its footprint changes.

### 5.3 Floor connections

- Staircases connect adjacent floors only; they cannot skip an intermediate floor.
- A building may contain multiple independent staircases, such as grand, service, and private staircases.
- A staircase may serve only selected floors. It is not required to extend through every floor.
- Every normally accessible floor must have at least one valid staircase connection to another floor.
- Any intentionally isolated or inaccessible floor/area must be explicitly declared in the applicable configuration and represented in the output.
- Each staircase connection must identify the Staircase ID, the connected floor sections, and the associated flights and landings.

Elevators/lifts and ramps/floor-elevation changes are deferred from the initial release. They may be considered in a later system revision.

## 6. Architectural themes and controlled variation

A fixed-architecture building theme preserves its architectural identity while allowing controlled structural variation.

For a themed building, the following are held consistent:
- Building identity and architectural style
- Overall footprint and floor arrangement
- Major rooms and their general locations
- Main corridors and circulation structure

The following may vary within the theme's approved boundaries:
- Staircase positions and designs
- Minor rooms and architectural details
- Characters, furniture, objects, clues, and investigation solutions

A theme may receive more detailed definitions later. The output must identify the selected theme and variant so that validation can enforce its declared constraints.

## 7. Playable outdoor areas

### 7.1 Outdoor-area identity and grid

- Each separate playable outdoor region has a unique Outdoor Area ID.
- Outdoor areas use the same global board coordinate system as indoor rooms.
- Outdoor areas may extend beyond the building footprint while remaining aligned to the board grid.
- Outdoor areas may have regular, irregular, or unconventional footprints, including L-shaped, T-shaped, and grid-based curved-looking forms.
- Separate bounded outdoor regions are represented separately and connected explicitly where movement is possible. Examples include Main Lawn, Rose Garden, Ornamental Garden, and Garden Walkway.

Outdoor areas are genuine playable spaces, not decorative scenery. Valid cells may contain characters, objects, clues, and evidence. The global row-and-column exclusion rules apply across indoor and outdoor locations.

### 7.2 Boundaries and connections

Outdoor boundaries may be walls, fences, railings, hedges, landscaping, property boundaries, natural boundaries, or open boundaries. A boundary is distinct from the playable cells and does not automatically make every cell along it unplayable.

Partially open boundaries are supported. Outdoor regions may connect directly without a door or gate. Every connection must nevertheless be explicitly recorded, including open connections.

Outdoor areas may connect to indoor rooms, other outdoor areas, playable walkways/corridors, and outdoor structures.

### 7.3 Terrain layer

Supported terrain includes grass, gravel, paving stones, concrete, sand, wooden decking, and may later include dirt, mulch, cobblestones, and decorative stone.

- Terrain is an independent visual/surface layer, not an object.
- Terrain aligns to the shared grid and does not itself consume playable cells.
- Different terrain types may meet within one outdoor area.
- Terrain generation is automatic, based on architecture and object/feature placement.
- The Investigation Designer may specify preferences and override individual terrain assignments.
- Terrain should form coherent transitions and practical surfaces around paths, entrances, fountains, seating, gazebos, and other features.

### 7.4 Outdoor object occupancy

Outdoor objects use the same occupancy classes as indoor objects:
- Occupying objects reserve their designated cells.
- Unoccupiable objects block their designated cells.
- Decorative objects do not consume playable cells.

The outdoor object library may include benches, fountains, statues, flower beds, hedges, gazebos, pergolas, sheds, and poolside items. The Building Layout Generator identifies architectural and terrain context; the Object Placement Generator handles object instances and their occupancy in its own contract.

## 8. Water features

### 8.1 Supported categories

The initial outdoor water-feature categories are:
- Ponds
- Streams
- Decorative pools
- Fountains
- Swimming pools
- Hot tubs

Each water feature has a unique Water Feature ID, a grid-aligned footprint, and a defined boundary.

### 8.2 Occupancy rules

- Ponds, streams, decorative pools, and fountains are unoccupiable; their footprints do not permit character placement.
- Swimming pools and hot tubs are playable/occupiable spaces. Their playable cells align with the master board grid and may form irregular footprints.
- The visual pool outline may be circular, oval, oblong, kidney-shaped, rounded rectangular, or custom. The visual boundary/edging must be distinguished from the actual grid-cell footprint.
- Pool depth is decorative only in the initial release and has no gameplay significance.
- Multiple characters may occupy different valid cells within the same swimming pool or hot tub, subject to the normal global row-and-column exclusion rules.

### 8.3 Pool access and surrounding features

Every swimming pool and hot tub must have at least one designated entry/exit point. Larger or more complex designs may have multiple access points.

Each access point has defined grid coordinates and footprint, connects to surrounding playable deck/paving/terrain, and must remain usable and unobstructed.

Poolside features may include decks/paving, loungers, tables/chairs, diving boards, ladders/steps, fences, and gates. Their occupancy classification follows the same occupying, unoccupiable, and decorative rules as other objects. Terrain/decking remains a separate surface layer.

Decorative water features reserve their footprint and do not allow character placement. Surrounding terrain must transition coherently.

## 9. Outdoor structures

### 9.1 Identity and structure

Supported outdoor structures include gazebos, pergolas, garden pavilions, and garden sheds. Each structure has a unique Structure ID and records:
- Architectural footprint and grid-aligned cells
- Playable and blocked cells, where applicable
- Structural boundaries and entrances
- Occupancy classification for relevant cells/features
- Connections to surrounding outdoor areas and other spaces
- Visual design and applicable theme references
- Flooring/surface definition, where present

Gazebos, pavilions, and garden sheds may contain playable interior spaces. Pergolas may provide an open covered playable area. A structure may be enclosed, open, or a mixture where architecturally appropriate.

### 9.2 Direct connections and shared boundaries

Structures may connect directly to one another, outdoor areas, walkways/corridors, and indoor rooms where appropriate.

Adjacent structures or a structure adjoining a garden/patio should not receive an unnecessary thick wall or barrier where the design calls for a direct open connection. Shared boundaries must be represented appropriately; open connections remain explicit in the connectivity data. Doors or gates are used where the architectural design calls for them.

Multiple entrances/exits are supported. Each entrance/exit is explicitly recorded and identifies the connected space; doors or gates are included where appropriate.

### 9.3 Flooring and windows

A structure may use its own floor surface independently of surrounding terrain—for example, stone flooring in a gazebo, decking under a pergola, tiles in a pavilion, or concrete in a shed. Flooring aligns to the shared grid, does not itself consume playable cells, and transitions naturally to surrounding terrain. The designer may express preferences; otherwise the generator selects a coherent surface.

Enclosed outdoor structures may contain windows. They use the existing architectural window system; no separate outdoor window system is required.

### 9.4 Roofs and visibility

Supported roof forms include flat, pitched, gabled, domed, decorative, and pergola-style open roofs.

Roofs are visual architectural features. They do not consume playable grid cells and must not obstruct ordinary gameplay visibility.

**Ordinary gameplay visibility remains open at all times.** Walls and roofs must not obscure characters, objects, or clues during normal play. There are no manual player hide/show controls.

**Secret areas are the deliberate exception.** A roof or other architectural feature may conceal a pre-generated hidden space until the player discovers it through the clue-directed Secret Discovery System. On successful discovery, the concealing feature visibly opens or transforms to reveal the hidden space, showing how it was concealed. For example, an attic roof may open or shift, or a concealed shed roof/wall may move to expose a hidden compartment.

The hidden architecture is generated with the original building. Discovery reveals it without regenerating or rearranging the map. Secret spaces remain optional bonus content and do not become character travel routes or affect the main investigation solution/win conditions.

## 10. Character placement constraints passed through the layout

Investigation Designer character placement instructions are generation-specific constraints, not permanent character-to-map bindings. The layout/generation pipeline must preserve and validate the selected constraint level:

1. **Exact grid cell:** the character must be assigned to the specified cell.
2. **Specific room:** the character must be placed somewhere within the specified room; the generator selects a valid cell.
3. **Specific floor:** the character must be placed somewhere on the specified floor; the generator selects a valid room and cell.

The generator must work around these instructions and validate that all constraints can be satisfied. If they conflict with the layout or one another, it reports the conflict rather than silently overriding an instruction.

Resetting a puzzle restores the exact generated arrangement. Generating a new puzzle creates a fresh arrangement while continuing to respect saved generation constraints.

## 11. Secret architecture handoff

Secret rooms and passages are concealed architectural spaces generated as part of the original layout. They are not created or moved when discovered.

The layout output must preserve:
- Stable IDs for concealed spaces and their architectural mechanisms
- Their actual grid footprints and structural relationships
- Their configured connections to ordinary rooms, other secret spaces, or both
- The concealing feature and its reveal transformation
- References needed by the Secret Discovery System to associate clue-directed discovery with the correct mechanism and space

Secret discoveries are optional bonus content. They may reveal a hidden accomplice, optional evidence, or a secret treasure/object. They do not alter the main investigation solution or create character travel routes.

## 12. Validation requirements

At minimum, the final validator must confirm:

- All mandatory building, floor, room, and footprint requirements are satisfied.
- Every entity ID is unique within its required scope.
- Every room and playable area has a valid grid footprint and does not overlap incompatible architecture.
- Every room/corridor/area has valid cell classifications.
- Required circulation and explicit connections are complete.
- Doors, walls, windows, gates, and boundaries are architecturally consistent.
- Staircases connect only adjacent floors, their sections share the correct Staircase ID, all landings connect to playable spaces, and every normally accessible floor has a valid vertical connection.
- Outdoor areas and structures remain aligned to the global board grid.
- Outdoor boundaries and open connections are represented explicitly.
- Water features and pool access points obey their occupancy and accessibility rules.
- Structure flooring and terrain layers do not incorrectly consume playable cells.
- Ordinary gameplay visibility remains unobstructed; only configured secret spaces may be concealed.
- Secret spaces are pre-generated and revealable without map regeneration or rearrangement.
- Character placement constraints can be satisfied, or a clear conflict is returned.
- No invalid layout is passed to Object Placement.

The Architectural Validation Engine validates; it does not silently repair or reinterpret the design. Any correction/recovery must follow the established generation recovery rules and be recorded.

## 13. Current completion status and remaining contract work

### Consolidated and accepted in this working specification

- Shared coordinate system and major output data groups
- Staircase identity, multi-flight representation, floor connections, and landing rules
- Architectural theme consistency and controlled variation
- Playable outdoor regions, boundaries, and explicit connections
- Outdoor terrain layer and automatic generation with designer overrides
- Water-feature categories, occupancy rules, pool access, and poolside features
- Outdoor structures, direct connections, flooring, windows, roof forms, and visibility rules
- Secret-area concealment and visual reveal transformation
- Generation-specific character placement constraints

### Still requiring detailed schema design and approval

1. Exact room, corridor, doorway, wall/boundary, window, entrance, and connection record fields.
2. Exact per-cell classification model, including precedence when multiple structural features touch or overlap.
3. The final structural-feature catalogue and which generator owns each feature.
4. The complete output-to-Object Placement handoff, including reserved cells, eligible cells, object footprints, and validation metadata.
5. A complete worked example of a generated building output and its validation report.
6. Final review and explicit approval of the complete Building Layout Generator Output Contract.

**Next design focus:** formalize the exact room, corridor, and connection records, then finalize the cell-classification and Object Placement handoff. Do not begin implementation or finalize the Object Placement Generator contract until this contract is approved.
