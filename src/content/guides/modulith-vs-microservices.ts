/* ==========================================================================
   LearnTrack — Handbuch-Seite: Modulith vs. Microservices
   Entscheidungshilfe + Konzepte: Modulith-Setup, Resilience, Gateway,
   veraltete Netflix-Module.
   ========================================================================== */

import type { Guide } from '../types'

export const GUIDE_ARCHITEKTUR: Guide = {
  id: 'modulith-vs-microservices',
  title: 'Modulith vs. Microservices',
  intro: 'Wann lohnt sich Verteilung? Modulith-Setup, Resilience4j, Gateway und die aktuellen Netflix-Ersetzungen.',
  icon: 'icon-database',
  markdown: `
## Die ehrliche Grundregel

> „A well-structured monolith is the right answer for most applications,
> most of the time." — Dan Vega

Microservices sind ein **Werkzeug fuer spezifische Probleme** (unabhaengiges
Deployment, unabhaengige Skalierung, echte Team-Grenzen). Sie sind kein
Qualitaetsmerkmal an sich. Die meisten Projekte profitieren zuerst von
einem sauber strukturierten Monolithen.

---

## Spring Modulith 2.0: der strukturierte Zwischenschritt

Modulith verleiht einem Spring-Boot-Monolithen explizite Module mit
Laufzeit-Ueberwachung:

\`\`\`java
// com/learntrack/progress/package-info.java
@ApplicationModule
package com.learntrack.progress;

// com/learntrack/statistics/package-info.java
@ApplicationModule
package com.learntrack.statistics;
\`\`\`

\`\`\`java
class ArchitectureTest {
  @Test
  void moduleBoundaries(@Autowired ApplicationModules modules) {
    modules.verify();   // bricht, wenn Module unkontrolliert verflochten sind
  }
}
\`\`\`

> **Best Practice:** Nutze @NamedInterface, um explizit zu deklarieren,
> welche Beans ein Modul nach aussen oeffnet. Alles andere bleibt
> module-intern — so wird der spaetere Split zur reinen Umpack-Uebung.

---

## Von Modulith zu Microservices

Der Schritt faellt leicht, wenn der Modulith vorher seine Grenzen bewiesen
hat:

1. **Kandidat waehlen** (z. B. \`statistics\` — klare Fachgrenze).
2. **Eigenes Spring-Boot-Projekt** bauen, eigene DB, eigene Pipeline.
3. **Kommunikation**: \`@HttpExchange\`-Interface als deklarativer Client.
4. **Resilienz**: Resilience4j-Circuit-Breaker gegen Ausfaelle.
5. **Gateway**: Spring Cloud Gateway als einziger oeffentlicher Einstieg.
6. **Observability**: gleiche Metriken/Logs/Traces in beiden Services.

### Kommunikation: HTTP Service Client

\`\`\`java
public interface StatisticsClient {
  @HttpExchange("/api/statistics/summary")
  StatisticsSummary summary();
}
\`\`\`

### Resilienz: Circuit Breaker (Resilience4j)

\`\`\`java
@CircuitBreaker(name = "statistics", fallbackMethod = "fallback")
@Retry(name = "statistics")
public StatisticsSummary fetchSummary() {
  return statisticsClient.summary();
}
\`\`\`

\`statistics\` oeffnet nach genug Fehlern → Aufrufe werden **sofort** mit
dem Fallback beantwortet, statt 30 s zu haengen.

### Veraltete Module — ersetzen!

| Veraltet/EOL | Moderner Ersatz | Warum |
| --- | --- | --- |
| Ribbon (Client-Load-Balancing) | Spring Cloud LoadBalancer | Ribbon wird nicht gepflegt |
| Hystrix (Circuit Breaker) | Resilience4j | Hystrix ist eingestellt |
| Zuul (API Gateway) | Spring Cloud Gateway | Zuul ist nicht reaktiv |
| Spring Cloud Sleuth (Tracing) | Micrometer Tracing + OpenTelemetry | Sleuth ist eingestellt |
| Eureka (Discovery) | Eureka (noch ok) — lokal reicht DNS/Compose | Eureka das einzige verbliebene Netflix-Modul |

> **Best Practice:** Wenn du ein Tutorial siehst, das \`@EnableZuulProxy\`,
> \`@EnableHystrix\` oder \`@LoadBalanced RestTemplate\` verwendet, ist es
> entweder sehr alt oder du solltest die Konzepte auf die modernen Module
> uebersetzen.

---

## Entscheidungs-Checkliste

| Frage | Ja → Richtung |
| --- | --- |
| Zwei unabhaengige Teams, die getrennt deployen muessen? | Microservices |
| Service muss anders skalieren als der Rest? | Microservices |
| „Wir haben viele Domänen, aber wenig Last und ein kleines Team"? | Modulith |
| Team beherrscht noch nicht CI, Observability und Resilienz? | Modulith |

---

## Uebung

- [ ] \`ApplicationModules.verify()\` gegen deinen Monolithen laufen lassen
- [ ] Einen echten Service-Split durchfuehren (Statistics extrahieren)
- [ ] Den Circuit Breaker absichtlich ausloesen und den Fallback pruefen

**Quellen:** [Spring Modulith Reference](https://docs.spring.io/spring-modulith/reference/) ·
[Resilience4j](https://resilience4j.readme.io) ·
[Spring Cloud Gateway](https://spring.io/projects/spring-cloud-gateway)
`,
}
