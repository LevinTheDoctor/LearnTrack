/* ==========================================================================
   LearnTrack — Handbuch-Seite: Observability
   Konzept-Doku: Metrics, Logs, Traces, Micrometer, OpenTelemetry, LGTM,
   Actuator-Haertung. Deckt sich mit Phase 6 der Roadmap.
   ========================================================================== */

import type { Guide } from '../types'

export const GUIDE_OBSERVABILITY: Guide = {
  id: 'observability',
  title: 'Observability: Metrics, Logs & Traces',
  intro: 'Der komplette Observability-Dreiklang mit Micrometer, OpenTelemetry und dem Grafana-LGTM-Stack.',
  icon: 'icon-database',
  markdown: `
## Einordnung

**Observability** (Beobachtbarkeit) bedeutet: Du kannst aus den Signalen
deiner laufenden Anwendung deren inneren Zustand verstehen — ohne in den
Code zu schauen. Inaktiver Dienst? Langsame Queries? Fehler-Spitze nach
Deployment? All das siehst du in den drei Saeulen:

| Saeule | Frage | Werkzeug (LGTM) |
| --- | --- | --- |
| **Metrics** | „Wie viel / wie schnell / wie oft?" | Mimir/Prometheus |
| **Logs** | „Was genau ist passiert?" | Loki |
| **Traces** | „Welchen Weg nahm dieser eine Request?" | Tempo |

---

## Actuator: die eingebauten Endpunkte

\`spring-boot-starter-actuator\` blendet Diagnose-Endpunkte unter
\`/actuator/*\` ein. Defaultmaessig exponiert sind nur \`health\` und
\`info\` — alles weitere musst du bewusst freischalten:

\`\`\`yaml
management:
  endpoints:
    web:
      exposure:
        include: health, info, metrics, prometheus
\`\`\`

> **Best Practice:** **NIEMALS** \`management.endpoints.web.exposure.include=*\`
> in Produktion. Sensible Endpunkte (\`env\`, \`heapdump\`, \`beans\`,
> \`threaddump\`) duerfen nie oeffentlich sein — ein offener
> \`/actuator/heapdump\` fuehrte in einem realen Fall zum Leak von
> ~9 TB Kundendaten. Betreibe das Management zusaetzlich auf einem
> **separaten Port**:

\`\`\`yaml
management:
  server:
    port: 8081
    address: 127.0.0.1
  endpoint:
    health:
      show-details: when-authorized
      probes:
        enabled: true
\`\`\`

Mit \`probes.enabled=true\` entstehen \`/actuator/health/liveness\` und
\`/actuator/health/readiness\` — spaeter direkt als Kubernetes-Probes nutzbar.

---

## Metrics mit Micrometer

**Micrometer** ist die Metrik-Fassade in Spring: Du schreibst gegen
Micrometer-APIs, der Export zu Prometheus, Datadog & Co. ist Austauschbar.

\`\`\`java
@Component
public class LearningMetrics {
  private final Counter lessonsCompleted;

  public LearningMetrics(MeterRegistry registry) {
    this.lessonsCompleted = registry.counter("learntrack.lessons.completed");
  }

  public void lessonDone() {
    lessonsCompleted.increment();
  }
}
\`\`\`

Wichtigste Typen: \`Counter\` (nur hochzaehlend), \`Gauge\` (Momentanwert),
\`Timer\`/\`@Timed\` (Dauer), \`DistributionSummary\` (Groessenverteilung).

---

## Tracing & OpenTelemetry (Spring Boot 4)

Spring Cloud Sleuth ist **end-of-life**. Der moderne Weg ab Spring Boot 4 ist
\`spring-boot-starter-opentelemetry\`: Micrometer Tracing erzeugt Spans, das
OpenTelemetry-SDK exportiert sie per **OTLP** (OpenTelemetry Protocol).

> **Best Practice:** Entscheidend ist das **Protokoll (OTLP)**, nicht die
> Bibliothek. Alles, was OTLP spricht, kann dein Backend sein — so bleibt
> die Anwendung herstellerunabhaengig. Trace-ID und Span-ID werden
> automatisch in jede Log-Zeile eingebettet (Korrelation!).

\`\`\`groovy
// build.gradle / pom.xml
implementation 'org.springframework.boot:spring-boot-starter-opentelemetry'
\`\`\`

---

## Der lokale Grafana-LGTM-Stack

Der Container \`grafana/otel-lgtm\` buendelt **L**oki, **G**rafana,
**T**empo und **M**imir in einem einzigen Image — perfekt zum Lernen:

\`\`\`yaml
# compose.yaml
services:
  lgtm:
    image: grafana/otel-lgtm:latest
    ports:
      - "3000:3000"   # Grafana UI
      - "4318:4318"   # OTLP HTTP
\`\`\`

Mit dem Modul \`spring-boot-docker-compose\` (scope \`developmentOnly\`)
startet Spring Boot diesen Container automatisch und verdrahtet die
Exporter von sich aus — kein manuelles Setup.

## Strukturiertes Logging

Seit Spring Boot 3.4 kann die Konsole direkt JSON schreiben:

\`\`\`yaml
logging:
  structured:
    format:
      console: ecs
\`\`\`

Jede Zeile enthaelt dann \`trace.id\` und \`span.id\` — und du kannst in
Grafana von einer Fehler-Log einfach auf den zugehoerigen Trace springen.
Das ist der Moment, in dem Observability „klick" macht.

---

## Uebung (Teil des Mini-Projekts Phase 6)

- [ ] Actuator sicher exponieren (separater Port, minimale Liste)
- [ ] Eigene \`Counter\`-Metrik bauen und in Grafana sehen
- [ ] Einen Request von Log-Zeile → Trace → Metrik verfolgen
- [ ] Erklaeren, warum \`heapdump\` nie oeffentlich sein darf

**Quellen:** [Spring Blog: OpenTelemetry with Spring Boot](https://spring.io/blog/2025/11/18/opentelemetry-with-spring-boot/) ·
[Grafana LGTM](https://grafana.com/docs/opentelemetry/docker-lgtm/) ·
[Actuator-Referenz](https://docs.spring.io/spring-boot/reference/actuator/index.html)
`,
}
