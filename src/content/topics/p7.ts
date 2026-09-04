/* ==========================================================================
   LearnTrack — Lektionen Phase 7: Modulith zu Microservices + Capstone
   IDs 701..708.
   ========================================================================== */

import type { TopicLessonMap } from '../types'

export const PHASE7_LESSONS: TopicLessonMap = {
  701: `
## Was ist das?

**Spring Modulith 2.0** strukturiert einen Monolithen als explizite,
gegeneinander abgeschirmte Fachmodule (\`@ApplicationModule\`,
\`@NamedInterface\`). Ueber \`ApplicationModules.verify()\` pruefst du die
Grenzen automatisch.

## Warum ist es wichtig?

Die meisten Projekte brauchen **keine** Microservices. Ein sauber
strukturierter Monolith ist schneller zu bauen, zu testen und zu deployen
— und Modulith erzwingt die Disziplin, die ein „Big Ball of Mud" sonst
aushoehlt.

\`\`\`java
// com.learntrack.progress
@ApplicationModule
package com.learntrack.progress;

// com.learntrack.statistics
@ApplicationModule
package com.learntrack.statistics;

// Test, der die Modulgrenzen prueft:
@ApplicationModuleTest
class ArchitectureTest {
  @Test
  void moduleBoundaries(@Autowired ApplicationModules modules) {
    modules.verify();
  }
}
\`\`\`

> **Best Practice:** Definiere pro Fachmodul ein Root-Package
> (\`progress\`, \`statistics\`, \`importexport\`). Erlaube Zugriff von
> aussen nur ueber @NamedInterface-Beans; das erzwingt Spring Modulith zur
> Compile- und Laufzeit, nicht per Konvention.

**Weiter, wenn:**
- [ ] \`modules.verify()\` ist gruen
- [ ] Du weisst, warum „monolithisch" kein Schimpfwort ist

**Quellen:** [Spring Modulith Reference](https://docs.spring.io/spring-modulith/reference/) ·
Handbuch → „Modulith vs. Microservices"
`,

  702: `
## Was ist das?

Vom Modulith zum echten zweiten Service: Extrahiere eine abgegrenzte
Fachdomaene (z. B. „Statistics") als eigenen Spring-Boot-Prozess mit
eigener Datenbank.

## Warum ist es wichtig?

Vorher sprichst du uerber Microservices, nachher verstehst du sie — inkl.
der Schmerzen (Deployment, Netzwerk, Konsistenz), die du nicht umsonst
bekommst.

\`\`\`text
learntrack-monolith/
  progress/
  statistics/

            → aufteilen →

learntrack-progress/       learntrack-statistics/
  (eigene App, eigene DB)  (eigene App, eigene DB)
\`\`\`

> **Best Practice:** Extrahiere eine Domäne nur wenn sie **echte** eigene
> Last/Verantwortung hat. Extrahiere nicht „weil es cooler klingt". Pruefe
> vorher die fachliche Abgrenzung im Modulith (\`verify()\` muss gruen sein).

**Weiter, wenn:**
- [ ] Beide Services laufen nebeneinander (2 Ports, 2 compose-Services)
- [ ] Jeder Service hat eine eigene Datenbank (keine Shared DB)

**Quellen:** [Sam Newman: Monolith to Microservices](https://samnewman.io/books/monolith-to-microservices/)
`,

  703: `
## Was ist das?

**HTTP Service Clients** (Spring Boot 4) bzw. **Spring Cloud OpenFeign**
ermöglichen deklarative HTTP-Aufrufe: Ein Interface mit
\`@HttpExchange\`-Methoden, Spring generiert zur Laufzeit den Client.

## Warum ist es wichtig?

Statt boilerplate-lastigem \`RestTemplate\`/HTTP-Client-Code schreibst du
nur den Vertrag — lesbar, testbar, austauschbar.

\`\`\`java
public interface StatisticsClient {

  @HttpExchange("/api/statistics/summary")
  StatisticsSummary getSummary();
}

// Verwendung im Progress-Service:
@Service
public class ProgressService {
  private final StatisticsClient statistics;

  public Dashboard dashboard() {
    var s = statistics.getSummary();
    return new Dashboard(s.totalMinutes(), s.streakDays());
  }
}
\`\`\`

> **Best Practice:** Versioniere deine Client-Contracts (\`/api/v1/…\`) und
> teste die Serialisierung explizit — ein umbenanntes Feld im Server bricht
> sonst still den Aufruf. Halte die Client-Interfaces schlank: nur die
> Felder, die du brauchst.

**Weiter, wenn:**
- [ ] Ein Service ruft den anderen ueber ein Interface auf (kein RestTemplate)
- [ ] Du verstehst den Unterschied zu \`RestTemplate\`/\`WebClient\`

**Quellen:** [Spring Framework: HTTP Interface](https://docs.spring.io/spring-framework/reference/web/webflux-webclient/client-http-interface.html)
`,

  704: `
## Was ist das?

**Resilience4j** ist die Resilienz-Bibliothek fuer Microservices: Circuit
Breaker (bei Fehlern oeffnen und schnell ablehnen), Retry, Timeout,
Bulkhead. \`Hystrix\` ist end-of-life.

## Warum ist es wichtig?

In einem verteilten System faellt der andere Service gelegentlich aus. Ohne
Circuit Breaker haengt dein Service endlos in Warteschlangen oder erzeugt
Kaskadenfehler.

\`\`\`java
@Component
public class StatisticsGateway {
  private final StatisticsClient client;

  @CircuitBreaker(name = "statistics", fallbackMethod = "fallbackSummary")
  @Retry(name = "statistics")
  public StatisticsSummary fetchSummary() {
    return client.getSummary();
  }

  StatisticsSummary fallbackSummary(Exception ex) {
    return StatisticsSummary.empty();    // „nicht verfuegbar" statt 500
  }
}
\`\`\`

\`\`\`yaml
resilience4j:
  circuitbreaker:
    instances:
      statistics:
        slidingWindowSize: 10
        failureRateThreshold: 50
        waitDurationInOpenState: 10s
\`\`\`

> **Best Practice:** Circuit Breaker + Retry kombinieren, aber: Retry nur
> bei idempotenten Aufrufen (GET), nicht bei POST-Erstellungen. Teste den
> Fallback aktiv: schalte den zweiten Service ab und beobachte, ob der
> schnell und sauber greift.

**Weiter, wenn:**
- [ ] Circuit Breaker oeffnet bei abgeschaltetem Statistics-Service
- [ ] Fallback liefert eine saubere Teilantwort statt HTTP 500

**Quellen:** [Resilience4j Docs](https://resilience4j.readme.io)
`,

  705: `
## Was ist das?

**Spring Cloud Gateway** ist der API-Gateway: Der einzige oeffentliche
Einstiegspunkt, leitet Requests an die passenden Services weiter
(Routing), kuemmert sich um Rate Limiting, CORS, Logging.

## Warum ist es wichtig?

Ohne Gateway muessen Clients alle Service-Endpunkte kennen und du kannst
keine Uebergreifende Logik (Sicherheit, Limits) zentral abhandeln.

\`\`\`yaml
# Gateway-Service (eigenes Minimodul)
spring:
  cloud:
    gateway:
      routes:
        - id: progress
          uri: http://localhost:8080
          predicates: [ "Path=/api/topics/**,/api/phases/**" ]
        - id: statistics
          uri: http://localhost:8081
          predicates: [ "Path=/api/statistics/**" ]
\`\`\`

\`\`\`java
// Gateway braucht keine Business-Logik — nur Konfiguration
@SpringBootApplication
public class GatewayApplication { /* … */ }
\`\`\`

> **Best Practice:** Der Gateway duenfe-keine Fachlogik enthalten. Er ist
> ein Infrastruktur-Bauteil. Teste das Routing mit e2e-HTTP-Tests,
> nicht nur manuell per Browser.

**Weiter, wenn:**
- [ ] Clients rufen ueber den Gateway (ein Port), Services bleiben intern
- [ ] Ein absichtlich falscher Pfad liefert 404 vom Gateway

**Quellen:** [Spring Cloud Gateway](https://spring.io/projects/spring-cloud-gateway)
`,

  706: `
## Was ist das?

**Service Discovery** (z. B. Eureka) loest „Wo laeuft Service X?" dynamisch
auf. \`Eureka\` ist das letzte aktiv gepflegte Netflix-Modul — aber fuer ein
Zwei-Service-Lernprojekt Overkill.

## Warum ist es wichtig?

Du sollst wissen, woas Discovery ist — aber auch, warum du es hier nicht
brauchst: In Docker Compose reicht der **Service-Name als DNS**
(\`http://statistics:8081\`), statisch in \`compose.yaml\` verdrahtet.

\`\`\`yaml
# compose.yaml — DNS ueber Service-Namen, kein Eureka noetig
services:
  gateway:
    build: ./gateway
    environment:
      PROGRESS_URL: http://progress:8080
      STATISTICS_URL: http://statistics:8081
\`\`\`

> **Best Practice:** Fuehre Discovery erst ein, wenn die Anzahl der
> Services waechst oder du Kubernetes nutzt. Fuer 2–3 Services ist
> statische Config/Compose-DNS einfacher, robuster und verstaendlicher.

**Weiter, wenn:**
- [ ] Du kannst Eureka's Zweck erklaeren und warum es hier nicht gebraucht wird
- [ ] Deine Services finden sich via Compose-DNS

**Quellen:** [Spring Cloud Netflix](https://spring.io/projects/spring-cloud-netflix) ·
Handbuch → „Modulith vs. Microservices"
`,

  707: `
## Was ist das?

Mehrere einst populäre Spring-Cloud-Netflix-Bibliotheken sind 2026
**veraltet/end-of-life** — Ribbon, Hystrix, Zuul, Sleuth. Aktuelle
Alternativen sind etabliert: Spring Cloud LoadBalancer, Resilience4j,
Spring Cloud Gateway, Micrometer Tracing + OpenTelemetry.

## Warum ist es wichtig?

Viele aeltere Tutorials nutzen weiterhin tote Module — wer das nicht
erkennt, baut Lerninhalte auf abgehaengter Technik auf.

| Veraltet | Ersetzen durch | Warum |
| --- | --- | --- |
| Ribbon (Load Balancing) | Spring Cloud LoadBalancer | EOL, im Kern ersetzt |
| Hystrix (Circuit Breaker) | Resilience4j | EOL seit Netflix-Umstieg |
| Zuul (API-Gateway) | Spring Cloud Gateway | EOL, nicht reaktiv |
| Spring Cloud Sleuth (Tracing) | Micrometer Tracing + OTel | EOL, OTLP-Standard |

> **Best Practice:** Pruefe bei JEDEM Tutorial-Datum: „Welche Spring-Boot-
> Version?" und „Nutzt es Sleuth/Hystrix/Ribbon/Zuul?". Wenn ja, lies das
> Konzept dort, aber implementiere mit dem aktuellen Modul.

**Weiter, wenn:**
- [ ] Du kannst zu jeder der vier Tabelle-Zeilen das moderne Gegenstueck nennen
- [ ] Du checkst automatisch, ob Tutorials auf Boot 4.x zielen

**Quellen:** Handbuch → „Modulith vs. Microservices" (Veraltete Module)
`,

  708: `
## Capstone: „LearnTrack-Landschaft"

Dein Abschlussprojekt baut die komplette Landschaft: zwei Services
(\`progress\` + \`statistics\`), ein Gateway, Resilience4j, Observability
mit Grafana LGTM, Tests und Flyway. **Das ist dein vorzeigbares
Portfolio-Projekt.**

## Auftrag

1. **Progress-Service**: der bestehende Kern aus Phase 3–6 (Topics, Phasen,
   Sessions) — eigenstaendig deploybar.
2. **Statistics-Service**: aggregiert Daten (gesamt Stunden, Streak,
   Fortschritt pro Phase); ruft Progress-Daten per HTTP ab.
3. **Gateway**: oeffentlicher Einstieg, routet an die Services.
4. **Resilience**: Statistics-Calls sind \`@CircuitBreaker\` + Fallback.
5. **Observability**: Beide Services senden Metrics/Logs/Traces an LGTM;
   ein Trace ueberschreitet beide Services.
6. **Qualitaet**: Tests (Unit + Slice + Testcontainers), Flyway-Migrationen,
   \`compose.yaml\` mit einem einzigen Startbefehl.

> **Best Practice:** Baue die Landschaft schrittweise in genau dieser
> Reihenfolge (erst 2. Service, dann Kommunikation, dann Resilienz, dann
> Gateway). Fange nie mit dem Gateway an, wenn die Services noch nicht
> sprechen.

**Weiter, wenn:**
- [ ] \`docker compose up\` startet alle 5 Prozesse (progress, statistics,
  gateway, db, lgtm) fehlerfrei
- [ ] Ein Request durch den Gateway zeigt in Grafana einen Trace ueber beide
  Services
- [ ] Abgeschalteter Statistics-Service → Circuit Breaker faengt ab,
  Progress liefert Fallback

**Quellen:** [Spring Microservices in Action (Manning)](https://www.manning.com/books/spring-microservices-in-action-second-edition) ·
Handbuch → „Modulith vs. Microservices"
`,
}
