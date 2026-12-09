

## 12. Playable-grid visibility over illustrated objects (December 9, 2026)

The user approved keeping the playable grid identifiable above room furniture and decorative artwork, particularly in complex maps where players must determine where characters can be placed.

- The grid is a gameplay-information overlay, not merely a floor decoration.
- Grid cell boundaries must remain identifiable when they pass over or beneath the visual area of furniture and other illustrated objects.
- The grid overlay is rendered above furniture/artwork so object silhouettes or opaque image regions cannot hide the cell boundaries needed to understand character placement.
- The grid remains aligned to the authoritative architectural coordinate system at every supported board size, including 40 × 40 Extra Hard.
- Room boundaries remain visually stronger than internal cell boundaries.
- Grid visibility and cell classification are separate: a visible grid line does not imply that a cell is playable, and an object image does not determine cell status.
- Character-placement availability continues to come from the derived cell interaction view and validated object footprints, never from visual inspection.
- **Do not display row or column coordinates.** Coordinates are not part of the current presentation requirement. This may be reconsidered if future game features make them useful.

This requirement supersedes earlier prototype notes suggesting that the visible grid may simply be hidden in the finished room. The underlying grid data was always retained; the current approved direction additionally requires a clearly identifiable visual grid overlay above illustrated objects.

No specific colour coding or cell-state highlighting scheme is approved by this decision. Such presentation details require separate review.
