/* ==========================================================================
   LearnTrack — Content-Index
   Buendelt alle Lerninhalte der App.
   - TOPIC_LESSONS: Map topic-id → Markdown-Lektion (Detail-Ansicht)
   - GUIDES: Handbuch-Seiten (konzeptuelle Lang-Doku, eigener Tab)
   Inhalte sind Read-only und Teil des Bundles; die SQLite-Datenbank haelt
   ausschliesslich Nutzerdaten (Fortschritt, Notizen, Sessions).
   ========================================================================== */

import type { Guide, TopicLessonMap } from './types'

/* Handbuch-Seiten */
import { GUIDE_HTTP_REST } from './guides/http-rest'
import { GUIDE_OBSERVABILITY } from './guides/observability'
import { GUIDE_BEST_PRACTICES } from './guides/best-practices-spring'
import { GUIDE_ARCHITEKTUR } from './guides/modulith-vs-microservices'
import { GUIDE_APP_ARCHITEKTUR } from './guides/app-architektur'

/* Pro-Phase-Lektionen (Keys = topic-id aus src/db/seed.ts) */
import { PHASE0_LESSONS } from './topics/p0'
import { PHASE1_LESSONS } from './topics/p1'
import { PHASE2_LESSONS } from './topics/p2'
import { PHASE3_LESSONS } from './topics/p3'
import { PHASE4_LESSONS } from './topics/p4'
import { PHASE5_LESSONS } from './topics/p5'
import { PHASE6_LESSONS } from './topics/p6'
import { PHASE7_LESSONS } from './topics/p7'

/** Handbuch-Seiten in fester Reihenfolge (linke Liste des Handbuch-Tabs). */
export const GUIDES: Guide[] = [
  GUIDE_HTTP_REST,
  GUIDE_OBSERVABILITY,
  GUIDE_BEST_PRACTICES,
  GUIDE_ARCHITEKTUR,
  GUIDE_APP_ARCHITEKTUR,
]

/** Alle Lektionen gemergt. Keys = topic-id aus src/db/seed.ts. */
export const TOPIC_LESSONS: TopicLessonMap = {
  ...PHASE0_LESSONS,
  ...PHASE1_LESSONS,
  ...PHASE2_LESSONS,
  ...PHASE3_LESSONS,
  ...PHASE4_LESSONS,
  ...PHASE5_LESSONS,
  ...PHASE6_LESSONS,
  ...PHASE7_LESSONS,
}

export type { Guide, TopicLessonMap } from './types'
