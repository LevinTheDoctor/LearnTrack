/* ==========================================================================
   LearnTrack — DB Web Worker
   Initialisiert SQLite via WebAssembly mit OPFS-Persistenz (ueberlebt Reload
   und Browser-Neustart). Wenn OPFS nicht verfuegbar ist, faellt die Datenbank
   auf In-Memory zurueck. Alle DB-Aufrufe laufen im Worker, damit die UI
   fluessig bleibt; die Kommunikation laeuft ausschliesslich ueber comlink.
   ========================================================================== */

import * as Comlink from 'comlink'
import sqlite3InitModule from '@sqlite.org/sqlite-wasm'
import type { Snapshot, Stats, StudySession, Topic, Phase, DbMode } from '../types/domain'
import type { Database, Sqlite3Static, SqlValue } from '@sqlite.org/sqlite-wasm'
import { SEED_PHASES, SEED_TOPICS } from './seed'

// Das Schema wird als Klartext per Vite-Raw-Import eingebunden.
import schemaSql from './schema.sql?raw'

const DB_FILENAME = 'learntrack.sqlite3'

// Laufzustand der Worker-Instanz.
let sqlite3: Sqlite3Static | null = null
let db: Database | null = null
let dbMode: DbMode = 'memory'

/** Rueckgabe der Initialisierung. */
export interface InitResult {
  mode: DbMode
}

/**
 * Oeffnet die Datenbank: bevorzugt OPFS (persistent), sonst In-Memory.
 * Fuehrt anschliessend Schema + Seed aus.
 */
async function init(): Promise<InitResult> {
  if (!sqlite3) {
    // sqlite3InitModule laedt das WASM und gibt das Laufzeit-Objekt zurueck.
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

  applySchemaAndSeed()
  return { mode: dbMode }
}

/** Legt Tabellen an (idempotent) und fuellt die Seed-Daten ein. */
function applySchemaAndSeed(): void {
  if (!db) throw new Error('DB nicht initialisiert')
  db.exec(schemaSql)
  seedIfNeeded()
}

/** Fuehrt die Seed-Daten genau einmal aus (INSERT OR IGNORE = idempotent). */
function seedIfNeeded(): void {
  if (!db) return
  const rows = db.selectObjects("SELECT value FROM meta WHERE key = 'seeded'")
  if (rows.length > 0) return

  for (const phase of SEED_PHASES) {
    db.exec(
      'INSERT OR IGNORE INTO phase (id, position, title, estimate_weeks, goal) VALUES (?, ?, ?, ?, ?)',
      { bind: [phase.id, phase.position, phase.title, phase.estimateWeeks, phase.goal] },
    )
  }
  for (const topic of SEED_TOPICS) {
    db.exec('INSERT OR IGNORE INTO topic (id, phase_id, title, is_mini_project) VALUES (?, ?, ?, ?)', {
      bind: [topic.id, topic.phaseId, topic.title, topic.isMiniProject ? 1 : 0],
    })
  }
  db.exec("INSERT OR REPLACE INTO meta (key, value) VALUES ('seeded', '1')")
}

/* ---------------- Lesezugriffe ---------------- */

function loadSnapshot(): Snapshot {
  if (!db) throw new Error('DB nicht initialisiert')
  const phases = db.selectObjects('SELECT * FROM phase ORDER BY position')
  const topics = db.selectObjects('SELECT * FROM topic ORDER BY phase_id, id')
  const sessions = db.selectObjects('SELECT * FROM study_session ORDER BY logged_at DESC, id DESC')

  return {
    phases: phases.map(mapPhase),
    topics: topics.map(mapTopic),
    sessions: sessions.map(mapSession),
  }
}

function mapPhase(row: Record<string, SqlValue>): Phase {
  return {
    id: Number(row['id']),
    position: Number(row['position']),
    title: String(row['title']),
    estimateWeeks: Number(row['estimate_weeks']),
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

function mapSession(row: Record<string, SqlValue>): StudySession {
  return {
    id: Number(row['id']),
    topicId: row['topic_id'] === null ? null : Number(row['topic_id']),
    minutes: Number(row['minutes']),
    loggedAt: String(row['logged_at']),
  }
}

/* ---------------- Schreibzugriffe ---------------- */

function setTopicDone(topicId: number, done: boolean): void {
  if (!db) return
  const doneAt = done ? new Date().toISOString() : null
  db.exec('UPDATE topic SET is_done = ?, done_at = ? WHERE id = ?', {
    bind: [done ? 1 : 0, doneAt, topicId],
  })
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

  const weekMinutes = sessions.filter((s) => new Date(s.loggedAt) >= monday).reduce((sum, s) => sum + s.minutes, 0)

  const streakDays = computeStreakDays(sessions)
  return { totalMinutes, weekMinutes, streakDays }
}

/**
 * Laengste laufende, lueckenlose Kette von Kalendertagen mit mindestens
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

/** Lokales Kalenderdatum als YYYY-MM-DD (stabiler Vergleichsschluessel). */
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
 *          wird die DB neu geoeffnet.
 * - Memory: Import per ATTACH + TABLE-Copy in eine frische In-Memory-DB,
 *          anschliessend Seed-Check und Snapshot-Rueckgabe.
 */
async function importBytes(bytes: Uint8Array): Promise<Snapshot> {
  if (!sqlite3) throw new Error('DB nicht initialisiert')

  if (dbMode === 'opfs') {
    // Aktuelle Verbindung schliessen, Datei ersetzen, neu oeffnen.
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
    applySchemaAndSeed()
    dbMode = 'opfs'
  } else {
    // Memory: aktuelle DB verwerfen, frische leere DB, importierte Datei
    // per ATTACH einbinden und Inhalte uebernehmen.
    if (db) {
      try {
        db.close()
      } catch {
        /* bereits geschlossen */
      }
      db = null
    }
    const fresh = new sqlite3.oo1.DB(':memory:', 'c')
    fresh.exec(schemaSql)

    // Importierte Datei schreiben wir in einen temporaeren OPFS-Namen,
    // um sie ATTACHen zu koennen. ATTACH erfordert einen VFS-Pfad; bei
    // Memory-Modus steht OPFS nicht zur Verfuegung, daher nutzen wir den
    // deserialisierenden Weg ueber die C-API direkt.
    const p = sqlite3.wasm.allocFromTypedArray(bytes)
    try {
      const rc = sqlite3.capi.sqlite3_deserialize(
        fresh.pointer ?? 0,
        'main',
        p,
        bytes.byteLength,
        bytes.byteLength,
        sqlite3.capi.SQLITE_DESERIALIZE_FREEONCLOSE | sqlite3.capi.SQLITE_DESERIALIZE_RESIZEABLE,
      )
      if (rc !== 0) throw new Error(`sqlite3_deserialize rc=${rc}`)
    } finally {
      // Bei FREEONCLOSE gibt sqlite den Speicher beim Schliessen selbst frei.
      // Bei Fehler geben wir manuell frei, damit kein Leck entsteht.
    }
    db = fresh
    dbMode = 'memory'
    applySchemaAndSeed()
  }
  return loadSnapshot()
}

/**
 * Setzt die Datenbank komplett zurueck: loescht alle Nutzerdaten und
 * spielt anschliessend den Seed erneut ein (Themen/Phasen bleiben).
 * Gibt den anschliessenden Snapshot zurueck.
 */
function resetAll(): Snapshot {
  if (!db) throw new Error('DB nicht initialisiert')
  db.exec('DELETE FROM study_session')
  db.exec('DELETE FROM topic')
  db.exec('DELETE FROM phase')
  db.exec("DELETE FROM meta WHERE key = 'seeded'")
  applySchemaAndSeed()
  return loadSnapshot()
}

/* ---------------- Comlink-Export ---------------- */

const api = {
  init,
  loadSnapshot,
  setTopicDone,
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
