/* ==========================================================================
   LearnTrack — Handbuch-Seite: Wie LearnTrack funktioniert
   Architektur der App selbst (Meta-Seite / „Ueber").
   ========================================================================== */

import type { Guide } from '../types'

export const GUIDE_APP_ARCHITEKTUR: Guide = {
  id: 'app-architecture',
  title: 'Wie LearnTrack funktioniert',
  intro: 'SQLite via WebAssembly, OPFS-Persistenz, Web Worker + comlink und der In-Memory-Fallback — erklärt.',
  icon: 'icon-gear',
  markdown: `
## Keine Server, keine Cloud — aber echte Persistenz

LearnTrack ist bewusst eine **reine Client-Anwendung**: keine Spring-Boot-
API, kein Deployment, kein Login. Du startest sie mit \`npm run dev\` — das
reicht. Trotzdem ueberlebt dein Fortschritt Browser-Neustarts, weil wir
**SQLite direkt im Browser** betreiben — via WebAssembly und dem **Origin
Private File System (OPFS)**.

\`\`\`text
┌─ Main Thread (React UI) ─────────────────────────────────┐
│  ProgressContext → db/database.ts  → comlink.wrap ──────┼──┐
└──────────────────────────────────────────────────────────┘  │ postMessage
┌─ Web Worker  (db/sqlite.worker.ts) ◀──── Comlink.expose ────┼──┘
│  sqlite-wasm: new OpfsDb('learntrack.sqlite3')              │
└─────────────────────────────────────────────────────────────┘
\`\`\`

---

## Warum SQLite-WASM + OPFS?

- **SQLite** ist die verbreitetste SQL-Engine ueberhaupt — battle-tested.
- **WebAssembly** kompiliert sie in performanten, sicheren Browser-Code.
- **OPFS** ist der einzige **wirklich persistente** Browser-Speicher mit
  echtem Datei-Interface — im Gegensatz zu \`sql.js\`-Ansaetzen, die nur
  In-Memory arbeiten und die Datei manuell exportieren muessten.

---

## Web Worker + comlink

SQL-Aufrufe sind synchron; im Main-Thread wuerden sie die UI zum Ruckeln
bringen. Deshalb laeuft die DB in einem Web Worker:

1. \`sqlite.worker.ts\` oeffnet die Datenbank (\`OpfsDb\`, oder \`:memory:\`
   im Fallback) und exponiert eine API per \`Comlink.expose(api)\`.
2. \`db/database.ts\` wrapped diese API per \`Comlink.wrap\` — im Main-Thread
   sieht jeder Aufruf wie ein normales \`await databaseClient.x()\` aus.
3. Die Methoden sind streng typisiert (\`DbApi\`), kein \`any\`.

---

## Vite-Konfiguration für OPFS

OPFS brauecht Cross-Origin-Isolation. Deshalb die festen Header in
\`vite.config.ts\`:

\`\`\`ts
server.headers = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
}
optimizeDeps: { exclude: ['@sqlite.org/sqlite-wasm'] }
worker: { format: 'es' }
\`\`\`

---

## Fallback: In-Memory + Export/Import

Wenn OPFS nicht verfuegbar ist (kein Secure Context, eingeschraenkter
FS-Zugriff):

- DB wechselt zu \`:memory:\`; die Statusbar zeigt **gelb** den Modus
  „In-Memory (nicht persistent)" an.
- **Export**: \`sqlite3_js_db_export()\` serialisiert den Stand als
  .sqlite-Download.
- **Import**: Du laedst eine .sqlite hoch; bei OPFS ersetzt sie die Datei,
  im Memory-Modus wird sie per \`sqlite3_deserialize()\` uebernommen.

---

## Datenmodell (in SQLite)

\`\`\`sql
phase(id, position, title, estimate_weeks, goal)
topic(id, phase_id → phase, title, is_done, is_mini_project, note, done_at)
study_session(id, topic_id → topic, minutes, logged_at)
meta(key, value)      -- 'seeded', um das Seeden idempotent zu machen
\`\`\`

---

## Tauri-Desktop-Variante

Als Desktop-App (Tauri 2) laeuft dieselbe Web-UI in einem nativen Fenster.
Zusaetzlich **spiegelt** die App den OPFS-Stand als Datei nach
\`<AppData>/com.learntrack.app/learntrack-backup.sqlite3\` — ein Bonus-
Backup bei OPFS-Problemen. Das Frontend bleibt identisch; erkannt wird
Tauri ueber \`window.__TAURI__\`.

---

## Wo du selbst nachlesen kannst

- Die echten Dateien:
  \`src/db/schema.sql\`, \`src/db/seed.ts\`, \`src/db/sqlite.worker.ts\`,
  \`src/state/ProgressContext.tsx\`.
- Die Lerninhalte liegen als TypeScript-Module in \`src/content/\` —
  getrennt von der Datenbank (die nur deinen Fortschritt enthaelt).
- Das UI folgt den JetBrains-New-UI-Design-Token in \`src/styles/tokens.css\`.

> **Best Practice:** LearnTrack ist so strukturiert, dass du spaeter in
> Phase 3 deine eigene Spring-REST-API bauen und die Browser-DB gegen
> deinen Service tauschen kannst — das Lernwerkzeug wird selbst zum
> Lernprojekt.
`,
}
