/* ==========================================================================
   LearnTrack — Domain-Typen
   Spiegeln das SQLite-Schema (db/schema.sql). IDs sind INTEGER PRIMARY
   KEYs, ISO-Zeitstempel als TEXT. Keine `any`-Typen in der gesamten App.
   ========================================================================== */

/** Persistenz-Modus der Datenbank (OPFS persistent vs. In-Memory-Fallback). */
export type DbMode = 'opfs' | 'memory'

/** Eine Lernphase der Roadmap (10 Phasen, Position 0..9). */
export interface Phase {
  id: number
  /** Reihenfolge in der Roadmap (0-basiert). */
  position: number
  title: string
  /** „Danach kannst du: …" — Zielbeschreibung der Phase. */
  goal: string
}

/**
 * Ein Lern-Knoten innerhalb einer Phase. Inhaltliche Felder (goal,
 * checklist, exercise, resources, …) kommen aus src/data/roadmap.ts; die
 * DB hält ausschließlich den Nutzerdaten-Anteil.
 */
export interface Topic {
  id: number
  phaseId: number
  title: string
  /** Abgeleitet: true, sobald alle Checklisten-Items abgehakt sind. */
  isDone: boolean
  /** Mini-Projekt / Capstone-Flag (aus der Roadmap-Definition). */
  isMiniProject: boolean
  /** Freie Notiz des Lernenden. */
  note: string
  /** ISO-Datum des Abschließens, null solange offen. */
  doneAt: string | null
}

/** Ein abhakbares Checklisten-Item eines Knotens. */
export interface ChecklistItem {
  /** Global eindeutige ID: topicId * 10 + Position. */
  id: number
  topicId: number
  /** Reihenfolge innerhalb des Knotens (0-basiert). */
  position: number
  /** Lernziel-Text. */
  text: string
  isDone: boolean
  /** ISO-Zeitstempel des Abhakens, null solange offen. */
  doneAt: string | null
}

/** Eine gebuchte Lern-Session (Zeiterfassung). */
export interface StudySession {
  id: number
  /** Knoten, dem die Zeit zugeordnet ist (null = ohne Zuordnung). */
  topicId: number | null
  minutes: number
  /** ISO-Zeitstempel der Buchung. */
  loggedAt: string
}

/** Vollständiger Datenbestand, wie er beim App-Start geladen wird. */
export interface Snapshot {
  phases: Phase[]
  topics: Topic[]
  checklist: ChecklistItem[]
  sessions: StudySession[]
}

/** Aggregierte Statistik für Statusbar/Header. */
export interface Stats {
  totalMinutes: number
  weekMinutes: number
  /** Aufeinanderfolgende Kalendertage mit mind. einer Session. */
  streakDays: number
}

/** Ergebnis der DB-Initialisierung. */
export interface InitResult {
  mode: DbMode
}