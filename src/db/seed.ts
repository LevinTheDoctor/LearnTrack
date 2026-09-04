/* ==========================================================================
   LearnTrack — Seed-Daten: die Spring-Boot-Roadmap
   Quelle: 8-Phasen-Roadmap für duale Informatik-Studierende (Sept. 2026).
   Phasen-IDs 0..7, Topic-IDs phase_id * 100 + laufende Nummer => stabil,
   sodass erneutes Seeden per INSERT OR IGNORE den Fortschritt nicht
   ueberschreibt. Mini-Projekte / Capstone erhalten is_mini_project = 1.
   ========================================================================== */

export interface SeedPhase {
  id: number
  position: number
  title: string
  estimateWeeks: number
  goal: string
}

export interface SeedTopic {
  id: number
  phaseId: number
  title: string
  isMiniProject: boolean
}

/** Die acht Phasen mit Wochenschaetzung und Ziel („Danach kannst du: …"). */
export const SEED_PHASES: SeedPhase[] = [
  {
    id: 0,
    position: 0,
    title: 'Phase 0 — Setup',
    estimateWeeks: 1,
    goal: 'Ein Spring-Boot-Projekt erzeugen, bauen und starten; Git-Grundworkflow; Docker-Container lokal laufen lassen.',
  },
  {
    id: 1,
    position: 1,
    title: 'Phase 1 — Java-Grundlagen auffrischen',
    estimateWeeks: 7,
    goal: 'OOP sauber modellieren, Collections/Generics/Streams nutzen, Optional und Exceptions richtig einsetzen, Records und Interfaces gezielt verwenden, Dependency-Prinzipien verstehen.',
  },
  {
    id: 2,
    position: 2,
    title: 'Phase 2 — Spring Core & Boot Basics',
    estimateWeeks: 5,
    goal: 'IoC/DI erklaeren, Beans definieren und verdrahten, Autokonfiguration verstehen, mit application.yml und Profilen konfigurieren.',
  },
  {
    id: 3,
    position: 3,
    title: 'Phase 3 — Web & Persistenz',
    estimateWeeks: 7,
    goal: 'Eine vollstaendige REST-API mit Validierung, DTOs, Datenbank-Anbindung, Migrationen und sauberer Fehlerbehandlung bauen.',
  },
  {
    id: 4,
    position: 4,
    title: 'Phase 4 — Testing',
    estimateWeeks: 4,
    goal: 'Unit- und Integrationstests schreiben, Web-Layer und Persistenz isoliert testen, echte Datenbanken per Testcontainers hochfahren.',
  },
  {
    id: 5,
    position: 5,
    title: 'Phase 5 — Docker, Docker Compose & 12-Factor',
    estimateWeeks: 4,
    goal: 'Den Service als Container bauen, per Compose mit Datenbank orchestrieren, Konfiguration 12-Factor-konform externalisieren.',
  },
  {
    id: 6,
    position: 6,
    title: 'Phase 6 — Observability',
    estimateWeeks: 5,
    goal: 'Actuator sicher konfigurieren, Metriken exportieren, strukturiert loggen und Requests ueber Traces verfolgen — Metrics/Logs/Traces.',
  },
  {
    id: 7,
    position: 7,
    title: 'Phase 7 — Modulith zu Microservices + Capstone',
    estimateWeeks: 7,
    goal: 'Beurteilen, wann Microservices sinnvoll sind, einen modularen Monolithen aufteilen, Services resilient verbinden und hinter einem Gateway buendeln.',
  },
]

/** Abhakbare Themen je Phase. ID = phaseId * 100 + fortlaufende Nummer. */
export const SEED_TOPICS: SeedTopic[] = [
  /* ---------------- Phase 0 — Setup (IDs 0xx) ---------------- */
  { id: 1, phaseId: 0, title: 'JDK 25 (LTS) installieren (Temurin/Corretto), java -version pruefen', isMiniProject: false },
  { id: 2, phaseId: 0, title: 'IntelliJ IDEA Ultimate ueber Student-Lizenz einrichten (Spring-Tools)', isMiniProject: false },
  { id: 3, phaseId: 0, title: 'Git + GitHub/GitLab: init, add, commit, push, branch, merge', isMiniProject: false },
  { id: 4, phaseId: 0, title: 'Docker Desktop + Compose: docker run hello-world, compose version', isMiniProject: false },
  { id: 5, phaseId: 0, title: 'Maven vs. Gradle verstehen, Entscheidung: Maven (pom.xml)', isMiniProject: false },
  { id: 6, phaseId: 0, title: 'Erstes Projekt ueber start.spring.io (Maven, Java 25, Spring Web)', isMiniProject: false },
  { id: 7, phaseId: 0, title: 'Mini-Projekt: „Hello Spring" — @RestController mit GET /hello', isMiniProject: true },

  /* ---------------- Phase 1 — Java (IDs 1xx) ---------------- */
  { id: 101, phaseId: 1, title: 'OOP-Kern: Klassen, Kapselung, Vererbung, Polymorphie, abstract vs. interface', isMiniProject: false },
  { id: 102, phaseId: 1, title: 'Interfaces & Default-Methoden: gegen Interfaces programmieren (Basis fuer DI)', isMiniProject: false },
  { id: 103, phaseId: 1, title: 'Collections: List/Set/Map, equals()/hashCode()-Regel', isMiniProject: false },
  { id: 104, phaseId: 1, title: 'Generics: List<Customer> statt roher List, Diamond-Operator', isMiniProject: false },
  { id: 105, phaseId: 1, title: 'Lambdas & Streams: filter/map/collect, Methodenreferenz ::', isMiniProject: false },
  { id: 106, phaseId: 1, title: 'Optional<T>: map(), orElseThrow(), nur als Rueckgabewert', isMiniProject: false },
  { id: 107, phaseId: 1, title: 'Exceptions: checked vs. unchecked, try-with-resources', isMiniProject: false },
  { id: 108, phaseId: 1, title: 'Records: unveraenderliche Datentraeger fuer DTOs', isMiniProject: false },
  { id: 109, phaseId: 1, title: 'Moderne Features (Java 21–25): var, Pattern Matching, Text Blocks, Virtual Threads', isMiniProject: false },
  { id: 110, phaseId: 1, title: 'Dependency-Prinzipien: DRY, Single Responsibility, Dependency Inversion, Clean Code', isMiniProject: false },
  { id: 111, phaseId: 1, title: 'Mini-Projekt: „LearnTrack CLI" — Phasen/Themen als Modell, Stream-Filter, Datei-Export', isMiniProject: true },

  /* ---------------- Phase 2 — Spring Core (IDs 2xx) ---------------- */
  { id: 201, phaseId: 2, title: 'IoC/DI: Inversion of Control, Constructor Injection (final-Felder)', isMiniProject: false },
  { id: 202, phaseId: 2, title: 'Beans & Annotationen: @Component, @Service, @Repository, @Configuration + @Bean', isMiniProject: false },
  { id: 203, phaseId: 2, title: '@SpringBootApplication: @Configuration + @EnableAutoConfiguration + @ComponentScan', isMiniProject: false },
  { id: 204, phaseId: 2, title: 'Autokonfiguration: automatische Konfiguration anhand des Classpath', isMiniProject: false },
  { id: 205, phaseId: 2, title: 'Konfiguration: application.yml vs. .properties, @Value, @ConfigurationProperties', isMiniProject: false },
  { id: 206, phaseId: 2, title: 'Profile: application-dev.yml / application-prod.yml, spring.profiles.active', isMiniProject: false },
  { id: 207, phaseId: 2, title: 'Mini-Projekt: „LearnTrack Core" — CLI-Logik in @Service-Beans ueberfuehren (DI in Reinform)', isMiniProject: true },

  /* ---------------- Phase 3 — Web & Persistenz (IDs 3xx) ---------------- */
  { id: 301, phaseId: 3, title: 'REST-Controller: @RestController, @GetMapping/@PostMapping, @PathVariable, @RequestBody, ResponseEntity', isMiniProject: false },
  { id: 302, phaseId: 3, title: 'DTOs: API-Modell (Record) von Entity trennen, Mapping per Konstruktor/MapStruct', isMiniProject: false },
  { id: 303, phaseId: 3, title: 'Validation: spring-boot-starter-validation, @Valid, @NotBlank, @Size, @Positive', isMiniProject: false },
  { id: 304, phaseId: 3, title: 'Spring Data JPA: @Entity, @Id, @GeneratedValue, JpaRepository, abgeleitete Queries', isMiniProject: false },
  { id: 305, phaseId: 3, title: 'Datenbank: PostgreSQL per Docker lokal; SQLite-Variante (xerial + community-dialects) kennen', isMiniProject: false },
  { id: 306, phaseId: 3, title: 'Flyway-Migrationen: versionierte SQL-Skripte, ddl-auto=validate statt update', isMiniProject: false },
  { id: 307, phaseId: 3, title: 'Fehlerbehandlung: @RestControllerAdvice + @ExceptionHandler, RFC-9457 ProblemDetail', isMiniProject: false },
  { id: 308, phaseId: 3, title: 'Mini-Projekt: „LearnTrack REST-API" — CRUD mit PostgreSQL, Flyway, Validation, Exception-Handler', isMiniProject: true },

  /* ---------------- Phase 4 — Testing (IDs 4xx) ---------------- */
  { id: 401, phaseId: 4, title: 'JUnit 5 (Jupiter): @Test, @BeforeEach, AssertJ, parametrisierte Tests', isMiniProject: false },
  { id: 402, phaseId: 4, title: 'Mockito: @MockitoBean, when(...).thenReturn(...)', isMiniProject: false },
  { id: 403, phaseId: 4, title: '@WebMvcTest + MockMvc: Controller isoliert testen', isMiniProject: false },
  { id: 404, phaseId: 4, title: '@SpringBootTest / @DataJpaTest / WebTestClient: Integrations- und Slice-Tests', isMiniProject: false },
  { id: 405, phaseId: 4, title: 'Testcontainers: echte PostgreSQL im Container, @ServiceConnection', isMiniProject: false },
  { id: 406, phaseId: 4, title: 'Teststrategie: Testpyramide (viele Unit-, weniger Integrations-, wenige E2E-Tests)', isMiniProject: false },
  { id: 407, phaseId: 4, title: 'Mini-Projekt: Testsuite fuer die REST-API (Unit + MockMvc + Testcontainers)', isMiniProject: true },

  /* ---------------- Phase 5 — Docker & 12-Factor (IDs 5xx) ---------------- */
  { id: 501, phaseId: 5, title: 'Container-Image ohne Dockerfile: mvnw spring-boot:build-image (Buildpacks)', isMiniProject: false },
  { id: 502, phaseId: 5, title: 'compose.yaml: App + PostgreSQL definieren, docker compose up', isMiniProject: false },
  { id: 503, phaseId: 5, title: 'spring-boot-docker-compose (developmentOnly): Compose-Start automatisch erkennen', isMiniProject: false },
  { id: 504, phaseId: 5, title: '12-Factor: Config aus Umgebung, Backing Services, Stateless, Logs nach stdout', isMiniProject: false },
  { id: 505, phaseId: 5, title: 'Health Checks: Docker HEALTHCHECK gegen /actuator/health', isMiniProject: false },
  { id: 506, phaseId: 5, title: 'Mini-Projekt: „LearnTrack containerisiert" — compose.yaml mit App + DB, Env-Config, Buildpack', isMiniProject: true },

  /* ---------------- Phase 6 — Observability (IDs 6xx) ---------------- */
  { id: 601, phaseId: 6, title: 'Spring Boot Actuator: health/info/metrics/loggers/prometheus', isMiniProject: false },
  { id: 602, phaseId: 6, title: 'Actuator-Security: kein exposure.include=*, separater Management-Port, heapdump nie offen', isMiniProject: false },
  { id: 603, phaseId: 6, title: 'Health Probes: management.endpoint.health.probes.enabled (liveness/readiness)', isMiniProject: false },
  { id: 604, phaseId: 6, title: 'Micrometer: @Timed, Counter, Gauge, Custom Business-Metriken', isMiniProject: false },
  { id: 605, phaseId: 6, title: 'OpenTelemetry: spring-boot-starter-opentelemetry, OTLP-Export (Protokoll zaehlt)', isMiniProject: false },
  { id: 606, phaseId: 6, title: 'Grafana LGTM-Stack (Loki/Grafana/Tempo/Mimir) per spring-boot-docker-compose', isMiniProject: false },
  { id: 607, phaseId: 6, title: 'Strukturiertes Logging: JSON nach stdout (ecs), Trace-/Span-IDs zur Korrelation', isMiniProject: false },
  { id: 608, phaseId: 6, title: 'Mini-Projekt: „LearnTrack observierbar" — Actuator sicher, Custom-Metrik, JSON-Logs, Grafana-Dashboard', isMiniProject: true },

  /* ---------------- Phase 7 — Modulith zu Microservices (IDs 7xx) ---------------- */
  { id: 701, phaseId: 7, title: 'Spring Modulith 2.0: @ApplicationModule, @NamedInterface, ApplicationModules.verify()', isMiniProject: false },
  { id: 702, phaseId: 7, title: 'Aufteilung: zweiten Service (z. B. Statistics) extrahieren', isMiniProject: false },
  { id: 703, phaseId: 7, title: 'Kommunikation: HTTP Service Clients (@HttpExchange) bzw. Spring Cloud OpenFeign', isMiniProject: false },
  { id: 704, phaseId: 7, title: 'Resilienz: Resilience4j Circuit Breaker/Retry/Timeout/Bulkhead (Hystrix ist EOL)', isMiniProject: false },
  { id: 705, phaseId: 7, title: 'API-Gateway: Spring Cloud Gateway (Routing, Rate Limiting)', isMiniProject: false },
  { id: 706, phaseId: 7, title: 'Service Discovery: Eureka-Realitaetscheck, lokal reicht statische Config/Compose-DNS', isMiniProject: false },
  { id: 707, phaseId: 7, title: 'Veraltet 2026: Ribbon, Hystrix, Zuul, Sleuth — nicht mehr verwenden', isMiniProject: false },
  { id: 708, phaseId: 7, title: 'Capstone: „LearnTrack-Landschaft" — zwei Services, Gateway, Resilience4j, LGTM, Tests, Flyway', isMiniProject: true },
]
