/* ==========================================================================
   LearnTrack — Content-Index
   Bündelt alle Lerninhalte der App.
   - TOPIC_LESSONS: Map node-id → Markdown-Lektion (Detail-Ansicht)
   - GUIDES: Handbuch-Seiten (konzeptuelle Lang-Doku, eigener Tab)
   Inhalte sind read-only und Teil des Bundles; die SQLite-Datenbank hält
   ausschließlich Nutzerdaten (Checklisten-Status, Notizen, Sessions).
   ========================================================================== */

import type { Guide, TopicLessonMap } from './types'

/* Handbuch-Seiten */
import { GUIDE_HTTP_REST } from './guides/http-rest'
import { GUIDE_OBSERVABILITY } from './guides/observability'
import { GUIDE_BEST_PRACTICES } from './guides/best-practices-spring'
import { GUIDE_ARCHITEKTUR } from './guides/modulith-vs-microservices'
import { GUIDE_APP_ARCHITEKTUR } from './guides/app-architektur'

/* Pro-Phase-Lektionen (Keys = node-id aus src/data/roadmap.ts) */
import { FUNDAMENT_LESSONS } from './topics/fundament'
import { TOOLS_LESSONS } from './topics/tools'
import { CORE_LESSONS } from './topics/core'
import { BOOT_LESSONS } from './topics/boot'
import { WEB_REST_LESSONS } from './topics/web-rest'
import { PERSISTENCE_LESSONS } from './topics/persistence'
import { SECURITY_LESSONS } from './topics/security'
import { TESTING_LESSONS } from './topics/testing'
import { INTEGRATION_LESSONS } from './topics/integration'
import { OPERATIONS_LESSONS } from './topics/operations'

/** Handbuch-Seiten in fester Reihenfolge (linke Liste des Handbuch-Tabs). */
export const GUIDES: Guide[] = [
  GUIDE_HTTP_REST,
  GUIDE_OBSERVABILITY,
  GUIDE_BEST_PRACTICES,
  GUIDE_ARCHITEKTUR,
  GUIDE_APP_ARCHITEKTUR,
]

/** Alle Lektionen gemergt. Keys = node-id aus src/data/roadmap.ts. */
export const TOPIC_LESSONS: TopicLessonMap = {
  ...FUNDAMENT_LESSONS,
  ...TOOLS_LESSONS,
  ...CORE_LESSONS,
  ...BOOT_LESSONS,
  ...WEB_REST_LESSONS,
  ...PERSISTENCE_LESSONS,
  ...SECURITY_LESSONS,
  ...TESTING_LESSONS,
  ...INTEGRATION_LESSONS,
  ...OPERATIONS_LESSONS,
}

export type { Guide, TopicLessonMap } from './types'