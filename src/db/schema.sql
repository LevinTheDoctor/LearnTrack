-- LearnTrack — Datenmodell (DDL)
-- Wird beim ersten Start bzw. idempotent bei jedem Start ausgeführt.

CREATE TABLE IF NOT EXISTS phase (
  id             INTEGER PRIMARY KEY,
  position       INTEGER NOT NULL,          -- Reihenfolge 0..7
  title          TEXT    NOT NULL,
  estimate_weeks INTEGER NOT NULL,          -- geschätzte Dauer in Wochen
  goal           TEXT    NOT NULL           -- „Danach kannst du: …"
);

CREATE TABLE IF NOT EXISTS topic (
  id              INTEGER PRIMARY KEY,
  phase_id        INTEGER NOT NULL REFERENCES phase(id),
  title           TEXT    NOT NULL,
  is_done         INTEGER NOT NULL DEFAULT 0,  -- 0/1 als Boolean
  is_mini_project INTEGER NOT NULL DEFAULT 0,
  note            TEXT    NOT NULL DEFAULT '',
  done_at         TEXT                         -- ISO-Datum, wann abgehakt
);

CREATE TABLE IF NOT EXISTS study_session (
  id        INTEGER PRIMARY KEY,
  topic_id  INTEGER REFERENCES topic(id),
  minutes   INTEGER NOT NULL,
  logged_at TEXT    NOT NULL                  -- ISO-Datum
);

-- Steuer-Tabelle, u. a. um das Seeden nur einmal auszuführen.
CREATE TABLE IF NOT EXISTS meta (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
