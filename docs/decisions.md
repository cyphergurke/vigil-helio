# Entscheidungen

Dieses Dokument haelt Architektur- und Produktentscheidungen fest. Neue Entscheidungen sollen kurz, begruendet und mit Datum ergaenzt werden.

## ADR-001: Vanilla JavaScript ohne Frontend-Framework

**Datum:** 2026-05-09  
**Status:** akzeptiert

### Entscheidung

Die App wird ohne React, Vue, Angular, Svelte, jQuery, Bootstrap oder Tailwind gebaut.

### Begruendung

Das Projekt soll demonstrieren, dass eine strukturierte, interaktive Webapp mit HTML, CSS, JavaScript und Browser APIs umgesetzt werden kann. Die Anforderungen nennen Framework-Freiheit explizit als Kernpunkt.

### Konsequenzen

* DOM-Updates muessen bewusst organisiert werden.
* Modulstruktur und State-Disziplin sind besonders wichtig.
* UI-Komponenten werden als eigene Render-Module gebaut.

## ADR-002: Kein Build-System als Voraussetzung

**Datum:** 2026-05-09  
**Status:** akzeptiert

### Entscheidung

Die App soll direkt im Browser lauffaehig sein. Es wird kein Build-System vorausgesetzt.

### Begruendung

Die Demo soll offline und einfach startbar bleiben. Das passt zu den Anforderungen und reduziert Projektkomplexitaet.

### Konsequenzen

* ES Modules werden direkt im Browser genutzt.
* Keine TypeScript- oder Bundler-Abhaengigkeit.
* Dateipfade und Imports muessen browserkompatibel sein.

## ADR-003: Zentraler State statt verstreuter Globals

**Datum:** 2026-05-09  
**Status:** akzeptiert

### Entscheidung

Die Anwendung verwendet einen zentralen App-State als gemeinsame Wahrheit.

### Begruendung

Die App hat mehrere gekoppelte Bereiche: Simulation, Telemetrie, Science, Commands, Logs, Alerts und UI. Ein zentraler State verhindert widerspruechliche lokale Zustandsinseln.

### Konsequenzen

* Simulation und Services schreiben kontrolliert in den State.
* UI rendert aus dem State.
* Reset kann alle relevanten Bereiche sauber initialisieren.

## ADR-004: Schichtenmodell fuer Datenfluss

**Datum:** 2026-05-09  
**Status:** akzeptiert

### Entscheidung

Der Datenfluss folgt:

```text
Simulation -> State -> Rules/Services -> UI Rendering
```

### Begruendung

Diese Trennung verhindert, dass Simulationslogik, Validierung, Logging und DOM-Manipulation vermischt werden.

### Konsequenzen

* Simulation darf nicht direkt ins DOM schreiben.
* UI darf keine fachlichen Simulationsdaten erzeugen.
* Rules und Services werden als eigene Module gepflegt.

## ADR-005: Canvas fuer den Image Viewer

**Datum:** 2026-05-09  
**Status:** akzeptiert

### Entscheidung

Der Simulated Image Viewer wird mit Canvas umgesetzt. SVG bleibt fuer kleine UI-Grafiken wie Sparklines geeignet, aber die Sonnenansicht und ihre Datenprodukte werden in einem Canvas gezeichnet.

### Begruendung

Die Sonnenansicht braucht technische Overlays, aktive Regionen, Magnetfeld-Vektoren und sechs unterschiedliche Datenprodukte inklusive Noise- und Heatmap-artiger Darstellungen. Canvas passt besser zu generativer Pixelvisualisierung, haeufiger Neuzeichnung und responsiver Skalierung ohne externe Visualisierungsbibliothek.

### Verworfene Alternative

SVG wurde fuer den Viewer verworfen, weil Noise Maps und produktabhaengige Flaechenfaerbung dort deutlich mehr DOM-Knoten oder aufwendige Filter erfordern wuerden. Fuer einzelne Overlays waere SVG gut geeignet, aber der Gesamtviewer profitiert staerker von einem einheitlichen Canvas-Zeichenpass.

### Konsequenzen

* Der Viewer rendert aus dem zentralen Science State in ein Canvas.
* Resize-Logik setzt die Canvas-Aufloesung pro Renderpass passend zur sichtbaren Groesse.
* Overlays bleiben bewusst technisch und einfach, bis spaetere Meilensteine mehr Interaktion verlangen.

## ADR-006: Logging als zentrale Querschnittsfunktion

**Datum:** 2026-05-09  
**Status:** akzeptiert

### Entscheidung

Logs werden ueber einen zentralen Logger-Service erzeugt und nicht direkt in UI-Modulen verwaltet.

### Begruendung

Nachvollziehbarkeit ist eine Kernanforderung. Kommandos, Anomalien, automatische Entscheidungen und Simulationsereignisse muessen einheitlich protokolliert werden.

### Konsequenzen

* Logeintraege haben ein konsistentes Format.
* Das Operations Log ist nur eine Darstellung der Logdaten.
* Wiederkehrende Events koennen zentral begrenzt oder zusammengefasst werden.

## ADR-007: Alerts getrennt von Logs

**Datum:** 2026-05-09  
**Status:** akzeptiert

### Entscheidung

Alerts und Logs sind getrennte Konzepte.

### Begruendung

Logs sind historisch. Alerts beschreiben den aktuellen Problemzustand. Ein aktiver Alarm soll zentral sichtbar bleiben, waehrend das Log die Ereignisgeschichte zeigt.

### Konsequenzen

* `alerts` enthaelt aktive oder kuerzlich geloeschte Problemzustaende.
* `logs` enthaelt chronologische Ereignisse.
* Regeln koennen Alerts aktualisieren, ohne bei jedem Tick neue Logeintraege zu erzeugen.

## ADR-008: Erster vertikaler Schnitt vor Vollausbau

**Datum:** 2026-05-09  
**Status:** akzeptiert

### Entscheidung

Die Implementierung startet mit einem kleinen vertikalen Schnitt:

```text
App startet
-> Simulationtick laeuft
-> Mission State wird aktualisiert
-> Mission Overview rendert
-> Operations Log enthaelt "Simulation started"
-> Pause, Resume und Reset funktionieren
```

### Begruendung

So wird der Architekturfluss frueh bewiesen, bevor viele Panels und Features entstehen.

### Konsequenzen

* Keine grossen unverbundenen UI-Bloecke am Anfang.
* Jedes spaetere Modul nutzt den bestehenden Datenfluss.
* M0 und ein kleiner Teil von M1 haben Prioritaet.
