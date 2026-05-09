# Projektkontext fuer neue Chats

Dieses Dokument fasst die wichtigsten Informationen fuer neue Codex-Sessions zusammen. Vor neuen Aenderungen zuerst dieses Dokument, `docs/requirements.md`, `docs/milestones/README.md` und `docs/approach.md` lesen.

## Projekt

**Name:** HELIO-ODDITY Console  
**Typ:** framework-freie Vanilla-JavaScript-Webapp  
**Ziel:** Simulation einer Instrument-Operations-Konsole fuer eine fiktive ESA/Vigil-nahe Sonnenmission.

Die App visualisiert Live-Dummy-Daten eines imaginaren Instruments:

**MAGPIE - Magnetic Photosphere Imager & Event Explorer**

MAGPIE beobachtet simuliert die Sonnenphotosphaere aus einer L5-aehnlichen Position und erkennt magnetische Muster, Sonnenflecken-Aktivitaet, Flare-Vorlaeufer und absichtlich leicht verrueckte, aber wissenschaftlich plausibel wirkende Anomalien wie **Magnetic Jellyfish Events**.

## Zielnutzer

* Instrument Operations Engineer
* Scientist / Solar Physicist
* Ground Segment Operator

Die UI soll wie eine reduzierte technische Missionskontrolle wirken: kompakt, dunkel, klar strukturiert, statusorientiert und nachvollziehbar.

## Harte technische Vorgaben

* Keine React-, Vue-, Angular-, Svelte- oder vergleichbaren Frontend-Frameworks.
* Kein jQuery, Bootstrap oder Tailwind.
* Kein Build-System erforderlich.
* Die App soll offline funktionieren.
* Erlaubt sind HTML, CSS, JavaScript, Browser APIs, SVG und Canvas.
* Dummy-Daten werden lokal im Browser erzeugt.

## Lokale Hilfswerkzeuge

* Fuer kleine, klar abgegrenzte Nebenaufgaben kann bei Bedarf `pi` mit dem lokalen LM-Studio-Modell `qwen/qwen3.5-9b` verwendet werden.
* Dieses lokale Modell ist nur ein Hilfswerkzeug fuer Aufgaben mit wenig Kontext, z. B. kurze Reviews, knappe Textvorschlaege oder kleine Plausibilitaetschecks.
* Ergebnisse von `pi` muessen durch Codex oder manuelle Pruefung validiert werden, bevor sie als Projektstand gelten.

Beispiel fuer einen kleinen Read-only-Check:

```bash
pi --provider lmstudio --model qwen/qwen3.5-9b --no-session --tools read,grep,find,ls -p "Pruefe kurz, ob index.html alle erwarteten Dashboard-Container enthaelt. Antworte knapp mit PASS/FAIL und maximal drei Findings."
```

## Zentrale Architekturentscheidung

Die Anwendung soll gut strukturiert bleiben. Der Datenfluss lautet:

```text
Simulation -> State -> Rules/Services -> UI Rendering
```

Wichtig:

* Simulation beruehrt das DOM nicht.
* UI rendert aus State und erzeugt keine fachlichen Simulationsdaten.
* Rules bewerten Daten und erzeugen Status, Alerts oder Validierungsergebnisse.
* Services verwalten Querschnittsfunktionen wie Logging, Alerts und Commands.
* Ein zentraler State ist die gemeinsame Wahrheit der Anwendung.

## Geplante Hauptmodule

* Mission Overview
* Live Telemetry Dashboard
* Solar Activity Monitor
* Simulated Image Viewer
* Command Preparation Panel
* Operations Log
* Active Alerts
* Anomaly Detection
* Simulation Controls

## Wichtige Funktionsanforderungen

* kontinuierlicher Live-Datenstrom
* Statusampeln fuer Telemetriewerte: `normal`, `warning`, `critical`
* kurze Verlaufshistorie fuer ausgewaehlte Parameter, etwa letzte 60 Werte
* simulierte Sonnenansicht
* Umschaltung zwischen Datenprodukten
* Kommandoerstellung mit Vorschau
* Kommandovalidierung vor Ausfuehrung
* zentrale Operations Logs
* zentrale Active Alerts
* Simulation pausieren, fortsetzen und zuruecksetzen

## Wichtige Datenmodelle

### Mission State

* mission elapsed time
* spacecraft position
* communication delay
* ground station status
* instrument mode
* current scenario
* simulation speed

### Telemetry Sample

* detector temperature
* optics bench temperature
* power consumption
* data rate
* onboard storage
* pointing error
* radiation counter
* instrument voltage
* CPU load
* compression ratio

### Science Sample

* sunspot number
* mean magnetic flux
* active region count
* flare probability
* CME risk
* jellyfish event score
* magnetic complexity
* solar wind estimate

### Command

* command id
* command type
* parameters
* creation time
* validation status
* execution status
* result message

### Log Entry

* timestamp
* severity
* subsystem
* message
* optional error code

## Command-Anforderungen

Kommandos duerfen nicht sofort ausgefuehrt werden. Sie brauchen:

* Auswahl
* Parameter
* Vorschau
* Validierung
* Sicherheitsbestaetigung bei kritischen Kommandos
* simulierten Statusverlauf
* Operations-Log-Eintraege

Wichtige Status:

* `DRAFT`
* `VALIDATED`
* `QUEUED`
* `UPLINKED`
* `ACKNOWLEDGED`
* `FAILED`

Beispiele:

* `SET_MODE_SCIENCE`
* `SET_MODE_CALIBRATION`
* `CAPTURE_MAGNETOGRAM`
* `ADJUST_EXPOSURE`
* `ENABLE_COMPRESSION`
* `DISABLE_COMPRESSION`
* `REQUEST_HEALTH_REPORT`
* `ENTER_SAFE_MODE`
* `RESET_DETECTOR_CHAIN`

## Startstrategie

Nicht mit allen Panels gleichzeitig starten. Zuerst einen kleinen vertikalen Schnitt bauen:

```text
App startet
-> Simulationstick laeuft
-> Mission State wird aktualisiert
-> Mission Overview rendert
-> Operations Log enthaelt "Simulation started"
-> Pause, Resume und Reset funktionieren
```

Danach schrittweise:

1. Telemetrie-Cards und Statusampeln
2. Logging und Active Alerts
3. Anomaly Detection
4. Solar Activity Monitor
5. Simulated Image Viewer
6. Command Preparation Panel
7. Integration und UI-Polish

## Erwartete Dateistruktur

```text
/
├── index.html
├── styles/
│   ├── base.css
│   ├── layout.css
│   ├── components.css
│   └── theme.css
├── src/
│   ├── main.js
│   ├── state/
│   │   └── store.js
│   ├── simulation/
│   │   ├── mission.js
│   │   ├── telemetry.js
│   │   └── science.js
│   ├── services/
│   │   ├── logger.js
│   │   ├── alerts.js
│   │   └── commands.js
│   ├── rules/
│   │   ├── telemetryRules.js
│   │   ├── scienceRules.js
│   │   └── commandRules.js
│   ├── ui/
│   │   ├── render.js
│   │   ├── missionOverview.js
│   │   ├── telemetryDashboard.js
│   │   ├── solarMonitor.js
│   │   ├── imageViewer.js
│   │   ├── commandPanel.js
│   │   ├── operationsLog.js
│   │   └── activeAlerts.js
│   └── utils/
│       ├── format.js
│       └── random.js
└── docs/
```

## Aktuelle Dokumentation

* `docs/requirements.md`: vollstaendiges Anforderungsdokument
* `docs/milestones/README.md`: Meilensteine und Akzeptanzkriterien
* `docs/approach.md`: konkrete Vorgehensweise und Architekturregeln
* `docs/context.md`: dieses Session-Kontextdokument

## Aktueller Implementierungsstand

* M0.2 ist umgesetzt und committed: `00111a1 Build dashboard panel layout`.
* M1.1 ist umgesetzt und committed: `b663d0e Implement central app state`.
* Die App hat eine direkte Arbeitskonsole mit dunklem Dashboard-Layout, globalem Statusbereich und Shell-Panels fuer Mission Overview, Simulation Controls, Telemetry, Solar Monitor, Image Viewer, Command Panel, Active Alerts und Operations Log.
* `src/state/store.js` enthaelt den zentralen State nach `docs/data-model.md`, inklusive initialer Mission-, Telemetry-, Science-, Simulation- und UI-Strukturen sowie History-Helpern.
* Aktuell gibt es noch keine komplexe Simulation, keine Charts, keine Canvas-Visualisierung, keine Anomaly Detection und keine Command-Validierung.

## Arbeitsregel fuer neue Chats

Bei neuen Implementierungsschritten zuerst den kleinsten sinnvollen vertikalen Schnitt umsetzen, dann verifizieren. Keine grossen unverbundenen UI-Bloecke bauen. Struktur, Datenfluss und Nachvollziehbarkeit sind wichtiger als schnelle optische Vollstaendigkeit.

Abgeschlossene Aenderungen sollen nach erfolgreicher Verifikation committed werden. Sinnvolle Meilenstein- oder Themen-Schnitte getrennt committen, z. B. Layout getrennt von State- oder Service-Logik. Vor jedem Commit `git status` und den relevanten Diff pruefen; keine fremden oder unzusammenhaengenden Aenderungen mitcommitten.
