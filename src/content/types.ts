/* ==========================================================================
   LearnTrack — Content-Typen
   Lerninhalte liegen getrennt von der SQLite-Datenbank als TypeScript-
   Module im Bundle (read-only, typsicher, versionierbar). Die DB speichert
   ausschliesslich Nutzerdaten (Fortschritt, Notizen, Sessions).
   ========================================================================== */

/** Eine konzeptuelle Handbuch-Seite (Langdoku, Topics-uebergreifend). */
export interface Guide {
  /** Stabile ID, z. B. 'http-rest'. Wird als Route/Selektion genutzt. */
  id: string
  /** Anzeigetitel in der Guide-Liste. */
  title: string
  /** Kurzbeschreibung (eine Zeile, fuer die Uebersichtskarte). */
  intro: string
  /** Vollstaendige Seite als Markdown. */
  markdown: string
  /** Icon-ID aus /icons.svg fuer die Listenanzeige. */
  icon: string
}

/**
 * Zuordnung Topic-ID → Markdown-Lektion. Die ID-Keys entsprechen exakt den
 * topic-IDs in src/db/seed.ts (Phase 0: 1..7, Phase 1: 101..111, ...).
 */
export type TopicLessonMap = Record<number, string>
