-- LearnTrack — Datenmodell (DDL)
-- Wird idempotent bei jedem Start ausgeführt; versionierte Migrationen
-- laufen über schema_version in der meta-Tabelle.

CREATE TABLE IF NOT EXISTS phase (
  id             INTEGER PRIMARY KEY,
  position       INTEGER NOT NULL,          -- Reihenfolge 0..9
  title          TEXT    NOT NULL,
  goal           TEXT    NOT NULL           -- „Danach kannst du: …"
);

CREATE TABLE IF NOT EXISTS topic (
  id              INTEGER PRIMARY KEY,
  phase_id        INTEGER NOT NULL REFERENCES phase(id),
  title           TEXT    NOT NULL,
  is_done         INTEGER NOT NULL DEFAULT 0,  -- abgeleitet aus checklist_item
  is_mini_project INTEGER NOT NULL DEFAULT 0,
  note            TEXT    NOT NULL DEFAULT '',
  done_at         TEXT                         -- ISO-Datum, wann abgeschlossen
);

-- Checklisten-Items sind die eigentliche Fortschrittsquelle.
-- ID = topic_id * 10 + position (stabil, aus der Roadmap-Definition).
CREATE TABLE IF NOT EXISTS checklist_item (
  id       INTEGER PRIMARY KEY,
  topic_id INTEGER NOT NULL REFERENCES topic(id),
  position INTEGER NOT NULL,
  text     TEXT    NOT NULL,
  is_done  INTEGER NOT NULL DEFAULT 0,
  done_at  TEXT
);

CREATE TABLE IF NOT EXISTS study_session (
  id        INTEGER PRIMARY KEY,
  topic_id  INTEGER REFERENCES topic(id),
  minutes   INTEGER NOT NULL,
  logged_at TEXT    NOT NULL                  -- ISO-Zeitstempel
);

-- Steuer-Tabelle: Seed- und Schema-Version.
CREATE TABLE IF NOT EXISTS meta (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);