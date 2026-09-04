/* ==========================================================================
   LearnTrack — Lektionen Phase 1: Werkzeuge
   Node-IDs 201..208 (siehe src/data/roadmap.ts).
   ========================================================================== */

import type { TopicLessonMap } from '../types'

export const TOOLS_LESSONS: TopicLessonMap = {
  201: `
## Was ist das?

Das **JDK 25 LTS** (Long-Term Support) ist die offiziell empfohlene Basis
für Spring Boot 4. Distributionen: **Eclipse Temurin** (Adoptium) oder
**Amazon Corretto**.

## Warum ist es wichtig?

Alle späteren Schritte — Maven, IntelliJ, Docker — setzen ein korrekt
installiertes JDK voraus. Eine falsche PATH-Reihenfolge ist der häufigste
„Geht nicht"-Grund am ersten Tag.

\`\`\`bash
java -version    # openjdk version "25" 2025-09-16 LTS
javac -version   # Compiler muss mitkommen
\`\`\`

> **Best Practice:** Prüfe nach der Installation immer beide Befehle.
> Wenn eine alte Version antwortet, liegt es fast immer an der
> PATH-Reihenfolge oder JAVA_HOME.

**Weiter, wenn:**
- [ ] \`java -version\` meldet Version 25
- [ ] \`javac -version\` funktioniert ebenfalls

**Quellen:** [Adoptium Temurin](https://adoptium.net/) ·
[SDKMAN](https://sdkman.io/)
`,

  202: `
## Was ist das?

**IntelliJ IDEA Ultimate** ist die Profi-IDE von JetBrains mit tiefer
Spring-Integration: Endpoints-Fenster, Beans-Diagramm, integrierter
Initializr-Wizard und HTTP-Client sind nur in der Ultimate-Edition enthalten.

## Warum ist es wichtig?

Als eingeschriebene:r Studierende:r bekommst du Ultimate kostenlos über den
**GitHub Student Developer Pack**. Ohne Ultimate läuft eine Boot-App nur als
reine Maven-Anwendung — du verlierst den Komfort, der Spring-Entwicklung so
produktiv macht.

\`\`\`text
File | New | Project… → Spring Boot
(Initializr-Wizard direkt in der IDE)

Weitere Schlüssel-Shortcuts:
  Shift Shift   → Search Everywhere
  Ctrl+Shift+A  → Find Action (jede Funktion per Name)
\`\`\`

> **Best Practice:** Installiere das Plugin **Key Promoter X** — es zeigt dir
> bei jedem Mausklick das zugehörige Tastaturkürzel. Nach wenigen Wochen
> bist du spürbar schneller.

**Weiter, wenn:**
- [ ] Ultimate ist aktiviert (Student-Lizenz)
- [ ] Spring-Boot-Projekt direkt aus dem Wizard erzeugt
- [ ] Search Everywhere und Find Action sitzen

**Quellen:** [GitHub Student Developer Pack](https://education.github.com/pack) ·
[JetBrains Spring-Boot-Doku](https://www.jetbrains.com/help/idea/spring-boot.html)
`,

  203: `
## Was ist das?

**Git** ist das Versionskontrollsystem: Es speichert den Verlauf deines Codes
und erlaubt Branches, Merges und Rückkehr zu jedem Stand.

## Warum ist es wichtig?

Jede Phase der Roadmap endet mit einem Mini-Projekt — du willst jeden Stand
festhalten, später vergleichen und im Bewerbungsgespräch zeigen. Ein
GitHub-/GitLab-Konto macht deine Arbeit außerdem sichtbar.

\`\`\`bash
git init                    # neues Repo
git add -A                  # alles zur nächsten Version vormerken
git commit -m "feat: Hello Spring"
git push -u origin main     # zum Remote hochladen
git branch testing          # neuen Zweig anlegen
git merge testing           # Zweig zurückführen
\`\`\`

> **Best Practice:** Committe **klein und oft** mit prägnanter,
> im Imperativ formulierter Nachricht („Add Flyway migration", nicht „Zeug").
> Nutze von Anfang an eine \`.gitignore\` (target-, IntelliJ- und OS-Dateien).
> Ein sauberer Verlauf ist dein Aushängeschild.

**Weiter, wenn:**
- [ ] Repo mit mehreren sinnvollen Commits existiert
- [ ] Branch angelegt und gemergt — inkl. einmaligem Konflikt

**Quellen:** [Pro Git (kostenlos)](https://git-scm.com/book/de/v2)
`,

  204: `
## Was ist das?

**Maven** und **Gradle** sind die beiden Build-Tools der Java-Welt. Maven
arbeitet deklarativ mit einer \`pom.xml\`; Gradle nutzt eine programmierbare
Groovy-/Kotlin-DSL.

## Warum ist es wichtig?

Das Build-Tool verwaltet Abhängigkeiten, kompiliert, testet und paketiert
deine App. Für diese Roadmap gilt: **Maven** — es ist überall dokumentiert,
jedes Spring-Tutorial zeigt den \`pom.xml\`-Weg, und der Lernaufwand ist
geringer.

\`\`\`bash
./mvnw spring-boot:run        # App starten (Wrapper, keine Installation nötig)
./mvnw clean verify           # Bauen + Tests
\`\`\`

> **Best Practice:** Nutze immer den **Maven Wrapper** (\`./mvnw\`), den das
> Initializr-Projekt mitbringt — so hat jede:r (und die CI) exakt dieselbe
> Maven-Version, ohne dass Maven installiert sein muss. Steige später bei
> Bedarf auf Gradle um; lerne es nicht parallel.

**Weiter, wenn:**
- [ ] Du weißt, was \`./mvnw\` tut und warum es dem installierten Maven
  vorzuziehen ist
- [ ] Du kannst \`dependencies\` und \`plugins\` in einer \`pom.xml\` lesen

**Quellen:** [Maven: Getting Started](https://maven.apache.org/guides/getting-started/) ·
[Spring-Boot-Maven-Plugin](https://docs.spring.io/spring-boot/maven-plugin/)
`,

  205: `
## Was ist das?

**Docker** packt Anwendungen samt Abhängigkeiten in portierbare Container.
**Docker Compose** orchestriert mehrere Container (z. B. App + Datenbank) mit
einer einzigen Datei.

## Warum ist es wichtig?

Ab Phase 5 läuft deine PostgreSQL-Datenbank als Container — identisch zur
Produktion, ohne lokale Installation. Später containerisierst du deine
eigene App, dann kommt der Grafana-Stack per Compose dazu.

\`\`\`bash
docker run hello-world        # Container-Test
docker compose version        # Compose-Plugin vorhanden?
\`\`\`

> **Best Practice:** Unter macOS/Windows **Docker Desktop**, unter Linux die
> Docker Engine + Compose-Plugin. Starte Container immer reproduzierbar über
> eine \`compose.yaml\` statt mit langen \`docker run\`-Befehlen — die Datei
> ist Dokumentation und Automatisierung zugleich.

**Weiter, wenn:**
- [ ] \`docker run hello-world\` läuft ohne Fehler
- [ ] \`docker compose version\` gibt eine Version aus
- [ ] Image / Container / Volume begrifflich getrennt

**Quellen:** [Docker Desktop](https://www.docker.com/products/docker-desktop/) ·
[Docker Get Started](https://docs.docker.com/get-started/)
`,

  206: `
## Was ist das?

Mavens **Build-Lifecycle** ist eine feste Kette:
\`validate → compile → test → package → verify → install\`. Ein Aufruf einer
späteren Phase schließt alle früheren ein. **Dependency-Scopes** steuern,
wann eine Abhängigkeit im Classpath liegt: \`compile\` (immer),
\`provided\` (Container liefert sie), \`runtime\` (nur zur Laufzeit),
\`test\` (nur Tests), \`developmentOnly\` (Gradle/Boot: nur lokale Entwicklung).

## Warum ist es wichtig?

\`./mvnw verify\` heißt „bauen, Tests laufen lassen". Ein Testcontainers-JAR
mit \`compile\`-Scope würde aus Versehen ins Release — mit \`test\`-Scope
nicht. Scopes sind die Antwort auf „Warum ist mein Release-JAR so groß?".

\`\`\`bash
mvn dependency:tree           # Wer bringt welche Version mit?
\`\`\`

\`\`\`xml
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-testcontainers</artifactId>
  <scope>test</scope>         <!-- nie im Release-JAR -->
</dependency>
\`\`\`

> **Best Practice:** Schau bei jeder neuen Dependency auf den Scope.
> Wenn zwei Artefakte dieselbe Bibliothek in verschiedenen Versionen
> mitbringen, findest du den Konflikt im \`dependency:tree\` — und löst ihn
> mit \`<dependencyManagement>\`, nicht mit Ausnahmen.

**Weiter, wenn:**
- [ ] Lifecycle-Phasen benannt und \`mvn clean verify\` eingeordnet
- [ ] compile/provided/runtime/test/developmentOnly korrekt zugeordnet

**Quellen:** [Maven: Dependency Mechanism](https://maven.apache.org/guides/introduction/introduction-to-dependency-mechanism.html)
`,

  207: `
## Was ist das?

**SDKMAN!** ist ein Versionsmanager für JDKs (und Maven, Gradle & Co.) auf
der Kommandozeile: \`sdk install java 25-tem\`, \`sdk use java 17-tem\`.

## Warum ist es wichtig?

Verschiedene Projekte brauchen verschiedene JDKs. Ohne SDKMAN endet das im
PATH-Chaos mit handinstallierten JDKs. Mit SDKMAN wechselst du pro Projekt
in Sekunden — und \`.sdkmanrc\` pinnt die Version projekt-lokal.

\`\`\`bash
sdk list java                 # verfügbare Versionen
sdk install java 25-tem       # Temurin 25 installieren
sdk use java 25-tem           # für diese Shell aktivieren

# .sdkmanrc im Projekt-Root (sdk env erzeugt/es nutzt es):
java=25-tem
\`\`\`

> **Best Practice:** Committe die \`.sdkmanrc\` ins Projekt-Repo — dann
> weiß jede:r (und die CI) sofort, welches JDK das Projekt erwartet.
> Dokumentiere im README, wie man \`sdk env init\` nutzt.

**Weiter, wenn:**
- [ ] SDKMAN installiert, JDK-Liste gesehen
- [ ] Projekt-lokale Version per .sdkmanrc gesetzt
- [ ] Update-Flow (\`sdk upgrade\`) einmal durchlaufen

**Quellen:** [SDKMAN: Usage](https://sdkman.io/usage) ·
[SDKMAN: Vendor Archives](https://sdkman.io/vendor-archives)
`,

  208: `
## Mini-Projekt: „Hello Spring"

Dein erster laufender Service: ein REST-Controller, der auf \`GET /hello\`
mit einem Namen antwortet. Damit ist die komplette Werkzeugkette bewiesen —
JDK, Maven, IDE, Start im Browser.

## Auftrag

1. Projekt über start.spring.io erzeugen (Maven, Java 25, Spring Web).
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

> **Best Practice:** Rufe den Endpoint auch über den **IntelliJ HTTP Client**
> auf: lege eine Datei \`requests.http\` mit \`GET http://localhost:8080/hello\`
> an — das ersetzt Postman im Alltag und die Datei wird Teil deines Repos.

**Weiter, wenn:**
- [ ] Der Endpoint liefert „Hallo <Name>" im Browser
- [ ] Der Stand ist als Commit im eigenen Repo sichtbar
- [ ] Du kannst die Schritte ohne Anleitung wiederholen

**Quellen:** [start.spring.io](https://start.spring.io) ·
[Spring Quickstart](https://spring.io/quickstart)
`,
}