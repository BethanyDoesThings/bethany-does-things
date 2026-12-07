# Deducto Building Requirements Library

**Version:** 1.0.1  
**Status:** Design baseline — subtype catalog and non-mansion requirements are proposed defaults for review  
**Branch:** homepage-development  
**Purpose:** Define the room requirements and architectural features that Building Layout Generator and Room/Map Generator use when creating Deducto locations.

---

## 1. Design principles

1. Every building belongs to a **building family** and may have one or more **specialized subtype tags**. A subtype refines the family requirements; it does not require a separate generator.
2. A building's room plan is assembled from requirements before rooms are placed on the board.
3. Every room has one distinct primary purpose. Do not combine unrelated purposes into one room (for example, Kitchen + Dining Room or Bedroom + Office).
4. A room may have architectural or furnishing variations while retaining its primary purpose (for example, a modern, traditional, luxury or industrial Kitchen).
5. Room display names are unique within a building by default. **Guest Bathroom is the explicit exception:** multiple separate rooms may use this display name when the selected layout requires them. Every instance must retain its own unique stable room ID. No other repeated room name is permitted unless a separate explicit exception is approved.
6. Room requirements are evaluated at building, floor and subtype level.
7. Requirements must be compatible with the selected board profile, footprint, building age/condition, number of floors and difficulty.
8. The generator must never silently omit a mandatory room. If the chosen footprint cannot support the requirements, it must select a compatible layout, adjust permitted optional rooms, or report that the configuration is invalid.
9. Room IDs are stable identifiers independent of display names (for example, ROOM-001). IDs are unique across all floors and detached structures within a building.
10. Corridors, doors, windows, staircases, entrances and secret passages are separate architectural entities with their own stable IDs.
11. The Building Requirements Library describes what a building needs. Building Layout Templates describe where those spaces go. The Room/Map Generator creates the actual grid layout.

## 2. Requirement levels

| Level | Meaning | Generator behaviour |
|---|---|---|
| Mandatory | Must exist for the building configuration to be valid | Include before layout placement; validation failure if absent |
| Conditional | Becomes mandatory when its stated condition applies | Evaluate condition, then include and validate |
| Optional | May be included when space, subtype and layout allow | Select according to template, size and generation rules |

Optional rooms are not guaranteed. The generator should use size bands and subtype preferences to decide how many to include.

## 3. Shared configuration dimensions

Each building definition can be combined with:

- **Building family:** Mansion, Hospital, Bunker, Residential House or Commercial.
- **Specialized subtype:** for example, Hotel or Warehouse.
- **Board profile:** Easy 6×6, Standard 8×8, Intermediate 12×12, Advanced 16×16, Large 20×20 or Extra Hard 40×40.
- **Building size:** compact, medium, large or expansive, constrained by the selected board profile and footprint.
- **Floor count:** one or more floors, as supported by the selected template.
- **Age:** newly constructed, modern, mid-century, older/historic or antique.
- **Condition:** newly renovated, well maintained, generally maintained, worn/deteriorating, neglected or abandoned/derelict.
- **Architectural style:** building-wide style inherited by rooms, with compatible room-level variations.
- **Environment:** lighting, weather, time of day, atmosphere and power conditions. These are owned by the separate Investigation Environment System.

Difficulty does not independently redefine a building's purpose. It may affect layout complexity, number of rooms, optional spaces, secrets and the amount of information supplied by clues.

## 4. Building family requirements

The following are the initial library defaults. The Mansion requirements reflect decisions already approved during design. Requirements for the other families are proposed starting rules and should be reviewed as their templates are designed.

### 4.1 Mansion — MANSION

**Approved baseline**

**Mandatory — building-wide**
- Entrance Hall
- Living Room (one mandatory Living Room for the entire mansion)
- Dining Room
- Kitchen
- At least one Bedroom

**Mandatory — per floor**
- At least one Bathroom on every occupied floor. A Basement used exclusively for non-habitable purposes (such as utility, storage or a Wine Cellar) does not count as an occupied floor for this requirement. If a Basement contains habitable accommodation, it must have at least one Bathroom accessible from shared circulation.

**Optional**
- Additional Bedrooms
- Additional Bathrooms, including repeatable Guest Bathrooms where permitted by the selected template
- Library
- Study
- Dressing Room
- Pantry
- Sitting Room
- Drawing Room
- Family Room
- Entertainment Room
- Sunroom
- Laundry Room
- Utility Room
- Conservatory
- Wine Cellar (Basement-only; a mansion without a Basement cannot contain a Wine Cellar)
- Ballroom
- Gallery
- Servants' Quarters

**Additional rules**
- A grand Entrance Hall may transition into narrower connecting hallways.
- Larger mansions may contain additional reception and relaxation rooms, but these must have distinct primary purposes and names rather than being duplicate Living Rooms.
- Guest Bathroom is the sole approved repeated room display name. Multiple Guest Bathrooms may be included when a template or footprint supports them; each remains a separate room with a unique ID.
- Examples include Sitting Room, Drawing Room, Family Room, Entertainment Room and Sunroom.
- Mansion layouts may be single-floor or multi-floor. The Building Layout Generator selects the floor count and a compatible template.
- Every additional floor must have a valid vertical connection, such as a staircase. Staircases are occupiable physical locations represented consistently on the connected floors and are handled by the location-deduction system.
- A floor's room plan must be connected according to the building's architectural layout.
- Wine Cellars are permitted only in a Basement; if no Basement is configured, no Wine Cellar may be generated.

### 4.2 Hospital — HOSPITAL

**Proposed family baseline**

**Mandatory — building-wide**
- Main Entrance / Reception
- Patient Room or Ward
- Nursing Station
- Examination Room
- Staff Room

**Conditional**
- At least one Bathroom on every occupied floor.
- Waiting Room when the subtype includes outpatient, emergency or visitor-facing services.
- A dedicated clinical support room when a selected department requires it.
- Vertical circulation (stairs and/or lifts as represented in the map model) when the building has multiple floors.

**Optional**
- Emergency Department
- Operating Theatre
- Intensive Care Unit
- Pharmacy
- Laboratory
- Imaging Department
- Doctors' Offices
- Consultation Room
- Recovery Room
- Medical Records
- Supply / Storage Room
- Cafeteria
- Staff Lounge
- Maintenance / Utility Room
- Morgue

**Specialized subtypes**
- General Hospital
- Emergency Hospital
- Surgical Hospital
- Children's Hospital
- Teaching / University Hospital
- Psychiatric Hospital
- Rehabilitation Hospital
- Specialist Clinic

**Subtype guidance**
- Emergency Hospital: Emergency Department and triage spaces become mandatory.
- Surgical Hospital: Operating Theatre and Recovery Room become mandatory.
- Children's Hospital: Patient spaces and clinical rooms use the children's-care variant.
- Teaching / University Hospital: Teaching Room or Lecture Room becomes conditional or mandatory according to the selected template.
- Psychiatric Hospital: Patient accommodation, observation and consultation spaces are emphasized; use subtype-appropriate room naming.
- Rehabilitation Hospital: Therapy / Rehabilitation Room becomes mandatory.
- Specialist Clinic: Patient Room/Ward may be replaced by a mandatory set of Examination / Consultation Rooms appropriate to the clinic. This is a subtype override, not a combined-purpose room.

### 4.3 Bunker — BUNKER

**Proposed family baseline**

**Mandatory — building-wide**
- Main Entrance / Security Checkpoint
- Operations / Control Room
- Living Quarters
- Kitchen or Mess Hall
- Sanitation Facility

**Conditional**
- At least one Bathroom / Sanitation Facility on every occupied living floor or habitation section.
- Generator / Power Room when the bunker is configured as self-powered.
- Air Filtration / Life-Support Room when the bunker is sealed or independently habitable.
- Vertical circulation when the bunker has multiple levels.

**Optional**
- Communications Room
- Medical Room
- Equipment Storage
- Generator Room
- Workshop
- Laboratory
- General Storage
- Food Storage
- Water Treatment Room
- Observation Room
- Briefing Room
- Recreation Room
- Decontamination Room
- Emergency Escape Passage
- Secret Room or Hidden Passage

**Specialized subtypes**
- Civil Defence Shelter
- Military Command Bunker
- Research / Scientific Bunker
- Private Survival Shelter
- Government Continuity Facility
- Underground Industrial Facility

**Subtype guidance**
- Civil Defence Shelter: shared habitation, sanitation, food and water storage are emphasized.
- Military Command Bunker: Operations / Control and Communications are mandatory; secured Equipment Storage may be included.
- Research / Scientific Bunker: Laboratory becomes mandatory.
- Private Survival Shelter: self-sufficiency spaces (food, water and power) become conditional or mandatory based on autonomy level.
- Government Continuity Facility: Operations / Control, Communications and secure records spaces are mandatory.
- Underground Industrial Facility: Workshop and relevant utility / equipment rooms become mandatory.

### 4.4 Residential House — RESIDENTIAL

**Proposed family baseline**

**Mandatory — building-wide**
- Entrance / Foyer
- Living Room
- Kitchen
- At least one Bedroom
- At least one Bathroom

**Conditional**
- At least one Bathroom on each occupied floor when the selected house template or subtype requires floor-level facilities.
- Dining Room when the subtype or template is designed with a separate dining space.
- Garage when the building configuration includes an attached garage.
- Vertical circulation when the house has multiple floors.

**Optional**
- Additional Bedrooms
- Additional Bathrooms
- Dining Room
- Family Room
- Study / Home Office
- Laundry Room
- Pantry
- Garage
- Basement
- Guest Room
- Sunroom
- Playroom
- Workshop
- Utility Room
- Conservatory

**Specialized subtypes**
- Detached Family Home
- Townhouse
- Cottage / Cabin
- Farmhouse
- Luxury Residence
- Duplex
- Apartment / Condominium Unit
- Heritage Home

**Subtype guidance**
- Townhouse: narrow or vertically arranged layout; stairs are required when multiple floors are used.
- Cottage / Cabin: compact footprint; fireplace / heating area may be included as a feature or dedicated room when the layout warrants it.
- Farmhouse: Pantry, Utility Room, Mudroom or attached outbuilding may be included.
- Luxury Residence: additional reception, leisure and service rooms become more likely as size increases.
- Duplex: define whether the map represents one unit or the whole building before applying room requirements.
- Apartment / Condominium Unit: use the unit's own Entrance, Living Room, Kitchen, Bedroom and Bathroom requirements; shared building facilities are not included unless the selected map explicitly covers common areas.
- Heritage Home: architectural style and age influence room variations, not the fundamental room-purpose rules.

### 4.5 Commercial — COMMERCIAL

**Proposed family baseline**

**Mandatory — building-wide**
- Main Entrance
- Primary Business / Work Area
- Staff Facilities

**Conditional**
- Reception / Customer Service Area for visitor-facing or appointment-based subtypes.
- At least one Bathroom on every occupied public/staff floor, according to the selected building configuration.
- Storage / Receiving Area when the subtype handles physical goods.
- Vertical circulation when the building has multiple floors.

**Optional**
- Offices
- Meeting Rooms
- Conference Room
- Break Room
- Staff Room
- Storage Room
- Server / Equipment Room
- Cafeteria
- Security Room
- Loading / Receiving Area
- Customer Waiting Area
- Maintenance / Utility Room

**Specialized subtypes**
- Office Building
- Hotel
- Retail Store
- Shopping Centre
- Warehouse / Distribution Centre
- Restaurant / Café
- Bank / Financial Institution
- School / Training Centre
- Museum / Gallery
- Entertainment Venue

**Subtype guidance**
- Office Building: Reception, Work Area and Meeting Room are mandatory; individual offices and open-plan areas depend on the template.
- Hotel: Reception, Guest Room, Housekeeping / Service Room and Guest Bathroom provision are mandatory. Restaurant, kitchen, conference and leisure facilities are optional or size-dependent.
- Retail Store: Sales Floor and Stockroom are mandatory; Customer Service is conditional on store type.
- Shopping Centre: common circulation, multiple retail units and shared public facilities are represented as distinct spaces; individual stores may be generated as sub-units.
- Warehouse / Distribution Centre: Storage / Warehouse Floor and Loading / Receiving Area are mandatory; Office and Staff Facilities are included as required by the template.
- Restaurant / Café: Dining Area, Kitchen and Staff Facilities are mandatory; customer washrooms are conditional on the subtype and layout.
- Bank / Financial Institution: Customer Service Area, Staff Work Area and Secure Records / Equipment Room are mandatory; secure rooms are architectural spaces, not gameplay instructions.
- School / Training Centre: Classroom / Training Room, Staff Room and Reception / Entrance are mandatory; specialist rooms are subtype-dependent.
- Museum / Gallery: Exhibition Space, Reception and Collection / Storage Room are mandatory.
- Entertainment Venue: Main Public Area, Staff Facilities and Service / Backstage Area are mandatory.

## 5. Subtype and requirement resolution

A specialized subtype refines its parent family. It may add requirements, make optional rooms conditional, or explicitly replace a family-level requirement when the building's function makes that necessary.

Resolution order:

1. Load the building family's baseline.
2. Apply the selected subtype's additions, conditions and explicit overrides.
3. Apply floor-count and building-configuration conditions.
4. Apply selected departments, facilities or features.
5. Build the final required-room plan.
6. Add optional rooms only after all mandatory and conditional requirements are satisfied.
7. Pass the room plan to the selected Building Layout Template.

A subtype must not silently contradict its parent. Any replacement must be declared as an explicit override with a reason.

## 6. Size and board-profile scaling

The six board profiles are available to all families, but not every building/subtype/template must fit every profile.

- **Easy (6×6) and Standard (8×8):** compact buildings and simplified layouts; include all mandatory spaces for the chosen subtype. Do not remove requirements to force a fit.
- **Intermediate (12×12) and Advanced (16×16):** support more rooms, larger circulation areas and additional optional spaces.
- **Large (20×20):** supports larger buildings, multiple wings and more specialized rooms.
- **Extra Hard (40×40):** supports expansive buildings, multiple floors, detached structures and optional secret architectural features.

The selected template must declare compatible board profiles. If a subtype's mandatory requirements cannot fit a profile, mark that combination unsupported and choose a compatible template/profile rather than generating an invalid building.

## 7. Multi-floor and location-deduction requirements

- Each floor has its own room layout and floor identifier.
- Room and architectural IDs are unique across the entire building, not restarted on each floor.
- Every additional floor must have valid vertical connections where required by its template.
- A staircase is one physical occupiable location with one stable ID, even though its location is represented on each connected floor.
- The Deduction Engine treats a staircase as one location, not two independent character locations.
- Clues may refer to floors, room purposes, relationships or other location restrictions. They must provide information for deduction, not directly disclose exact character locations.
- The actual map contains all rooms, connections and secrets. The discovered map reveals only what the player has uncovered.
- Detached Extra Hard structures are separate buildings within the overall map and have their own internal layouts and entrances.

## 8. Validation rules

A generated building is valid only when:

- Every mandatory requirement is satisfied.
- Every active conditional requirement is satisfied.
- Every room has one distinct primary purpose.
- Every room has a stable unique ID.
- Room display names are unique within a building, except that multiple Guest Bathrooms are permitted; each Guest Bathroom must have a distinct stable room ID.
- Every room is placed within the permitted footprint and does not overlap another room.
- Room cells form a connected room shape.
- Required rooms and corridors are connected according to the selected template.
- Every occupied floor meets its applicable requirements.
- Multi-floor connections are valid.
- Doors, open doorways, exterior entrances, windows and walls are architecturally consistent.
- No unintended empty or unusable cells remain.
- Secret rooms/passages, if generated, are represented in the actual map and correctly hidden from the initial discovered map.
- Any mandatory secret discovery is achievable and cannot soft-lock the investigation.

If validation fails, attempt a targeted repair and validate again. If repair fails, regenerate the affected layout section or reject the template/configuration. Record repair attempts for debugging.

## 9. Separation of responsibilities

| System | Responsibility |
|---|---|
| Building Requirements Library | Defines mandatory, conditional and optional room needs |
| Building Layout Library | Stores handcrafted architectural arrangements and compatibility |
| Building Layout Generator | Selects a suitable layout template and adapts it to the building configuration |
| Room/Map Generator | Places rooms, corridors and architectural entities on the board |
| Object Placement Generator | Places furniture, objects and other occupiable / blocking items |
| Investigation Generator | Creates characters, locations, clues and a uniquely solvable investigation |
| Deduction Engine | Evaluates valid location possibilities and clue logic |
| Investigation Environment System | Controls atmosphere, lighting, weather, time and surrounding artwork |

## 10. Initial specialized subtype catalog

The first subtype catalog is:

- **Mansion:** Traditional Estate Mansion; Country Mansion; Urban Mansion; Historic Manor.
- **Hospital:** General; Emergency; Surgical; Children's; Teaching / University; Psychiatric; Rehabilitation; Specialist Clinic.
- **Bunker:** Civil Defence; Military Command; Research / Scientific; Private Survival; Government Continuity; Underground Industrial.
- **Residential:** Detached Family Home; Townhouse; Cottage / Cabin; Farmhouse; Luxury Residence; Duplex; Apartment / Condominium Unit; Heritage Home.
- **Commercial:** Office Building; Hotel; Retail Store; Shopping Centre; Warehouse / Distribution Centre; Restaurant / Café; Bank / Financial Institution; School / Training Centre; Museum / Gallery; Entertainment Venue.

This catalog is expandable. Adding a subtype should normally mean adding data and a compatible layout template, not creating a new generator.

## 11. Implementation boundary and next work

This document establishes the design library only. It does not yet implement runtime configuration or alter the existing gameplay prototype.

Recommended next steps:

1. Review and approve the proposed requirements for Hospital, Bunker, Residential House and Commercial.
2. Complete the Central Hall Mansion template (MNS-001) using the approved Mansion requirements.
3. Define a structured data schema for the library.
4. Implement the library as data-driven configuration with validation tests.
5. Connect the Building Layout Generator and Room/Map Generator to the library.

**Foundational gameplay principle:** The clues provide information. The player does the detective work.
