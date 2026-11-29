-- Jigsaw library schema
-- Uses the existing bethany-diamond-art-library D1 database.
-- Jigsaw rows are isolated from Diamond Art by table and key namespace.

CREATE TABLE IF NOT EXISTS jigsaw_puzzles (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  original_object_key TEXT NOT NULL,
  thumbnail_object_key TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
  in_rotation INTEGER NOT NULL DEFAULT 0 CHECK (in_rotation IN (0,1)),
  rotation_order INTEGER NOT NULL DEFAULT 0,
  enabled_difficulties TEXT NOT NULL DEFAULT '[48,96,192,300]',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS jigsaw_puzzle_versions (
  id TEXT PRIMARY KEY,
  puzzle_id TEXT NOT NULL REFERENCES jigsaw_puzzles(id) ON DELETE CASCADE,
  piece_count INTEGER NOT NULL CHECK (piece_count IN (48,96,192,300)),
  generated_object_key TEXT NOT NULL,
  width INTEGER,
  height INTEGER,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','approved','disabled')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (puzzle_id, piece_count)
);

CREATE TABLE IF NOT EXISTS jigsaw_settings (
  setting_key TEXT PRIMARY KEY,
  setting_value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT OR IGNORE INTO jigsaw_settings (setting_key, setting_value) VALUES
  ('max_active_puzzles', '20'),
  ('piece_rotation_enabled', 'true'),
  ('rotation_step_degrees', '90'),
  ('random_selection', 'true'),
  ('piece_shape', 'traditional-curved'),
  ('show_reference_preview', 'true'),
  ('snap_tolerance', '18'),
  ('shuffle_on_start', 'true');
