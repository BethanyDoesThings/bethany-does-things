# MNS-001 — Central Hall Mansion

**Template version:** 1.0.0  
**Building family:** Mansion  
**Template status:** Architectural baseline approved for further layout design  
**Branch:** homepage-development  
**Related specification:** docs/deducto-building-requirements-library.md

---

## 1. Template identity

MNS-001 is a structured, handcrafted mansion layout organized around a prominent central Entrance Hall. The Entrance Hall transitions into narrower connecting hallways that distribute access to the mansion's wings and rear spaces.

The template defines architectural relationships and placement zones. It does not prescribe a single fixed grid arrangement for every board size. The Building Layout Generator selects a compatible footprint and adapts the template while preserving its defining structure.

## 2. Standard floor configuration

The approved standard configuration is:

| Mansion size | Standard floor configuration |
|---|---|
| Small | 1 floor |
| Medium | 2 floors |
| Large | 2 floors |
| Expansive | 3 floors, with an optional basement |

The Building Layout Generator may select a different supported configuration when a handcrafted variant or investigation calls for it, but these are the default targets for MNS-001.

### Multi-floor rules

- Every floor has its own room layout and floor identifier.
- Room IDs are unique across the entire mansion, not restarted on each floor.
- Every occupied floor must contain at least one Bathroom. A Basement used exclusively for non-habitable purposes (such as utility, storage or a Wine Cellar) does not count as an occupied floor for this requirement. If the Basement contains habitable accommodation, it must contain at least one Bathroom accessible from shared circulation.
- The mansion as a whole must contain at least one Bedroom.
- The mansion as a whole must contain one mandatory Living Room. Additional reception and relaxation spaces are permitted, but they must have distinct primary purposes and names.
- Every additional floor must connect to the rest of the building through a valid vertical connection.
- A staircase is one physical occupiable location with one stable ID, represented consistently on each floor it connects. The Deduction Engine treats it as one location.
- A basement, when present, must have a valid staircase or other defined vertical connection. Basement access must not be assumed to exist merely because a basement is configured.
- Floor plans should remain architecturally plausible and internally connected.

## 3. Mandatory room requirements

### Building-wide mandatory rooms

- Entrance Hall
- Living Room — exactly one mandatory Living Room for the entire mansion
- Dining Room
- Kitchen
- At least one Bedroom

### Per-floor mandatory rooms

- At least one Bathroom on every occupied floor

### Optional rooms

- Additional Bedrooms
- Additional Bathrooms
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
- Wine Cellar
- Ballroom
- Gallery
- Servants' Quarters

Optional room selection is driven by mansion size, subtype, floor count, available footprint and the selected layout variant. Optional rooms must never displace mandatory rooms.

Larger mansions may include additional specialized optional rooms such as a Ballroom, Conservatory, Wine Cellar and Entertainment Room. The generator should select these spaces according to the mansion's size, architectural style/subtype and available footprint; they are not required in every large mansion, and multiple combinations should be possible.

## 4. Architectural organization

### Central Entrance Hall

- The main entrance opens into a prominent Entrance Hall.
- The Entrance Hall is the primary architectural focal point.
- For every multi-floor MNS-001 configuration, a prominent grand staircase is located within the Entrance Hall.
- The grand staircase is visible from the main entrance and is a defining architectural feature of the mansion.
- The staircase must be integrated into the Entrance Hall layout without blocking the main circulation routes or room access.
- It transitions into narrower connecting hallways.
- It provides access to the main circulation system and selected public rooms.

### Left and right wings

The template uses two principal wings connected to the central hall/corridor system.

**Suggested left-wing functions**
- Living Room
- Library
- Study
- Sitting Room or Drawing Room

**Suggested right-wing functions**
- Dining Room
- Kitchen
- Pantry
- Service / Utility spaces

These are preferred zones, not absolute rules. A compatible handcrafted variant may reverse or rearrange wing assignments while preserving the central-hall concept.

### Rear section

- The rear section may contain additional rooms, utility spaces and secondary circulation.
- A secondary exterior entrance may be placed where the selected variant and building purpose support it.
- Rear spaces must connect to the main circulation system.

### Standard two-floor room allocation

**Ground floor — public and reception areas**
- Entrance Hall with the prominent grand staircase.
- One Living Room.
- Dining Room.
- Kitchen.
- A service Bathroom positioned near the Kitchen and other service areas.
- One or more Guest Bathrooms, positioned for convenient access from the main public areas whenever mansion size and available footprint permit; multiple Guest Bathrooms are allowed when supported by the layout.
- Guest Bathrooms must be accessible from shared circulation areas rather than through private rooms. The separate Service Bathroom does not replace a Guest Bathroom.
- Library and Study are optional rooms, not standard mandatory inclusions. The Building Layout Generator should consider adding them as mansion size and available footprint increase.
- Other optional rooms may be added when the footprint supports them, such as Pantry, Sitting Room or Laundry Room.

**Upper floor — private accommodation**
- Exactly three Bedrooms in the standard two-floor configuration.
- The preferred arrangement places the Master Bedroom toward the rear of the upper floor, with the two additional Bedrooms on opposite sides of the upper-floor hallway.
- Bathroom arrangements vary by mansion layout: some have one shared Bathroom serving all three Bedrooms; others have two or three Bathrooms, with one shared Bathroom and one or two Bedroom ensuites.
- A shared Bathroom must be accessible from the hallway. An ensuite is accessed directly from its associated Bedroom.
- Optional rooms may be added when the footprint supports them, such as a Dressing Room, Sitting Room or Study.
- No open gallery overlooking the Entrance Hall is included in this standard arrangement.

The preferred bedroom positions are a layout guideline, not fixed coordinates or immutable room assignments. The Building Layout Generator may vary the positions of all three Bedrooms between generated layouts, provided that the upper floor remains architecturally coherent, circulation and room access remain valid, and the required room count and bathroom access rules are preserved.

This is the standard allocation baseline. Other MNS-001 sizes and handcrafted variants may adapt the allocation while preserving all building-wide and per-floor requirements.

### Bedrooms and bathrooms

- The standard two-floor configuration places three Bedrooms on the upper floor.
- Other variants may place bedrooms on the ground floor or distribute them across multiple floors.
- At least one Bedroom must exist in the mansion.
- Every occupied floor must have at least one Bathroom.
- On the ground floor, include a Service Bathroom near the Kitchen/service areas, plus one or more Guest Bathrooms near the public areas whenever mansion size and available footprint permit. Multiple Guest Bathrooms are permitted when supported by the layout.
- Upper-floor bathroom arrangements may vary by generated layout: one shared Bathroom, or two to three Bathrooms consisting of one shared Bathroom plus one or two ensuites.
- Shared/general-use Bathrooms are accessed from a hallway or shared circulation space; ensuites are accessed directly from their associated Bedrooms.
- Bathrooms are separate rooms with their own primary purpose.

## 5. Room dimension standards

Room dimensions are measured in grid cells. Each room type has a minimum size and a preferred size. The Building Layout Generator must never generate a room below its minimum dimensions. Preferred dimensions are targets when the selected footprint provides sufficient space; larger rooms are permitted where appropriate.

### Entrance Hall

| Measurement | Dimensions |
|---|---:|
| Minimum | 3 × 3 cells |
| Preferred | 4 × 4 cells |
| Larger mansion target | 5 × 5 cells or larger |

The Entrance Hall may use different proportions or shapes, provided it has sufficient usable space for the grand staircase, main circulation and access to adjoining areas.

### Living Room

| Measurement | Dimensions |
|---|---:|
| Minimum | 3 × 3 cells |
| Preferred | 4 × 4 cells |
| Larger mansion target | 5 × 4 cells or larger |

The Living Room may use different proportions or shapes, provided it remains a distinct, usable room and can accommodate its intended furnishings and access.

### Dining Room

| Measurement | Dimensions |
|---|---:|
| Minimum | 3 × 3 cells |
| Preferred | 4 × 4 cells |
| Larger mansion target | 5 × 4 cells or larger |

The Dining Room may use different proportions or shapes, provided it has sufficient usable space for its dining furnishings and access.

### Kitchen

| Measurement | Dimensions |
|---|---:|
| Minimum | 3 × 3 cells |
| Preferred | 4 × 4 cells |
| Larger mansion target | 5 × 4 cells or larger |

The Kitchen may use different proportions or shapes, provided it has sufficient usable space for its fixtures, work areas, storage and access.

### Bedroom

| Measurement | Dimensions |
|---|---:|
| Minimum | 3 × 3 cells |
| Preferred | 4 × 4 cells |
| Master Bedroom target | 5 × 4 cells or larger |

Bedrooms may use different proportions or shapes, provided they have sufficient usable space for their intended furnishings and access. The Master Bedroom should receive the larger target where the footprint permits.

### Bathroom

| Measurement | Dimensions |
|---|---:|
| Minimum | 2 × 2 cells |
| Preferred | 3 × 3 cells |
| Larger or ensuite Bathroom target | 3 × 4 cells or larger |

Bathrooms may use different proportions or shapes, provided they have sufficient usable space for their fixtures and access. Ensuite Bathrooms must connect directly to their associated Bedroom.

### Library (optional)

| Measurement | Dimensions |
|---|---:|
| Minimum | 3 × 3 cells |
| Preferred | 4 × 4 cells |
| Grand Library target | 6 × 5 cells or larger |

The Library is an optional room intended primarily for larger mansions. It may use different proportions or shapes, provided it has sufficient usable space for shelving, reading/furnishing areas and access.

### Dressing Room (optional)

| Measurement | Dimensions |
|---|---:|
| Minimum | 2 × 2 cells |
| Preferred | 3 × 3 cells |
| Large Dressing Room target | 4 × 4 cells or larger |

The Dressing Room is an optional private space associated with a Bedroom, generally the Master Bedroom. It may use different proportions or shapes, provided it has sufficient usable space for clothing storage, dressing furnishings and access. When associated with a specific Bedroom, it should connect directly to that Bedroom.

### Study (optional)

| Measurement | Dimensions |
|---|---:|
| Minimum | 2 × 3 cells |
| Preferred | 3 × 3 cells |
| Large Study target | 4 × 4 cells or larger |

The Study is an optional room intended primarily for larger mansions. It may use different proportions or shapes, provided it has sufficient usable space for its furnishings, work area and access.

### Pantry (optional)

| Measurement | Dimensions |
|---|---:|
| Minimum | 2 × 2 cells |
| Preferred | 3 × 2 cells |
| Large Pantry target | 3 × 3 cells or larger |

The Pantry is an optional room, generally positioned near the Kitchen and service areas. It may use different proportions or shapes, provided it has sufficient usable space for storage and access.

### Laundry Room (optional)

| Measurement | Dimensions |
|---|---:|
| Minimum | 2 × 2 cells |
| Preferred | 3 × 3 cells |
| Large Laundry Room target | 4 × 3 cells or larger |

The Laundry Room is an optional service room, generally positioned near the Kitchen and other service areas. It may use different proportions or shapes, provided it has sufficient usable space for laundry appliances, work areas and access.

### Sitting Room (optional)

| Measurement | Dimensions |
|---|---:|
| Minimum | 3 × 3 cells |
| Preferred | 4 × 3 cells |
| Large Sitting Room target | 5 × 4 cells or larger |

The Sitting Room is an optional relaxation or reception space. It may use different proportions or shapes, provided it has sufficient usable space for its intended furnishings and access. It remains distinct from the mandatory Living Room and must retain its own primary purpose.

### Drawing Room (optional)

| Measurement | Dimensions |
|---|---:|
| Minimum | 3 × 3 cells |
| Preferred | 4 × 4 cells |
| Grand Drawing Room target | 5 × 5 cells or larger |

The Drawing Room is an optional formal reception space. It may use different proportions or shapes, provided it has sufficient usable space for its intended furnishings and access. It remains distinct from the mandatory Living Room and any Sitting Room.

### Conservatory (optional)

| Measurement | Dimensions |
|---|---:|
| Minimum | 3 × 3 cells |
| Preferred | 4 × 4 cells |
| Grand Conservatory target | 6 × 5 cells or larger |

The Conservatory is an optional room, generally suited to larger mansions and layouts with appropriate exterior access or exposure. It may use different proportions or shapes, provided it has sufficient usable space for its intended furnishings, plants and access.

### Ballroom (optional)

| Measurement | Dimensions |
|---|---:|
| Minimum | 5 × 5 cells |
| Preferred | 8 × 8 cells |
| Grand Ballroom target | 10 × 10 cells or larger |

The Ballroom is an optional specialized room reserved for sufficiently large mansions. It may use different proportions or shapes, provided it has sufficient open floor area for dancing, events and circulation. The generator must not include it when doing so would compromise mandatory rooms or overall layout validity.

### Wine Cellar (optional)

| Measurement | Dimensions |
|---|---:|
| Minimum | 3 × 3 cells |
| Preferred | 4 × 4 cells |
| Large Wine Cellar target | 6 × 5 cells or larger |

The Wine Cellar is an optional specialized room permitted only in a Basement; a mansion without a Basement cannot contain a Wine Cellar. It may use different proportions or shapes, provided it has sufficient usable space for wine storage, shelving and access. Its placement must be supported by the selected floor plan and a valid access route.

### Servants' Quarters (optional)

| Measurement | Dimensions |
|---|---:|
| Minimum | 3 × 3 cells |
| Preferred | 4 × 3 cells |
| Large Servants' Quarters target | 5 × 4 cells or larger |

Servants' Quarters are optional private accommodation for household staff. They may represent one or more sleeping rooms and associated shared facilities, but the room footprint described here is treated as one distinct room space with a single primary purpose. The layout may use different proportions or shapes, provided it has sufficient usable space for its intended furnishings and access.

### Gallery (optional)

| Measurement | Dimensions |
|---|---:|
| Minimum | 3 × 3 cells |
| Preferred | 4 × 4 cells |
| Large Gallery target | 6 × 5 cells or larger |

The Gallery is an optional display and exhibition space for artwork, sculptures, collections or other featured items. It may use different proportions or shapes, provided it has sufficient usable space for display areas, circulation and access.

### Utility Room (optional)

| Measurement | Dimensions |
|---|---:|
| Minimum | 2 × 2 cells |
| Preferred | 3 × 2 cells |
| Large Utility Room target | 3 × 3 cells or larger |

The Utility Room is an optional service space for building systems, maintenance equipment and related supplies. It may use different proportions or shapes, provided it has sufficient usable space for its intended equipment, access and maintenance clearance. Its placement should be compatible with the building's service areas and layout.

### Sunroom (optional)

| Measurement | Dimensions |
|---|---:|
| Minimum | 3 × 3 cells |
| Preferred | 4 × 4 cells |
| Large Sunroom target | 5 × 5 cells or larger |

The Sunroom is an optional room designed around natural light and views of the grounds. It may use different proportions or shapes, provided it has sufficient usable space for its intended furnishings, plants and access. Its placement should support suitable exterior exposure and window placement.

### Family Room (optional)

| Measurement | Dimensions |
|---|---:|
| Minimum | 3 × 3 cells |
| Preferred | 4 × 4 cells |
| Large Family Room target | 5 × 5 cells or larger |

The Family Room is an optional informal shared living space, distinct from the mandatory Living Room and any optional Sitting Room. It may use different proportions or shapes, provided it has sufficient usable space for its intended furnishings, activities and access.

### Entertainment Room (optional)

| Measurement | Dimensions |
|---|---:|
| Minimum | 4 × 4 cells |
| Preferred | 5 × 5 cells |
| Large Entertainment Room target | 7 × 6 cells or larger |

The Entertainment Room is an optional specialized room for larger mansions. It may use different proportions or shapes, provided it has sufficient usable space for its intended entertainment furnishings, activities and circulation. The generator must not include it when doing so would compromise mandatory rooms or overall layout validity.

The room-dimension standards above cover all currently defined MNS-001 room types. Additional room types introduced in future variants must receive approved dimensions before they are used by the generator.

## 6. Corridor and connection rules

- Corridors are actual spaces occupying grid cells, not gaps between rooms.
- The central hall transitions into narrower corridors.
- Corridor shapes may include straight, L-shaped, T-junction and four-way connections where appropriate.
- Corridors connect rooms and other corridors according to the selected template.
- Avoid unnecessary dead ends.
- Corridors must remain inside the approved building footprint and must not overlap room cells.
- Rooms connect through doors or open doorways.
- Shared walls are generated once; openings are inserted where connections are intended.
- Exterior walls remain solid except at designated entrances, windows and other explicit openings.

## 7. Entrances, windows and vertical connections

### Exterior entrances
- At least one main entrance is required.
- The main entrance is positioned on an exterior wall and connects to the Entrance Hall.
- Secondary entrances may be included when appropriate to the mansion variant.
- A basement or detached structure requires its own valid access arrangement.

### Windows
- Window placement is based on room purpose, available exterior walls, room dimensions and the selected architectural variant.
- Windows are visual architectural openings only. They are not walkable character paths.

### Staircases
- Every multi-floor MNS-001 configuration uses a prominent grand staircase within the Entrance Hall as its principal vertical connection.
- The grand staircase is visible from the main entrance and forms part of the Entrance Hall's architectural focal point.
- Staircases are required wherever a floor needs vertical access to another floor.
- Each physical staircase has one unique ID (for example, STAIR-001).
- Its grid representation on connected floors refers to the same physical staircase.
- Staircases are valid occupiable locations when the investigation's location rules permit them.
- The clue and deduction systems may reason about the floor associated with a character's location without automatically excluding staircases.

## 8. Architectural variations

MNS-001 supports compatible mansion styles while retaining the central-hall organization.

Potential variants include:
- Traditional Estate Mansion
- Country Mansion
- Urban Mansion
- Historic Manor

A building-wide architectural style is selected first. Individual rooms inherit that style but may use compatible room-level variations (for example, a modern, traditional, luxury or service-oriented Kitchen).

Building age and condition are separate properties. They influence materials, finishes, furnishing and environmental presentation, not the room's primary purpose.

## 9. Board-size compatibility targets

The six board profiles are:

| Board profile | Dimensions | MNS-001 target |
|---|---:|---|
| Easy | 6×6 | Compact one-floor mansion arrangement, only if all mandatory spaces fit |
| Standard | 8×8 | Small one-floor central-hall arrangement, only if all mandatory spaces fit |
| Intermediate | 12×12 | Compact two-wing arrangement |
| Advanced | 16×16 | Expanded two-wing arrangement |
| Large | 20×20 | Large mansion arrangement with additional room capacity |
| Extra Hard | 40×40 | Expansive estate arrangement; supports multiple floors and optional detached structures |

These are compatibility targets, not a guarantee that every subtype or floor configuration fits every profile. The template must be validated against the actual footprint and room dimensions. If mandatory spaces cannot fit, the configuration is unsupported; mandatory rooms must not be silently removed or compressed below valid minimum dimensions.

## 10. Size-based room growth

As the mansion grows, optional rooms may be added in a controlled order, subject to the selected variant and footprint:

1. Additional Bedrooms and Bathrooms as required by floor plan and occupancy design.
2. Library and Study.
3. Pantry, Laundry Room and Utility Room.
4. Sitting Room, Drawing Room or Family Room.
5. Sunroom, Conservatory, Entertainment Room or Gallery.
6. Larger specialized spaces such as Ballroom or Wine Cellar.

The order is a generation preference, not a requirement that every mansion contain these rooms. Every room retains one distinct primary purpose.

## 11. Stable IDs and map representation

- Building ID example: BLDG-001
- Floor ID examples: FLOOR-01, FLOOR-02, FLOOR-B1
- Room IDs: ROOM-001, ROOM-002, etc., unique across the whole mansion
- Corridor IDs: COR-001, COR-002, etc.
- Staircase IDs: STAIR-001, STAIR-002, etc.
- Door IDs: DOOR-001, DOOR-002, etc.
- Window IDs: WIN-001, WIN-002, etc.
- Entrance IDs: ENT-001, ENT-002, etc.

IDs remain stable if a room's display name or furnishing style changes.

## 12. Validation requirements

An MNS-001 layout is valid only when:

- All building-wide mandatory rooms exist.
- Every occupied floor has at least one Bathroom.
- At least one Bedroom exists in the mansion.
- Exactly one mandatory Living Room exists; any additional gathering spaces use distinct room purposes.
- Every room has one primary purpose and a unique stable ID.
- Every room and corridor lies within the footprint and does not overlap another space.
- Room cells form connected shapes.
- The Entrance Hall connects to the main circulation system.
- Both wings and the rear section, when present, connect according to the template.
- The main entrance connects to the Entrance Hall.
- Every occupied floor has valid vertical connections to the rest of the mansion.
- Staircase representations on connected floors refer to the same physical location.
- Shared walls, doors, open doorways, windows and exterior openings are consistent.
- No unintended empty or unusable cells remain.
- Any optional secret rooms or passages are represented in the actual map and hidden from the initial discovered map.
- Any mandatory secret discovery is achievable and cannot soft-lock the investigation.

If validation fails, attempt targeted repair and validate again. If repair fails, regenerate the affected section or reject the configuration. Record repair attempts for debugging.

## 13. Generator responsibilities

| Component | Responsibility for MNS-001 |
|---|---|
| Building Requirements Library | Supplies mandatory, conditional and optional mansion rooms |
| Building Layout Library | Stores MNS-001 and its handcrafted variants |
| Building Layout Generator | Selects size/floor configuration and adapts the central-hall arrangement |
| Room/Map Generator | Places rooms, corridors, entrances, windows, walls and staircases |
| Object Placement Generator | Places furniture and objects according to room purpose |
| Investigation Generator | Assigns characters and creates clues that support a unique location solution |
| Deduction Engine | Treats floors and staircases as part of the location model; the clues provide information and the player does the detective work |

## 14. Remaining design work

MNS-001 establishes the architectural baseline. The following details remain to be finalized before implementation:

1. Exact minimum room dimensions and preferred size ranges.
2. Exact room-to-floor allocation for the standard two-floor and three-floor variants.
3. Whether a basement is a separate optional floor template or an Extra Hard-only feature.
4. Which handcrafted layout variants are included in the first release.
5. Exact footprint compatibility after testing against the six board profiles.

The next recommended design task is to define the floor-by-floor room allocation for the standard two-floor mansion.
