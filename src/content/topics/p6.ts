/* ==========================================================================
   LearnTrack — Lektionen Phase 6: Observability
   IDs 601..608. (Die tiefe Konzept-Doku gibt es im Handbuch-Tab unter
   „Observability". Hier die abhakbaren Themen mit konkreten Schritten.)
   ========================================================================== */

import type { TopicLessonMap } from '../types'

export const PHASE6_LESSONS: TopicLessonMap = {
  601: `
## Was ist das?

**Spring Boot Actuator** blendet Betriebs-Endpunkte ein:
\`/actuator/health\`, \`/info\`, \`/metrics\`, \`/loggers\`,
\`/prometheus\` u. v. m. Defaultmaessig exponiert: nur \`health\` und \`info\`.

## Warum ist es wichtig?

Actuator ist das Fenster in die laufende App. Voraussetzung fuer alles
Folgende (Metriken, Health, Kubernetes-Probes).

\`\`\`yaml
# application.yml
management:
  endpoints:
    web:
      exposure:
        include: health, info, metrics, prometheus
  endpoint:
    health:
      show-details: when-authorized
\`\`\`

\`\`\`bash
curl localhost:8080/actuator/health
# {"status":"UP"}
curl localhost:8080/actuator/metrics/jvm.memory.used
\`\`\`

> **Best Practice:** Fuege bewusst nur die Endpunkte hinzu, die du brauchst.
> \`loggers\` und \`heapdump\` sind Entwickler-Werkzeuge — sie enthalten oft
> Secrets, interne Hostnames und Speicherinhalte. Nie oeffentlich machen.

**Weiter, wenn:**
- [ ] \`/actuator/health\` antwortet, \`/actuator/env\` ist NICHT exponiert
- [ ] Du kannst eine konkrete Metrik abrufen (\`jvm.memory.used\`)

**Quellen:** [Actuator-Referenz](https://docs.spring.io/spring-boot/reference/actuator/index.html) ·
Handbuch → „Observability"
`,

  602: `
## Was ist das?

**Actuator-Security** bedeutet: Sensible Endpunkte (\`env\`, \`heapdump\`,
\`threaddump\`, \`beans\`, \`loggers\`) strikt zu schuetzen. Das reale Risiko
ist hoch — ein offener \`heapdump\` liefert den kompletten JVM-Speicher inkl.
Secrets.

## Warum ist es wichtig?

In einem echten Vorfall (\`heapdump\` offen) wurden ~9 TB Kundendaten via
geleakter AWS-Credentials exfiltriert. Actuator ohne Absicherung ist eine
der haeufigsten Spring-Sicherheitsluecken.

\`\`\`yaml
management:
  server:
    port: 8081                 # Management auf eigenem Port
    address: 127.0.0.1         # nur loopback
  endpoints:
    web:
      exposure:
        include: health, info, metrics
\`\`\`

> **Best Practice:** Stelle die drei Fragen als Checkliste:
> - Was ist exponiert? (definitiv \`!= *\`)
> - Laueft Actuator auf demselben Port und Host?
> - Ist \`show-details: when-authorized\` gesetzt?
>
> Wenn eine Antwort unsicher ist: nachbessern.

**Weiter, wenn:**
- [ ] Actuator reagiert auf :8081, nicht auf :8080
- [ ] \`management.server.address=127.0.0.1\` verhindert externen Zugriff

**Quellen:** Handbuch → „Observability" (Abschnitt Actuator)
`,

  603: `
## Was ist das?

**Health Probes** (\`/health/liveness\` und \`/health/readiness\`) sind fuers
Orchestrieren gedacht: Liveness = „JVM lebt?", Readiness = „App kann Requests
annehmen (inkl. DB-Verbindung)?".

## Warum ist es wichtig?

Spaeter in Kubernetes nutzt man genau diese beiden Probes: Liveness
restartet den Container, Readiness nimmt ihn temporär aus dem Loadbalancer.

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
> rueckwaertskompatibel und du kommst spaeter nicht auf die Idee, sie
> selbst zu implementieren. Baue eine eigene \`HealthIndicator\`-Bean nur,
> wenn es ein FACH-spezifisches Kriterium gibt (z. B. „Schlange voll").

**Weiter, wenn:**
- [ ] Beide Endpoints antworten, \`readiness\` reflektiert die DB-Verbindung

**Quellen:** [Actuator-Referenz: Kubernetes Probes](https://docs.spring.io/spring-boot/reference/actuator/index.html)
`,

  604: `
## Was ist das?

**Micrometer** ist die Metrik-Fassade innerhalb von Spring: Du schreibst
\`Counter\`, \`Timer\`, \`Gauge\`, \`DistributionSummary\` gegen die
Micrometer-API, der Export laeuft herstellerneutral (Prometheus, Datadog,
New Relic …).

## Warum ist es wichtig?

Metriken beantworten „Wie oft / wie lange / wie gross?" — und sind die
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

> **Best Practice:** Benenne Metriken im Konzept \`dienst.bereich.metrik\`
> (mit Punkten in Micrometer), nicht \`camelCase\`. Nutze Tags sparsam
> (\`region\`, \`topic_id\` ist gut — \`user_email\` waere eine
> Cardinalitaetswelle und verboten).

**Weiter, wenn:**
- [ ] Ein eigener \`Counter\` erhaelt Events aus deiner App
- [ ] Du verstehst, was ein \`Timer\` zusaetzlich zu \`Counter\` misst

**Quellen:** [Micrometer Docs](https://micrometer.io/docs)
`,

  605: `
## Was ist das?

Seit Spring Boot 4 ist \`spring-boot-starter-opentelemetry\` der Standard:
Micrometer Tracing erzeugt Spans, das **OpenTelemetry SDK** exportiert
Metrics, Traces und Logs ueber das Hersteller-neutrale **OTLP** (OpenTelemetry
Protocol).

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
    metrics:
      export:
        enabled: true
  logging:
    export:
      enabled: true
\`\`\`

> **Best Practice:** Entscheidend ist das **Protokoll OTLP**, nicht das
> Backend. So bleibt deine App auf Grafana, Datadog, Honeycomb & Co.
> wechsel-bereit. Konfiguriere den Export per \`application.yml\`, nicht
> im Code.

**Weiter, wenn:**
- [ ] Die OTLP-URL zeigt auf einen lokalen Collector/LGTM
- [ ] Du siehst in Grafana eine \`trace.id\`-Zeile pro Request

**Quellen:** [Spring Blog: OpenTelemetry with Spring Boot (2025-11)](https://spring.io/blog/2025/11/18/opentelemetry-with-spring-boot/)
`,

  606: `
## Was ist das?

\`grafana/otel-lgtm\` ist ein einzelnes Docker-Image mit **Loki** (Logs),
**Grafana** (Visualisierung), **Tempo** (Traces) und **Mimir/Prometheus**
(Metriken) — perfekt zum lokalen Lernen.

## Warum ist es wichtig?

Du bekommst mit einem Service den kompletten Backend-Stack. In Kombination
mit \`spring-boot-docker-compose\` startet er automatisch und Spring
verdrahtet die OTLP-Exporter selbst.

\`\`\`yaml
# compose.yaml
services:
  lgtm:
    image: grafana/otel-lgtm:latest
    ports:
      - "3000:3000"   # Grafana
      - "4318:4318"   # OTLP HTTP
\`\`\`

Danach \`http://localhost:3000\` oeffnen — im Explore-Tab siehst du Metrics,
Logs und Traces deiner App.

> **Best Practice:** Das LGTM-Image ist ausschliesslich zum Lernen — in
> Produktion betreibst du Grafana, Tempo & Co. getrennt und gehaertet.
> Halte die OTLP-Ports nicht oeffentlich zugaenglich.

**Weiter, wenn:**
- [ ] Grafana listet eine Metrik aus deiner App
- [ ] Du siehst einen kompletten Trace eines HTTP-Requests

**Quellen:** [Grafana: Docker OpenTelemetry LGTM](https://grafana.com/docs/opentelemetry/docker-lgtm/)
`,

  607: `
## Was ist das?

**Strukturiertes Logging** = Log-Zeilen als JSON (ELK/ECS-Format), nicht als
fliegender Text. Ab Spring Boot 3.4 eingebaut:
\`logging.structured.format.console=ecs\`.

## Warum ist es wichtig?

Maschinell lesbare Logs sind filterbar, aggregierbar und korrelierbar:
Mit Trace-ID findest du alle Logs eines Requests.

\`\`\`yaml
logging:
  structured:
    format:
      console: ecs
\`\`\`

\`\`\`json
{"@timestamp":"2026-09-02T10:00:01.234Z","log.level":"INFO",
 "service.name":"learntrack","message":"Topic 42 abgehakt",
 "trace.id":"4bf92f3577b34da6a3ce929d0e0e4736",
 "span.id":"00f067aa0ba902b7"}
\`\`\`

> **Best Practice:** Aktiviere strukturierte Logs **auch lokal** — das macht
> die Korrelation zur Trace-ID direkt sichtbar. Ersetze keinesfalls jedes
> \`log.info("…")\` durch eine Metrik; beide Kanaele haben ihre Aufgabe:
> Logs erzaehlen Ereignisse, Metriken aggregieren Zahlen.

**Weiter, wenn:**
- [ ] Logs tauchen in Loki unter deiner Service-Instanz auf
- [ ] Du kannst von einem Log auf die zugehoerige Trace springen

**Quellen:** [Spring-Boot-Referenz: Structured Logging](https://docs.spring.io/spring-boot/reference/features/logging.html#features.logging.structured)
`,

  608: `
## Mini-Projekt: „LearnTrack observierbar"

Ziel: Der Service beantwortet nicht nur „laueft er?", sondern
**„wie laeuft er gerade?"** — sichtbar in Grafana in Echtzeit.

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

> **Best Practice:** Mach die „Boese-Uebung": Oeffne kurz den
> \`heapdump\`-Endpunkt (nicht weitersagen), schau, wie viel Speicher das
> ist, und verstehe, warum der Endpunkt in der Produktion tabu ist.

**Weiter, wenn:**
- [ ] Grafana-Dashboard zeigt Metriken und Logs live
- [ ] Ein Request taucht gleichzeitig als Log, Trace und Metrik auf
- [ ] Du kannst einen Trace anhand seiner ID quer durch die drei Signale verfolgen

**Quellen:** Handbuch → „Observability" ·
[Spring Blog: OpenTelemetry](https://spring.io/blog/2025/11/18/opentelemetry-with-spring-boot/)
`,
}
