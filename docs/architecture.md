# Architektur

Dieses Dokument definiert die technische Zielstruktur der HELIO-ODDITY Console. Ziel ist eine wartbare Vanilla-JavaScript-Anwendung ohne Framework, ohne Build-System und ohne unkontrollierte globale DOM-Skripte.

## Leitprinzip

Der zentrale Datenfluss lautet:

```text
Simulation -> State -> Rules/Services -> UI Rendering
```

Die einzelnen Schichten haben klare Verantwortlichkeiten. Keine Schicht soll Aufgaben einer anderen Schicht uebernehmen.

## Schichten

### Simulation

Pfad:

```text
src/simulation/
```

Verantwortung:

* neue Dummy-Daten erzeugen
* Missionszeit fortschreiben
* technische Telemetrie simulieren
* wissenschaftliche Sonnenaktivitaet simulieren
* kontrollierte Ausreisser erzeugen, die Regeln spaeter erkennen koennen

Simulation darf:

* vorhandenen State lesen
* neue Samples zurueckgeben
* einfache Simulationsparameter nutzen

Simulation darf nicht:

* direkt DOM-Elemente lesen oder schreiben
* Logs direkt rendern
* Alerts direkt rendern
* UI-spezifische Klassen oder Texte erzeugen

### State

Pfad:

```text
src/state/
```

Verantwortung:

* zentralen App-State halten
* initialen State erzeugen
* Reset-State erzeugen
* kontrollierte State-Updates bereitstellen
* Historien wie Telemetrieverlaeufe begrenzen

State darf:

* Datenstrukturen definieren
* Werte ersetzen oder fortschreiben
* einfache Helper fuer Updates anbieten

State darf nicht:

* fachliche Regeln bewerten
* DOM rendern
* zufaellige Simulationsdaten erzeugen

### Rules

Pfad:

```text
src/rules/
```

Verantwortung:

* Telemetrie bewerten
* wissenschaftliche Anomalien erkennen
* Kommandos validieren
* Statuswerte wie `normal`, `warning`, `critical` ableiten

Rules duerfen:

* State und neue Samples auswerten
* strukturierte Ergebnisse zurueckgeben
* erkannte Probleme als Alert-Kandidaten beschreiben

Rules duerfen nicht:

* direkt loggen, ausser ein expliziter Service wird bewusst uebergeben
* DOM rendern
* State unkontrolliert mutieren

### Services

Pfad:

```text
src/services/
```

Verantwortung:

* Querschnittsfunktionen kapseln
* Logs verwalten
* Alerts verwalten
* Command-Lifecycle simulieren
* Statusuebergaenge nachvollziehbar machen

Wichtige Services:

* `logger.js`
* `alerts.js`
* `commands.js`

Services duerfen:

* State kontrolliert veraendern
* Ergebnisse aus Rules verarbeiten
* Logeintraege und Alerts erzeugen

Services duerfen nicht:

* UI-HTML bauen
* Simulationsdaten selbst erfinden, ausser es gehoert eindeutig zum Service, z. B. Command-Statusverlauf

### UI

Pfad:

```text
src/ui/
```

Verantwortung:

* DOM aus State rendern
* UI-Events binden
* Buttons, Formulare, Panels und Visualisierungen aktualisieren
* Nutzeraktionen an Services oder zentrale Controller weitergeben

UI darf:

* State lesen
* Events registrieren
* Services ausloesen
* Canvas oder SVG zeichnen

UI darf nicht:

* fachliche Simulationsdaten erzeugen
* Anomalie-Regeln enthalten
* Command-Validierung selbst entscheiden
* globale App-Logik verstecken

### Utils

Pfad:

```text
src/utils/
```

Verantwortung:

* kleine wiederverwendbare Hilfsfunktionen
* Formatierung
* Zufallswerte
* Clamping und Interpolation
* Zeit- und Zahlenformatierung

Utils muessen fachlich klein bleiben. Sobald Logik Missionswissen enthaelt, gehoert sie eher in `simulation/`, `rules/` oder `services/`.

## Empfohlene Dateistruktur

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

## Start-Controller

`src/main.js` ist der Einstiegspunkt. Er soll:

* initialen State erzeugen
* UI-Events binden
* Simulation starten
* pro Tick Simulation, Rules, Services und Rendering koordinieren
* Reset, Pause und Resume steuern

`main.js` darf koordinieren, soll aber nicht zu einem Sammelplatz fuer alle Details werden.

## Tick-Ablauf

Ein Tick sollte ungefaehr so ablaufen:

```text
1. Wenn Simulation pausiert ist: abbrechen
2. Mission State fortschreiben
3. Telemetry Sample erzeugen
4. Science Sample erzeugen
5. Historien aktualisieren
6. Rules auswerten
7. Alerts aktualisieren
8. relevante Logeintraege erzeugen
9. UI rendern
```

## Rendering-Regel

UI-Module sollen kleine Render-Funktionen exportieren:

```js
renderMissionOverview(rootElement, state)
renderTelemetryDashboard(rootElement, state)
renderOperationsLog(rootElement, state)
```

Die Render-Funktionen bekommen ein Root-Element und den State. Sie lesen den State und aktualisieren nur ihren eigenen Bereich.

## Event-Regel

UI-Events werden zentral oder pro Modul gebunden, aber sie sollen fachliche Entscheidungen weiterreichen:

```text
Button click -> UI handler -> Service/Controller -> State update -> render
```

Beispiel:

```text
User klickt "Pause"
-> handler ruft pauseSimulation()
-> State simulation.running = false
-> Log-Service erzeugt NOTICE
-> render aktualisiert Controls
```

## Fehlerbehandlung

Fehlerhafte Simulationsdaten duerfen die App nicht stoppen. Regeln:

* fehlende Werte werden mit Fallback angezeigt
* unplausible Zahlen werden begrenzt oder als invalid markiert
* kritische interne Fehler werden geloggt
* Rendering-Funktionen sollen mit leeren Arrays und fehlenden Objekten umgehen koennen

## Performance-Regeln

* Historien begrenzen, z. B. auf 60 Werte
* keine unendlichen Loglisten rendern
* Canvas nur neu zeichnen, wenn noetig
* DOM-Updates moeglichst panelweise halten
* keine grossen Datenstrukturen pro Tick unnoetig kopieren

## Architektur-Definition of Done

Die Architektur gilt als eingehalten, wenn:

* Simulation und UI getrennt sind
* zentrale Daten ueber State laufen
* Rules und Services eigene Module haben
* Logs und Alerts nicht in UI-Modulen versteckt sind
* Reset, Pause und Resume ueber klar benannte Funktionen laufen
* neue Panels ohne Umbau des Gesamtsystems ergaenzt werden koennen
