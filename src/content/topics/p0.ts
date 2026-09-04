/* ==========================================================================
   LearnTrack — Lektionen Phase 0: Setup
   IDs entsprechen den topic-IDs in src/db/seed.ts (Phase 0: 1..7).
   ========================================================================== */

import type { TopicLessonMap } from '../types'

export const PHASE0_LESSONS: TopicLessonMap = {
  1: `
## Was ist das?

Das **JDK (Java Development Kit)** ist das Werkzeugpaket, mit dem du
Java-Programme kompilierst und ausfuehrst. Java 25 ist die aktuelle
**LTS-Version** (Long-Term Support) — sie bekommt jahrelang Updates und ist
die offiziell empfohlene Basis fuer Spring Boot 4.1.

## Warum ist es wichtig?

Spring Boot 4 verlangt mindestens Java 17, empfiehlt aber ausdruecklich das
neueste LTS. Alle spaeteren Schritte — Maven, IntelliJ, Docker — setzen ein
korrekt installiertes JDK voraus.

\`\`\`bash
# Pruefen, ob das JDK richtig installiert ist
java -version
# Erwartet z. B.:
# openjdk version "25" 2025-09-16 LTS
\`\`\`

> **Best Practice:** Nutze eine bewaehrte Distribution wie **Eclipse Temurin**
> (Adoptium) oder **Amazon Corretto**. Vermeide alte Oracle-JDK-Installer und
> pruefe nach der Installation immer mit \`java -version\`, dass wirklich die
> 25er reagiert (PATH-Reihenfolge!).

**Weiter, wenn:**
- [ ] \`java -version\` meldet Version 25
- [ ] \`javac -version\` funktioniert ebenfalls (Compiler vorhanden)

**Quellen:** [Adoptium Temurin](https://adoptium.net/) ·
[Spring-Boot-4-System-Requirements](https://github.com/spring-projects/spring-boot/wiki)
`,

  2: `
## Was ist das?

**IntelliJ IDEA Ultimate** ist die Profi-IDE von JetBrains mit tiefer
Spring-Integration: Endpoints-Fenster, Beans-Diagramm, integrierter
Initializr-Wizard und HTTP-Client sind nur in der Ultimate-Edition enthalten.

## Warum ist es wichtig?

Als eingeschriebene:r Studierende:r bekommst du Ultimate kostenlos ueber den
**GitHub Student Developer Pack**. Ohne Ultimate laeuft eine Boot-App nur als
reine Maven/Gradle-Anwendung — du verlierst denkomfort, der Spring-Entwicklung
so produktiv macht.

\`\`\`text
File | New | Project… → Spring Boot
(Initializr-Wizard direkt in der IDE)

Weitere Schluessel-Shortcuts:
  Shift Shift   → Search Everywhere
  Ctrl+Shift+A  → Find Action (jede Funktion per Name)
\`\`\`

> **Best Practice:** Installiere das Plugin **Key Promoter X** — es zeigt dir
> bei jedem Mausklick das zugehoerige Tastaturkuerzel. Nach wenigen Wochen
> bist du spuerbar schneller.

**Weiter, wenn:**
- [ ] Ultimate ist aktiviert (Student-Lizenz)
- [ ] Du kannst ein Spring-Boot-Projekt direkt aus dem Wizard erzeugen
- [ ] Search Everywhere und Find Action sitzen

**Quellen:** [GitHub Student Developer Pack](https://education.github.com/pack) ·
[JetBrains Spring-Boot-Doku](https://www.jetbrains.com/help/idea/spring-boot.html)
`,

  3: `
## Was ist das?

**Git** ist das Versionskontrollsystem: Es speichert den Verlauf deines Codes
und erlaubt Branches, Merges und Rueckkehr zu jedem Stand.

## Warum ist es wichtig?

Jede Phase der Roadmap endet mit einem Mini-Projekt — du willst jeden Stand
festhalten, spaeter vergleichen und im Bewerbungsgespraech zeigen. Ein
GitHub-/GitLab-Konto macht deine Arbeit ausserdem sichtbar.

\`\`\`bash
git init                    # neues Repo
git add -A                  # alles zur naechsten Version vormerken
git commit -m "Initial: Hello Spring"
git push -u origin main     # zum Remote hochladen
git branch testing          # neuen Zweig anlegen
git merge testing           # Zweig zurueckfuehren
\`\`\`

> **Best Practice:** Committe **klein und oft** mit einem praegnanten,
> im Imperativ formulierten Titel („Add Flyway migration", nicht „Zeug").
> Nutze von Anfang an eine \`.gitignore\` (Target-, IntelliJ- und OS-Dateien).
> Ein sauberer Verlauf ist dein Aushaengeschild.

**Weiter, wenn:**
- [ ] Repo mit mehreren sinnvollen Commits existiert
- [ ] Du hast schon einmal einen Branch angelegt und gemergt

**Quellen:** [Pro Git (kostenlos)](https://git-scm.com/book/de/v2)
`,

  4: `
## Was ist das?

**Docker** packt Anwendungen samt Abhaengigkeiten in portierbare Container.
**Docker Compose** orchestriert mehrere Container (z. B. App + Datenbank) mit
einer einzigen Datei.

## Warum ist es wichtig?

Ab Phase 3 laeuft deine PostgreSQL-Datenbank als Container — identisch zur
Produktion, ohne lokale Installation. Spaeter (Phase 5) containerisierst du
deine eigene App, in Phase 6 kommt der Grafana-Stack per Compose dazu.

\`\`\`bash
docker run hello-world        # Container-Test
docker compose version        # Compose-Plugin vorhanden?
\`\`\`

> **Best Practice:** Unter macOS/Windows **Docker Desktop**, unter Linux die
> Docker Engine + Compose-Plugin. Starte Container immer reproduzierbar ueber
> eine \`compose.yaml\` statt mit langen \`docker run\`-Befehlen — die Datei
> ist Dokumentation und Automatisierung zugleich.

**Weiter, wenn:**
- [ ] \`docker run hello-world\` laeuft ohne Fehler
- [ ] \`docker compose version\` gibt eine Version aus

**Quellen:** [Docker Desktop](https://www.docker.com/products/docker-desktop/)
`,

  5: `
## Was ist das?

**Maven** und **Gradle** sind die beiden Build-Tools der Java-Welt. Maven
arbeitet deklarativ mit einer \`pom.xml\`; Gradle nutzt eine programmierbare
Groovy-/Kotlin-DSL.

## Warum ist es wichtig?

Das Build-Tool verwaltet Abhaengigkeiten, kompiliert, testet und paketiert
deine App. Fuer diese Roadmap gilt: **Maven** — es ist ueberall dokumentiert,
JEDES Spring-Tutorial zeigt den \`pom.xml\`-Weg, und der Lernaufwand ist
geringer.

\`\`\`bash
./mvnw spring-boot:run        # App starten (Wrapper, keine Installation noetig)
./mvnw clean verify           # Bauen + Tests
\`\`\`

> **Best Practice:** Nutze immer den **Maven Wrapper** (\`./mvnw\`), den das
> Initializr-Projekt mitbringt — so hat jede:r (und die CI) exakt dieselbe
> Maven-Version, ohne dass Maven installiert sein muss. Steige spaeter bei
> Bedarf auf Gradle um; lerne es nicht parallel.

**Weiter, wenn:**
- [ ] Du weisst, was \`./mvnw\` tut und warum es dem installierten Maven
  vorzuziehen ist
- [ ] Du kannst \`dependencies\` und \`plugins\` in einer \`pom.xml\` lesen

**Quellen:** [Spring-Boot-Maven-Plugin](https://docs.spring.io/spring-boot/maven-plugin/)
`,

  6: `
## Was ist das?

**start.spring.io** (Spring Initializr) erzeugt ein fertiges, lauffaehiges
Spring-Boot-Grundprojekt: Build-Datei, Wrapper, Verzeichnisstruktur und die
gewaehlten Abhaengigkeiten.

## Warum ist es wichtig?

Der Initializr ist der Standard-Startpunkt fuer jedes Spring-Projekt —
manuell eine \`pom.xml\` zusammenzuschreiben ist fehleranfaellig und langsam.

\`\`\`text
Einstellungen fuer diese Roadmap:
  Project:    Maven
  Language:   Java
  Spring Boot: 4.1.x
  Java:       25
  Dependencies: Spring Web
\`\`\`

> **Best Practice:** Waehle Dependencies sparsam (zum Start nur
> \`spring-boot-starter-web\`). Jede zusaetzliche Abhaengigkeit erzeugt spaeter
> „magische" Autokonfiguration — lieber schrittweise hinzufuegen, wenn der
> Bedarf da ist.

**Weiter, wenn:**
- [ ] Das generierte Projekt ist entpackt und in IntelliJ geoeffnet
- [ ] \`./mvnw spring-boot:run\` startet den eingebetteten Tomcat (Port 8080)

**Quellen:** [start.spring.io](https://start.spring.io)
`,

  7: `
## Mini-Projekt: „Hello Spring"

Dein erster laufender Service: ein REST-Controller, der auf
\`GET /hello\` mit einem Namen antwortet. Damit ist die komplette Werkzeugkette
bewiesen — JDK, Maven, IDE, Start im Browser.

## Auftrag

1. Projekt ueber start.spring.io erzeugen (siehe vorheriges Thema).
2. Einen \`@RestController\` schreiben:

\`\`\`java
@RestController
public class HelloController {

  @GetMapping("/hello")
  public String hello(@RequestParam(defaultValue = "Welt") String name) {
    return "Hallo " + name;
  }
}
\`\`\`

3. Starten mit \`./mvnw spring-boot:run\`.
4. Im Browser \`http://localhost:8080/hello?name=Du\` aufrufen.
5. Als erstes GitHub-Repo committen und pushen.

> **Best Practice:** Rufe den Endpoint auch ueber den **IntelliJ HTTP Client**
> auf: lege eine Datei \`requests.http\` mit \`GET http://localhost:8080/hello\`
> an — das ersetzt Postman im Alltag und die Datei wird Teil deines Repos.

**Weiter, wenn:**
- [ ] Der Endpoint liefert „Hallo <Name>" im Browser
- [ ] Der Stand ist als Commit im eigenen Repo sichtbar
- [ ] [Gesamt] Du kannst die Schritte ohne Anleitung wiederholen

**Quellen:** [Spring Quickstart](https://spring.io/quickstart)
`,
}
