/* ==========================================================================
   LearnTrack — DB Web Worker
   Initialisiert SQLite via WebAssembly mit OPFS-Persistenz (überlebt Reload
   und Browser-Neustart). Wenn OPFS nicht verfügbar ist, fällt die Datenbank
   auf In-Memory zurück. Alle DB-Aufrufe laufen im Worker, damit die UI
   flüssig bleibt; die Kommunikation läuft ausschließlich über comlink.
   Fortschritt berechnet sich aus checklist_item (Schema v2), nicht mehr
   aus einem Topic-Schalter.
   ========================================================================== */

import * as Comlink from 'comlink'
import sqlite3InitModule from '@sqlite.org/sqlite-wasm'
import type { ChecklistItem, DbMode, InitResult, Phase, Snapshot, Stats, StudySession, Topic } from '../types/domain'
import type { Database, Sqlite3Static, SqlValue } from '@sqlite.org/sqlite-wasm'
import { ROADMAP_NODES, ROADMAP_PHASES } from '../data/roadmap'

// Das Schema wird als Klartext per Vite-Raw-Import eingebunden.
import schemaSql from './schema.sql?raw'

const DB_FILENAME = 'learntrack.sqlite3'
const SCHEMA_VERSION = '2'

// Laufzustand der Worker-Instanz.
let sqlite3: Sqlite3Static | null = null
let db: Database | null = null
let dbMode: DbMode = 'memory'

/**
 * Öffnet die Datenbank: bevorzugt OPFS (persistent), sonst In-Memory.
 * Führt anschließend Migrationen und Seed aus.
 */
async function init(): Promise<InitResult> {
  if (!sqlite3) {
    // sqlite3InitModule lädt das WASM und gibt das Laufzeit-Objekt zurück.
    sqlite3 = await sqlite3InitModule()
  }

  // Versuch: OPFS-Datenbank.
  if (sqlite3.oo1.OpfsDb) {
    try {
      db = new sqlite3.oo1.OpfsDb(DB_FILENAME, 'c')
      dbMode = 'opfs'
    } catch {
      db = null
      dbMode = 'memory'
    }
  }

  // Fallback: In-Memory-Datenbank.
  if (!db) {
    db = new sqlite3.oo1.DB(':memory:', 'c')
    dbMode = 'memory'
  }

  migrateAndSeed()
  return { mode: dbMode }
}

/** Aktuelle Schema-Version aus der meta-Tabelle ('0' = frisch/alt ohne Eintrag). */
function currentSchemaVersion(): string {
  if (!db) throw new Error('DB nicht initialisiert')
  const rows = db.selectObjects("SELECT value FROM meta WHERE key = 'schema_version'")
  const row = rows[0]
  return row === undefined ? '0' : String(row['value'])
}

/**
 * Migrationspfad: v1 (Topics als Schalter, keine checklist_item) → v2
 * (Checklisten als Fortschrittsquelle). Bestehender Fortschritt wird
 * übernommen: war ein v1-Topic abgehakt, werden alle seine Checklisten-
 * Items als erledigt gesetzt — grob korrekt, ohne Datenverlust.
 */
function migrateAndSeed(): void {
  if (!db) throw new Error('DB nicht initialisiert')
  db.exec(schemaSql)
  const version = currentSchemaVersion()
  if (version === '0') {
    // Frisch oder v1: Seed einspielen; v1-Reststände migrieren.
    seed()
    migrateV1ToV2()
  }
  ensureChecklistSeeded()
  db.exec(`INSERT OR REPLACE INTO meta (key, value) VALUES ('schema_version', '${SCHEMA_VERSION}')`)
  recomputeTopicDone()
}

/**
 * Legt die Roadmap-Phasen und Knoten an (idempotent, INSERT OR IGNORE) und
 * ergänzt fehlende Checklisten-Items. Bestehende Nutzerdaten (is_done,
 * note, done_at) bleiben unberührt.
 */
function seed(): void {
  if (!db) return
  const phaseRows = db.selectObjects('SELECT id FROM phase')
  const knownPhases = new Set(phaseRows.map((r) => Number(r['id'])))

  for (const phase of ROADMAP_PHASES) {
    if (!knownPhases.has(phase.id)) {
      db.exec('INSERT OR IGNORE INTO phase (id, position, title, goal) VALUES (?, ?, ?, ?)', {
        bind: [phase.id, phase.id, phase.title, phase.goal],
      })
    }
  }

  const topicRows = db.selectObjects('SELECT id FROM topic')
  const knownTopics = new Set(topicRows.map((r) => Number(r['id'])))
  for (const node of ROADMAP_NODES) {
    db.exec('INSERT OR IGNORE INTO topic (id, phase_id, title, is_mini_project) VALUES (?, ?, ?, ?)', {
      bind: [node.id, node.phaseId, node.title, node.isMiniProject ? 1 : 0],
    })
    if (!knownTopics.has(node.id)) {
      seedChecklistFor(node.id)
    }
  }
  db.exec("INSERT OR REPLACE INTO meta (key, value) VALUES ('seeded', '1')")
}

/** Legt die Checklisten-Items eines Knotens an (ID = topicId*10 + pos). */
function seedChecklistFor(topicId: number): void {
  if (!db) return
  const node = ROADMAP_NODES.find((n) => n.id === topicId)
  if (!node) return
  node.checklist.forEach((text, position) => {
    db!.exec('INSERT OR IGNORE INTO checklist_item (id, topic_id, position, text, is_done) VALUES (?, ?, ?, ?, 0)', {
      bind: [topicId * 10 + position, topicId, position, text],
    })
  })
}

/**
 * Nach einem Seed/Update fehlende Checklisten-Items ergänzen (z. B. wenn
 * die Roadmap um Knoten/Items erweitert wurde).
 */
function ensureChecklistSeeded(): void {
  if (!db) return
  for (const node of ROADMAP_NODES) {
    const rows = db.selectObjects('SELECT COUNT(*) AS n FROM checklist_item WHERE topic_id = ?', {
      bind: [node.id],
    })
    const count = Number(rows[0]?.['count'] ?? rows[0]?.['COUNT(*)'] ?? 0)
    if (count < node.checklist.length) {
      seedChecklistFor(node.id)
    }
  }
}

/**
 * v1 → v2: In v1 markierte Topics (is_done = 1) auf die neue Checklisten-
 * Ebene heben. Ohne v1-Tabelle (frische DB) ist das ein No-Op.
 */
function migrateV1ToV2(): void {
  if (!db) return
  const hasEstimateColumn = db
    .selectObjects("SELECT name FROM pragma_table_info('topic') WHERE name = 'estimate_weeks'").length > 0
  // Der alte Seed nutzte estimate_weeks; wenn die Spalte fehlt, war es nie v1.
  if (!hasEstimateColumn) return

  const doneTopics = db.selectObjects('SELECT id FROM topic WHERE is_done = 1')
  for (const row of doneTopics) {
    const topicId = Number(row['id'])
    db.exec('UPDATE checklist_item SET is_done = 1, done_at = CURRENT_TIMESTAMP WHERE topic_id = ?', {
      bind: [topicId],
    })
  }
}

/**
 * is_done/done_at je Topic aus den Checklisten-Items ableiten — die
 * einzige Quelle der Wahrheit, damit nichts auseinanderlaufen kann.
 */
function recomputeTopicDone(): void {
  if (!db) return
  db.exec(`
    UPDATE topic SET
      is_done = CASE WHEN (
        SELECT COUNT(*) FROM checklist_item c WHERE c.topic_id = topic.id
      ) > 0 AND (
        SELECT COUNT(*) FROM checklist_item c
        WHERE c.topic_id = topic.id AND c.is_done = 0
      ) = 0 THEN 1 ELSE 0 END,
      done_at = CASE WHEN (
        SELECT COUNT(*) FROM checklist_item c WHERE c.topic_id = topic.id AND c.is_done = 0
      ) = 0 THEN COALESCE(topic.done_at, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
      ELSE NULL END
  `)
}

/* ---------------- Lesezugriffe ---------------- */

function loadSnapshot(): Snapshot {
  if (!db) throw new Error('DB nicht initialisiert')
  const phases = db.selectObjects('SELECT * FROM phase ORDER BY position')
  const topics = db.selectObjects('SELECT * FROM topic ORDER BY phase_id, id')
  const checklist = db.selectObjects('SELECT * FROM checklist_item ORDER BY topic_id, position')
  const sessions = db.selectObjects('SELECT * FROM study_session ORDER BY logged_at DESC, id DESC')

  return {
    phases: phases.map(mapPhase),
    topics: topics.map(mapTopic),
    checklist: checklist.map(mapChecklistItem),
    sessions: sessions.map(mapSession),
  }
}

function mapPhase(row: Record<string, SqlValue>): Phase {
  return {
    id: Number(row['id']),
    position: Number(row['position']),
    title: String(row['title']),
    goal: String(row['goal']),
  }
}

function mapTopic(row: Record<string, SqlValue>): Topic {
  return {
    id: Number(row['id']),
    phaseId: Number(row['phase_id']),
    title: String(row['title']),
    isDone: Number(row['is_done']) === 1,
    isMiniProject: Number(row['is_mini_project']) === 1,
    note: String(row['note'] ?? ''),
    doneAt: row['done_at'] === null ? null : String(row['done_at']),
  }
}

function mapChecklistItem(row: Record<string, SqlValue>): ChecklistItem {
  return {
    id: Number(row['id']),
    topicId: Number(row['topic_id']),
    position: Number(row['position']),
    text: String(row['text']),
    isDone: Number(row['is_done']) === 1,
    doneAt: row['done_at'] === null ? null : String(row['done_at']),
  }
}

function mapSession(row: Record<string, SqlValue>): StudySession {
  return {
    id: Number(row['id']),
    topicId: row['topic_id'] === null ? null : Number(row['topic_id']),
    minutes: Number(row['minutes']),
    loggedAt: String(row['logged_at']),
  }
}

/* ---------------- Schreibzugriffe ---------------- */

/**
 * Checklisten-Item umschalten; danach wird is_done/done_at des Topics
 * neu abgeleitet.
 */
function setChecklistItemDone(itemId: number, done: boolean): void {
  if (!db) return
  const doneAt = done ? new Date().toISOString() : null
  db.exec('UPDATE checklist_item SET is_done = ?, done_at = ? WHERE id = ?', {
    bind: [done ? 1 : 0, doneAt, itemId],
  })
  const rows = db.selectObjects('SELECT topic_id FROM checklist_item WHERE id = ?', { bind: [itemId] })
  if (rows[0]) recomputeTopicDone()
}

function setTopicNote(topicId: number, note: string): void {
  if (!db) return
  db.exec('UPDATE topic SET note = ? WHERE id = ?', { bind: [note, topicId] })
}

function addSession(topicId: number | null, minutes: number): number {
  if (!db) return -1
  const loggedAt = new Date().toISOString()
  db.exec('INSERT INTO study_session (topic_id, minutes, logged_at) VALUES (?, ?, ?)', {
    bind: [topicId, minutes, loggedAt],
  })
  const row = db.selectObject('SELECT last_insert_rowid() AS id')
  return Number(row?.['id'] ?? -1)
}

function deleteSession(sessionId: number): void {
  if (!db) return
  db.exec('DELETE FROM study_session WHERE id = ?', { bind: [sessionId] })
}

/* ---------------- Statistik & Streak ---------------- */

function getStats(): Stats {
  return computeStats(loadSnapshot().sessions)
}

/** Reine aggregierte Logik: Summen + Streak aus dem Session-Bestand. */
function computeStats(sessions: StudySession[]): Stats {
  const totalMinutes = sessions.reduce((sum, s) => sum + s.minutes, 0)

  // ISO-Woche: Montag als Wochenstart (lokale Kalenderzeit).
  const today = new Date()
  const day = today.getDay() // 0=So..6=Sa
  const diffToMonday = day === 0 ? -6 : 1 - day
  const monday = new Date(today)
  monday.setDate(today.getDate() + diffToMonday)
  monday.setHours(0, 0, 0, 0)

  const weekMinutes = sessions
    .filter((s) => new Date(s.loggedAt) >= monday)
    .reduce((sum, s) => sum + s.minutes, 0)

  const streakDays = computeStreakDays(sessions)
  return { totalMinutes, weekMinutes, streakDays }
}

/**
 * Längste laufende, lückenlose Kette von Kalendertagen mit mindestens
 * einer Session. Heute noch nicht gelernt ist erlaubt — dann beginnt die
 * Kette bei gestern (kein vorzeitiger Abbruch am Morgen).
 */
function computeStreakDays(sessions: StudySession[]): number {
  const days = new Set<string>()
  for (const s of sessions) {
    if (s.minutes <= 0) continue
    days.add(toDateKey(new Date(s.loggedAt)))
  }
  if (days.size === 0) return 0

  let streak = 0
  const cursor = new Date()
  cursor.setHours(0, 0, 0, 0)

  if (!days.has(toDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1)
  }
  while (days.has(toDateKey(cursor))) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

/** Lokales Kalenderdatum als YYYY-MM-DD (stabiler Vergleichsschlüssel). */
function toDateKey(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/* ---------------- Export / Import ---------------- */

/** Exportiert den kompletten DB-Stand als .sqlite-Byte-Array. */
function exportBytes(): Uint8Array {
  if (!db || !sqlite3) throw new Error('DB nicht initialisiert')
  return sqlite3.capi.sqlite3_js_db_export(db.pointer ?? 0)
}

/**
 * Importiert eine .sqlite-Datei.
 * - OPFS:  OpfsDatabase.importDb() ersetzt die persistente Datei; danach
 *          wird die DB neu geöffnet.
 * - Memory: Import per sqlite3_deserialize in eine frische In-Memory-DB,
 *          anschließend Seed-Check und Snapshot-Rückgabe.
 */
async function importBytes(bytes: Uint8Array): Promise<Snapshot> {
  if (!sqlite3) throw new Error('DB nicht initialisiert')

  if (dbMode === 'opfs') {
    // Aktuelle Verbindung schließen, Datei ersetzen, neu öffnen.
    if (db) {
      try {
        db.close()
      } catch {
        /* bereits geschlossen */
      }
      db = null
    }
    await sqlite3.oo1.OpfsDb.importDb(DB_FILENAME, bytes)
    db = new sqlite3.oo1.OpfsDb(DB_FILENAME, 'c')
    migrateAndSeed()
    dbMode = 'opfs'
  } else {
    // Memory: aktuelle DB verwerfen, importierte Datei per
    // sqlite3_deserialize direkt als Haupt-DB einbinden.
    if (db) {
      try {
        db.close()
      } catch {
        /* bereits geschlossen */
      }
      db = null
    }
    const fresh = new sqlite3.oo1.DB(':memory:', 'c')
    const p = sqlite3.wasm.allocFromTypedArray(bytes)
    const rc = sqlite3.capi.sqlite3_deserialize(
      fresh.pointer ?? 0,
      'main',
      p,
      bytes.byteLength,
      bytes.byteLength,
      sqlite3.capi.SQLITE_DESERIALIZE_FREEONCLOSE | sqlite3.capi.SQLITE_DESERIALIZE_RESIZEABLE,
    )
    if (rc !== 0) throw new Error(`sqlite3_deserialize rc=${rc}`)
    db = fresh
    dbMode = 'memory'
    migrateAndSeed()
  }
  return loadSnapshot()
}

/**
 * Setzt die Datenbank komplett zurück: löscht alle Nutzerdaten und
 * spielt den Seed erneut ein. Gibt den anschließenden Snapshot zurück.
 */
function resetAll(): Snapshot {
  if (!db) throw new Error('DB nicht initialisiert')
  db.exec('DELETE FROM study_session')
  db.exec('DELETE FROM checklist_item')
  db.exec('DELETE FROM topic')
  db.exec('DELETE FROM phase')
  db.exec("DELETE FROM meta WHERE key IN ('seeded', 'schema_version')")
  migrateAndSeed()
  return loadSnapshot()
}

/* ---------------- Comlink-Export ---------------- */

const api = {
  init,
  loadSnapshot,
  setChecklistItemDone,
  setTopicNote,
  addSession,
  deleteSession,
  getStats,
  exportBytes,
  importBytes,
  resetAll,
  isOpfs: () => dbMode === 'opfs',
}

export type DbApi = typeof api

Comlink.expose(api)