/* ==========================================================================
   LearnTrack — Lektionen Phase 4: Testing
   IDs 401..407.
   ========================================================================== */

import type { TopicLessonMap } from '../types'

export const PHASE4_LESSONS: TopicLessonMap = {
  401: `
## Was ist das?

**JUnit 5 (Jupiter)** ist das Standard-Testframework. Zentrale Annotationen:
\`@Test\`, \`@BeforeEach\` (vor jedem Test), \`@ParameterizedTest\` (Test mit
mehreren Eingaengen), plus die Assertions-Bibliothek **AssertJ**
(\`assertThat(...)\`).

## Warum ist es wichtig?

Ohne automatisierte Tests ist Refactoring russisch Roulette. Tests sind die
Grundlage, um in den naechsten Phasen mutig umzubauen.

\`\`\`java
class ProgressServiceTest {

  private ProgressService service;

  @BeforeEach
  void setUp() {
    service = new ProgressService(new InMemoryPhaseRepository());
  }

  @Test
  void completeTopic_marksDone() {
    service.completeTopic(5L);

    assertThat(service.findById(5L)).isPresent()
        .get().extracting(Topic::isDone).isEqualTo(true);
  }
}
\`\`\`

> **Best Practice:** Testname als lesbarer Satz mit Unterstrichen
> („completeTopic_marksDone"), ein Test prueft genau ein Verhalten.
> Nutze AssertJs fluente Assertions statt \`assertEquals\` — lesbarer und
> bessere Fehlermeldungen.

**Weiter, wenn:**
- [ ] Du kannst einen roten/gruenen Zyklus (erst Test, dann Code) selbst durchlaufen
- [ ] Du nutzt AssertJ-Fluents statt assertEquals

**Quellen:** [JUnit 5 User Guide](https://junit.org/junit5/docs/current/user-guide/)
`,

  402: `
## Was ist das?

**Mockito** erzeugt Test-Doubles (Mocks) fuer Abhaengigkeiten. Mit
\`when(...).thenReturn(...)\` steuerst du das Verhalten des Mocks.

## Warum ist es wichtig?

Unit-Tests isolieren die Klasse unter Test von ihren Abhaengigkeiten — dein
Service testet nicht „die Datenbank", sondern das Verhalten bei gegebenem
Repository-Antwortverhalten.

\`\`\`java
class ProgressServiceTest {

  // seit Spring Boot 3.4: @MockitoBean ersetzt @MockBean im Kontext-Test,
  // fuer reine Unit-Tests reicht @ExtendWith(MockitoExtension.class) + @Mock
  @Mock PhaseRepository repository;
  @InjectMocks ProgressService service;

  @Test
  void returnsNotFound_forUnknownId() {
    when(repository.findById(99L)).thenReturn(Optional.empty());

    assertThatThrownBy(() -> service.findById(99L))
        .isInstanceOf(TopicNotFoundException.class);
  }
}
\`\`\`

> **Best Practice:** Mocke nur **Abhaengigkeiten**, nicht die
> Domain-Klasse unter Test. Schreibe Testdaten sprechend (Arrange → Act →
> Assert-Kommentare helfen). Nutze \`assertThatThrownBy\`/\`assertThatExceptionOfType\`
> fuer Fehlerpfade.

**Weiter, wenn:**
- [ ] Du kannst \`when/thenReturn\` vs. \`verify\` einsetzen
- [ ] Du hast einen Service-Test mit Mock fuer das Repository

**Quellen:** [Mockito Dokumentation](https://javadoc.io/doc/org.mockito/mockito-core/latest/org/mockito/Mockito.html)
`,

  403: `
## Was ist das?

**\`@WebMvcTest\`** ist ein Test-Slice: Es startet **nur** die Web-Schicht
(Controller, Validation, Exception-Handler, MockMvc) — ohne Services,
Repositories oder Datenbank.

## Warum ist es wichtig?

So testest du Controller-interne Logik (Routing, Parameterbindung, JSON-
Serialisierung, Fehlerstatus), ohne den kompletten App-Kontext hochzufahren
— schnell und fokussiert.

\`\`\`java
@WebMvcTest(TopicController.class)
class TopicControllerTest {

  @Autowired MockMvc mockMvc;

  @MockitoBean TopicService service;   // Mock statt echter Service

  @Test
  void createTopic_rejectsBlankTitle() throws Exception {
    mockMvc.perform(post("/api/topics")
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"title\": \"\"}"))
        .andExpect(status().isBadRequest());
  }
}
\`\`\`

> **Best Practice:** \`@WebMvcTest\` deckt NUR Web-Logik ab — Fachlogik gehoert
> in Service-Tests. Verwende \`jsonPath()\` um das Response-JSON zu pruefen,
> und teste explizit die Statuscodes (200/201/400/404).

**Weiter, wenn:**
- [ ] Du hast einen \`@WebMvcTest\` fuer mindestens einen Controller
- [ ] Du kannst \`@MockBean\` (alt) von \`@MockitoBean\` (neu seit Boot 3.4) unterscheiden

**Quellen:** [Spring-Boot-Referenz: Testing — @WebMvcTest](https://docs.spring.io/spring-boot/testing/index.html#testing.spring-boot-applications.spring-mvc-tests)
`,

  404: `
## Was ist das?

**\`@SpringBootTest\`** startet den vollen Anwendungs-Kontext (echte Beans,
echte Konfiguration). \**@DataJpaTest\`** ist ein Slice-Nur-Persistenz-Test.
\`WebTestClient\`/\`RestAssured\` machen echte HTTP-End-to-End-Tests.

## Warum ist es wichtig?

Integrationstests finden Konfigurationsfehler, die Unit-Tests nicht sehen:
fehlende Beans, falsche Properties, serialisierungsfehlerhafte Records.

\`\`\`java
@SpringBootTest
class LearnTrackApplicationTests {

  @Autowired TopicRepository repository;

  @Test
  void contextLoads() {
    assertThat(repository).isNotNull();
  }
}

@DataJpaTest
class TopicRepositoryTest {
  @Autowired TopicRepository repository;

  @Test
  void findByDone_returnsOnlyMarked() {
    // echte SQL-Query gegen Testcontainers-PostgreSQL
  }
}
\`\`\`

> **Best Practice:** \`@SpringBootTest\` sparsam einsetzen (teuer). Nutze es
> als e2e-Smoke-Test, und Slices (WebMvc/DataJpa) fuer fokussiertes Testen.
> \`contextLoads()\` mindestens einmal: es beweist, dass Autokonfiguration
> und Bean-Verdrahtung stimmen.

**Weiter, wenn:**
- [ ] Du kennst den Unterschied Slice-Test vs. Full-Context-Test
- [ ] Ein \`@SpringBootTest\` laeuft lokal gruen

**Quellen:** [Spring-Boot-Referenz: Testing](https://docs.spring.io/spring-boot/reference/testing/index.html)
`,

  405: `
## Was ist das?

**Testcontainers** startet echte Datenbanken (PostgreSQL) in Docker,
weggeworfen nach dem Testlauf. Mit \`@ServiceConnection\` verdrahtet Spring
Boot den Container automatisch als \`DataSource\`.

## Warum ist es wichtig?

Deine Tests laufen gegen die **gleiche Datenbank** wie Produktion — kein
SQL-Dialekt-Risiko mehr („funktioniert bei H2, nicht bei Postgres").

\`\`\`java
@Testcontainers
@DataJpaTest
class TopicRepositoryContainersTest {

  @Container @ServiceConnection
  static PostgreSQLContainer<?> postgres =
      new PostgreSQLContainer<>("postgres:17");

  @Autowired TopicRepository repository;

  @Test
  void persistsAndFinds() {
    repository.save(new Topic("Streams"));
    assertThat(repository.findByTitle("Streams")).isPresent();
  }
}
\`\`\`

\`\`\`groovy
// build.gradle — Testabhaengigkeiten
testImplementation 'org.springframework.boot:spring-boot-testcontainers'
\`\`\`

> **Best Practice:** Container als \`static\` halten (wird einmal pro Klasse
> gestartet), und \`@ServiceConnection\` statt manueller
> Properties-Ueberschreibung verwenden — das ist der Boot-4-idiomatische Weg.

**Weiter, wenn:**
- [ ] Ein \`@DataJpaTest\` laeuft gegen Testcontainers-PostgreSQL
- [ ] Docker laeuft lokal und die Container starten/saubern sich auf

**Quellen:** [Testcontainers for Java](https://java.testcontainers.org) ·
[Spring-Boot-Referenz: Docker Compose / Testcontainers](https://docs.spring.io/spring-boot/reference/features/dev-services.html)
`,

  406: `
## Was ist das?

Die **Testpyramide**: Viele schnelle Unit-Tests bilden die Basis, darueber
weniger Integrations-Tests, und an der Spitze wenige langsame End-to-End-
Tests (UI/Browser).

## Warum ist es wichtig?

Die Verteilung entscheidet ueber Geschwindigkeit und Zuverlaessigkeit der
Suite. Zu viele e2e-Tests machen die Pipeline langsam und flaky.

\`\`\`text
       /\\        ← wenige E2E (UI, WebTestClient auf laufende App)
      /  \\
     /____\\      ← mittel: Integration (@SpringBootTest, @WebMvcTest,
    /      \\        @DataJpaTest + Testcontainers)
   /________\\    ← viele: Unit (Service, Repository-Logik, Mocks)
\`\`\`

> **Best Practice:** Frage bei jedem neuen Test: „Was ist die kleinste
> Einheit, die das Verhalten beweist?" Wenn ein reiner Unit-Test ausreicht,
> brauchst du keinen \`@SpringBootTest\`. Verhalte dich so als wird die
> Pipeline minutenlang bezahlt — denn das tut sie.

**Weiter, wenn:**
- [ ] Du kannst zu jedem deiner Tests sagen, auf welcher Pyramidenebene er liegt
- [ ] Deine Suite enthält mindestens zwei Ebenen (Unit + Integration)

**Quellen:** [Martin Fowler: The Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html)
`,

  407: `
## Mini-Projekt: Testsuite fuer „LearnTrack REST-API"

Du statte die API aus Phase 3 mit einer kompletten Testsuite aus: vom
schnellen Unit-Test bis zum containergestuetzten Integrationstest.

## Auftrag

1. **Unit**: \`ProgressServiceTest\` mit Mockito — Repository gemockt, kein
   Spring-Kontext.
2. **Web**: \`TopicControllerTest\` mit \`@WebMvcTest\` + MockMvc:
   400 bei ungueltigem Payload, 404 bei fehlender ID, 201 bei korrekter
   Erstellung.
3. **Persistenz**: \`TopicRepositoryTest\` mit \`@DataJpaTest\` +
   Testcontainers-PostgreSQL — echtes SQL gegen Docker.
4. **Integration**: \`LearnTrackApplicationTests\` mit \`@SpringBootTest\` +
   \`contextLoads()\`.
5. Sicherstellen, dass \`./mvnw verify\` lokal und spaeter in CI alles baut
   und testet.

> **Best Practice:** Beachte die Pyramide: Mehr Unit- als Slice- als
> e2e-Tests. Der \`@SpringBootTest\` soll beweisen, dass alles zusammen
> verdrahtet ist — nicht Fachlogik pruefen. Halte die Tests schnell: Wenn
> \`verify\` > 2 Minuten dauert, ist etwas falsch aufgeteilt.

**Weiter, wenn:**
- [ ] Alle vier Testarten sind vorhanden und gruen
- [ ] \`./mvnw verify\` laeuft lokal ohne Docker-Fehler
- [ ] Beim bewussten Fehler-Einfuegen schlaegt mindestens ein Test an

**Quellen:** [Baeldung: Testing in Spring Boot](https://www.baeldung.com/spring-boot-testing)
`,
}
