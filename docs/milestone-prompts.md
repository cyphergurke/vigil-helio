# Milestone Prompts

Dieses Dokument enthaelt vorbereitete Prompts fuer neue Codex-Sessions. Jeder Prompt ist so formuliert, dass ein einzelner, kontrollierter Umsetzungsschritt entsteht. Vor der Nutzung eines Prompts sollten die genannten Kontextdateien gelesen werden.

## Allgemeine Prompt-Regeln

Jeder neue Chat sollte mit einem kleinen, konkreten Ziel starten. Nicht mehrere grosse Meilensteine gleichzeitig umsetzen.

Jeder Prompt soll Codex anweisen:

* zuerst die relevanten Dokumente zu lesen
* die bestehende Struktur zu respektieren
* keine externen Frameworks oder CDN-Abhaengigkeiten einzufuehren
* nur den beschriebenen Scope umzusetzen
* die Umsetzung am Ende kurz zu verifizieren

## M0.1 - App-Shell und Ordnerstruktur

```text
Lies zuerst:
- docs/context.md
- docs/architecture.md
- docs/start-checklist.md
- docs/decisions.md

Aufgabe:
Erstelle die initiale Vanilla-JS-App-Struktur fuer die HELIO-ODDITY Console.

Lege gemaess docs/start-checklist.md an:
- index.html
- styles/base.css
- styles/layout.css
- styles/components.css
- styles/theme.css
- src/main.js
- src/state/store.js
- src/simulation/mission.js
- src/simulation/telemetry.js
- src/simulation/science.js
- src/services/logger.js
- src/services/alerts.js
- src/services/commands.js
- src/rules/telemetryRules.js
- src/rules/scienceRules.js
- src/rules/commandRules.js
- src/ui/render.js
- src/ui/missionOverview.js
- src/ui/operationsLog.js
- src/ui/simulationControls.js
- src/utils/format.js
- src/utils/random.js

Akzeptanzkriterien:
- index.html laedt src/main.js mit type="module"
- alle Hauptbereiche existieren als stabile DOM-Container
- CSS ist in base/layout/components/theme getrennt
- src-Module existieren mit minimalen, sinnvollen Exports oder TODO-Kommentaren
- keine externen Frameworks, CDNs oder Build-Tools
- die App kann direkt im Browser geoeffnet werden

Nicht tun:
- keine vollstaendige Simulation
- keine Telemetrie-Cards
- kein Image Viewer
- kein Command Panel
- keine externen Libraries

Verifikation:
- pruefe, ob alle Dateien existieren
- pruefe, ob index.html syntaktisch plausibel ist
- pruefe, ob main.js als Modul geladen werden kann
```

## M0.2 - CSS-Grundlayout und Dashboard-Panels

```text
Lies zuerst:
- docs/context.md
- docs/architecture.md
- docs/start-checklist.md

Aufgabe:
Baue das visuelle Grundlayout fuer die Single-Page-Dashboard-App.

Umfang:
- dunkler technischer Hintergrund
- Header mit Missionsname und globalem Statusbereich
- Panel-Layout fuer Mission Overview, Simulation Controls, Telemetry, Solar Monitor, Image Viewer, Command Panel, Active Alerts und Operations Log
- kompakte Karten-/Panel-Optik
- CSS Custom Properties fuer Farben, Statusfarben, Abstaende und Borders
- responsive Layout fuer kleinere Viewports

Akzeptanzkriterien:
- alle Panels sind sichtbar und klar unterscheidbar
- keine Landingpage, sondern direkt die Arbeitskonsole
- Text laeuft nicht aus Buttons oder Panels
- Layout bleibt bei Desktop und Mobile nutzbar
- keine externen Fonts oder Frameworks

Nicht tun:
- keine komplexe App-Logik
- keine Charts
- keine Canvas-Visualisierung
- keine Command-Validierung

Verifikation:
- App im Browser oeffnen oder mit geeignetem lokalen Check pruefen
- sicherstellen, dass keine Console-Fehler aus fehlenden Imports entstehen
```

## M1.1 - Zentraler State

```text
Lies zuerst:
- docs/context.md
- docs/architecture.md
- docs/data-model.md
- docs/start-checklist.md

Aufgabe:
Implementiere den zentralen App-State in src/state/store.js.

Umfang:
- createInitialState()
- resetState() oder eine aequivalente Reset-Funktion
- initiale Strukturen fuer mission, telemetry, telemetryHistory, science, scienceHistory, commands, logs, alerts, simulation und ui
- Konstanten fuer History-Laenge
- Helper zum Begrenzen von Historien

Akzeptanzkriterien:
- State entspricht docs/data-model.md
- Reset erzeugt einen definierten frischen Zustand
- keine DOM-Zugriffe in store.js
- keine Simulationslogik in store.js
- State kann von main.js importiert werden

Nicht tun:
- kein Rendering in store.js
- keine Anomaly Detection
- keine Command-Validierung

Verifikation:
- pruefe Imports/Exports
- starte die App oder fuehre einen einfachen Modulcheck aus, sofern moeglich
```

## M1.2 - Simulation Tick und Mission State

```text
Lies zuerst:
- docs/context.md
- docs/architecture.md
- docs/data-model.md
- docs/start-checklist.md

Aufgabe:
Implementiere den ersten Simulationstick und die Mission-State-Aktualisierung.

Umfang:
- src/simulation/mission.js mit Funktion zur Fortschreibung des Mission State
- src/main.js koordiniert setInterval oder aequivalenten Tick
- simulation.tickCount und mission.elapsedSeconds werden aktualisiert
- communicationDelaySeconds, lastContactAt, dataRateMbps und groundStationStatus erhalten plausible Dummy-Werte
- Instrument Mode startet mit NOMINAL

Akzeptanzkriterien:
- Mission State aktualisiert sich in festem Intervall
- Simulation laeuft nur, wenn simulation.running true ist
- main.js koordiniert, aber enthaelt keine unnoetige Detailsimulation
- keine DOM-Zugriffe in simulation/mission.js

Nicht tun:
- keine vollstaendige Telemetrie-Simulation
- keine Science-Simulation
- keine Alerts
- keine Command-Logik

Verifikation:
- pruefe im Browser oder ueber Konsole, dass tickCount und elapsedSeconds steigen
- keine Console-Errors
```

## M1.3 - Mission Overview Rendering

```text
Lies zuerst:
- docs/context.md
- docs/architecture.md
- docs/data-model.md

Aufgabe:
Rendere den aktuellen Mission State im Mission Overview Panel.

Umfang:
- src/ui/missionOverview.js implementieren
- src/ui/render.js als zentralen Render-Koordinator nutzen
- Mission elapsed time, Position, Verbindung, Kommunikationsverzoegerung, Instrumentenmodus, letzter Kontakt, Datenrate, Space-Weather-Level und Alarmstatus anzeigen
- Formatierungsfunktionen in src/utils/format.js nutzen oder anlegen

Akzeptanzkriterien:
- Mission Overview rendert ausschliesslich aus State
- sichtbare Werte aktualisieren sich mit dem Simulationstick
- fehlende Werte werden robust als Platzhalter angezeigt
- keine Simulationslogik im UI-Modul

Nicht tun:
- keine Telemetrie-Cards
- keine Charts
- kein Command Panel

Verifikation:
- App starten und sichtbare Aktualisierung beobachten
- Pause spaeter darf das Rendering nicht kaputt machen
```

## M1.4 - Logger und Simulation Controls

```text
Lies zuerst:
- docs/context.md
- docs/architecture.md
- docs/data-model.md
- docs/start-checklist.md

Aufgabe:
Implementiere Logger-Service, Operations-Log-Rendering und Simulation Controls fuer Pause, Resume und Reset.

Umfang:
- src/services/logger.js mit addLog/createLogEntry
- src/ui/operationsLog.js rendert Logeintraege
- src/ui/simulationControls.js bindet Pause, Resume und Reset
- main.js stellt passende Controller-Funktionen bereit
- Logeintraege fuer Simulation started, paused, resumed und reset

Akzeptanzkriterien:
- Pause stoppt sichtbare State-Aktualisierung
- Resume setzt Aktualisierung fort
- Reset erzeugt definierten frischen State
- Operations Log zeigt relevante Eintraege chronologisch
- Logger ist nicht im UI-Modul versteckt

Nicht tun:
- keine komplexen Alerts
- keine Command-History
- keine Anomaly Detection

Verifikation:
- Pause/Resume/Reset manuell testen
- Operations Log im UI pruefen
- keine Console-Errors
```

## M2.1 - Telemetrie-Simulation

```text
Lies zuerst:
- docs/context.md
- docs/architecture.md
- docs/data-model.md
- docs/milestones/README.md

Aufgabe:
Implementiere die technische Telemetrie-Simulation.

Umfang:
- src/simulation/telemetry.js erzeugt TelemetrySample
- alle Telemetrieparameter aus docs/data-model.md unterstuetzen
- plausible Werte innerhalb und gelegentlich nahe ausserhalb der Normalbereiche erzeugen
- telemetryHistory pro Tick aktualisieren und auf ca. 60 Werte begrenzen

Akzeptanzkriterien:
- alle Telemetrieparameter existieren im State
- Werte aktualisieren sich kontinuierlich
- Historien werden begrenzt
- keine DOM-Zugriffe in telemetry.js

Nicht tun:
- noch keine komplexen Alerts
- noch keine Sparklines, ausser sehr einfacher Platzhalter ist bereits sinnvoll

Verifikation:
- State im Browser pruefen
- keine unendlich wachsenden History-Arrays
```

## M2.2 - Telemetrie-Dashboard und Statusampeln

```text
Lies zuerst:
- docs/context.md
- docs/architecture.md
- docs/data-model.md
- docs/milestones/README.md

Aufgabe:
Baue das Live Telemetry Dashboard mit Statusampeln.

Umfang:
- src/ui/telemetryDashboard.js erstellen
- Telemetrie-Cards fuer alle Parameter rendern
- Einheit, aktueller Wert, Status und Zeitstempel anzeigen
- src/rules/telemetryRules.js bewertet normal/warning/critical
- Statusfarben visuell eindeutig darstellen

Akzeptanzkriterien:
- alle Telemetrieparameter aus requirements.md sind sichtbar
- kritische Grenzwerte werden markiert
- UI rendert aus State und Rule-Ergebnissen
- keine fachliche Bewertungslogik direkt in der UI

Nicht tun:
- keine vollstaendige Anomaly Detection mit Logs/Alerts
- keine Command-Logik

Verifikation:
- Werte im UI beobachten
- Grenzwerte testweise erzwingen, falls sinnvoll
- keine Layout-Spruenge bei Updates
```

## M2.3 - Historien und Sparklines

```text
Lies zuerst:
- docs/context.md
- docs/architecture.md
- docs/data-model.md

Aufgabe:
Ergaenze kurze Verlaufskurven fuer ausgewaehlte Telemetrieparameter.

Umfang:
- Mini-Sparklines fuer History-Werte rendern
- Canvas, SVG oder einfache DOM-basierte Darstellung verwenden
- mindestens Detector Temperature, Data Rate, Storage, Radiation Counter und CPU Load darstellen
- History-Laenge weiterhin begrenzen

Akzeptanzkriterien:
- Verlaufskurven zeigen aktuelle History-Daten
- Darstellung bleibt kompakt und performant
- keine externen Chart-Libraries
- fehlende History wird robust behandelt

Nicht tun:
- keine grosse Charting-Abstraktion
- keine externe Library
- kein Image Viewer

Verifikation:
- mehrere Minuten laufen lassen
- pruefen, dass UI fluessig bleibt
```

## M5.1 - Operations Log ausbauen

```text
Lies zuerst:
- docs/context.md
- docs/architecture.md
- docs/data-model.md
- docs/milestones/README.md

Aufgabe:
Baue das Operations Log zu einem zentralen Ereignislog aus.

Umfang:
- Schweregrade INFO, NOTICE, WARNING, CRITICAL, COMMAND, SCIENCE_EVENT unterstuetzen
- Logeintraege mit Zeitstempel, Severity, Subsystem, Message und optionalem Code rendern
- Loglaenge begrenzen
- wiederkehrende Eintraege sinnvoll reduzieren, falls noetig

Akzeptanzkriterien:
- Logformat entspricht docs/data-model.md
- Log bleibt auch bei vielen Ticks bedienbar
- UI-Modul rendert nur, Logger-Service erzeugt Eintraege

Nicht tun:
- keine vollstaendige Alert-Engine
- keine Command-Validierung

Verifikation:
- Start/Pause/Resume/Reset pruefen
- kuenstliche Warning oder Notice loggen, falls hilfreich
```

## M5.2 - Active Alerts

```text
Lies zuerst:
- docs/context.md
- docs/architecture.md
- docs/data-model.md
- docs/milestones/README.md

Aufgabe:
Implementiere Active Alerts als getrennten aktuellen Problemzustand.

Umfang:
- src/services/alerts.js implementieren
- src/ui/activeAlerts.js erstellen
- Alerts mit severity, status, subsystem, code, title, message und source verwalten
- aktive Alerts im UI anzeigen
- geloeschte Alerts entfernen oder als cleared markieren

Akzeptanzkriterien:
- Alerts sind getrennt von Logs
- aktive Warnungen sind zentral sichtbar
- gleiche Alert-Quelle flutet nicht das Log
- Mission Overview kann activeAlarmStatus aus Alerts ableiten

Nicht tun:
- noch keine vollstaendige Science-Anomaly-Engine
- keine Command-UI

Verifikation:
- testweise Alerts erzeugen und entfernen
- Active Alerts und Operations Log vergleichen
```

## M6.1 - Technische Anomaly Detection

```text
Lies zuerst:
- docs/context.md
- docs/architecture.md
- docs/data-model.md
- docs/milestones/README.md

Aufgabe:
Implementiere technische Anomaly Detection fuer Telemetrie.

Regeln:
- Detektortemperatur ueber Grenzwert
- Speicherfuellstand ueber 90 %
- Strahlungszaehler steigt stark an
- Datenrate faellt auf 0
- Pointing Error zu hoch
- CPU Load laenger als 30 Sekunden ueber 85 %

Akzeptanzkriterien:
- Regeln liegen in src/rules/telemetryRules.js oder einem passenden Modul
- erkannte Anomalien erzeugen Alerts
- wichtige Ereignisse erzeugen Logs
- Regeln sind robust gegen fehlende Werte

Nicht tun:
- keine Science-Anomalien
- keine Command-Validierung

Verifikation:
- Testwerte oder Debug-Szenario nutzen, um jede Regel mindestens einmal auszuloesen
```

## M6.2 - Wissenschaftliche Anomaly Detection

```text
Lies zuerst:
- docs/context.md
- docs/architecture.md
- docs/data-model.md
- docs/milestones/README.md

Aufgabe:
Implementiere wissenschaftliche Anomaly Detection fuer Solar Activity.

Regeln:
- sehr hohe magnetische Komplexitaet
- Jellyfish Event Score ueber 80
- Flare-Wahrscheinlichkeit ueber 70 %
- ploetzlicher Anstieg der Magnetfeldstaerke
- mehrere aktive Regionen verschmelzen in der Simulation

Akzeptanzkriterien:
- Regeln liegen in src/rules/scienceRules.js oder einem passenden Modul
- SCIENCE_EVENT Logs werden erzeugt
- Active Alerts unterscheiden technische und wissenschaftliche Ereignisse
- Mission Overview kann bei schweren Ereignissen Status anzeigen

Nicht tun:
- kein Image-Viewer-Overlay, ausser minimaler Hook ist noetig
- keine Command-Logik

Verifikation:
- Testwerte oder Debug-Szenario nutzen, um Jellyfish Event und Flare-Warnung auszuloesen
```

## M3.1 - Science Simulation

```text
Lies zuerst:
- docs/context.md
- docs/architecture.md
- docs/data-model.md
- docs/milestones/README.md

Aufgabe:
Implementiere die Science-Sample-Simulation.

Umfang:
- src/simulation/science.js erzeugt ScienceSample
- sunspotNumber, meanMagneticFluxGauss, activeRegionCount, flareProbabilityPercent, cmeRisk, jellyfishEventScore, magneticComplexity, solarWindEstimateKms und solarRotationPhaseDeg erzeugen
- scienceHistory fuer ausgewaehlte Werte pflegen
- predictedEvents einfach ableiten

Akzeptanzkriterien:
- alle Science-Felder aus docs/data-model.md werden aktualisiert
- Werte sind plausibel und veraendern sich kontinuierlich
- keine DOM-Zugriffe in science.js

Nicht tun:
- noch kein grosses Solar-Monitor-UI
- noch kein Image Viewer

Verifikation:
- State pruefen
- History-Laenge pruefen
```

## M3.2 - Solar Activity Monitor

```text
Lies zuerst:
- docs/context.md
- docs/architecture.md
- docs/data-model.md
- docs/milestones/README.md

Aufgabe:
Baue das Solar Activity Monitor Panel.

Umfang:
- src/ui/solarMonitor.js erstellen
- alle Science-Parameter sichtbar machen
- CME Risk und Magnetic Complexity als Statuswerte darstellen
- Jellyfish Event Score hervorheben
- predictedEvents anzeigen

Akzeptanzkriterien:
- Panel aktualisiert sich live aus State
- hohe Flare-Wahrscheinlichkeit und hoher Jellyfish Score sind visuell erkennbar
- UI wirkt wie ein wissenschaftliches Instrumentenpanel
- keine Science-Logik im UI-Modul

Nicht tun:
- kein Image Viewer
- keine Command-Logik

Verifikation:
- mehrere Simulationsticks beobachten
- hohe Werte testweise erzwingen, falls sinnvoll
```

## M4.1 - Image Viewer Basis

```text
Lies zuerst:
- docs/context.md
- docs/architecture.md
- docs/data-model.md
- docs/decisions.md
- docs/milestones/README.md

Aufgabe:
Implementiere die Basis des Simulated Image Viewer.

Umfang:
- Entscheidung fuer Canvas oder SVG treffen und in docs/decisions.md als ADR aktualisieren
- src/ui/imageViewer.js erstellen
- simulierte Sonnenscheibe darstellen
- Viewer an aktuellen Science State koppeln
- robuste Resize-/Responsive-Logik

Akzeptanzkriterien:
- Sonnenscheibe ist sichtbar
- Darstellung aktualisiert sich mit Science State
- keine externen Grafik-Libraries
- keine leere oder kaputte Darstellung bei fehlenden Daten

Nicht tun:
- noch nicht alle Datenprodukte vollstaendig
- noch keine komplexen Overlays

Verifikation:
- Desktop und Mobile Viewport pruefen
- Canvas/SVG sichtbar und korrekt skaliert
```

## M4.2 - Datenprodukte und Overlays

```text
Lies zuerst:
- docs/context.md
- docs/architecture.md
- docs/data-model.md
- docs/milestones/README.md

Aufgabe:
Ergaenze Datenprodukt-Umschaltung und technische Overlays im Image Viewer.

Datenprodukte:
- White Light View
- Magnetogram View
- Velocity Map
- Flare Risk Map
- Jellyfish Event Overlay
- Instrument Noise Map

Overlays:
- aktive Regionen
- Magnetfeld-Vektoren
- Anomalie-Markierungen

Akzeptanzkriterien:
- alle sechs Datenprodukte sind umschaltbar
- aktive Regionen und Anomalien folgen der Simulation
- Jellyfish Event Overlay reagiert sichtbar auf hohen Score
- Viewer bleibt performant

Nicht tun:
- keine externe Visualisierungsbibliothek
- kein fotorealistischer Anspruch

Verifikation:
- jedes Datenprodukt manuell umschalten
- hohe Science-Werte testweise sichtbar machen
```

## M7.1 - Command Draft und Preview

```text
Lies zuerst:
- docs/context.md
- docs/architecture.md
- docs/data-model.md
- docs/milestones/README.md

Aufgabe:
Implementiere die Command-Erstellung mit Draft und Preview.

Umfang:
- src/ui/commandPanel.js erstellen
- Command-Typen aus docs/data-model.md anbieten
- Parameterfelder fuer relevante Commands anzeigen
- Draft im State halten
- Vorschau vor Ausfuehrung anzeigen

Akzeptanzkriterien:
- kein Command wird sofort ausgefuehrt
- Auswahl und Parameter erzeugen nachvollziehbaren Draft
- Preview zeigt Typ, Parameter und moegliche Auswirkungen
- keine Validierungsregeln direkt im UI-Modul

Nicht tun:
- noch kein kompletter Command-Lifecycle
- noch keine simulierte Uplink-Kette

Verifikation:
- jeden Command-Typ auswaehlen
- Preview pruefen
```

## M7.2 - Command Validation und Lifecycle

```text
Lies zuerst:
- docs/context.md
- docs/architecture.md
- docs/data-model.md
- docs/milestones/README.md

Aufgabe:
Implementiere Command-Validierung und simulierten Statusverlauf.

Regeln:
- CAPTURE_MAGNETOGRAM nur im Science Mode
- ADJUST_EXPOSURE nur mit erlaubten Werten
- RESET_DETECTOR_CHAIN nicht waehrend einer Aufnahme
- ENTER_SAFE_MODE immer erlaubt

Lifecycle:
- DRAFT
- VALIDATED
- QUEUED
- UPLINKED
- ACKNOWLEDGED
- FAILED

Akzeptanzkriterien:
- ungueltige Commands werden blockiert und begruendet
- kritische Commands verlangen Sicherheitsbestaetigung
- Statusverlauf wird simuliert
- Operations Log erhaelt COMMAND-Eintraege
- Command-Service kapselt Lifecycle-Logik

Nicht tun:
- keine echte externe Kommunikation
- keine Server-Abhaengigkeit

Verifikation:
- gueltige und ungueltige Commands testen
- kritische Command-Bestaetigung testen
- Logeintraege pruefen
```

## M8.1 - Integration und Robustheit

```text
Lies zuerst:
- docs/context.md
- docs/architecture.md
- docs/data-model.md
- docs/milestones/README.md

Aufgabe:
Integriere alle Module und verbessere Robustheit.

Umfang:
- Datenfluss zwischen Simulation, State, Rules, Services und UI pruefen
- Reset fuer alle relevanten App-Bereiche absichern
- fehlende, unplausible und extreme Werte robust behandeln
- Log- und Alert-Flut vermeiden
- Performance bei kontinuierlichen Updates pruefen

Akzeptanzkriterien:
- App laeuft mehrere Minuten stabil
- Reset setzt Mission, Telemetry, Science, Commands, Alerts und UI sauber zurueck
- keine Console-Errors bei normalen Bedienpfaden
- UI bleibt bei aktiven Alerts und laufender Simulation bedienbar

Nicht tun:
- keine grossen visuellen Neugestaltungen
- keine neuen Features ohne Bezug zur Robustheit

Verifikation:
- mehrere Minuten laufen lassen
- Pause/Resume/Reset testen
- Alerts und Commands parallel testen
```

## M8.2 - UI Polish und finale Pruefung

```text
Lies zuerst:
- docs/context.md
- docs/architecture.md
- docs/milestones/README.md
- docs/requirements.md

Aufgabe:
Fuehre finales UI-Polish und eine Anforderungspruefung durch.

Umfang:
- Kontrollzentrum-Anmutung verfeinern
- Abstaende, Statusfarben, Tabellen, Buttons und Panel-Hierarchie pruefen
- Mobile und Desktop Layout pruefen
- Textueberlauf verhindern
- Anforderungen aus docs/requirements.md gegen Implementierung abgleichen
- README oder kurze Nutzungsdokumentation ergaenzen, falls noch nicht vorhanden

Akzeptanzkriterien:
- App wirkt wie eine fertige Portfolio-Demo
- keine sichtbaren Layoutbrueche
- zentrale Anforderungen sind abgedeckt oder als offen dokumentiert
- keine verbotenen Abhaengigkeiten

Nicht tun:
- keine neue Architektur einfuehren
- keine Frameworks oder Build-Tools

Verifikation:
- Browser-Test Desktop und Mobile
- Console pruefen
- requirements.md gegen Features abgleichen
```

## M9.1 - Hardware- und Solar-Bereiche trennen

```text
Lies zuerst:
- docs/context.md
- docs/architecture.md
- docs/data-model.md
- docs/milestones/README.md
- docs/requirements.md

Aufgabe:
Schaerfe die Informationsarchitektur der Console, indem Hardware-/Instrumentenbetrieb und Solar-/Science-Lage klar getrennt werden.

Umfang:
- bestehende Panels und Widgets analysieren
- Hardware / Instrument Health als eigenen Arbeitsbereich oder klar getrennte Panel-Gruppe definieren
- Solar Activity / Science Events als eigenen Arbeitsbereich oder klar getrennte Panel-Gruppe definieren
- Mission Overview als globale Zusammenfassung erhalten
- bestehende Datenmodelle und Module weiterverwenden
- Navigation oder Bereichsumschaltung nur einfuehren, wenn sie ohne Framework und ohne grosse Architekturverschiebung passt

Akzeptanzkriterien:
- Hardware-Zustand und Solar-Lage sind auf einen Blick unterscheidbar
- Nutzer koennen technische Probleme getrennt von Science Events scannen
- keine relevanten bestehenden Daten verschwinden
- Layout bleibt Desktop und Mobile bedienbar
- keine neue externe Abhaengigkeit

Nicht tun:
- kein Backend
- keine neue Routing-Bibliothek
- keine komplette Neuentwicklung der App
- keine fachliche Vermischung von Hardware- und Science-Regeln

Verifikation:
- Desktop und Mobile Viewport pruefen
- alle Hauptbereiche einmal bedienen oder sichtbar pruefen
- Console pruefen
```

## M9.2 - Alert-Gruppierung und Widget-Hierarchie

```text
Lies zuerst:
- docs/context.md
- docs/architecture.md
- docs/data-model.md
- docs/milestones/README.md

Aufgabe:
Verbessere die Logik der Karten, Widgets und Alerts, damit operative Prioritaet klarer sichtbar wird.

Umfang:
- Hardware Alerts / Instrument Alerts getrennt von Solar Alerts / Science Events darstellen
- Active Alerts fachlich gruppieren, ohne den zentralen Alarmstatus zu verlieren
- Operations Log als historischen Gesamtstrom beibehalten
- Kartenlogik pruefen:
  - Primaerstatus
  - Detailwerte
  - Verlauf
  - moegliche operative Auswirkung
- redundante oder unklare Widget-Inhalte zusammenfassen
- Statusfarben und Statuslabels konsistent halten

Akzeptanzkriterien:
- aktive Hardware-Probleme und aktive Science Events sind getrennt sichtbar
- kritische Zustaende dominieren visuell nachvollziehbar
- Log- und Alert-Flut bleibt begrenzt
- Karten erklaeren ihren operativen Zweck besser als reine Zahlenkaesten
- keine Validierungs- oder Simulationslogik wandert in UI-Module

Nicht tun:
- keine neuen Science- oder Hardware-Features ohne Bezug zur Struktur
- keine grossen visuellen Rebrands
- keine externen UI-Libraries

Verifikation:
- technische und wissenschaftliche Alerts ausloesen oder simulieren
- Active Alerts und Operations Log vergleichen
- Desktop/Mobile auf Ueberlauf pruefen
```

## M9.3 - Command Panel Nutzerfuehrung

```text
Lies zuerst:
- docs/context.md
- docs/architecture.md
- docs/data-model.md
- docs/milestones/README.md

Aufgabe:
Mache das Command Panel verstaendlicher und operativ gefuehrter.

Umfang:
- Ablauf sichtbar machen:
  - Select
  - Parameter
  - Preview
  - Validate
  - Confirm
  - Queue / Uplink
- fuer blockierte Commands konkrete Ursache und naechsten Schritt anzeigen
- kritische Commands deutlicher markieren
- Command-History und aktuellen Lifecycle-Status besser lesbar darstellen
- Command-Service und Command-Rules als Quelle fuer Validierung und Statuslogik beibehalten
- keine Commands direkt ohne Preview/Validierung ausfuehren

Akzeptanzkriterien:
- ein Nutzer versteht ohne Codekenntnis, was als Naechstes zu tun ist
- ungueltige Commands nennen Grund und Korrekturhinweis
- kritische Commands sind vor dem Queue-Schritt eindeutig erkennbar
- Statusverlauf ist kompakt und nachvollziehbar
- UI enthaelt keine fachlichen Validierungsregeln

Nicht tun:
- keine echte externe Kommunikation
- keine Server-Abhaengigkeit
- keine zusaetzlichen Command-Typen nur fuer Demo-Effekt

Verifikation:
- jeden Command-Typ auswaehlen
- gueltige und ungueltige Commands testen
- kritische Bestaetigung testen
- COMMAND-Logeintraege pruefen
```

## Prompt fuer Review nach jedem Meilenstein

```text
Lies zuerst:
- docs/context.md
- docs/architecture.md
- docs/milestones/README.md
- docs/data-model.md

Aufgabe:
Reviewe den aktuellen Stand aus Sicht von Architektur, Anforderungen und Wartbarkeit fuer den zuletzt umgesetzten Meilenstein.

Fokus:
- Verstoesse gegen Simulation -> State -> Rules/Services -> UI Rendering
- unkontrollierte globale Variablen
- DOM-Zugriffe in Simulation, Rules oder Services
- fehlende Reset-Behandlung
- fehlende Logs oder Alerts fuer wichtige Entscheidungen
- unnoetige Komplexitaet
- fehlende Akzeptanzkriterien

Ausgabe:
- Findings nach Schweregrad
- konkrete Dateireferenzen
- kurze Empfehlung, ob der naechste Meilenstein begonnen werden kann
```
