# MNS-001 — Standard One-Floor Allocation

**Specification version:** 1.1  
**Approval status:** Approved design baseline  
**Approval date:** December 6, 2026  
**Building family:** Mansion  
**Template:** MNS-001 — Central Hall Mansion  
**Configuration:** Standard one-floor mansion (Small)  
**Branch:** `homepage-development`  
**Related documents:**
- `docs/deducto-building-layouts/MNS-001-central-hall-mansion.md`
- `docs/deducto-building-layouts/MNS-001-standard-two-floor-allocation.md`
- `docs/deducto-building-requirements-library.md`

---

## 1. Purpose and scope

This document defines the approved room allocation and architectural relationships for the standard one-floor MNS-001 Central Hall Mansion.

It supplements the main MNS-001 template and establishes the standard allocation for the Small Mansion configuration. Read this document together with the main template and the Building Requirements Library. Where this document gives a more specific rule for the standard one-floor arrangement, this allocation governs that configuration.

This is an architectural design specification, not a generator implementation. It defines the requirements that the Building Layout Generator and later validation systems must preserve.

The standard one-floor arrangement follows these principles:

- A central Entrance Hall is the architectural focal point.
- The main entrance opens directly into the Entrance Hall.
- Balanced left and right wings are the standard arrangement.
- Public/reception rooms occupy the front and side portions of the building.
- Private accommodation is placed toward the rear.
- The Kitchen and service functions are grouped for convenient access.
- The layout uses a central hallway and short connecting hallways rather than unnecessary corridors.
- There is no staircase and no basement in this standard configuration.
- Optional rooms may be placed flexibly when the footprint supports them, but may not displace mandatory rooms or invalidate the layout.

## 2. Standard configuration

The standard one-floor MNS-001 arrangement has **one occupied floor** and is the default floor configuration for a Small Mansion.

It contains:

- One central Entrance Hall.
- Exactly one mandatory Living Room.
- One Dining Room.
- One Kitchen.
- Two standard Bedrooms: one Master Bedroom and one Guest Bedroom.
- At least one shared Bathroom, accessible from shared circulation.
- Optional Guest Bathroom(s), accessible from public/reception circulation near the Entrance Hall, when the footprint permits.
- Optional rooms only when the available footprint and all room-specific requirements permit them.

The standard configuration has:

- No staircase.
- No upper floor.
- No basement.
- No Wine Cellar.

A handcrafted or custom mansion variant may use a different supported arrangement, but it must be identified as a separate variant. It must not silently change the standard one-floor allocation.

### 2.1 Architectural identity

- The main entrance opens directly into the central Entrance Hall.
- The Entrance Hall anchors the left and right wings and the main circulation system.
- Balanced wings are the standard arrangement.
- The left wing is the preferred Living Room/reception zone.
- The right wing is the preferred Dining Room and Kitchen/service zone.
- The rear section is the preferred private accommodation zone.
- Wing functions and room positions may vary when needed to fit a compatible footprint, provided the central-hall identity and all approved functional requirements remain intact.

## 3. Mandatory room allocation

### 3.1 Required rooms

| Room | Requirement | Preferred location |
|---|---|---|
| Entrance Hall | Mandatory | Front centre |
| Living Room | Exactly one mandatory Living Room for the mansion | Left/reception wing |
| Dining Room | Mandatory | Right/reception wing |
| Kitchen | Mandatory | Right wing, preferably toward the rear/service area |
| Master Bedroom | Required as part of the standard two-Bedroom arrangement | Rear, preferably in one wing |
| Guest Bedroom | Required as part of the standard two-Bedroom arrangement | Rear, opposite wing or adjoining private area |
| Shared Bathroom | At least one mandatory Bathroom | Near/between the Bedrooms, accessible from private hallway |
| Guest Bathroom | Optional; one or more may be included when the footprint permits | Public/reception circulation, preferably near the Entrance Hall |

The standard one-floor allocation contains exactly two standard Bedrooms. Additional Bedrooms are permitted only as larger-footprint variations and do not change the standard two-Bedroom baseline.

Guest Bathroom is an approved exception to the general no-repeated-room-name rule: a layout may contain multiple separate rooms named Guest Bathroom. Each instance must have its own unique room ID. Guest Bathrooms are public-side facilities and do not replace the mandatory private/shared Bathroom serving the Bedrooms.

### 3.2 Entrance Hall

- The main exterior entrance opens directly into the Entrance Hall.
- The Entrance Hall is the principal architectural focal point and distributes access to the main circulation system and selected public rooms.
- It transitions into the central hallway and narrower connecting hallways.
- No staircase is included or reserved for in this configuration.
- The Entrance Hall must remain large enough for its intended circulation and access functions.

The Entrance Hall dimensions are:

| Measurement | Dimensions |
|---|---:|
| Minimum | 3 × 3 cells |
| Preferred | 4 × 4 cells |

The larger-mansion target in the master template may be used when a larger footprint supports it, but it is not a requirement for the standard one-floor arrangement.

### 3.3 Living Room

- Exactly one mandatory Living Room is included.
- The Living Room is preferably located in the left/reception wing.
- It must connect conveniently to the Entrance Hall.
- It remains a distinct room and must not be combined with a Sitting Room, Family Room or Drawing Room.
- An optional patio or garden exit may be provided when the footprint and exterior wall placement permit it.

### 3.4 Dining Room

- The Dining Room is preferably located in the right/reception wing.
- It must be directly adjacent to the Kitchen.
- It should have convenient access from the Entrance Hall or main shared circulation.
- Guests must not need to walk through the Kitchen to reach the Dining Room.
- It remains a separate room with its own primary purpose.
- An optional patio or garden exit may be provided when the footprint permits it.

### 3.5 Kitchen and service area

The Kitchen is preferably located in the right wing, grouped with the service area.

- The Kitchen is directly adjacent to the Dining Room.
- A Pantry, when included, connects directly to the Kitchen.
- Laundry Room and Utility Room, when included, should have convenient access to the Kitchen/service area without obstructing Kitchen working space.
- The Kitchen should have at least one exterior window where the footprint allows.
- An optional service-yard exit may be provided when the footprint permits it.
- The Kitchen remains separate from the Dining Room and all other rooms.

### 3.6 Bedrooms and shared Bathroom

The private accommodation is located toward the rear of the mansion.

**Master Bedroom**
- One Master Bedroom is required.
- It is preferably placed toward the rear in one wing.
- It should receive the larger Bedroom dimension target where the footprint permits.
- An optional Ensuite may connect directly to it.
- An optional Dressing Room may connect directly to it.

**Guest Bedroom**
- One Guest Bedroom is required.
- It is preferably placed in the opposite rear wing or adjoining private area.
- It may have an Ensuite only in a larger variation where the footprint supports it.

**Shared Bathroom**
- At least one shared Bathroom is mandatory.
- It should be positioned between or near both Bedrooms where practical.
- It must be accessible directly from the private hallway or other shared circulation.
- It must not require passage through a Bedroom.
- A Bathroom accessed only through a Bedroom is an Ensuite and does not replace the required shared Bathroom.

Every Bedroom must have access to a Bathroom. Additional Bedrooms in larger variations must also have appropriate Bathroom access.

### 3.7 Bathroom arrangements

The approved standard one-floor arrangement is:

1. One shared Bathroom serving the Master Bedroom and Guest Bedroom.

The following additions are permitted when the footprint supports them:

- One or more Guest Bathrooms accessible from public/reception circulation, preferably near the Entrance Hall. Multiple rooms may use the display name Guest Bathroom; each must have a separate unique room ID.
- One Ensuite directly connected to the Master Bedroom.
- Additional shared Bathrooms accessible from shared circulation.
- Additional Ensuites directly connected to their associated Bedrooms.

The Master Bedroom Ensuite is optional, not mandatory. The shared Bathroom remains mandatory whether or not an Ensuite is included.

Bathroom fixtures and usable space must be validated against the intended function. A 2 × 2 cell Bathroom must not automatically be treated as sufficient for a full Bathroom requiring additional fixtures.

## 4. Circulation and public/private organization

### 4.1 Central hallway

- One central hallway extends from the Entrance Hall toward the rear private accommodation.
- Short connecting hallways provide access into the left and right wings.
- Hallways are actual spaces occupying grid cells, not gaps between rooms.
- Avoid unnecessary corridors that consume space needed for rooms.
- Corridors must remain within the approved building footprint and must not overlap room cells.
- Corridors should avoid unnecessary dead ends.

### 4.2 Private hallway

- Bedroom doors open onto a private hallway or shared private circulation area.
- Bedroom access should not require passage through public rooms.
- The shared Bathroom is accessed from this private hallway or shared circulation.
- The private hallway provides a clear transition from public/reception areas to the rear accommodation.

### 4.3 Public and private areas

**Public/reception area**
- Entrance Hall.
- Living Room.
- Dining Room.
- Kitchen.

**Private area**
- Master Bedroom.
- Guest Bedroom.
- Shared Bathroom.
- Any additional Bedrooms and private Ensuite/Dressing Room spaces included in a larger variation.

The layout itself provides the separation between public and private areas. A physical separating door is not mandatory.

### 4.4 Room connections and doors

- The main entrance connects directly to the Entrance Hall.
- The Living Room connects conveniently to the Entrance Hall.
- The Dining Room has convenient access from the Entrance Hall or main shared circulation and is directly adjacent to the Kitchen.
- Guests must be able to reach the Dining Room without walking through the Kitchen.
- The Kitchen connects directly to a Pantry when one is included.
- Ensuites connect directly to their associated Bedrooms.
- A Dressing Room associated with a Bedroom connects directly to that Bedroom.
- Shared Bathrooms connect to shared circulation, not through private rooms.
- Every room connects to the building's circulation system through a door or open doorway, as appropriate.

## 5. Exterior access, windows and outdoor connections

### 5.1 Exterior entrances

- One primary entrance is mandatory.
- The primary entrance is positioned on an exterior wall and connects directly to the Entrance Hall.
- A secondary/service entrance is optional.
- When included, the secondary/service entrance is preferably near the Kitchen or Utility Room.
- The secondary/service entrance opens into a small service area or hallway, not directly into the Kitchen.
- No rear or side entrance is mandatory.

### 5.2 Windows and natural light

The following are architectural placement preferences, not hard validation requirements:

| Room | Window guidance |
|---|---|
| Living Room | Exterior windows preferred |
| Dining Room | Exterior windows preferred |
| Kitchen | At least one exterior window where the footprint allows |
| Master Bedroom | Exterior window preferred |
| Guest Bedroom | Exterior window preferred |
| Bathroom | Exterior window optional |
| Entrance Hall | Windows optional |

Window placement depends on room purpose, available exterior walls, dimensions and the selected architectural variation. Windows are visual architectural openings only; they are not walkable character paths.

### 5.3 Optional outdoor access

- Living Room may have an optional patio or garden exit.
- Dining Room may have an optional patio or garden exit.
- Kitchen may have an optional service-yard exit.
- No outdoor exit is mandatory.
- Any exterior exit must be represented as an explicit entrance/opening on an exterior wall and must not compromise room or wall validity.

## 6. Optional room allocation and placement rules

Optional rooms are not guaranteed. They may be included only after all mandatory rooms and required circulation have been accommodated. Their placement must respect room-specific requirements, minimum dimensions and the available footprint.

### 6.1 Pantry

- Optional; not required in the standard one-floor mansion.
- Must connect directly to the Kitchen when included.
- Preferably placed within or immediately beside the Kitchen/service area.
- May be omitted in smaller footprints.

### 6.2 Laundry Room and Utility Room

- Both are optional.
- Laundry Room is preferably near the Kitchen or service area.
- Utility Room is preferably near the Kitchen or service area, with a secondary preference for access near a service entrance.
- Neither is mandatory.
- Laundry and Utility access must not obstruct Kitchen working space.
- Utility placement must permit access to equipment and maintenance clearances.

### 6.3 Library and Study

- Library and Study are independent optional rooms.
- Either may be included individually or both may be included.
- They may be placed in either wing or in the rear portion of the mansion.
- No mandatory adjacency to the Living Room or Entrance Hall is imposed.
- Their placement must not displace mandatory rooms.

### 6.4 Sunroom and Conservatory

- Both are optional and may be included when the footprint allows.
- Preferably adjacent to the Living Room or Dining Room.
- Must occupy an exterior-facing part of the building and have suitable natural-light exposure.
- May have direct outdoor access.
- A Sunroom and Conservatory do not have to be adjacent to one another.
- Neither is mandatory.

### 6.5 Family Room and Entertainment Room

- Both are optional.
- Family Room is preferably near the Kitchen or Living Room.
- Entertainment Room may be placed in either wing or a quieter rear section.
- Entertainment Room placement should consider noise separation from Bedrooms, Library and Study.
- Both must remain distinct from the mandatory Living Room and from one another.
- Neither is mandatory.

### 6.6 Sitting Room and Drawing Room

- Both are optional and have distinct primary purposes.
- Sitting Room is preferably near the Living Room or in a quiet private area.
- Drawing Room is preferably near the Entrance Hall or Living Room.
- Either may occupy the left or right wing.
- Either may be included without the other.
- Neither is mandatory.

### 6.7 Dressing Room

- Optional.
- Preferably connected directly to the Master Bedroom.
- May connect to the Master Bedroom Ensuite when one is included, but the direct Bedroom connection remains the defining relationship.
- Not required for the Master Bedroom to be considered complete.

### 6.8 Servants' Quarters

- Optional accommodation for household staff.
- Preferably near the Kitchen, Laundry Room or Utility Room.
- Must have access to a Bathroom.
- Should not open directly into the main public reception area.
- Must remain a separate room and does not count toward the standard two Bedrooms.

### 6.9 Additional Bedrooms and Bathrooms

- The standard arrangement contains two Bedrooms: one Master Bedroom and one Guest Bedroom.
- Additional Bedrooms are permitted in larger footprint variations.
- Additional Bedrooms should preferably occupy the private area.
- Every Bedroom must have access to a Bathroom.
- The shared Bathroom remains mandatory.
- The Master Bedroom Ensuite remains optional.
- Additional Bathrooms may be shared or Ensuite.
- Shared Bathrooms must be accessible from shared circulation; Ensuites connect directly to their associated Bedrooms.

### 6.10 Gallery

- Optional.
- May be included when the footprint supports it and mandatory rooms remain intact.
- Does not require an upper floor or an open gallery overlooking another floor.
- Must provide sufficient display and circulation space.

### 6.11 Ballroom

- Excluded from the standard one-floor mansion allocation.
- May be considered in larger custom one-floor variations only when the footprint provides sufficient unobstructed area and all mandatory rooms and circulation remain valid.
- It must never be forced into the standard configuration.

### 6.12 Wine Cellar

- Excluded from the standard one-floor mansion.
- The existing MNS-001 rule restricts Wine Cellars exclusively to basement floors.
- The standard one-floor configuration has no basement.
- No exception is permitted.

### 6.13 General optional-room placement principle

The Building Layout Generator may adapt optional-room placement to the available building footprint, provided it preserves:

- All mandatory room requirements.
- Approved adjacency and direct-connection rules.
- Public/private area separation.
- Exterior access and window preferences.
- Minimum room dimensions.
- Room functionality and usable circulation.

Optional rooms must never force an overcrowded or invalid layout, displace mandatory rooms, or cause mandatory dimensions to be reduced below their approved minimums.

## 7. Balanced wings and permitted variations

### 7.1 Standard arrangement

- Balanced left and right wings are the standard MNS-001 arrangement.
- The central Entrance Hall anchors both wings.
- The left wing is the preferred Living Room/reception zone.
- The right wing is the preferred Dining Room and Kitchen/service zone.
- The rear section contains the private accommodation.
- Balanced wings refer to reasonably balanced overall proportions, not identical room dimensions, room counts or mirrored floor plans.

### 7.2 Permitted variations

- Room positions and proportions may vary to fit compatible footprints.
- Rooms do not need to mirror one another.
- Asymmetrical layouts are permitted when they improve room placement, circulation or footprint compatibility.
- A variation may reverse or rearrange suggested wing functions.
- Variations must preserve the central Entrance Hall identity, mandatory rooms, required connections and room-specific functional requirements.

Balanced wings are the standard, not a requirement that both wings be identical.

## 8. Dimensions and room functionality

Room dimensions are measured in grid cells and remain governed by the approved MNS-001 room-dimension standards in:

`docs/deducto-building-layouts/MNS-001-central-hall-mansion.md`

The following core dimensions are explicitly retained for this one-floor allocation:

| Room | Minimum | Preferred / target |
|---|---:|---:|
| Entrance Hall | 3 × 3 | 4 × 4 |
| Living Room | 3 × 3 | 4 × 4 |
| Dining Room | 3 × 3 | 4 × 4 |
| Kitchen | 3 × 3 | 4 × 4 |
| Guest Bedroom | 3 × 3 | 4 × 4 |
| Master Bedroom | 3 × 3 | 5 × 4 or larger |
| Shared Bathroom | 2 × 2 | 3 × 3 |

Additional dimension rules:

- Minimum dimensions must never be violated.
- Preferred dimensions are targets when the selected footprint provides sufficient space.
- Larger rooms are permitted where appropriate.
- Different proportions and shapes are permitted when usable space, furnishings, access and room purpose are preserved.
- The 3 × 3 Entrance Hall minimum applies without a staircase in this one-floor configuration.
- A 2 × 2 Bathroom footprint must not automatically be treated as sufficient for a full Bathroom requiring additional fixtures.
- Optional room dimensions remain those defined in the MNS-001 master template. Any new room type must receive approved dimensions before it is used by the generator.
- Furniture, fixtures, working clearances and circulation must be validated against each room's intended function.

## 9. Architectural entities and map representation

- Rooms and corridors occupy grid cells within the approved building footprint.
- Corridors are distinct architectural spaces, not gaps between rooms.
- Rooms connect through doors or open doorways.
- Shared walls are generated once; openings are inserted where connections are intended.
- Exterior walls remain solid except at designated entrances, windows and other explicit openings.
- Windows are visual architectural openings and are not walkable paths.
- The one-floor configuration has no staircase, lift or other vertical connection.
- The one-floor configuration has no basement floor.
- All rooms and architectural entities use stable unique IDs.
- Room IDs are unique across the entire building and are not based solely on display names.

Example identifiers follow the conventions in the MNS-001 master template:

- Building ID: `BLDG-001`
- Floor ID: `FLOOR-01`
- Room IDs: `ROOM-001`, `ROOM-002`, etc.
- Corridor IDs: `COR-001`, `COR-002`, etc.
- Door IDs: `DOOR-001`, `DOOR-002`, etc.
- Window IDs: `WIN-001`, `WIN-002`, etc.
- Entrance IDs: `ENT-001`, `ENT-002`, etc.

IDs remain stable if a room's display name, furnishing style or decorative treatment changes.

## 10. Validation requirements

A standard one-floor MNS-001 layout is valid only when all applicable checks pass.

### 10.1 Room requirements

- Exactly one occupied floor is present.
- The floor contains an Entrance Hall, exactly one mandatory Living Room, one Dining Room and one Kitchen.
- The standard allocation contains exactly two Bedrooms: one Master Bedroom and one Guest Bedroom.
- At least one shared Bathroom is present.
- The shared Bathroom is accessible from shared/private circulation and is not accessed only through a Bedroom.
- Guest Bathroom(s), when included, are accessible from public/reception circulation and do not replace the mandatory shared Bathroom. Multiple Guest Bathrooms may share that display name but must have unique room IDs.
- Every Bedroom has access to a Bathroom.
- Optional rooms are included only when their requirements and the footprint permit them.
- A Ballroom is not included in the standard configuration.
- A Wine Cellar is not included because the configuration has no basement.
- No staircase or upper-floor connection is generated for this standard configuration.

### 10.2 Required connections

- Main exterior entrance connects directly to the Entrance Hall.
- Living Room connects conveniently to the Entrance Hall.
- Dining Room is directly adjacent to the Kitchen.
- Dining Room has convenient access from the Entrance Hall or main shared circulation.
- Guests do not need to pass through the Kitchen to reach the Dining Room.
- Shared Bathroom connects to shared/private hallway circulation, not through a Bedroom.
- Pantry connects directly to the Kitchen when included.
- Master Bedroom Ensuite connects directly to the Master Bedroom when included.
- A Dressing Room associated with the Master Bedroom connects directly to the Master Bedroom.
- Optional service entrance, when included, opens into a service area or hallway and not directly into the Kitchen.

### 10.3 Architectural and functional checks

- Balanced wings are used for the standard arrangement, or a permitted asymmetrical variation is selected.
- Public and private areas are organized according to the approved layout principles.
- All rooms have one distinct primary purpose.
- Every room and architectural entity has a stable unique ID.
- Rooms and corridors are inside the selected building footprint.
- Rooms do not overlap.
- Room cells form valid connected shapes.
- The Entrance Hall, corridors and rooms form a connected building layout.
- Room dimensions meet the approved minimums.
- Furnishings, fixtures and required circulation fit the usable room space.
- Exterior entrances and windows are placed on appropriate exterior walls.
- Optional-room-specific requirements are satisfied.
- No mandatory room is silently removed or reduced below its minimum dimensions.
- No unintended empty or unusable cells remain.

If a selected footprint cannot support the mandatory requirements, the generator must select a compatible footprint/configuration, remove permitted optional rooms, or reject the configuration. It must not silently weaken the approved requirements.

## 11. Generator implementation boundary

This document records the approved architectural allocation. It does not implement the Building Layout Generator or change the existing playable prototype.

The Building Layout Generator must treat this specification as the standard one-floor MNS-001 allocation baseline. It may vary room positions, proportions, wing balance and optional-room placement only within the approved rules.

The implementation must retain the shared coordinate system, stable unique IDs, standardized generator contracts and validation between generation stages established by the Deducto technical architecture.

**Foundational gameplay principle:** The clues provide information. The player does the detective work.
