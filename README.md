# LearnTrack

Lokale, rein im Browser laufende Web-App, um deinen Lernfortschritt auf der
**Spring-Boot-Roadmap (8 Phasen, Stand: September 2026)** zu verfolgen — ganz
ohne Backend, Cloud oder Server. Der komplette Datenbestand liegt als
SQLite-Datenbank direkt im Browser.

Die Optik orientiert sich an **IntelliJ IDEA „New UI" mit Darcula-Theme**:
ruhig, dicht, funktional. Dunkle Flächen, klare Linien, sparsame Akzente.
Alternativ laeuft die App auch als native **Desktop-Anwendung (Tauri 2)**.

---

## Start

```bash
npm install
npm run dev
```

Danach im Browser `http://localhost:5173/` öffnen.

Weitere Kommandos:

```bash
npm run typecheck   # TypeScript strict — 0 Fehler, kein `any`
npm run build       # Produktions-Build inkl. Typecheck
npm run preview     # gebautes Ergebnis lokal ausliefern (Port 4173)

# Desktop-Variante (Tauri, benoetigt Rust):
npm run tauri:dev   # entwickelt die App als natives Fenster
npm run tauri:build # baut die Release-App (src-tauri/target/release)
```

> Hinweis: `dev`/`build`/`preview` starten Vite intern über
> `node --no-experimental-strip-types`. Das ist nötig, weil die hier genutzte
> Node-26-Linie eine experimentelle Typ-Stripfunktion enthält, die Vite 8
> explizit abschaltet.

---

## Was die App kann

Die App ist eine vollständige **Lernplattform** mit drei Tabs:

### Tab „Lernen" (Phasenliste + Detailansicht)

- **Phasenliste (links):** Die 8 Roadmap-Phasen, aufklappbar, mit
  Fortschritts-Badge `x / y` und Wochenschätzung. Suche filtert live.
- **TopicItem:** Einzelnes Thema mit Checkbox — ein Klick hakt ab (setzt
  `is_done` + `done_at`) und schreibt sofort in SQLite. Mini-Projekte sind
  mit Stern + „Mini"-Tag markiert.
- **Lektion (rechts):** Zu jedem Thema eine **vollständige deutsche
  Markdown-Lektion** mit Kontext, Mini-Code-Beispiel, Best-Practice-Callout,
  Mini-Projekt-Anleitung (bei is_mini_project) und einer „Weiter, wenn:"-
  Checkliste.
- **Fortschritt:** Gesamt im Header und pro Phase als Balken.
- **Notiz je Thema:** Freitext-Editor (debounced gespeichert).
- **Zeiterfassung:** Timer starten/stoppen oder Minuten manuell buchen
  (`study_session`); Anzeige „Stunden gesamt/diese Woche".

### Tab „Handbuch" (konzeptuelle Lang-Doku)

Fünf Guides mit eigenem Inhaltsverzeichnis und Karten-Uebersicht:

1. **HTTP & REST von Grund auf** — Methoden, Statuscodes, Idempotenz,
   Content Negotiation, RFC-9457 ProblemDetail.
2. **Observability** — Metrics/Logs/Traces, Micrometer, OpenTelemetry/OTLP,
   Grafana LGTM, Actuator-Härtung (inkl. `heapdump`-Warnung).
3. **Spring Boot Best Practices** — DI, DTO-Trennung, Flyway-Disziplin,
   Package-Struktur.
4. **Modulith vs. Microservices** — Entscheidungshilfe, Resilience4j,
   Gateway, Tabelle veralteter Netflix-Module.
5. **Wie LearnTrack funktioniert** — die Architektur dieser App selbst.

### Tab „Einstellungen"

Persistenz-Status (OPFS/Memory prominent), Export/Import als .sqlite-Datei,
Tauri-Spiegel-Status, App-Info, Reset mit Bestätigungsabfrage.

---

## Datenpersistenz: SQLite via WASM + OPFS

Die App betreibt **SQLite kompiliert nach WebAssembly**
(`@sqlite.org/sqlite-wasm`) **in einem Web Worker**, damit die UI-Thread niemals
blockiert. Main-Thread und Worker kommunizieren über `comlink`.

### OPFS (normaler Fall, persistent)

- DB-Datei im **Origin Private File System**: `learntrack.sqlite3`.
- **Ueberlebt Reload und Browser-Neustart.**
- Statusbar: **grüner Punkt + „SQLite · OPFS persistent"**.

### Fallback (In-Memory, nicht persistent)

Ist OPFS **nicht verfügbar** (kein Secure Context, alter Browser,
eingeschränkter Worker-FS-Zugriff), fällt die App auf eine **In-Memory**-DB
zurück:

- Daten **flüchtig** → bei Reload verloren.
- **Gelber Punkt + „In-Memory (nicht persistent)"** in der Statusbar.
- Export/Import bleiben aktiv (Rettungsweg).

### Tauri-Desktop: OPFS + Datei-Spiegelung

In der Desktop-App (Tauri) wird die OPFS-Datenbank **zusätzlich als Datei**
nach `<AppData>/com.learntrack.app/learntrack-backup.sqlite3` gespiegelt,
damit selbst ein OPFS-Problem nicht zum Datenverlust fuehrt.

---

## Datenmodell (aus dem Roadmap-Prompt, exakt umgesetzt)

```sql
CREATE TABLE phase (
  id INTEGER PRIMARY KEY, position INTEGER NOT NULL,
  title TEXT NOT NULL, estimate_weeks INTEGER NOT NULL, goal TEXT NOT NULL);
CREATE TABLE topic (
  id INTEGER PRIMARY KEY,
  phase_id INTEGER NOT NULL REFERENCES phase(id),
  title TEXT NOT NULL,
  is_done INTEGER NOT NULL DEFAULT 0,
  is_mini_project INTEGER NOT NULL DEFAULT 0,
  note TEXT NOT NULL DEFAULT '',
  done_at TEXT);
CREATE TABLE study_session (
  id INTEGER PRIMARY KEY,
  topic_id INTEGER REFERENCES topic(id),
  minutes INTEGER NOT NULL,
  logged_at TEXT NOT NULL);
```

Die Lerninhalte liegen bewusst **nicht in der Datenbank**, sondern als
TypeScript-Module im Bundle (`src/content/`) — die DB haelt ausschliesslich
deine Nutzerdaten. Das macht das DB-Modell robust und haelt den Export
klein.

---

## Roadmap-Inhalt (Seed)

| Phase | Wochen | Schwerpunkt |
|---|---|---|
| 0 | 1 | Setup: JDK 25, IntelliJ Ultimate, Git, Docker, Maven, „Hello Spring" |
| 1 | 7 | Java-Grundlagen: OOP, Collections, Generics, Streams, Optional, Exceptions, Records |
| 2 | 5 | Spring Core & Boot: IoC/DI, Beans, Autokonfiguration, application.yml, Profile |
| 3 | 7 | Web & Persistenz: REST, DTOs, Validation, Spring Data JPA, Flyway, Fehlerbehandlung |
| 4 | 4 | Testing: JUnit 5, Mockito, MockMvc, @SpringBootTest, Testcontainers |
| 5 | 4 | Docker, Compose & 12-Factor: Buildpacks, spring-boot-docker-compose, Config |
| 6 | 5 | Observability: Actuator, Micrometer, OpenTelemetry/OTLP, Grafana LGTM |
| 7 | 7 | Modulith → Microservices: Spring Modulith, Resilience4j, Gateway, Capstone |

---

## Technischer Aufbau im Überblick

| Bereich | Technologie |
| --- | --- |
| UI | React 19 + TypeScript (strict, ohne `any`), Vite 8 |
| Styling | CSS Modules + Custom Properties (`src/styles/tokens.css`) |
| Persistenz | SQLite WASM (`@sqlite.org/sqlite-wasm`) + OPFS, Web Worker, comlink |
| Desktop | Tauri 2 (Rust-Skeleton, plugin-fs fuer Spiegelung) |
| Server | Keiner — reine Client-App |

### Relevante Dateien

```
src/
  db/schema.sql            — DDL (phase / topic / study_session / meta)
  db/seed.ts               — Seed-Daten (8 Phasen + Themen, idempotent)
  db/sqlite.worker.ts      — Web Worker: SQLite-WASM, OPFS/Memory, Comlink.expose
  db/database.ts           — Comlink-Proxy + Export/Import + Tauri-Spiegelung
  content/topics/p0..p7.ts — Lektionen pro Topic (Markdown als TS-Module)
  content/guides/*.ts      — Handbuch-Seiten (HTTP, Observability, …)
  content/index.ts         — Aggregator (TOPIC_LESSONS, GUIDES)
  components/Markdown/     — eigener MD-Renderer (XSS-sicher, JB-Optik)
  components/{TabBar,HandbookView,SettingsView,TopicDetail,…}/
  state/ProgressContext.tsx — App-Zustand, Aktionen (toggle/note/session/…)
src-tauri/
  tauri.conf.json          — Identifier, Fenster, Bundle, Icons
  src/{main.rs,lib.rs}     — minimales Tauri-Skeleton (FS-Plugin)
  Cargo.toml               — learntrack_lib, tauri + plugin-fs 2.x
```
