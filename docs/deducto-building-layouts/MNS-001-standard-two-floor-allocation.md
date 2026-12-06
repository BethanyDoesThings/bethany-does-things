# MNS-001 — Standard Two-Floor Allocation

**Specification version:** 1.1  
**Approval status:** Approved  
**Approval date:** December 6, 2026  
**Building family:** Mansion  
**Template:** MNS-001 — Central Hall Mansion  
**Branch:** `homepage-development`  
**Related documents:**
- `docs/deducto-building-layouts/MNS-001-central-hall-mansion.md`
- `docs/deducto-building-requirements-library.md`

---

## 1. Purpose and scope

This document defines the approved room-by-room allocation and architectural relationships for the standard two-floor MNS-001 Central Hall Mansion.

It supplements the main MNS-001 template. Read the two documents together; where this document provides a more specific rule for the standard two-floor arrangement, this approved allocation governs.

This is an architectural design specification, not a generator implementation. It establishes the requirements that the Building Layout Generator and later validation systems must preserve.

The standard arrangement follows these principles:

- A prominent central Entrance Hall is the architectural focal point.
- Balanced left and right wings are the standard MNS-001 arrangement.
- The ground floor is primarily for public, reception and service spaces.
- The upper floor is primarily for private accommodation.
- Optional rooms may move between floors and wings when their functional and architectural requirements permit.
- Room positions may vary; mandatory room counts, access relationships and functional requirements may not be discarded to accommodate randomization.

## 2. Standard configuration

The standard MNS-001 arrangement has two occupied floors:

1. **Ground floor:** public, reception and service areas.
2. **Upper floor:** private accommodation, including exactly three Bedrooms.

The standard two-floor allocation does not itself include a basement. A basement may be introduced only as a separately selected configuration or variant. If a basement is present, the Wine Cellar restriction in Section 5.4 applies.

### 2.1 Architectural identity

- The main entrance opens directly into the central Entrance Hall.
- The Entrance Hall remains the principal architectural focal point.
- Left and right wings extend from the central hall/circulation system.
- Balanced wings are the standard arrangement.
- Flexible or asymmetrical wing arrangements are permitted as MNS-001 variations, provided the central-hall identity and all functional requirements are preserved.
- The preferred ground-floor organization places reception rooms in the left wing and dining/service rooms in the right wing. These are preferred zones, not immutable coordinates.

## 3. Ground-floor allocation

### 3.1 Required rooms and features

| Room or feature | Requirement | Preferred location |
|---|---|---|
| Entrance Hall | Mandatory | Front centre |
| Grand staircase | Required in this multi-floor configuration | Integrated into Entrance Hall |
| Living Room | Exactly one mandatory Living Room for the mansion | Left/reception wing |
| Dining Room | Mandatory | Right/reception wing |
| Kitchen | Mandatory | Right/rear service wing |
| Service Bathroom | Required in the approved standard arrangement | Near Kitchen and service area |
| Guest Bathroom | Include one or more whenever mansion size and footprint permit | Public/reception circulation, preferably near the Entrance Hall |

The Service Bathroom and Guest Bathroom serve different purposes and are separate facilities. The Service Bathroom does not replace a Guest Bathroom when the building size and footprint permit one.

Guest Bathrooms are accessible from public/reception or other shared circulation and must not require passage through a private room. Guest Bathroom is an approved exception to the general no-repeated-room-name rule: multiple separate rooms may use the display name Guest Bathroom, provided each has its own unique room ID. A Guest Bathroom does not replace the upper-floor shared Bathroom or any other required Bathroom.

### 3.2 Entrance Hall and staircase

- The main exterior entrance opens directly into the Entrance Hall.
- The grand staircase is located within the Entrance Hall in every multi-floor MNS-001 configuration.
- The staircase must be visible from the main entrance.
- It must be architecturally integrated without obstructing circulation or access to adjoining rooms.
- The Entrance Hall transitions into narrower connecting hallways that distribute access to the wings and rear section.
- The approved Entrance Hall dimensions remain those in the MNS-001 room-dimension specification. The 3 × 3 minimum is a theoretical minimum for a multi-floor arrangement; the room must be enlarged when necessary to fit the staircase and circulation. A preferred multi-floor size is 4 × 4 cells or larger.

### 3.3 Living Room connections

- The Living Room has a direct doorway from the central Entrance Hall.
- It remains the mansion's one mandatory Living Room.
- It must retain its distinct primary purpose and must not be combined with a Sitting Room or Family Room.

### 3.4 Dining Room connections

- The Dining Room has a direct doorway from the Entrance Hall.
- It has convenient access to the Kitchen, preferably through a direct doorway.
- Guests must not have to walk through the Kitchen to reach the Dining Room.
- The Dining Room and Kitchen remain separate rooms with distinct primary purposes.

### 3.5 Kitchen and service area

The Kitchen is preferably located in the right/rear service wing.

- Provide a secondary exterior/service entrance wherever the selected footprint and architectural layout permit.
- The secondary entrance supports deliveries, access to outdoor service areas and household service circulation without disturbing the main reception entrance.
- A Pantry, when included, connects directly to the Kitchen.
- Laundry Room and Utility Room, when included, have convenient access to the service area.
- Laundry and Utility access must not obstruct the Kitchen's working space.
- The Service Bathroom is positioned near the Kitchen/service area but remains a separate room.

### 3.6 Ground-floor circulation

- The Entrance Hall provides access to the main circulation system and selected public rooms.
- The Living Room and Dining Room each have their approved direct connection to the Entrance Hall.
- The Dining Room has convenient Kitchen access without requiring guests to pass through the Kitchen.
- Rear spaces and service rooms connect to the main circulation system.
- Guest Bathroom(s) are reached from public/reception or other shared circulation, not through private rooms. Multiple Guest Bathrooms may be included when the footprint permits.

## 4. Upper-floor allocation

### 4.1 Required rooms

The standard two-floor MNS-001 configuration contains **exactly three Bedrooms on the upper floor**:

| Bedroom | Requirement | Preferred arrangement |
|---|---|---|
| Master Bedroom | Required; one of the three Bedrooms | Toward the rear of the upper floor |
| Bedroom 2 | Required | One side of the upper-floor hallway |
| Bedroom 3 | Required | Opposite side of the hallway where practical |
| Shared Bathroom | At least one Bathroom on the upper floor | Accessible directly from shared hallway/circulation |

The preferred positions are layout guidelines, not fixed coordinates. The generator may vary the positions of all three Bedrooms while preserving the room count, valid access, Bathroom requirements and architectural coherence.

Servants' Quarters are a separate optional room type and do not count toward the three Bedrooms.

### 4.2 Master Bedroom suite

The Master Bedroom may form a private suite with the following optional associated rooms:

- Ensuite Bathroom.
- Dressing Room.

When included:

- An Ensuite connects directly to its associated Bedroom.
- A Dressing Room associated with the Master Bedroom connects directly to the Master Bedroom.
- The Master Bedroom should receive the larger Bedroom dimension target where the footprint permits.
- The suite arrangement must not compromise the shared circulation system or required Bathroom access.

The Ensuite and Dressing Room are optional; neither is required for every standard two-floor mansion.

### 4.3 Other Bedrooms

- Bedrooms 2 and 3 may share the upper-floor shared Bathroom.
- Either or both may have an Ensuite when the mansion size and layout permit.
- Any Ensuite connects directly to its associated Bedroom.
- Bedroom access must remain practical from the upper-floor hallway/circulation system.

### 4.4 Upper-floor Bathroom arrangements

The approved standard options are:

1. One shared Bathroom serving all three Bedrooms.
2. One shared Bathroom plus one Ensuite.
3. One shared Bathroom plus two Ensuites.

Rules:

- At least one Bathroom must be present on the upper floor.
- The shared Bathroom must be accessible from the hallway or shared circulation area.
- Ensuites connect directly to their associated Bedrooms.
- A Bathroom accessed only through a Bedroom is an Ensuite, not the shared Bathroom.
- Bathroom fixtures and usable space must be validated against the room's intended function. A 2 × 2 Bathroom footprint is suitable for a powder room with a toilet and sink; it must not automatically be treated as sufficient for a full Bathroom requiring additional fixtures.

## 5. Optional room allocation and placement rules

Optional rooms are not permanently assigned to one floor or wing. They may be placed on either standard floor when the mansion's size, available footprint, architecture and room-specific requirements support the placement.

The following room-specific rules apply.

### 5.1 Library and Study

- Library and Study are independent optional rooms.
- They do not have to be adjacent or on the same floor.
- They may both be in the left wing, both in the right wing, in opposite wings, or on separate floors.
- Their placement should follow the needs of the layout; no proximity rule is imposed.

### 5.2 Sitting Room and Drawing Room

- Sitting Room and Drawing Room are independent optional rooms with distinct primary purposes.
- A Sitting Room is an informal space for quiet conversation or relaxation.
- A Drawing Room is a more formal guest-reception space.
- Either may be included without the other.
- They may be in the same wing, opposite wings or on separate floors.
- Neither is required to be near the mandatory Living Room.

### 5.3 Family Room

- The Family Room is an optional informal shared family space.
- It may be placed in the ground-floor rear section, either wing or the upper floor.
- It must remain distinct from the Living Room and Sitting Room.

### 5.4 Wine Cellar

- The Wine Cellar is optional and is restricted exclusively to basement floors.
- It must never be placed on the ground or upper floor.
- It requires a valid access route and suitable basement placement.
- If the selected mansion configuration has no basement, it cannot contain a Wine Cellar.
- The Wine Cellar is not part of the standard two-floor allocation.

### 5.5 Entertainment Room

- The Entertainment Room may be placed on any suitable floor.
- It must have sufficient space for its intended furnishings and activities.
- Placement should consider noise separation from Bedrooms, Library and Study.

### 5.6 Sunroom

- The Sunroom may be placed in either wing or the rear section, on a floor where architecturally practical.
- It requires suitable exterior exposure, natural light and views of the grounds.
- Its placement and windows must support its purpose.

### 5.7 Conservatory

- The Conservatory may be placed in either wing or the rear section, on a floor where architecturally practical.
- It requires appropriate exterior exposure or access.
- It does not need to be adjacent to a Sunroom.

### 5.8 Ballroom

- The Ballroom is optional and reserved for sufficiently large mansions.
- It may occupy the ground or upper floor, depending on structural and architectural suitability.
- It requires substantial unobstructed floor area for events, dancing and circulation.
- It must have suitable guest access.
- It must not compromise mandatory rooms or overall layout validity.

### 5.9 Gallery

- The Gallery may occupy any suitable floor.
- It is preferably positioned along a hallway or connecting architectural space.
- It must provide sufficient display and circulation space.
- It may form part of a larger architectural gallery area, but it must remain a distinct room.

### 5.10 Servants' Quarters

- Servants' Quarters are optional accommodation for household staff.
- They may occupy the ground or upper floor.
- They are preferably located near service areas, but must not be incorporated into the Kitchen.
- They may be positioned in a separate service wing.
- They remain one distinct room with one primary purpose.
- They may represent one or more sleeping arrangements and associated shared facilities.
- They do not count toward the standard three Bedrooms.

### 5.11 Pantry, Laundry Room and Utility Room

- Pantry is preferably near the Kitchen and must connect directly to it when included.
- Laundry Room and Utility Room are preferably located near the Kitchen and other service areas.
- Laundry and Utility access must not obstruct Kitchen working space.
- Utility placement must permit access to equipment and maintenance clearances.

### 5.12 Flexible floor allocation principle

Optional rooms may move between floors, even when they are traditionally associated with a particular area, provided their functional and architectural requirements are satisfied.

The generator must not impose arbitrary adjacency or floor-placement rules. It must preserve explicit requirements such as direct Bedroom-to-Ensuite access, direct Bedroom-to-associated-Dressing-Room access, Kitchen-to-Pantry access, exterior exposure for Sunrooms and Conservatories, and basement-only placement for Wine Cellars.

## 6. Balanced wings and permitted variations

### 6.1 Standard arrangement

- Balanced left and right wings are the standard MNS-001 arrangement.
- The central Entrance Hall anchors both wings.
- The left wing is the preferred reception zone, with the Living Room as its mandatory room.
- The right wing is the preferred dining and service zone, with the Dining Room and Kitchen.
- Rear spaces may support additional rooms, service functions and secondary circulation.

### 6.2 Permitted variations

- Flexible or asymmetrical wings are permitted as layout variations.
- Wing sizes, room positions, proportions and optional-room assignments may vary.
- A variation may reverse or rearrange suggested wing functions.
- Variations must retain the central Entrance Hall identity, mandatory rooms, approved direct connections and room-specific functional requirements.

Balanced wings are the standard, not a requirement that every room or wing have identical dimensions or room counts.

## 7. Dimensions and room functionality

All room dimensions remain governed by the approved MNS-001 room-dimension standards in:

`docs/deducto-building-layouts/MNS-001-central-hall-mansion.md`

This allocation document does not replace or independently revise those dimensions.

- Minimum room dimensions must never be violated.
- Preferred dimensions are generation targets when space permits.
- Larger rooms are allowed.
- Different proportions and shapes are permitted when usable space, furnishings, access and room purpose are preserved.
- The Entrance Hall must be enlarged as needed in multi-floor configurations to accommodate the grand staircase and circulation.
- Furniture, fixtures, working clearances and circulation must be validated against each room's actual intended use.
- A layout must not compress a room below its approved minimum or silently remove a mandatory room to make the footprint fit.

## 8. Circulation, doors and vertical connections

The following MNS-001 architectural rules apply to both floors:

1. Every room must connect to the building's circulation system.
2. Corridors are actual grid spaces, not gaps between rooms.
3. Corridors may be straight, L-shaped, T-shaped or four-way where appropriate.
4. Rooms connect through doors or open doorways.
5. Shared walls are generated once.
6. The grand staircase is integrated into the central Entrance Hall.
7. Every additional floor connects to the rest of the building through a valid vertical connection.
8. A staircase is one physical occupiable location with one stable ID, represented consistently on each floor it connects.
9. Windows are visual architectural openings only; they are not walkable character paths.
10. Rooms and corridors remain within the building footprint.
11. Unnecessary corridor dead ends should be avoided.
12. Rear and service spaces connect to the main circulation system.

## 9. Validation requirements

A standard two-floor MNS-001 layout is valid only when all applicable checks pass.

### 9.1 Room requirements

- The ground floor contains the Entrance Hall, exactly one mandatory Living Room, Dining Room and Kitchen.
- The approved standard arrangement includes a Service Bathroom near the Kitchen/service area.
- At least one ground-floor Guest Bathroom is included whenever mansion size and footprint permit; multiple Guest Bathrooms are permitted when the footprint supports them.
- The upper floor contains exactly three Bedrooms.
- The upper floor contains at least one Bathroom.
- Servants' Quarters, if present, remain a separate optional room and do not count as one of the three Bedrooms.
- Optional rooms are included only when their requirements and the footprint permit.

### 9.2 Required connections

- Main entrance connects directly to the Entrance Hall.
- Entrance Hall connects directly to the Living Room.
- Entrance Hall connects directly to the Dining Room.
- Dining Room has convenient, preferably direct, access to the Kitchen.
- Guests do not need to pass through the Kitchen to reach the Dining Room.
- Pantry connects directly to Kitchen when Pantry is included.
- Ensuites connect directly to their associated Bedrooms.
- An associated Dressing Room connects directly to its Bedroom.
- Shared Bathrooms connect to shared circulation, not through private rooms.
- The grand staircase is located within the Entrance Hall and provides valid vertical access.

### 9.3 Architectural and functional checks

- Balanced wings are used for the standard arrangement, or a permitted variation is explicitly selected.
- All rooms have one distinct primary purpose.
- Every room and architectural entity has a stable unique ID across the entire mansion.
- Rooms and corridors are inside the selected building footprint.
- Rooms do not overlap.
- Room and corridor connections form a valid, connected building layout.
- Room dimensions meet the approved minimums.
- Furnishings, fixtures and required circulation fit the usable room space.
- Exterior entrances and windows are placed on appropriate exterior walls.
- Optional-room-specific requirements are satisfied.
- No mandatory room is silently removed or reduced below its minimum dimensions.

If a selected footprint cannot support the mandatory requirements, the generator must select a compatible configuration, adjust permitted optional rooms or reject the configuration. It must not silently weaken the approved requirements.

## 10. Generator implementation boundary

This document records the approved architectural allocation. It does not implement the Building Layout Generator or change the existing playable prototype.

The Building Layout Generator must treat this specification as the standard two-floor MNS-001 allocation baseline. It may vary room positions, proportions, wing balance and optional-room placement only within the approved rules.

The implementation must retain the shared coordinate system, unique room IDs across floors, standardized generator contracts and validation between generation stages established by the Deducto technical architecture.

## 11. Approval and change control

**MNS-001 Standard Two-Floor Allocation v1.0 was approved on December 5, 2026.**

The approved decisions in this document are the baseline for subsequent MNS-001 design and implementation.

Changes to mandatory room counts, floor allocation, required connections, room-specific placement restrictions or other approved architectural rules require an explicit design decision. Implementation must not silently alter these decisions.

---

**Guiding principle:** Establish the rules, design the system, validate the design, then implement it.
