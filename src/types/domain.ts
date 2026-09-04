/* ==========================================================================
   LearnTrack — Domain-Typen
   Spiegeln das SQLite-Schema (db/schema.sql). Alle IDs sind INTEGER PRIMARY
   KEYs, ISO-Zeitstempel als TEXT. Keine `any`-Typen in der gesamten App.
   ========================================================================== */

/** Persistenz-Modus der Datenbank (OPFS persistent vs. In-Memory-Fallback). */
export type DbMode = 'opfs' | 'memory'

/** Eine Lernphase der Roadmap (8 Phasen, Position 0..7). */
export interface Phase {
  id: number
  /** Reihenfolge in der Roadmap (0-basiert). */
  position: number
  title: string
  /** Geschätzte Dauer in Wochen. */
  estimateWeeks: number
  /** „Danach kannst du: …" — Zielbeschreibung der Phase. */
  goal: string
}

/** Ein abhakbares Thema innerhalb einer Phase. */
export interface Topic {
  id: number
  phaseId: number
  title: string
  /** Boolean als 0/1 (SQLite hat keinen nativen Boolean-Typ). */
  isDone: boolean
  /** Mini-Projekt / Capstone-Flag. */
  isMiniProject: boolean
  /** Freie Notiz des Lernenden. */
  note: string
  /** ISO-Datum des Abhakens, null solange offen. */
  doneAt: string | null
}

/** Eine gebuchte Lern-Session (Zeiterfassung). */
export interface StudySession {
  id: number
  /** Thema, dem die Zeit zugeordnet ist (optional lösbare Referenz). */
  topicId: number | null
  minutes: number
  /** ISO-Datum (YYYY-MM-DD) bzw. ISO-Zeitstempel der Buchung. */
  loggedAt: string
}

/** Vollständiger Datenbestand, wie er beim App-Start geladen wird. */
export interface Snapshot {
  phases: Phase[]
  topics: Topic[]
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
