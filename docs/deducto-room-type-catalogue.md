# Deducto Room Type Catalogue

**Version:** 1.0.0  
**Status:** Approved initial room-type identifiers — pilot scope  
**Branch:** `homepage-development`  
**Purpose:** Define stable machine-readable identifiers for standardized room purposes used by Deducto systems.

## 1. Identity model

Deducto keeps three room fields distinct:

- **Room ID (`room_id`):** unique identity of one room instance within a building, such as `ROOM-001`.
- **Room Type ID (`room_type_id`):** standardized classification of the room's primary purpose, selected from this catalogue.
- **Display Name (`display_name`):** human-readable name shown in the game or development tools, such as `The West Wing Library`.

Multiple room instances may share a Room Type ID while retaining unique Room IDs and appropriate display names. A display name does not determine either identifier.

## 2. Approved initial catalogue

The following seven room types are approved for the Object Library pilot.

| Room Type ID | Standard display name | Primary purpose |
|---|---|---|
| `living-room` | Living Room | General shared living and relaxation space |
| `sitting-room` | Sitting Room | Separate, quieter reception or seating space |
| `drawing-room` | Drawing Room | Formal reception and conversation space |
| `family-room` | Family Room | Informal shared family living space |
| `bedroom` | Bedroom | Private sleeping accommodation |
| `library` | Library | Room primarily intended for books, reading and library use |
| `study` | Study | Private work, study or office space |

These identifiers are stable, lowercase kebab-case values. They must not be changed merely because a room's display name or decorative style changes.

## 3. Object eligibility rules

Object definitions reference Room Type IDs, not room display names.

| Object | Room-type eligibility |
|---|---|
| Armchair | `living-room`, `sitting-room`, `drawing-room`, `family-room` |
| Sofa | `living-room`, `sitting-room`, `drawing-room`, `family-room` |
| Single Bed | `bedroom` |
| Double Bed | `bedroom` |
| Bookshelf | `library`, `study` |
| Coffee Table | `living-room`, `sitting-room`, `drawing-room`, `family-room` |
| Rug | All registered room types (`all_room_types`) |

### 3.1 All-room-types rule

`all_room_types` is an eligibility mode, not a room type.

- It permits an object in any room whose `room_type_id` is registered in this catalogue.
- It does not create a room type named Any Room.
- It does not grant eligibility for corridors or outdoor areas.
- When a new room type is formally added to this catalogue, objects using `all_room_types` become eligible for that registered type without needing individual allowlist edits.
- The object's `allowed_location_types` must still include `room`.

### 3.2 Explicit allowlists

An `allowlist` must contain one or more valid Room Type IDs from this catalogue. A room type not listed is ineligible for that object.

## 4. Catalogue governance

1. New room types require explicit design approval before being added.
2. Each room type receives one permanent, unique Room Type ID.
3. Existing IDs must not be silently renamed or reused for a different purpose.
4. A change to a room's display name does not require changing its Room Type ID.
5. A genuinely different primary purpose requires a separate Room Type ID.
6. Deprecated identifiers remain documented for migration and compatibility; they are not reassigned.
7. This initial catalogue is limited to the seven approved pilot types. Other room purposes already mentioned in the Building Requirements Library are not assigned IDs by this document and must not be guessed or treated as approved catalogue entries.

## 5. Relationship to other specifications

- The Building Requirements Library defines building-level room requirements and room-purpose rules.
- The Building Layout Generator Output Contract defines the separation between room identity, room type and display name.
- The Object Library Specification defines object eligibility using the identifiers in this catalogue.
- The existing `public/games/deducto/room-generator.js` room list is a prototype and is not authoritative. It must not override this catalogue.

## 6. Change history

### December 9, 2026 — Initial seven room-type IDs approved

The user approved `living-room`, `sitting-room`, `drawing-room`, `family-room`, `bedroom`, `library` and `study` for the Object Library pilot. The user also approved a separate `all_room_types` eligibility mode for the Rug rather than an `any-room` room type.
