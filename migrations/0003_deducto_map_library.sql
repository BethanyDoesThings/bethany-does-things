-- Deducto Map Library
-- Isolated from Diamond Art and Jigsaw tables.
CREATE TABLE IF NOT EXISTS deducto_maps (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  building_id TEXT NOT NULL DEFAULT '',
  board_id TEXT NOT NULL,
  board_profile TEXT NOT NULL,
  columns_count INTEGER NOT NULL,
  rows_count INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft','validated','approved','retired')),
  map_json TEXT NOT NULL,
  artwork_manifest TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_deducto_maps_status_updated
  ON deducto_maps(status, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_deducto_maps_building
  ON deducto_maps(building_id, updated_at DESC);
