/* ==========================================================================
   LearnTrack — Lektionen Phase 3: Spring Boot
   Node-IDs 401..405 (siehe src/data/roadmap.ts).
   ========================================================================== */

import type { TopicLessonMap } from '../types'

export const BOOT_LESSONS: TopicLessonMap = {
  401: `
## Was ist das?

\`@SpringBootApplication\` auf deiner Main-Klasse ist eine **Kombinations-
Annotation** aus \`@Configuration\`, \`@EnableAutoConfiguration\` und
\`@ComponentScan\`.

## Warum ist es wichtig?

Es ist der einzige Einsprungpunkt, den du für eine Boot-App brauchst — eine
Zeile Annotation statt Seiten voller XML.

\`\`\`java
@SpringBootApplication
public class LearnTrackApplication {
  public static void main(String[] args) {
    SpringApplication.run(LearnTrackApplication.class, args);
  }
}
\`\`\`

Aufschlüsselung:
- \`@Configuration\`: Klasse darf \`@Bean\`-Methoden enthalten.
- \`@EnableAutoConfiguration\`: Boot konfiguriert anhand der Classpath-Deps.
- \`@ComponentScan\`: scannt das Package (und Unterpackages) nach Beans.

> **Best Practice:** Nur **eine** @SpringBootApplication-Klasse im Root-
> Package; alles andere strukturierst du über Unterpackages. So greift der
> Component Scan automatisch, ohne dass du Pfade konfigurieren musst.

**Weiter, wenn:**
- [ ] Du benennst die drei Teil-Annotationen und ihre Funktion
- [ ] Du weißt, warum die Main-Klasse im Root-Package liegen sollte

**Quellen:** [Spring-Boot-Referenz: Using SpringApplication](https://docs.spring.io/spring-boot/reference/using-spring-boot.html)
`,

  402: `
## Was ist das?

**Autokonfiguration:** Spring Boot untersucht bei jedem Start deinen
Classpath. Findet es dort z. B. \`spring-webmvc\` und \`tomcat\`, konfiguriert
es automatisch einen Web-Container; findet es \`spring-data-jpa\` + eine
Datenbank, richtet es DataSource und EntityManager ein.

## Warum ist es wichtig?

Die „Magie" von Spring Boot ist eben keine: Es ist eine große Liste von
Bedingungen (\`@ConditionalOnClass\`, \`@ConditionalOnMissingBean\`), die du
lesen und notfalls überschreiben kannst.

\`\`\`yaml
# application.yml — Conditions-Report beim Start ausgeben
debug: true
\`\`\`

\`\`\`java
// Eigene Bean ersetzt die Autokonfiguration (ConditionalOnMissingBean
// tritt dann zurück):
@Bean
RestClient customRestClient(RestClient.Builder builder) {
  return builder.baseUrl("https://api.example.com").build();
}
\`\`\`

> **Best Practice:** Vertraue nicht blind auf Autokonfiguration — aber
> kämpfe auch nicht dagegen. Wenn eine automatische Konfiguration stört,
> überschreibe sie **explizit** mit einer eigenen \`@Configuration\`-Klasse
> statt \`@EnableAutoConfiguration\` komplett abzuschalten. Der
> ConditionEvaluationReport im Startlog zeigt dir exakt, was gegriffen hat
> und was nicht (und warum).

**Weiter, wenn:**
- [ ] ConditionEvaluationReport gelesen und interpretiert
- [ ] Ein @Conditional-Beispiel benannt
- [ ] Eine Autokonfiguration bewusst überschrieben

**Quellen:** [Spring-Boot-Referenz: Auto-configuration](https://docs.spring.io/spring-boot/reference/using-auto-configuration.html)
`,

  403: `
## Was ist das?

**Starter** sind gebündelte Abhängigkeits-Pakete:
\`spring-boot-starter-web\` bringt Web MVC + Tomcat + JSON mit,
\`spring-boot-starter-data-jpa\` Hibernate + DataSource-Infrastruktur,
\`spring-boot-starter-validation\` Bean Validation, \`spring-boot-starter-test\`
JUnit + Mockito + AssertJ. Die Versionen liefert der
\`spring-boot-starter-parent\` (bzw. die BOM) — du gibst **keine** Versionen
an.

## Warum ist es wichtig?

Starter sind der Grund, warum eine Boot-pom.xml klein bleibt. Sie ziehen
nur kompatible Versionen nach — das löst das „Dependency-Hell"-Problem
größtenteils automatisch.

\`\`\`xml
<parent>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-parent</artifactId>
  <version>4.1.0</version>
</parent>

<dependencies>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
    <!-- keine <version> — die BOM kennt sie -->
  </dependency>
</dependencies>
\`\`\`

> **Best Practice:** Wähle Starter sparsam und additiv: Starte mit \`web\`,
> füge \`validation\`, \`data-jpa\`, \`actuator\`, \`test\` hinzu, wenn der
> Bedarf da ist. Versionen nur dann selbst setzen, wenn eine Abhängigkeit
> NICHT von Boot verwaltet wird. Prüfe neue Transitive mit
> \`mvn dependency:tree\`.

**Weiter, wenn:**
- [ ] Web-/Data-Jpa-/Validation-/Test-Starter benannt und zugeordnet
- [ ] Du kannst erklären, warum die pom.xml keine Versionen enthält

**Quellen:** [Spring-Boot-Referenz: Build Systems](https://docs.spring.io/spring-boot/reference/using/build-systems.html)
`,

  404: `
## Was ist das?

Konfiguration liegt außerhalb des Codes: \`application.properties\` oder
\`application.yml\` (YAML hierarchisch, daher besser lesbar). Einzelwerte
holst du per \`@Value("\${...}")\`; ganze Konfigurationsgruppen bindest du
typsicher via \`@ConfigurationProperties\` (seit Boot 3 als Record möglich).

## Warum ist es wichtig?

Fest einprogrammierte Werte sind 12-Factor-Verstoß und machen Deployments
schwierig. Konfiguration gehört in die Umgebung — und typsicher binding
schlägt String-Zusammenbau in jedem Fall.

\`\`\`yaml
# application.yml
server:
  port: 8080
learntrack:
  greeting:
    name: Du
    uppercase: false
\`\`\`

\`\`\`java
@ConfigurationProperties(prefix = "learntrack.greeting")
@Validated
public record GreetingProperties(
    @NotBlank String name,
    boolean uppercase) {}
\`\`\`

Aktivierung: \`@EnableConfigurationProperties(GreetingProperties.class)\`
oder \`@ConfigurationPropertiesScan\` auf der App-Klasse.

> **Best Practice:** Für eigene Settings immer \`@ConfigurationProperties\`
> mit einer Record-Klasse statt einzelner \`@Value\`-Annotationen —
> typsicher, validierbar, zentral dokumentiert und in der IDE
> auto-vervollständigt (mit dem \`spring-boot-configuration-processor\`).

**Weiter, wenn:**
- [ ] Eigene @ConfigurationProperties-Record-Klasse gebaut
- [ ] Du kennst den Unterschied properties/yml
- [ ] Validierung (@Validated) an den Properties aktiviert

**Quellen:** [Spring-Boot-Referenz: Externalized Configuration](https://docs.spring.io/spring-boot/reference/features/external-config.html)
`,

  405: `
## Was ist das?

**Actuator** blendet Betriebs-Endpunkte ein (\`/actuator/health\`, \`/info\`,
\`/metrics\`). **DevTools** beschleunigt den Entwicklungsloop: Nach
Code-Änderungen startet die App automatisch neu („Restart"), und
LiveReload/Cache-Optimierungen entfallen im Dev-Kontext.

## Warum ist es wichtig?

Actuator ist das Fenster in die laufende App — Voraussetzung für alles
Folgende (Metriken, Health-Probes, Prometheus). DevTools spart dir
hunderte manuelle Neustarts pro Woche.

\`\`\`xml
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>
<!-- DevTools: developmentOnly / optional — nie ins Release -->
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-devtools</artifactId>
  <optional>true</optional>
</dependency>
\`\`\`

\`\`\`yaml
management:
  endpoints:
    web:
      exposure:
        include: health, info, metrics   # bewusst begrenzt!
\`\`\`

> **Best Practice:** Actuator exponiert nur, was du einträgst — fange mit
> \`health, info, metrics\` an und erweitere gezielt. DevTools
> \`optional=true\` setzen (wird beim Repackaging automatisch entfernt —
> es ist ein Entwickler-Werkzeug, kein Produktions-Bestandteil).

**Weiter, wenn:**
- [ ] \`/actuator/health\` erreichbar, \`/actuator/env\` ist NICHT exponiert
- [ ] DevTools-Restart nach Code-Änderung beobachtet
- [ ] Du weißt, warum DevTools in packaged JARs deaktiviert ist

**Quellen:** [Spring-Boot-Referenz: Actuator](https://docs.spring.io/spring-boot/reference/actuator/index.html) ·
[Spring-Boot-Referenz: DevTools](https://docs.spring.io/spring-boot/reference/using/devtools.html)
`,
}