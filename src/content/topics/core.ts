/* ==========================================================================
   LearnTrack — Lektionen Phase 2: Spring Core
   Node-IDs 301..306 (siehe src/data/roadmap.ts).
   ========================================================================== */

import type { TopicLessonMap } from '../types'

export const CORE_LESSONS: TopicLessonMap = {
  301: `
## Was ist das?

**Inversion of Control (IoC):** Nicht dein Code erzeugt Abhängigkeiten
(\`new\`), sondern ein Container erzeugt und verdrahtet sie. **Dependency
Injection (DI)** ist der Mechanismus, wie Objekte ihre Abhängigkeiten
zugespielt bekommen.

## Warum ist es wichtig?

DI ist das Kernprinzip hinter Spring: Dein Service sagt, was er braucht —
der Container liefert es. Das macht Komponenten lose gekoppelt und testbar.

\`\`\`java
@Service
public class ProgressService {
  private final PhaseRepository repository;   // final = zwingend

  // Constructor Injection (empfohlen — testbar, unveränderlich)
  public ProgressService(PhaseRepository repository) {
    this.repository = repository;
  }
}
\`\`\`

> **Best Practice:** Nutze ausschließlich **Constructor Injection** — keine
> \`@Autowired\`-Felder. Dadurch sind Abhängigkeiten sichtbar, \`final\`
> möglich und Tests trivial (einfach Mock übergeben).

**Weiter, wenn:**
- [ ] Du erklärst den Unterschied zwischen IoC und DI
- [ ] Deine Services nutzen Konstruktor-Injektion statt Feld-Injection
- [ ] Ein Unit-Test injiziert die Abhängigkeit von Hand

**Quellen:** [Spring-Framework-Referenz: DI](https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html) ·
[Baeldung: Spring DI](https://www.baeldung.com/spring-dependency-injection)
`,

  302: `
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
> (\`@Service\` für Logik, \`@Repository\` für Persistenz, \`@Controller\`
> für Web), nicht generisches \`@Component\` — das dokumentiert die Absicht
> und schaltet spezifische Spring-Features frei (z. B. Exception-Translation
> bei \`@Repository\`).

**Weiter, wenn:**
- [ ] Mindestens drei Stereotype benannt und einsortiert
- [ ] Du weißt, wann man \`@Bean\` statt \`@Component\` nimmt

**Quellen:** [Spring-Framework-Referenz: @Bean](https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-class.html) ·
[Spring Academy: Framework Essentials](https://spring.academy/courses)
`,

  303: `
## Was ist das?

Der **Scope** bestimmt, wie viele Instanzen Spring je Bean erzeugt. Der
Default ist **singleton**: genau eine Instanz pro Container. Weitere:
**prototype** (neue Instanz je Anforderung), \`request\`/\`session\`
(web-spezifisch), \`application\`.

## Warum ist es wichtig?

Singletons sind schnell, aber: veränderlicher Zustand in einem Singleton ist
eine Zeitbombe, sobald zwei Requests gleichzeitig reinkommen. Deshalb sind
Spring-Services im Normalfall **stateless**.

\`\`\`java
@Service
public class ProgressService {
  // VERBOTEN: veränderlicher Instanz-Zustand in einem Singleton
  // private Topic lastTopic;

  // OK: unveränderliche, injizierte Abhängigkeiten
  private final PhaseRepository repository;
}

@Component
@Scope("prototype")
public class ReportBuilder { /* neue Instanz je Anforderung */ }
\`\`\`

> **Best Practice:** Halte Services stateless — alle Daten kommen als
> Methodenparameter herein, alle Abhängigkeiten sind \`final\`. Wenn du
> einen Field-Cache in einem Service spürst, ist das ein Design-Geruch.
> Ein Singleton-Bean, das einen Prototype injiziert, bekommt trotzdem nur
> eine Instanz — für den echten Prototype-Charakter braucht man
> \`ObjectFactory\`/\`@Lookup\`.

**Weiter, wenn:**
- [ ] Singleton-Charakter per hashCode()-Vergleich zweier Injections bewiesen
- [ ] Prototype einmal bewusst genutzt
- [ ] Du kannst erklären, warum Services stateless sein sollten

**Quellen:** [Spring-Framework-Referenz: Bean Scopes](https://docs.spring.io/spring-framework/reference/core/beans/factory-scopes.html)
`,

  304: `
## Was ist das?

**Profile** erlauben mehrere Konfigurationssätze für verschiedene
Umgebungen: \`application-dev.yml\` (lokal, H2) vs. \`application-prod.yml\`
(Produktion, PostgreSQL mit echten Zugangsdaten).

## Warum ist es wichtig?

Ohne Profile fängst du an, lokale Test-Config „vor dem Commit kurz
auszutauschen" — das ist fehleranfällig und unsicher.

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

Auch **Beans** lassen sich per Profil schalten:

\`\`\`java
@Bean
@Profile("dev")
PhaseRepository inMemoryRepo() { return new InMemoryPhaseRepository(); }

@Bean
@Profile("!dev")
PhaseRepository jpaRepo(DataSource ds) { return new JpaPhaseRepository(ds); }
\`\`\`

> **Best Practice:** In \`application.yml\` das lokale Dev-Profil als Default
> aktivieren — dann funktioniert \`./mvnw spring-boot:run\` sofort. Sensible
> prod-Werte **nie** in der Repo-Datei, sondern per Umgebungsvariable oder
> Secret-Store einblenden.

**Weiter, wenn:**
- [ ] dev- und prod-Profil angelegt
- [ ] Profil per Environment-Variable gewechselt
- [ ] Eine Bean per @Profile zwischen zwei Implementierungen geschaltet

**Quellen:** [Spring-Boot-Referenz: Profiles](https://docs.spring.io/spring-boot/reference/features/profiles.html)
`,

  305: `
## Was ist das?

**AOP (Aspect-Oriented Programming)** legt Querschnittslogik — Logging,
Laufzeitmessung, Security — „von außen" um Methoden, ohne die Methoden
selbst anzufassen. Kernbegriffe: **Aspect** (die Klasse mit der Logik),
**JoinPoint** (punktueller Ausführungsort), **Pointcut** (Auswahl der
JoinPoints), **Advice** (\`@Before\`, \`@After\`, \`@Around\` — die Aktion).

## Warum ist es wichtig?

Transaktionsverhalten (\`@Transactional\`), Security (\`@PreAuthorize\`) und
Caching (\`@Cacheable\`) sind AOP-Aspekte, die Spring intern nutzt. Wer den
Mechanismus versteht, versteht auch, warum diese Annotationen auf
Selbstaufrufe **nicht** wirken.

\`\`\`java
@Aspect
@Component
public class TimingAspect {

  @Around("execution(* com.learntrack..*Service.*(..))")
  public Object time(ProceedingJoinPoint pjp) throws Throwable {
    long start = System.nanoTime();
    try {
      return pjp.proceed();
    } finally {
      long ms = (System.nanoTime() - start) / 1_000_000;
      System.out.println(pjp.getSignature().toShortString() + " took " + ms + " ms");
    }
  }
}
\`\`\`

> **Best Practice:** Spring-AOP funktioniert über **Proxies**: Ein
> Proxy-Objekt umschließt die Bean und fängt Methodenaufrufe ab. Rufe eine
> annotierte Methode **von derselben Klasse aus** auf (\`this.method()\`),
> geht der Weg am Proxy vorbei — die Logik greift nicht. Aspekte sparsam
> einsetzen: Sie sind mächtig, aber unsichtbar für den Leser.

**Weiter, wenn:**
- [ ] Aspect, JoinPoint, Pointcut, Advice zugeordnet
- [ ] Ein Timing-/Logging-Aspect mit @Around gebaut
- [ ] Du kannst erklären, warum Selbstaufrufe nicht durch den Proxy gehen

**Quellen:** [Spring-Framework-Referenz: AOP](https://docs.spring.io/spring-framework/reference/core/aop.html)
`,

  306: `
## Mini-Projekt: „LearnTrack Core"

Du überführst die CLI-Logik aus Phase 0 in Spring Beans — damit wird die
zentrale Idee von DI sichtbar: Die Fachlogik kennt Spring nicht, nur der
Container verdrahtet sie.

## Auftrag

1. Neues Boot-Projekt (nur „Spring Context" reicht, kein Web nötig).
2. \`@Service public class ProgressService\`, der von einer Interface-
   Abhängigkeit \`PhaseRepository\` abhängt.
3. Eine \`InMemoryPhaseRepository\`-Implementierung, die ein paar Topics
   beim Start in eine Map legt.
4. Ein \`AppRunner\` (implements \`CommandLineRunner\`), das beim Start den
   aktuellen Fortschritt ausgibt: „Fortschritt: 3 / 7 Themen in Phase 1".
5. Bonus: Wechsle per Profil zwischen \`inmemory\` und \`file\`-Repository.

> **Best Practice:** Halte ProgressService komplett frei von Spring-Imports
> in der Fachlogik. Spring wird nur am Rand (Annotation auf der Klasse)
> sichtbar — so bleibt dein Kern testbar, und du verstehst DI wirklich.

**Weiter, wenn:**
- [ ] \`./mvnw spring-boot:run\` gibt den Fortschritt aus
- [ ] Der Service bekommt das Repository per Konstruktor injiziert
- [ ] Profil-gesteuerte Implementierung wechselt fehlerfrei
- [ ] Ein Unit-Test ohne Spring-Kontext deckt die Service-Logik ab

**Quellen:** [Spring Academy: Framework Essentials](https://spring.academy/courses)
`,
}