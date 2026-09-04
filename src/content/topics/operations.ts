/* ==========================================================================
   LearnTrack — Lektionen Phase 9: Betrieb
   Node-IDs 1001..1013 (siehe src/data/roadmap.ts).
   (Die tiefe Konzept-Doku gibt es im Handbuch-Tab unter „Observability".
   Hier die abhakbaren Themen mit konkreten Schritten.)
   ========================================================================== */

import type { TopicLessonMap } from '../types'

export const OPERATIONS_LESSONS: TopicLessonMap = {
  1001: `
## Was ist das?

\`./mvnw spring-boot:build-image\` baut ein OCI-Image **ohne Dockerfile** —
über **Cloud Native Buildpacks** (Paketo). Das resultierende Image ist
bereits optimiert (Layering, schlank).

## Warum ist es wichtig?

Ein Dockerfile von Hand zu pflegen ist fehleranfällig (Java-Version,
Entrypoint, Rechte). Buildpacks erzeugen reproduzierbar gute Images.

\`\`\`bash
./mvnw spring-boot:build-image
# Baut: docker.io/library/learntrack:0.0.1-SNAPSHOT
docker images | grep learntrack
docker run -p 8080:8080 learntrack:0.0.1-SNAPSHOT
\`\`\`

Konfiguration in \`pom.xml\`:

\`\`\`xml
<plugin>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-maven-plugin</artifactId>
  <configuration>
    <image>
      <name>learntrack:\${project.version}</name>
    </image>
  </configuration>
</plugin>
\`\`\`

> **Best Practice:** Bau das Image später in CI (GitHub Actions) statt lokal
> zu deployen. Vermeide, eigene \`Dockerfile\`-Varianten manuell zu pflegen —
> nutze Buildpacks, solange du kein exotisches Basis-Image brauchst. Tagge
> versionsbezogen (\`learntrack:0.1.0\`) statt \`latest\`, damit du
> zurückrollen kannst.

**Weiter, wenn:**
- [ ] \`./mvnw spring-boot:build-image\` erzeugt fehlerfrei ein Image
- [ ] \`docker run -p 8080:8080 learntrack:...\` startet die App

**Quellen:** [Spring Guide: Spring Boot Docker](https://spring.io/guides/topicals/spring-boot-docker)
`,

  1002: `
## Was ist das?

**\`compose.yaml\`** beschreibt, welche Container zusammen laufen sollen:
dein App-Container + PostgreSQL-Container. \`docker compose up\` startet
beides vernetzt.

## Warum ist es wichtig?

Ab jetzt besteht dein „Local-Prod-Setup" aus einem einzigen Befehl — kein
„erst DB starten, dann App" mehr.

\`\`\`yaml
# compose.yaml
services:
  app:
    image: learntrack:latest
    depends_on: [db]
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/learntrack
      SPRING_DATASOURCE_PASSWORD: localdev
    ports: ["8080:8080"]

  db:
    image: postgres:17
    environment:
      POSTGRES_DB: learntrack
      POSTGRES_PASSWORD: localdev
    volumes: [pgdata:/var/lib/postgresql/data]
    ports: ["5432:5432"]

volumes: { pgdata: {} }
\`\`\`

> **Best Practice:** Schreibe die \`compose.yaml\` ins Repo. Sie ist
> gleichzeitig Dokumentation und ausführbares Environment. Übergebe
> Secrets/URLs als Umgebungsvariablen \`VAR: \${VARIABLE}\` (siehe 12-Factor,
> Knoten 1004), nicht fest verdrahtet.

**Weiter, wenn:**
- [ ] \`docker compose up\` startet App + DB, Logs zeigen Flyway-Migration
- [ ] \`docker compose down -v\` löscht Container + Volumes sauber

**Quellen:** [Docker Compose overview](https://docs.docker.com/compose/)
`,

  1003: `
## Was ist das?

Das Modul **\`spring-boot-docker-compose\`** (Dependency-Scope
\`developmentOnly\`) erkennt beim Start automatisch eine vorhandene
\`compose.yaml\` und fährt die Container selbst hoch/runter.

## Warum ist es wichtig?

Kein manuelles \`docker compose up\` vor dem Debugging mehr — \`./mvnw
spring-boot:run\` genügt. Beim Beenden werden Container sauber gestoppt.

\`\`\`xml
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-docker-compose</artifactId>
  <scope>runtime</scope>         <!-- developmentOnly in Gradle -->
  <optional>true</optional>
</dependency>
\`\`\`

\`\`\`yaml
# application.properties (optional)
spring.docker.compose.file=compose.yaml
spring.docker.compose.lifecycle-management=start-and-stop
\`\`\`

> **Best Practice:** Das Modul ist **nur für die Entwicklung** gedacht
> (Scope \`developmentOnly\`/optional). In Produktion ist der
> Container-Start Aufgabe des Deployment-Systems (Compose in VM, K8s etc.).

**Weiter, wenn:**
- [ ] \`./mvnw spring-boot:run\` startet automatisch den DB-Container
- [ ] Beim Beenden wird aufgeräumt (keine Zombie-Container)

**Quellen:** [Spring-Boot-Referenz: Development-time Services](https://docs.spring.io/spring-boot/reference/features/dev-services.html)
`,

  1004: `
## Was ist das?

Die **12-Factor App** ist eine methodische Checkliste für Cloud-fähige
Software. Zentral hier: Config aus der **Umgebung**, Backing Services als
angehängte Ressourcen, **Stateless**-Prozesse, Logs als Stream.

## Warum ist es wichtig?

Der Code, der auf deinem Laptop funktioniert, soll ohne Änderung in der
Cloud laufen. Das geht nur, wenn nichts hartkodiert ist.

\`\`\`yaml
# application.yml — nur Defaults, keine Secrets
spring:
  datasource:
    url: jdbc:postgresql://\${DB_HOST:localhost}:\${DB_PORT:5432}/\${DB_NAME:learntrack}
    username: \${DB_USER:postgres}
    password: \${DB_PASSWORD:localdev}
\`\`\`

> **Best Practice:** Setze Umgebungsvariablen mit \`SPRING_\`-Mapping
> (z. B. \`SPRING_DATASOURCE_URL\` → \`spring.datasource.url\`). Keine
> produktiven Passwörter in der Repo-Datei — lokale Defaults sind ok,
> Prod-Secrets werden vom Deployment injiziert.

**Weiter, wenn:**
- [ ] Es gibt keine hartcodierte URL/Passwort mehr in der \`application.yml\`
- [ ] Du kannst alle Backing Services als Umgebungsvariablen aufzählen

**Quellen:** [12factor.net](https://12factor.net/de/)
`,

  1005: `
## Was ist das?

Ein **Health Check** ist ein HTTP-Endpunkt, der sagt, ob der Service lebt
(\`/actuator/health\`). Docker/Docker Compose nutzen ihn, um zu erkennen,
ob ein Container „bereit" ist.

## Warum ist es wichtig?

Ohne Health Check weiß dein Orchestrierer nicht, ob die App wirklich
hochgefahren oder z. B. bei der Flyway-Migration hängen geblieben ist.

\`\`\`yaml
# compose.yaml
services:
  app:
    image: learntrack:latest
    healthcheck:
      test: ["CMD-SHELL", "curl -f http://localhost:8080/actuator/health || exit 1"]
      interval: 10s
      timeout: 3s
      retries: 3
      start_period: 20s
\`\`\`

\`\`\`yaml
# application.yml — Actuator-Health-Extras
management:
  endpoint:
    health:
      show-details: when-authorized
      probes:
        enabled: true     # liefert /health/liveness und /health/readiness
\`\`\`

> **Best Practice:** \`start_period\` großzügig bemessen (Java-Boot braucht
> 10–30 s). Nutze später **Liveness** (lebt die JVM?) und **Readiness**
> (ist die App startklar, inkl. DB?) getrennt — Kubernetes und Loadbalancer
> verstehen beides.

**Weiter, wenn:**
- [ ] \`docker compose ps\` zeigt \`(healthy)\` beim App-Container
- [ ] \`curl localhost:8080/actuator/health/liveness\` liefert \`{"status":"UP"}\`

**Quellen:** [Spring-Boot-Referenz: Actuator Health](https://docs.spring.io/spring-boot/reference/actuator/endpoints.html)
`,

  1006: `
## Was ist das?

**Logging** in Spring läuft über **SLF4J** (API) und **Logback**
(Implementierung, Boot-Default). \`logging.structured.format.console=ecs\`
(ab Boot 3.4) liefert Logs als JSON statt Textzeilen.

## Warum ist es wichtig?

Maschinenlesbare Logs sind filterbar, aggregierbar und korrelierbar: Mit
Trace-ID findest du alle Logs eines Requests. Text-Logs muss man erst
parsen — in der Produktion ein teurer Umweg.

\`\`\`java
private static final Logger log = LoggerFactory.getLogger(ProgressService.class);

log.info("Topic {} als erledigt markiert", topicId);   // Platzhalter, kein +
\`\`\`

\`\`\`yaml
logging:
  level:
    root: INFO
    com.learntrack: DEBUG        # pro Package steuern
  structured:
    format:
      console: ecs               # JSON nach stdout
\`\`\`

\`\`\`json
{"@timestamp":"2026-09-02T10:00:01.234Z","log.level":"INFO",
 "service.name":"learntrack","message":"Topic 42 abgehakt",
 "trace.id":"4bf92f3577b34da6a3ce929d0e0e4736"}
\`\`\`

> **Best Practice:** Log-Level bewusst: DEBUG für Entwicklung, INFO für
> den Betrieb, ERROR nur für echte Fehler. Parameter-Platzhalter (\`{}\`)
> statt String-Konkatenation — sonst baut Java den String, selbst wenn
> DEBUG aus ist. Logs nach **stdout**, nicht in Dateien in der App — das
> sammelt das Container-Umfeld (12-Factor: Logs als Stream).

**Weiter, wenn:**
- [ ] SLF4J-Logger mit Platzhaltern statt Konkatenation
- [ ] Log-Level pro Package in application.yml gesetzt
- [ ] ecs-Format aktiviert, JSON-Logs sichtbar

**Quellen:** [Spring-Boot-Referenz: Logging](https://docs.spring.io/spring-boot/reference/features/logging.html)
`,

  1007: `
## Was ist das?

**Spring Boot Actuator** blendet Betriebs-Endpunkte ein:
\`/actuator/health\`, \`/info\`, \`/metrics\`, \`/loggers\`,
\`/prometheus\` u. v. m. Defaultmäßig exponiert: nur \`health\` und \`info\`.

## Warum ist es wichtig?

Actuator ist das Fenster in die laufende App. Voraussetzung für alles
Folgende (Metriken, Health, Kubernetes-Probes) — aber auch ein Angriffs-
vektor, wenn man ihn offen lässt.

\`\`\`yaml
# application.yml
management:
  server:
    port: 8081                 # Management auf eigenem Port
    address: 127.0.0.1         # nur loopback
  endpoints:
    web:
      exposure:
        include: health, info, metrics, prometheus
  endpoint:
    health:
      show-details: when-authorized
\`\`\`

> **Best Practice:** Der reale Fall: ein offener \`heapdump\`-Endpunkt
> lieferte den kompletten JVM-Speicher inkl. AWS-Credentials (~9 TB
> Datenleck). Drei Fragen als Checkliste: Was ist exponiert (definitiv
> \`!= *\`)? Läuft Actuator auf demselben Port/Host wie die API? Ist
> \`show-details: when-authorized\` gesetzt? Wenn eine Antwort unsicher
> ist: nachbessern.

**Weiter, wenn:**
- [ ] \`/actuator/health\` antwortet, \`/actuator/env\` ist NICHT exponiert
- [ ] Actuator reagiert auf :8081, nicht auf :8080
- [ ] \`management.server.address=127.0.0.1\` verhindert externen Zugriff

**Quellen:** [Actuator-Referenz](https://docs.spring.io/spring-boot/reference/actuator/index.html) ·
Handbuch → „Observability"
`,

  1008: `
## Was ist das?

**Health Probes** (\`/health/liveness\` und \`/health/readiness\`) sind für
Orchestrierung gedacht: Liveness = „JVM lebt?", Readiness = „App kann
Requests annehmen (inkl. DB-Verbindung)?".

## Warum ist es wichtig?

Später in Kubernetes nutzt man genau diese beiden Probes: Liveness
restartet den Container, Readiness nimmt ihn temporär aus dem
Loadbalancer.

\`\`\`yaml
management:
  endpoint:
    health:
      probes:
        enabled: true
\`\`\`

\`\`\`bash
curl localhost:8081/actuator/health/liveness
# {"status":"UP"}  (nur JVM-Check)

curl localhost:8081/actuator/health/readiness
# {"status":"UP"}  (inkl. DataSource, Redis etc.)
\`\`\`

> **Best Practice:** \`probes.enabled=true\` schon jetzt — der Schalter ist
> rückwärtskompatibel und du kommst später nicht auf die Idee, sie
> selbst zu implementieren. Baue eine eigene \`HealthIndicator\`-Bean nur,
> wenn es ein fachspezifisches Kriterium gibt (z. B. „Schlange voll").

**Weiter, wenn:**
- [ ] Beide Endpunkte antworten
- [ ] \`readiness\` reflektiert die DB-Verbindung

**Quellen:** [Actuator-Referenz: Health](https://docs.spring.io/spring-boot/reference/actuator/endpoints.html)
`,

  1009: `
## Was ist das?

**Micrometer** ist die Metrik-Fassade innerhalb von Spring: Du schreibst
\`Counter\`, \`Timer\`, \`Gauge\`, \`DistributionSummary\` gegen die
Micrometer-API, der Export läuft herstellerneutral (Prometheus, Datadog,
New Relic …).

## Warum ist es wichtig?

Metriken beantworten „Wie oft / wie lange / wie groß?" — und sind die
Basis von Alarmen und SLOs.

\`\`\`java
@Service
public class ProgressService {
  private final Counter lessonsCompleted;
  private final Timer studySessionTimer;

  public ProgressService(MeterRegistry registry) {
    this.lessonsCompleted = registry.counter("learntrack.lessons.completed");
    this.studySessionTimer = registry.timer("learntrack.session.duration");
  }

  public void bookSession(StudySession session) {
    studySessionTimer.record(session.duration());
    lessonsCompleted.increment();
  }
}
\`\`\`

> **Best Practice:** Benenne Metriken nach dem Konzept
> \`dienst.bereich.metrik\` (mit Punkten in Micrometer), nicht
> \`camelCase\`. Nutze Tags sparsam (\`region\`, \`topic_id\` ist gut —
> \`user_email\` wäre eine Kardinalitätsbombe und ist verboten).

**Weiter, wenn:**
- [ ] Ein eigener \`Counter\` erhält Events aus deiner App
- [ ] Du verstehst, was ein \`Timer\` zusätzlich zu \`Counter\` misst

**Quellen:** [Micrometer Docs](https://micrometer.io/docs)
`,

  1010: `
## Was ist das?

Seit Spring Boot 4 ist \`spring-boot-starter-opentelemetry\` der Standard:
Micrometer Tracing erzeugt Spans, das **OpenTelemetry SDK** exportiert
Metrics, Traces und Logs über das herstellerneutrale **OTLP**
(OpenTelemetry Protocol). Der **Grafana LGTM-Stack** (ein Docker-Image mit
Loki/Grafana/Tempo/Mimir) ist das lokale Lern-Backend.

## Warum ist es wichtig?

Spring Cloud Sleuth ist end-of-life, und OTLP ist die zukunftssichere
Sprache zwischen Anwendung und Observability-Backend.

\`\`\`xml
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-opentelemetry</artifactId>
</dependency>
\`\`\`

\`\`\`yaml
management:
  otlp:
    tracing:
      endpoint: http://localhost:4318/v1/traces
  logging:
    export:
      enabled: true
\`\`\`

\`\`\`yaml
# compose.yaml
services:
  lgtm:
    image: grafana/otel-lgtm:latest
    ports:
      - "3000:3000"   # Grafana
      - "4318:4318"   # OTLP HTTP
\`\`\`

> **Best Practice:** Entscheidend ist das **Protokoll OTLP**, nicht das
> Backend. So bleibt deine App auf Grafana, Datadog, Honeycomb & Co.
> wechselbereit. Konfiguriere den Export per \`application.yml\`, nicht im
> Code. Das LGTM-Image ist ausschließlich zum Lernen — in Produktion
> betreibst du die Komponenten getrennt und gehärtet.

**Weiter, wenn:**
- [ ] Die OTLP-URL zeigt auf den lokalen LGTM-Container
- [ ] Du siehst in Grafana eine \`trace.id\`-Zeile pro Request

**Quellen:** [Spring Blog: OpenTelemetry with Spring Boot](https://spring.io/blog/2025/11/18/opentelemetry-with-spring-boot/) ·
[Grafana: Docker OpenTelemetry LGTM](https://grafana.com/docs/opentelemetry/docker-lgtm/)
`,

  1011: `
## Was ist das?

**GraalVM Native Image** kompiliert die Java-App vorab (AOT) zu einer
native Binary: kein JVM-Start, keine JIT-Aufwärmphase — Millisekunden-
Start und minimaler Speicher. Boot unterstützt das nativ per
\`spring-boot-starter-parent\` + Maven-Profil \`native\`.

## Warum ist es wichtig?

Für Serverless/FaaS und skalierende Container-Workloads sind Startzeit und
Speicher die Kostenhebel. Native Images starten in <100 ms statt Sekunden.

\`\`\`bash
# Voraussetzung: GraalVM JDK installiert (sdk install java 25-graal)
./mvnw -Pnative native:compile
# Ergebnis: target/learntrack (eine Binary, kein JAR)

time ./target/learntrack     # Startzeit vergleichen mit JVM-Start
\`\`\`

\`\`\`xml
<profiles>
  <profile>
    <id>native</id>
    <build>
      <plugins>
        <plugin>
          <groupId>org.graalvm.buildtools</groupId>
          <artifactId>native-maven-plugin</artifactId>
        </plugin>
      </plugins>
    </build>
  </profile>
</profiles>
\`\`\`

> **Best Practice:** Native Image macht Reflexion, dynamische Proxies und
> Resource-Loading per **Reachability-Metadata** sichtbar — Boot liefert
> die Hints für den Standard-Stack, eigene Reflective-Calls brauchen
> \`@RegisterReflectionForBinding\`. Der Build dauert Minuten und braucht
> viel RAM — im CI laufen lassen, nicht bei jedem lokalen Speichern.
> Prüfe vorher, ob dein Stack (z. B. exotische Native-Libraries)
> native-kompatibel ist.

**Weiter, wenn:**
- [ ] Native-Image-Build einmal komplett durchgelaufen
- [ ] Startzeit JVM vs. native gemessen und notiert
- [ ] Reachability-Metadata/Hints verstanden

**Quellen:** [Spring-Boot-Referenz: Native Image](https://docs.spring.io/spring-boot/reference/packaging/native-image.html) ·
[GraalVM: Native Image](https://www.graalvm.org/latest/reference-manual/native-image/)
`,

  1012: `
## Mini-Projekt: „LearnTrack containerisiert"

Ziel: **Ein einziger \`docker compose up\`-Befehl startet die komplette
Anwendung** — Buildpack-Image + PostgreSQL, externe Konfiguration via
Umgebungsvariablen, Health Check aktiv.

## Auftrag

1. Image bauen: \`./mvnw spring-boot:build-image\` (Buildpacks, kein
   Dockerfile).
2. \`compose.yaml\` mit zwei Services: \`app\` (dein Image) und \`db\`
   (PostgreSQL 17, Named Volume).
3. Konfiguration ausschließlich über \`SPRING_*\`-Umgebungsvariablen.
4. \`spring-boot-docker-compose\` als \`runtime\`-/optional-Dependency
   hinzufügen — \`./mvnw spring-boot:run\` startet die DB automatisch.
5. Health Check in \`compose.yaml\` gegen \`/actuator/health\`.
6. Erfolgstest: \`docker compose down -v && docker compose up --build\` —
   App muss ohne weitere Schritte „UP" melden.
7. Bonus: \`compose.prod.yml\`-Overlay mit Versions-Tag statt \`latest\`.

> **Best Practice:** Kein \`ddl-auto=update\` in der produktionsnahen
> compose-Umgebung — nur Flyway. Halte das Image tagbar
> (\`learntrack:0.1.0\` statt \`latest\`), damit du zurückrollen kannst.

**Weiter, wenn:**
- [ ] \`docker compose up\` startet in unter einer Minute die ganze App
- [ ] Keine hartkodierte Konfiguration mehr im Code
- [ ] Logs sind strukturiert auf \`stdout\` sichtbar

**Quellen:** [Docker Compose overview](https://docs.docker.com/compose/)
`,

  1013: `
## Mini-Projekt: „LearnTrack observierbar"

Ziel: Der Service beantwortet nicht nur „läuft er?", sondern
**„wie läuft er gerade?"** — sichtbar in Grafana in Echtzeit über alle
drei Signale (Metriken, Logs, Traces).

## Auftrag

1. Actuator sicher konfigurieren: separater Port 8081 (loopback), nur
   health/info/metrics/prometheus.
2. Eigene Metriken: \`learntrack.lessons.completed\` (Counter) +
   \`learntrack.session.duration\` (Timer) in \`ProgressService\`.
3. \`logging.structured.format.console=ecs\` (JSON-Logs).
4. \`spring-boot-starter-opentelemetry\` einbinden, OTLP auf
   \`http://localhost:4318\`.
5. \`compose.yaml\` um den \`grafana/otel-lgtm\`-Service erweitern,
   \`spring-boot-docker-compose\` aktiviert lassen.
6. Ein Grafana-Dashboard bauen: Counter + Timer + letzte Logs.
7. Einen HTTP-Request absichtlich verlangsamen und in Trace + Metrik
   wiederfinden.
8. Bonus: Grafana-Alarm auf das 95-Perzentil deines Timers (> 500 ms).

> **Best Practice:** Mach die „Böse-Übung": Öffne kurz den
> \`heapdump\`-Endpunkt, schau, wie viel Speicher das ist, und verstehe,
> warum der Endpunkt in der Produktion tabu ist.

**Weiter, wenn:**
- [ ] Grafana-Dashboard zeigt Metriken und Logs live
- [ ] Ein Request taucht gleichzeitig als Log, Trace und Metrik auf
- [ ] Du kannst einen Trace anhand seiner ID quer durch die drei Signale
  verfolgen

**Quellen:** Handbuch → „Observability" ·
[Spring Blog: OpenTelemetry](https://spring.io/blog/2025/11/18/opentelemetry-with-spring-boot/)
`,
}