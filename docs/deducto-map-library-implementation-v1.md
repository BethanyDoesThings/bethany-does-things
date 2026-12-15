# Deducto Map Library — Implementation Notes

**Branch:** homepage-development  
**Status:** Initial backend and editor connection implemented; administrator secret setup and end-to-end verification remain outstanding.

## Purpose

Store reusable Deducto building maps independently from the existing artwork and generation systems. A saved map contains the authoritative fixed rectangular board, floor definitions, room/corridor assignments, exact square coordinates and artwork alignment references.

## Storage

- Cloudflare D1 database: existing `bethany-diamond-art-library`, using isolated `deducto_maps` table.
- Cloudflare R2 bucket: existing `bethany-diamond-art`, using isolated `deducto/maps/` object-key prefix.
- Worker bindings: `DEDUCTO_DB` and `DEDUCTO_STORAGE`.
- Source code and migration remain versioned in this repository.
- No new database or paid service is introduced by this implementation.

## Map record

The D1 record stores:
- unique map ID and display name;
- building ID and board ID;
- approved board profile and dimensions;
- status: Draft, Validated, Approved or Retired;
- complete Playable Square Data JSON, including floors, spaces, square records, validation and artwork alignment;
- artwork manifest with per-floor object keys and file metadata;
- created and updated timestamps.

Artwork bytes are stored in R2, not embedded in the JSON map record. The editor supports per-floor PNG, JPEG, WebP and AVIF uploads, up to 10 MB per floor.

**Complete-artwork preservation rule:** Every board save must upload the complete original artwork file for each floor that has artwork loaded, including all illustrated areas outside the playable grid (such as top/bottom landscaping, exterior walls and surrounding architectural details). Never crop the saved asset down to the playable-square area. Keep the per-floor artwork manifest and normalized alignment metadata with the board record. A board is not considered fully saved if its artwork files are omitted.

## Authority and validation

- The board remains a fixed rectangular grid using approved 8×8, 12×12, 16×16, 20×20 or 40×40 profiles.
- Each floor must contain exactly one square record per board coordinate.
- Room/corridor ownership and occupiable state are stored as explicit data.
- Artwork is a visual association only and cannot determine board dimensions or playability.
- New saves default to Draft. The placement generator must not consume Draft maps.
- The current validation checks coordinate coverage, unique IDs, space references and playable-state consistency. It does not certify architectural connectivity, object fit or investigation solvability.

## Security

All Map Library API routes require a Bearer token matching the private Worker secret `DEDUCTO_ADMIN_TOKEN`. The token is never stored in repository code. The editor and Map Library page keep it in browser session storage only after the administrator enters it. If the secret is absent, writes and reads fail closed with HTTP 401.

The existing origin allowlist remains an additional browser-origin check, not an authentication substitute. Before using the editor's Save action, configure `DEDUCTO_ADMIN_TOKEN` as a Worker secret in Cloudflare. Use a long random value (at least 32 characters); do not commit or share it.

## API

- `GET /api/deducto/maps` — authenticated map catalogue.
- `POST /api/deducto/maps` — authenticated multipart map save and per-floor artwork upload.
- `GET /api/deducto/maps/:id` — authenticated complete map record.
- `GET /api/deducto/maps/:id/artwork/:floorKey` — authenticated floor artwork.
- `DELETE /api/deducto/maps/:id` — authenticated map and artwork deletion.

## Current implementation boundary

The Map Library backend, D1 schema, R2 bindings, editor Save action and Map Library browse page have been added on the development branch. The placement generator is not connected yet. The editor's existing coordinate-selection behavior has not been changed as part of this work.

## Next verification steps

1. Configure the Worker secret `DEDUCTO_ADMIN_TOKEN`.
2. Confirm the development Worker deployment includes the D1/R2 aliases and Map Library routes.
3. Test an editor save with both floors and artwork.
4. Reopen the saved map from the Map Library and verify the record and images.
5. Add a safe load-back workflow in the editor.
6. Add explicit approval controls and validation before allowing placement-generator access.
