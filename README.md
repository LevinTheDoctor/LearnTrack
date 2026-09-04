# LearnTrack

Lokale macOS-Desktop-App (Tauri 2) zur Lern-Roadmap für **Java & Spring Boot**
— 10 Phasen, 79 Knoten mit abhakbaren Checklisten, vollständigen deutschen
Lektionen, Übungen und offiziellen Quellen. Komplett offline, keine Cloud,
kein Backend. Der Datenbestand liegt als SQLite-Datenbank lokal.

Die Optik orientiert sich an **IntelliJ IDEA „New UI"** (Darcula + Light):
ruhig, dicht, funktional — vollständig als Design-Tokens dokumentiert in
[`DESIGN.md`](DESIGN.md).

---

## Setup

```bash
npm install
npm run dev          # Browser-Variante auf http://127.0.0.1:5173
npm run tauri:dev    # natives macOS-Fenster (Rust nötig)
```

Weitere Kommandos:

```bash
npm run typecheck    # TypeScript strict — 0 Fehler, kein `any`
npm run lint         # ESLint (typescript-eslint + react-hooks)
npm test             # Vitest — 29 Tests
npm run build        # Produktions-Build inkl. Typecheck
npm run audit:all    # npm audit + cargo audit

# Desktop-Release (Universal Binary: Apple Silicon + Intel):
rustup target add aarch64-apple-darwin x86_64-apple-darwin
npm run tauri:build:mac
```

Ergebnis des macOS-Builds:

```
src-tauri/target/universal-apple-darwin/release/bundle/macos/LearnTrack.app
src-tauri/target/universal-apple-darwin/release/bundle/dmg/LearnTrack_1.0.0_universal.dmg
```

---

## ⚠️ Gatekeeper: erststart bei ad-hoc-Signatur

Das Bundle ist **ad-hoc signiert** (`signingIdentity: "-"`) — ohne Apple
Developer-Account. macOS blockiert den ersten Start daher mit „App kann
nicht überprüft werden". Lösung:

```bash
xattr -dr com.apple.quarantine /Applications/LearnTrack.app
```

Danach startet die App normal. Für eine spätere Verteilung mit echter
Developer-ID: in `src-tauri/tauri.conf.json` `signingIdentity` auf die
Developer-ID setzen und `codesign`/`notarytool` einrichten — die
Konfiguration ist darauf vorbereitet.

---

## Was die App kann

### Roadmap (Tab „Lernen")

- **10 Phasen** als aufklappbarer Verlauf mit Fortschritt je Phase —
  berechnet aus den **abhakbaren Checklisten** der Knoten (3–6 Lernziele
  pro Knoten), nie aus einer separaten Statusquelle.
- **Sperrlogik:** Knoten mit unerfüllten `dependsOn`-Voraussetzungen sind
  sichtbar, aber mit Schloss markiert; sie entsperren sich automatisch,
  sobald ihre Voraussetzungen vollständig abgehakt sind.
- **Detailansicht:** Ziel, Checkliste (einzeln abhakbar), Portfolio-Übung,
  Quellen (nur https), geschätzte Dauer, vollständige deutsche
  Markdown-Lektion mit Code-Beispielen und Best-Practice-Callouts.
- **Suche:** live über Titel; `⌘K` springt ins Suchfeld.
- **Notizen** pro Knoten (autogespeichert), **Zeiterfassung** mit Timer und
  Streak-Zählung.

### Handbuch (Tab „Handbuch")

Fünf konzeptuelle Lang-Dokus: HTTP & REST, Observability, Spring Best
Practices, Modulith vs. Microservices, App-Architektur.

### Einstellungen (Tab „Einstellungen")

- **Farbschema:** System (Standard) / Hell / Dunkel.
- Persistenz-Status, Export/Import über native Datei-Dialoge, Reset mit
  Bestätigung.

### macOS-Konventionen

- `⌘K` Suche fokussieren, `⌘,` Einstellungen öffnen, `⌘W`/`⌘Q` wie
  gewohnt.
- Fenstergröße und -position werden über Neustarts gemerkt
  (`tauri-plugin-window-state`).
- Dark Mode folgt `prefers-color-scheme`, manuell überschreibbar.
- `prefers-reduced-motion` wird respektiert.

---

## Roadmap-Inhalt

| Phase | Knoten | Schwerpunkt |
|---|---|---|
| 0 | 13 | Java-Fundament: JVM, OOP, Collections, Generics, Streams, Records & Sealed, Optional, Exceptions, Concurrency |
| 1 | 8 | Werkzeuge: Maven vs. Gradle, Scopes, Build-Lifecycle, IntelliJ, Git, SDKMAN, Docker |
| 2 | 6 | Spring Core: IoC/DI, Beans & Scopes, Konfiguration, Profile, AOP |
| 3 | 5 | Spring Boot: Auto-Configuration, Starter, application.yml, Actuator, DevTools |
| 4 | 5 | Web & REST: Spring MVC, Validation, DTOs, ProblemDetail, OpenAPI |
| 5 | 6 | Persistenz: JDBC, Spring Data JPA, N+1, Transaktionen, PostgreSQL, Flyway |
| 6 | 7 | Security: Filter-Chain, AuthN/AuthZ, Hashing, JWT, OAuth2/OIDC, Method Security, CSRF/CORS |
| 7 | 7 | Testing: JUnit 5, Mockito, Slices, Testcontainers, Test-Pyramide |
| 8 | 9 | Integration & Messaging: RestClient, Resilience4j, Kafka/RabbitMQ, Scheduling, Modulith, Gateway |
| 9 | 13 | Betrieb: Buildpacks, Compose, 12-Factor, Logging, Micrometer, OTel/LGTM, GraalVM |

Quelle der Inhalte: `src/data/roadmap.ts` (typisiert, versionierbar) und
`src/content/topics/*.ts` (Lektionen). Konsistenz wird durch Tests
abgesichert (`src/data/roadmap.test.ts`): keine gebrochenen
`dependsOn`-Referenzen, keine Zyklen, nur https-Quellen, keine
Platzhalter.

---

## Datenpersistenz: SQLite via WASM + OPFS

Die App betreibt **SQLite kompiliert nach WebAssembly**
(`@sqlite.org/sqlite-wasm`) **in einem Web Worker** (Kommunikation über
`comlink`), damit die UI niemals blockiert.

- **OPFS** (Normalfall): DB-Datei im Origin Private File System —
  überlebt Reload und App-Neustart.
- **In-Memory-Fallback:** wenn OPFS nicht verfügbar ist (Statusbar warnt
  gelb); Export/Import bleiben als Rettungsweg aktiv.
- **Tauri-Desktop:** die OPFS-DB wird zusätzlich als Datei nach
  `~/Library/Application Support/com.learntrack.app/learntrack-backup.sqlite3`
  gespiegelt (Bonus-Ebene, blockiert nie).

### Schema v2 und Migration

Das Schema (`src/db/schema.sql`) ist versioniert (`meta.schema_version`).
Die Tabelle `checklist_item` ist die Fortschrittsquelle; `topic.is_done`
wird aus ihr **abgeleitet** (kann nicht auseinanderlaufen). Bestehende
v1-Datenbanken migrieren automatisch: abgehakte Themen werden auf ihre
Checklisten-Items übertragen, Notizen und Sessions bleiben erhalten.

---

## Datenmodell

```sql
CREATE TABLE phase (id, position, title, goal);
CREATE TABLE topic (id, phase_id, title, is_done, is_mini_project, note, done_at);
CREATE TABLE checklist_item (id, topic_id, position, text, is_done, done_at);
CREATE TABLE study_session (id, topic_id, minutes, logged_at);
CREATE TABLE meta (key, value);
```

Die Lerninhalte liegen bewusst **nicht in der Datenbank**, sondern als
TypeScript-Module im Bundle — die DB hält ausschließlich Nutzerdaten.

---

## Technischer Aufbau

| Bereich | Technologie |
| --- | --- |
| UI | React 19 + TypeScript (strict, kein `any`), Vite 8 |
| Styling | CSS Modules + Custom Properties (`src/styles/tokens.css`), dokumentiert in DESIGN.md |
| State | **zustand** (Seletoren statt monolithischem Context) |
| Persistenz | SQLite WASM + OPFS, Web Worker, comlink |
| Desktop | Tauri 2 (fs/dialog/opener/window-state-Plugins, Least-Privilege-Capabilities) |
| Tests | Vitest + Testing Library |
| Server | Keiner — reine lokale App |

### Relevante Dateien

```
src/
  data/roadmap.ts          — Roadmap: 10 Phasen, 79 Knoten (typisiert)
  content/topics/*.ts      — Lektionen je Phase (Markdown als TS-Module)
  content/guides/*.ts      — Handbuch-Seiten
  db/schema.sql            — DDL (phase / topic / checklist_item / study_session / meta)
  db/sqlite.worker.ts      — Web Worker: SQLite-WASM, OPFS/Memory, Schema v2 + Migration
  db/database.ts           — Comlink-Proxy + native Export/Import-Dialoge + Tauri-Spiegelung
  state/store.ts           — zustand-Store mit optimistischen Updates
  state/progress.ts        — Fortschritts- & Sperrlogik (rein, getestet)
  components/{PhaseList,TopicDetail,TopicItem,Markdown,…}/
  hooks/useTheme.ts        — Dark/Light/System
src-tauri/
  tauri.conf.json          — CSP, Bundle (app+dmg), Ad-hoc-Signatur
  capabilities/default.json — Least-Privilege-Permissions
  src/{main.rs,lib.rs}     — Tauri-Skeleton (fs/dialog/opener/window-state)
assets/
  icon.svg, icon.png       — App-Icon (1024², macOS-Konvention)
  logo.svg                 — Logo (Fortschritts-Motiv)
```

---

## Sicherheit

- **CSP** in `tauri.conf.json`: `default-src 'self'`, kein `eval`, keine
  Inline-Scripts (`style-src 'unsafe-inline'` nur für CSS Modules).
- **Capabilities nach Least Privilege** (`src-tauri/capabilities/default.json`):
  `core:default`, FS nur auf `$APPDATA/**`, Dialog-Permissions für
  Export/Import, `opener:allow-open-url` mit https-Prüfung im Frontend.
- **Kein `dangerouslySetInnerHTML`** — der eigene Markdown-Renderer baut
  React-Knoten (durch Tests abgesichert).
- **`freezePrototype: true`**, `withGlobalTauri: false`.
- **Vite:** `server.host: "127.0.0.1"`, `server.fs.strict: true`,
  `build.sourcemap: false`.
- Externe Links öffnen nur `https:`-URLs über das opener-Plugin.

---

## Dependency-Begründungen

Jede Runtime-Dependency begründet:

| Paket | Warum |
|---|---|
| `react`, `react-dom` | UI-Framework (Prompt-Vorgabe) |
| `zustand` | State-Layer (Prompt-Vorgabe); minimal, Selektoren statt Context-Re-Renders |
| `comlink` | Typsichere Worker-RPC-Brücke für den SQLite-Worker; handgeschriebenes postMessage-Protokoll wäre fehleranfälliger |
| `@sqlite.org/sqlite-wasm` | Offizielle SQLite-WASM-Distribution; OPFS-Persistenz ohne eigenes WASM-Build |
| `@tauri-apps/plugin-opener` | Sicheres Öffnen externer https-Links (ersetzt `target=_blank`) |
| `@tauri-apps/plugin-dialog`, `@tauri-apps/plugin-fs` | Native Datei-Dialoge + Schreiben des Exports (devDependency `plugin-fs` wurde hierfür runtime) |
| `@tauri-apps/api` | Tauri-Pfad-APIs für die Spiegelung |

Keine Icon-Library, kein UI-Kit, kein CSS-Framework — alle Icons sind
eigene SVGs (`public/icons.svg`), das Design-System ist eigenständig
(DESIGN.md).

---

## Definition of Done — Status

- [x] `npm run typecheck`, `npm run lint`, `npm test` laufen fehlerfrei
- [x] `npm run tauri:build:mac` erzeugt `.app` **und** `.dmg`
- [x] Fortschritt überlebt Neustart (OPFS + Datei-Spiegelung)
- [x] Alle 10 Phasen mit echten Inhalten gefüllt, nichts ist Platzhalter
- [x] `DESIGN.md` dokumentiert den Stil vollständig als Tokens
- [x] Keine hardcodierten Farben, Schriftgrößen, Abstände oder Radien
- [x] Logo in App-Icon, Dock und App sichtbar und konsistent
- [x] Bedienbar mit Tastatur, Fokus jederzeit sichtbar
- [x] `npm audit` + `cargo audit` ohne Vulnerabilities
- [x] Keine Dependency ohne Begründung (siehe Tabelle oben)