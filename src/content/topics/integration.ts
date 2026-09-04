/* ==========================================================================
   LearnTrack — Lektionen Phase 8: Integration & Messaging
   Node-IDs 901..909 (siehe src/data/roadmap.ts).
   ========================================================================== */

import type { TopicLessonMap } from '../types'

export const INTEGRATION_LESSONS: TopicLessonMap = {
  901: `
## Was ist das?

\`RestClient\` (seit Spring 6.1, synchron, flüssige API) und **HTTP Service
Clients** (deklarativ: Interface mit \`@HttpExchange\`, Boot generiert die
Implementierung) sind die aktuellen Wege, um andere HTTP-APIs zu rufen.
\`WebClient\` bleibt für reaktive Stacks.

## Warum ist es wichtig?

\`RestTemplate\` ist seit Jahren im Wartungsmodus. RestClient ist die
synchron empfohlene API — und der deklarative Client macht Service-
Kommunikation zu einem Interface-Vertrag.

\`\`\`java
// Imperativ: RestClient
RestClient rest = RestClient.builder().baseUrl("https://api.example.com").build();

TopicDto topic = rest.get()
    .uri("/api/topics/{id}", 42)
    .retrieve()
    .body(TopicDto.class);
\`\`\`

\`\`\`java
// Deklarativ: HTTP Interface
public interface StatisticsClient {

  @HttpExchange("/api/statistics/summary")
  StatisticsSummary getSummary();
}

@Bean
StatisticsClient statisticsClient(RestClient.Builder builder) {
  @SuppressWarnings("UnstableApiUsage")   // nötig ab Spring Framework 7
  var factory = HttpServiceProxyFactory.builderFor(
      RestClientAdapter.create(builder)).build();
  return factory.createClient(StatisticsClient.class);
}
\`\`\`

> **Best Practice:** Timeout setzen (Connection + Read) — ohne Timeout
> wartet dein Thread unendlich, wenn der entfernte Service hängt. Den
> deklarativen Client bevorzugen, sobald mehr als ein Aufruf auf denselben
> Service geht: Der Vertrag ist testbar und austauschbar.

**Weiter, wenn:**
- [ ] RestClient-GET/POST mit Timeout gebaut
- [ ] @HttpExchange-Interface als Client genutzt
- [ ] Wann WebClient (reaktiv) vs. RestClient (synchron) passt

**Quellen:** [Spring-Framework-Referenz: REST Clients](https://docs.spring.io/spring-framework/reference/integration/rest-clients.html)
`,

  902: `
## Was ist das?

**Resilience4j** ist die Resilienz-Bibliothek für verteilte Systeme:
**Circuit Breaker** (bei Fehlerhäufung öffnen und Aufrufe schnell ablehnen),
**Retry** (mit Backoff erneut versuchen), **Timeout**, **Bulkhead** (Parallelität
begrenzen). \`Hystrix\` ist end-of-life.

## Warum ist es wichtig?

In einem verteilten System fällt der andere Service gelegentlich aus. Ohne
Circuit Breaker hängt dein Service endlos in Warteschlangen oder erzeugt
Kaskadenfehler.

\`\`\`java
@Component
public class StatisticsGateway {
  private final StatisticsClient client;

  public StatisticsGateway(StatisticsClient client) { this.client = client; }

  @CircuitBreaker(name = "statistics", fallbackMethod = "fallbackSummary")
  @Retry(name = "statistics")
  public StatisticsSummary fetchSummary() {
    return client.getSummary();
  }

  StatisticsSummary fallbackSummary(Exception ex) {
    return StatisticsSummary.empty();    // „nicht verfügbar" statt 500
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
  retry:
    instances:
      statistics:
        maxAttempts: 3
        waitDuration: 500ms
        enableExponentialBackoff: true
\`\`\`

> **Best Practice:** Circuit Breaker + Retry kombinieren, aber: Retry nur
> bei idempotenten Aufrufen (GET), nicht bei POST-Erstellungen. Teste den
> Fallback aktiv: schalte den zweiten Service ab und beobachte, ob der
> schnell und sauber greift.

**Weiter, wenn:**
- [ ] Circuit Breaker öffnet bei abgeschaltetem Statistics-Service
- [ ] Fallback liefert eine saubere Teilantwort statt HTTP 500

**Quellen:** [Resilience4j Docs](https://resilience4j.readme.io)
`,

  903: `
## Was ist das?

**Messaging** entkoppelt Services asynchron: Ein Producer schickt Events an
einen Broker, Consumer abonnieren sie. **RabbitMQ** (AMQP) arbeitet mit
Queues und Routing („Message geht zu genau einem Consumer");
**Kafka** ist ein persistenter, partitionierter Event-Log („Consumer lesen
historisiert mit eigenem Offset"). Spring bindet beide per
\`spring-boot-starter-amqp\` bzw. \`spring-boot-starter-kafka\` an.

## Warum ist es wichtig?

HTTP verbindet Services synchron und temporär — fällt der Consumer aus,
verliert der Producer die Nachricht. Messaging puffert, retryed und
entkoppelt: Der Producer läuft weiter, auch wenn der Consumer gerade down
ist.

\`\`\`java
// Producer (RabbitMQ)
@Service
public class TopicEventPublisher {
  private final RabbitTemplate rabbit;

  public TopicEventPublisher(RabbitTemplate rabbit) { this.rabbit = rabbit; }

  public void publishTopicCompleted(long topicId) {
    rabbit.convertAndSend("learntrack.events", "topic.completed",
        new TopicCompletedEvent(topicId, Instant.now()));
  }
}

// Consumer
@Component
public class TopicEventListener {
  @RabbitListener(queues = "learntrack.topic-completed")
  public void onTopicCompleted(TopicCompletedEvent event) {
    statistics.recordCompletion(event.topicId());
  }
}
\`\`\`

> **Best Practice:** RabbitMQ für Befehle/Fanout mit Queues, Kafka für
> Event-Streams mit Replay. Fehlgeschlagene Konsumierung nicht still
> verschlucken: **DLQ (Dead Letter Queue)** einrichten und überwachen.
> Nachrichten als kleine Records mit Schema-Versionierung — Consumer und
> Producer deployen man nie gleichzeitig.

**Weiter, wenn:**
- [ ] Broker (RabbitMQ oder Kafka) per Compose gestartet
- [ ] Producer + Listener laufen, Event kommt an
- [ ] Queue (RabbitMQ) vs. Log (Kafka) erklärt
- [ ] DLQ-Konzept benannt und im Fehlerfall greift sie

**Quellen:** [Spring-Boot-Referenz: Messaging](https://docs.spring.io/spring-boot/reference/messaging/index.html) ·
[RabbitMQ: Spring AMQP Tutorial](https://www.rabbitmq.com/tutorials/tutorial-one-spring-amqp.html)
`,

  904: `
## Was ist das?

**Scheduling** (\`@Scheduled\` + \`@EnableScheduling\`) führt Methoden
zeitgesteuert aus (cron, fixedDelay). **Application Events**
(\`ApplicationEventPublisher\` + \`@EventListener\`) entkoppeln Module
innerhalb eines Prozesses: Publisher kennt keine Listener.

## Warum ist es wichtig?

Beides sind Leichtbau-Muster für genau die Fälle, in denen man sonst zu früh
einen Broker einführt. Events entkoppeln Module im Monolithen sauber — und
sind die Basis, die Spring Modulith später externiert.

\`\`\`java
@Component
public class HousekeepingJob {

  @Scheduled(cron = "0 3 * * * *")   // täglich 03:00
  public void cleanupExpiredSessions() { /* … */ }
}

// In-Prozess-Event
public record TopicCompletedEvent(long topicId) {}

@Service
public class ProgressService {
  private final ApplicationEventPublisher events;

  public void completeTopic(long id) {
    /* … */
    publisher.publishEvent(new TopicCompletedEvent(id));
  }
}

@Component
public class StatisticsUpdater {
  @EventListener
  public void on(TopicCompletedEvent event) { /* Statistik aktualisieren */ }
}
\`\`\`

> **Best Practice:** \`@Scheduled\` mit \`fixedDelay\` (Abstand nach Ende)
> statt \`fixedRate\`, wenn sich Jobs überlappen könnten. In-Prozess-Events
> sind synchron und transaction-bound — bei mehreren Instanzen in der
> Cloud gilt das Event nur je JVM. Das ist der Moment, ab dem ein echter
> Broker (Knoten 903) angemessem ist.

**Weiter, wenn:**
- [ ] @Scheduled-Job (cron oder fixedDelay) läuft
- [ ] @EventListener auf ein eigenes ApplicationEvent
- [ ] Nachteil von In-Prozess-Events bei Multi-Instanz benannt

**Quellen:** [Spring-Framework-Referenz: Scheduling](https://docs.spring.io/spring-framework/reference/core/scheduling.html) ·
[Spring-Framework-Referenz: Events](https://docs.spring.io/spring-framework/reference/core/context/introduction.html#context-functionality-events)
`,

  905: `
## Was ist das?

**Spring Modulith** strukturiert einen Monolithen als explizite,
gegeneinander abgeschirmte Fachmodule (\`@ApplicationModule\`,
\`@NamedInterface\`). Über \`ApplicationModules.verify()\` prüfst du die
Grenzen automatisch im Test.

## Warum ist es wichtig?

Die meisten Projekte brauchen **keine** Microservices. Ein sauber
strukturierter Monolith ist schneller zu bauen, zu testen und zu deployen
— und Modulith erzwingt die Disziplin, die ein „Big Ball of Mud" sonst
aushöhlt.

\`\`\`java
// com.learntrack.progress
@ApplicationModule
package com.learntrack.progress;

// com.learntrack.statistics
@ApplicationModule
package com.learntrack.statistics;

// Test, der die Modulgrenzen prüft:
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
> außen nur über @NamedInterface-Beans; das erzwingt Spring Modulith zur
> Compile- und Laufzeit, nicht per Konvention.

**Weiter, wenn:**
- [ ] \`modules.verify()\` ist grün
- [ ] Du weißt, warum „monolithisch" kein Schimpfwort ist

**Quellen:** [Spring Modulith Reference](https://docs.spring.io/spring-modulith/reference/)
`,

  906: `
## Was ist das?

Vom Modulith zum echten zweiten Service: Extrahiere eine abgegrenzte
Fachdomäne (z. B. „Statistics") als eigenen Spring-Boot-Prozess mit
eigener Datenbank.

## Warum ist es wichtig?

Vorher sprichst du über Microservices, nachher verstehst du sie — inkl.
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

> **Best Practice:** Extrahiere eine Domäne nur, wenn sie **echte** eigene
> Last/Verantwortung hat. Extrahiere nicht „weil es cooler klingt". Prüfe
> vorher die fachliche Abgrenzung im Modulith (\`verify()\` muss grün sein).

**Weiter, wenn:**
- [ ] Beide Services laufen nebeneinander (2 Ports, 2 compose-Services)
- [ ] Jeder Service hat eine eigene Datenbank (keine Shared DB)

**Quellen:** [Sam Newman: Monolith to Microservices](https://samnewman.io/books/monolith-to-microservices/)
`,

  907: `
## Was ist das?

**Spring Cloud Gateway** ist das API-Gateway: der einzige öffentliche
Einstiegspunkt, leitet Requests an die passenden Services weiter
(Routing), kümmert sich um Rate Limiting, CORS, Logging. **Service
Discovery** (z. B. Eureka) löst „Wo läuft Service X?" dynamisch auf —
aber für ein Zwei-Service-Lernprojekt reicht **Compose-DNS**:
\`http://statistics:8081\` ist in \`compose.yaml\` statisch verdrahtet.

## Warum ist es wichtig?

Ohne Gateway müssen Clients alle Service-Endpunkte kennen und du kannst
keine übergreifende Logik (Sicherheit, Limits) zentral abhandeln. Discovery
lohnt erst ab vielen Services oder mit Kubernetes.

\`\`\`yaml
# Gateway-Service (eigenes Minimodul)
spring:
  cloud:
    gateway:
      routes:
        - id: progress
          uri: http://progress:8080
          predicates: [ "Path=/api/topics/**,/api/phases/**" ]
        - id: statistics
          uri: http://statistics:8081
          predicates: [ "Path=/api/statistics/**" ]
\`\`\`

\`\`\`yaml
# compose.yaml — DNS über Service-Namen, kein Eureka nötig
services:
  gateway:
    build: ./gateway
    environment:
      PROGRESS_URL: http://progress:8080
      STATISTICS_URL: http://statistics:8081
\`\`\`

> **Best Practice:** Der Gateway darf **keine** Fachlogik enthalten. Er ist
> ein Infrastruktur-Bauteil. Führe Discovery erst ein, wenn die Anzahl der
> Services wächst oder du Kubernetes nutzt — für 2–3 Services ist
> statische Config/Compose-DNS einfacher, robuster und verständlicher.
> Teste das Routing mit automatisierten HTTP-Tests, nicht nur per Browser.

**Weiter, wenn:**
- [ ] Clients rufen über den Gateway (ein Port), Services bleiben intern
- [ ] Ein absichtlich falscher Pfad liefert 404 vom Gateway
- [ ] Compose-DNS statt Eureka begründet

**Quellen:** [Spring Cloud Gateway](https://spring.io/projects/spring-cloud-gateway) ·
[Spring Cloud Netflix](https://spring.io/projects/spring-cloud-netflix)
`,

  908: `
## Was ist das?

Mehrere einst populäre Spring-Cloud-Netflix-Bibliotheken sind 2026
**veraltet/end-of-life** — Ribbon, Hystrix, Zuul, Sleuth. Aktuelle
Alternativen sind etabliert: Spring Cloud LoadBalancer, Resilience4j,
Spring Cloud Gateway, Micrometer Tracing + OpenTelemetry.

## Warum ist es wichtig?

Viele ältere Tutorials nutzen weiterhin tote Module — wer das nicht
erkennt, baut Lerninhalte auf abgehangener Technik auf.

| Veraltet | Ersetzen durch | Warum |
| --- | --- | --- |
| Ribbon (Load Balancing) | Spring Cloud LoadBalancer | EOL, im Kern ersetzt |
| Hystrix (Circuit Breaker) | Resilience4j | EOL seit Netflix-Umstieg |
| Zuul (API-Gateway) | Spring Cloud Gateway | EOL, nicht reaktiv |
| Spring Cloud Sleuth (Tracing) | Micrometer Tracing + OTel | EOL, OTLP-Standard |

> **Best Practice:** Prüfe bei JEDEM Tutorial-Datum: „Welche Spring-Boot-
> Version?" und „Nutzt es Sleuth/Hystrix/Ribbon/Zuul?". Wenn ja, lies das
> Konzept dort, aber implementiere mit dem aktuellen Modul.

**Weiter, wenn:**
- [ ] Du kannst zu jeder Tabellenzeile das moderne Gegenstück nennen
- [ ] Du checkst Tutorials auf Boot 4.x-Zielversion

**Quellen:** [Spring Cloud Projects](https://spring.io/projects/spring-cloud)
`,

  909: `
## Capstone: „LearnTrack-Landschaft"

Dein Abschlussprojekt baut die komplette Landschaft: zwei Services
(\`progress\` + \`statistics\`), ein Gateway, Resilience4j, Messaging,
Observability mit Grafana LGTM, Tests und Flyway. **Das ist dein
vorzeigbares Portfolio-Projekt.**

## Auftrag

1. **Progress-Service**: der bestehende Kern aus Phase 4–7 (Topics, Phasen,
   Sessions) — eigenständig deploybar.
2. **Statistics-Service**: aggregiert Daten (gesamt Stunden, Streak,
   Fortschritt pro Phase); konsumiert Topic-Events vom Broker.
3. **Gateway**: öffentlicher Einstieg, routet an die Services.
4. **Resilience**: Statistics-Calls sind \`@CircuitBreaker\` + Fallback.
5. **Observability**: Beide Services senden Metrics/Logs/Traces an LGTM;
   ein Trace überschreitet beide Services.
6. **Qualität**: Tests (Unit + Slice + Testcontainers), Flyway-Migrationen,
   \`compose.yaml\` mit einem einzigen Startbefehl.

> **Best Practice:** Baue die Landschaft schrittweise in genau dieser
> Reihenfolge (erst 2. Service, dann Kommunikation, dann Resilienz, dann
> Gateway). Fange nie mit dem Gateway an, wenn die Services noch nicht
> sprechen.

**Weiter, wenn:**
- [ ] \`docker compose up\` startet alle 6 Prozesse (progress, statistics,
  gateway, db, broker, lgtm) fehlerfrei
- [ ] Ein Request durch den Gateway zeigt in Grafana einen Trace über beide
  Services
- [ ] Abgeschalteter Statistics-Service → Circuit Breaker fängt ab,
  Progress liefert Fallback
- [ ] README mit Architektur-Diagramm und Startanleitung existiert

**Quellen:** [Spring Cloud Projects](https://spring.io/projects/spring-cloud) ·
[Spring Microservices in Action (Manning)](https://www.manning.com/books/spring-microservices-in-action-second-edition)
`,
}