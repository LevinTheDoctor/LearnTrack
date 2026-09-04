/* ==========================================================================
   LearnTrack — Lektionen Phase 2: Spring Core & Boot Basics
   IDs 201..207.
   ========================================================================== */

import type { TopicLessonMap } from '../types'

export const PHASE2_LESSONS: TopicLessonMap = {
  201: `
## Was ist das?

**Inversion of Control (IoC):** Nicht dein Code erzeugt Abhaengigkeiten
(\`new\`), sondern ein Container erzeugt und verdrahtet sie. **Dependency
Injection (DI)** ist der Mechanismus, wie Objekte ihre Abhaengigkeiten
zugespielt bekommen.

## Warum ist es wichtig?

DI ist das Kernprinzip hinter Spring: Dein Service sagt, was er braucht —
der Container liefert es. Das macht Komponenten lose gekoppelt und testbar.

\`\`\`java
@Service
public class ProgressService {
  private final PhaseRepository repository;   // final = zwingend

  // Constructor Injection (empfohlen — testbar, unveraenderlich)
  public ProgressService(PhaseRepository repository) {
    this.repository = repository;
  }
}
\`\`\`

> **Best Practice:** Nutze ausschliesslich **Constructor Injection** — keine
> \`@Autowired\`-Felder. Dadurch sind Abhaengigkeiten sichtbar, \`final\`
> moeglich und Tests trivial (einfach Mock uebergeben).

**Weiter, wenn:**
- [ ] Du erklaerst den Unterschied zwischen IoC und DI
- [ ] Deine Services nutzen Konstruktor-Injektion statt Feld-Injection

**Quellen:** [Baeldung: Spring Dependency Injection](https://www.baeldung.com/spring-dependency-injection)
`,

  202: `
## Was ist das?

Eine **Bean** ist ein vom Container verwaltetes Objekt. Mit stereotypen
Annotationen (\`@Component\`, \`@Service\`, \`@Repository\`) oder explizit per
\`@Bean\` in einer \`@Configuration\` deklarierst du Beans.

## Warum ist es wichtig?

Alle Bausteine deiner App — Services, Repositories, Controller — sind Beans,
die Spring scannt, instanziiert und verdrahtet.

\`\`\`java
@Service
public class ProgressService { /* fachliche Logik */ }

@Repository
public class JpaPhaseRepository { /* Datenbankzugriff */ }

@Configuration
public class AppConfig {
  @Bean
  Clock clock() { return Clock.systemDefaultZone(); }   // Infrastruktur-Bean
}
\`\`\`

> **Best Practice:** Verwende die **spezifische** Stereotype-Annotation
> (\`@Service\` fuer Logik, \`@Repository\` fuer Persistenz, \`@Controller\
> fuer Web), nicht generisches \`@Component\` — das dokumentiert die Absicht
> und schaltet spezifische Spring-Features frei (z. B. Exception-Translation
> bei @Repository).

**Weiter, wenn:**
- [ ] Du kannst mindestens drei Stereotype-Annotationen nennen und einsortieren
- [ ] Du weisst, wann man \`@Bean\` statt \`@Component\` nimmt

**Quellen:** [Spring Acadrmy: Framework Essentials (kostenlos)](https://spring.academy/courses)
`,

  203: `
## Was ist das?

\`@SpringBootApplication\` auf deiner Main-Klasse ist eine **Kombinations-
Annotation** aus \`@Configuration\`, \`@EnableAutoConfiguration\` und
\`@ComponentScan\`.

## Warum ist es wichtig?

Es ist der einzige Einsprungpunkt, den du fuer eine Boot-App brauchst — eine
Zeile Annotation statt Seiten voller XML.

\`\`\`java
@SpringBootApplication
public class LearnTrackApplication {
  public static void main(String[] args) {
    SpringApplication.run(LearnTrackApplication.class, args);
  }
}
\`\`\`

Aufschlusselung:
- \`@Configuration\`: Klasse darf \`@Bean\`-Methoden enthalten.
- \`@EnableAutoConfiguration\`: Boot konfiguriert anhand der Classpath-Deps.
- \`@ComponentScan\`: scannt das Package (und Unterpackages) nach Beans.

> **Best Practice:** Nur **eine** @SpringBootApplication-Klasse im Root-
> Package; alles andere strukturierst du ueber Unterpackages. So greift der
> Component Scan automatisch, ohne dass du Pfade konfigurieren musst.

**Weiter, wenn:**
- [ ] Du benennst die drei Teil-Annotationen und ihre Funktion

**Quellen:** [Spring-Boot-Referenz: Using SpringApplication](https://docs.spring.io/spring-boot/using-spring-boot.html)
`,

  204: `
## Was ist das?

**Autokonfiguration:** Spring Boot untersucht bei jedem Start deinen
Classpath. Findet es dort z. B. \`spring-webmvc\` und \`tomcat\`, konfiguriert
es automatisch einen Web-Container; findet es \`spring-data-jpa\` + eine
Datenbank, richtet es DataSource und EntityManager ein.

## Warum ist es wichtig?

Die „Magie" von Spring Boot ist eben keine: Es ist eine grosse Liste von
Bedingungen (\`@Conditional*\`), die du lesen und notfalls ueberschreiben
kannst.

\`\`\`java
// Debug: sieh, welche Autokonfigurationen greifen
// application.properties:
debug=true
// oder
logging.level.root=DEBUG
\`\`\`

> **Best Practice:** Vertraue nicht blind auf Autokonfiguration — aber kaempfe
> auch nicht dagegen. Wenn eine automatische Konfiguration stoehrt,
> ueberschreibe sie explizit mit einer eigenen \`@Configuration\`-Klasse
> statt \`@EnableAutoConfiguration\` komplett abzuschalten.

**Weiter, wenn:**
- [ ] Du kannst ein Beispiel fuer \`@Conditional\`-gesteuerte Konfiguration nennen
- [ ] Du weisst, wie du dir die aktiven Autokonfigurationen anzeigen laesst

**Quellen:** [Spring-Boot-Referenz: Auto-configuration](https://docs.spring.io/spring-boot/using-spring-boot.html#using.auto-configuration)
`,

  205: `
## Was ist das?

Konfiguration liegt ausserhalb des Codes: \`application.properties\` oder
\`application.yml\` (YAML hierarchisch, daher besser lesbar). Werte bindest du
per \`@Value("\${...}")\` oder typsicher via \`@ConfigurationProperties\`.

## Warum ist es wichtig?

Fest einprogrammierte Werte sind 12-Factor-Verstoss und machen Deployments
schwierig. Konfiguration gehoert in die Umgebung.

\`\`\`yaml
# application.yml
server:
  port: 8080
learntrack:
  export-path: /tmp/export
\`\`\`

\`\`\`java
@ConfigurationProperties(prefix = "learntrack")
public record LearnTrackProperties(String exportPath) {}
\`\`\`

> **Best Practice:** Fuer eigene Settings immer \`@ConfigurationProperties\`
> mit einer Record-/POJO-Klasse statt einzelner \`@Value\`-Annotationen —
> typsicher, validierbar und zentral dokumentiert.

**Weiter, wenn:**
- [ ] Du hast eine eigene \`@ConfigurationProperties\`-Klasse gebaut
- [ ] Du kennst den Unterschied property/yml

**Quellen:** [Spring-Boot-Referenz: Externalized Configuration](https://docs.spring.io/spring-boot/features.html#features.external-config)
`,

  206: `
## Was ist das?

**Profile** erlauben mehrere Konfigurationssaetze fuer verschiedene
Umgebungen: \`application-dev.yml\` (lokal, H2) vs. \`application-prod.yml\`
(Produktion, PostgreSQL mit echten Zugangsdaten).

## Warum ist es wichtig?

Ohne Profile faengst du an, lokale Test-Config „vor dem Commit kurz
auszutauschen" — das ist fehleranfaellig und unsicher.

\`\`\`yaml
# application.yml
spring:
  profiles:
    active: dev

# application-prod.yml
spring:
  datasource:
    url: jdbc:postgresql://db.internal:5432/learntrack
\`\`\`

Aktivieren per Env-Variable: \`SPRING_PROFILES_ACTIVE=prod\`.

> **Best Practice:** In \`application.yml\` das lokale Dev-Profil als Default
> aktivieren — dann funktioniert \`./mvnw spring-boot:run\` sofort. Sensible
> prod-Werte NIE in der Repo-Datei, sondern per Umgebungsvariable oder
> Secret-Store einblenden.

**Weiter, wenn:**
- [ ] Du hast ein dev- und ein prod-Profil angelegt
- [ ] Du kannst das aktive Profil per Environment-Variable wechseln

**Quellen:** [Spring-Boot-Referenz: Profiles](https://docs.spring.io/spring-boot/features.html#features.profiles)
`,

  207: `
## Mini-Projekt: „LearnTrack Core"

Du ueberfuehrst die CLI-Logik aus Phase 1 in Spring Beans — damit wird die
zentrale Idee von DI sichtbar: Die Fachlogik kennt Spring nicht, nur der
Container verdrahtet sie.

## Auftrag

1. Neues Boot-Projekt (nur „Spring Context" reicht, kein Web noetig).
2. \`@Service public class ProgressService\`, der von einer Interface-
   Abhaengigkeit \`PhaseRepository\` abhaengt.
3. Eine \`InMemoryPhaseRepository\`-Implementierung, die ein paar Topics
   beim Start in eine Map legt.
4. Ein \`@Configuration\`-Bean \`AppRunner\` (implements
   \`CommandLineRunner\`), das beim Start den aktuellen Fortschritt ausgibt:
   „Fortschritt: 3 / 7 Themen in Phase 1".
5. Bonus: Wechsle per Profil zwischen \`inmemory\` und (dummy) \`file\`-
   Repository.

> **Best Practice:** Halte ProgressService komplett frei von Spring-Imports
> in der Fachlogik. Spring wird nur am Rand (Annotationen auf der Klasse)
> sichtbar — so bleibt dein Kern testbar, und du verstehst DI wirklich.

**Weiter, wenn:**
- [ ] \`./mvnw spring-boot:run\` gibt den Fortschritt aus
- [ ] Der Service bekommt das Repository per Konstruktor injiziert
- [ ] Profil-gesteuerte Implementierung wechselt fehlerfrei

**Quellen:** [Spring Academy: Framework Essentials](https://spring.academy/courses)
`,
}
