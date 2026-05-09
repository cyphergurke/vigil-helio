# Vorgehensweise

Dieses Projekt soll bewusst als gut strukturierte Vanilla-JavaScript-Anwendung entstehen. Der Startpunkt ist deshalb nicht die komplette UI, sondern ein kleiner, sauberer vertikaler Schnitt durch Architektur, Datenfluss und Rendering.

## Grundprinzip

Die Anwendung wird in klare Schichten getrennt:

```text
Simulation -> State -> Rules/Services -> UI Rendering
```

Die Simulation erzeugt Daten, veraendert aber nie direkt das DOM. Die UI rendert nur aus dem aktuellen Zustand. Regeln und Services bewerten Daten, erzeugen Logs, verwalten Alerts und validieren Kommandos.

## Empfohlene Projektstruktur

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

Diese Struktur ist ein Startvorschlag. Sie darf angepasst werden, solange die Verantwortlichkeiten getrennt bleiben.

## Startreihenfolge

### 1. App-Shell erstellen

Zuerst werden `index.html`, CSS-Dateien und leere Panel-Container angelegt. Die sichtbaren Bereiche sollen bereits dem spaeteren Dashboard entsprechen:

* Mission Overview
* Live Telemetry
* Solar Activity Monitor
* Simulated Image Viewer
* Command Preparation
* Operations Log
* Active Alerts
* Simulation Controls

Noch keine komplexe Logik. Ziel ist ein stabiles Layout mit klaren DOM-Ankern.

### 2. Zentralen State definieren

Danach wird ein initialer App-State angelegt:

```js
{
  mission: {},
  telemetry: {},
  telemetryHistory: {},
  science: {},
  commands: [],
  logs: [],
  alerts: [],
  simulation: {
    running: true,
    speed: 1
  }
}
```

Der State ist die gemeinsame Wahrheit der Anwendung. UI-Komponenten lesen daraus; Simulation, Services und Rules schreiben kontrolliert hinein.

### 3. Simulations-Tick implementieren

Ein zentraler Tick aktualisiert in festem Intervall:

* Missionszeit
* Mission Status
* Telemetrie
* Science Sample
* Verlaufshistorie

Der Tick ruft danach Regeln und Rendering auf. Dadurch entsteht ein gut nachvollziehbarer Datenfluss.

### 4. Ersten vertikalen Schnitt bauen

Der erste echte Funktionsschnitt ist klein:

```text
App startet
-> Simulation laeuft
-> Mission State wird aktualisiert
-> Mission Overview wird gerendert
-> Operations Log enthaelt "Simulation started"
-> Pause, Resume und Reset funktionieren
```

Wenn dieser Schnitt sauber funktioniert, werden die weiteren Panels schrittweise ergaenzt.

### 5. Logging frueh einbauen

Das Operations Log wird frueh implementiert, weil es spaeter jedes Modul unterstuetzt:

* Simulationsstart
* Reset
* Moduswechsel
* Warnungen
* Anomalien
* Kommandos

Jede automatische Entscheidung muss nachvollziehbar sein.

### 6. Telemetrie und Alert-Regeln ergaenzen

Nach Mission Overview und Logging folgen Telemetrie-Cards, Statusampeln und Active Alerts. Damit entsteht das erste wirklich operative Dashboard-Verhalten.

### 7. Danach Fachmodule ausbauen

Erst wenn der Grundfluss stabil ist, werden die groesseren Module ausgebaut:

* Solar Activity Monitor
* Simulated Image Viewer
* Anomaly Detection
* Command Preparation Panel

Diese Module sollen vorhandene State-, Log-, Alert- und Render-Mechanismen nutzen, statt eigene Nebenstrukturen aufzubauen.

## Architekturregeln

* Keine externen Frontend-Frameworks.
* Kein Build-System als Voraussetzung.
* Keine Simulation direkt im DOM.
* Keine UI-Komponente erzeugt selbst fachliche Daten.
* Regeln sind getrennt von Rendering.
* Kommandovalidierung ist getrennt vom Command-UI.
* Logs und Alerts sind zentrale Services.
* Der Reset muss alle relevanten App-Bereiche in einen definierten Zustand bringen.
* Module sollen kleine, benannte Funktionen exportieren.
* Globale Variablen nur kontrolliert ueber den zentralen State.

## Definition of Done fuer den Start

Der Start ist abgeschlossen, wenn:

* die App offline im Browser startet
* die Grundstruktur in Dateien und Ordnern existiert
* der zentrale State existiert
* ein Simulationstick laeuft
* Mission Overview echte Dummy-Daten rendert
* Pause, Resume und Reset funktionieren
* mindestens ein Logeintrag erzeugt wird
* der Code ohne Framework und ohne Build-Prozess verstaendlich bleibt

Danach kann M2 aus `docs/milestones/README.md` begonnen werden.
