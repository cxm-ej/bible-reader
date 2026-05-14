-- Bible Reader: Source-Critical Analysis App
-- Run this in the Supabase SQL editor to set up the schema.

-- Static Bible text (seeded once, not edited by users)
CREATE TABLE bible_verses (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  book        text NOT NULL,
  chapter     int  NOT NULL,
  verse       int  NOT NULL,
  translation text NOT NULL,
  content     text NOT NULL,
  UNIQUE (book, chapter, verse, translation)
);

-- User-defined sources (J, E, P, D, R, Dtr1, Dtr2, S, B, etc.)
CREATE TABLE sources (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  abbreviation text NOT NULL UNIQUE,
  full_name    text NOT NULL,
  color        text NOT NULL,  -- hex color string e.g. '#f59e0b'
  description  text,
  created_at   timestamptz DEFAULT now()
);

-- Named, saveable hypothesis versions
CREATE TABLE hypothesis_versions (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  description text,
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now()
);

-- Source assignments: maps text segments to sources within a version.
-- char_start / char_end are character offsets into bible_verses.content.
-- NULL means the assignment covers the whole verse.
CREATE TABLE source_assignments (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hypothesis_version_id uuid NOT NULL REFERENCES hypothesis_versions(id) ON DELETE CASCADE,
  verse_id              uuid NOT NULL REFERENCES bible_verses(id),
  source_id             uuid NOT NULL REFERENCES sources(id),
  char_start            int,
  char_end              int,
  segment_order         int  NOT NULL DEFAULT 0,
  notes                 text,
  created_at            timestamptz DEFAULT now(),
  UNIQUE (hypothesis_version_id, verse_id, segment_order)
);

-- Index for fast lookup by version
CREATE INDEX source_assignments_version_idx ON source_assignments(hypothesis_version_id);
CREATE INDEX source_assignments_verse_idx   ON source_assignments(verse_id);

-- Function to auto-update hypothesis_versions.updated_at
CREATE OR REPLACE FUNCTION update_hypothesis_version_timestamp()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  UPDATE hypothesis_versions SET updated_at = now() WHERE id = NEW.hypothesis_version_id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_assignment_updated
AFTER INSERT OR UPDATE OR DELETE ON source_assignments
FOR EACH ROW EXECUTE FUNCTION update_hypothesis_version_timestamp();
