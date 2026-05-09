# Start-Checkliste

Diese Checkliste beschreibt den konkreten Einstieg in die Implementierung. Sie deckt M0 und einen kleinen, belastbaren Teil von M1 ab.

## Ziel des ersten Sprints

Ein kleiner vertikaler Schnitt:

```text
App startet
-> Simulationtick laeuft
-> Mission State wird aktualisiert
-> Mission Overview rendert echte Dummy-Daten
-> Operations Log enthaelt "Simulation started"
-> Pause, Resume und Reset funktionieren
```

Nicht Ziel des ersten Sprints:

* vollstaendige Telemetrie-Cards
* fertiger Image Viewer
* vollstaendiges Command Panel
* komplexe Anomaly Detection
* perfektes UI-Polish

## 1. Projektdateien anlegen

Anlegen:

```text
index.html
styles/base.css
styles/layout.css
styles/components.css
styles/theme.css
src/main.js
src/state/store.js
src/simulation/mission.js
src/simulation/telemetry.js
src/simulation/science.js
src/services/logger.js
src/services/alerts.js
src/services/commands.js
src/rules/telemetryRules.js
src/rules/scienceRules.js
src/rules/commandRules.js
src/ui/render.js
src/ui/missionOverview.js
src/ui/operationsLog.js
src/ui/simulationControls.js
src/utils/format.js
src/utils/random.js
```

Optional spaeter:

```text
src/ui/telemetryDashboard.js
src/ui/solarMonitor.js
src/ui/imageViewer.js
src/ui/commandPanel.js
src/ui/activeAlerts.js
```

## 2. HTML-Shell bauen

`index.html` soll enthalten:

* `type="module"` fuer `src/main.js`
* Hauptlayout fuer Dashboard
* Container mit stabilen IDs
* keine Inline-Logik
* keine externen CDN-Abhaengigkeiten

Empfohlene Container:

```text
#mission-overview
#simulation-controls
#telemetry-dashboard
#solar-monitor
#image-viewer
#command-panel
#active-alerts
#operations-log
```

## 3. CSS-Grundlage bauen

Aufteilung:

* `base.css`: Reset, Typografie, globale Elemente
* `theme.css`: Farben, Statusfarben, CSS Custom Properties
* `layout.css`: Grid, Panels, Responsive Layout
* `components.css`: Karten, Tabellen, Buttons, Badges, Logs

Startanforderung:

* dunkler Hintergrund
* klare Panel-Grenzen
* kompakte Abstaende
* Statusfarben fuer normal, warning, critical
* keine dekorative Landingpage

## 4. Initialen State erstellen

In `src/state/store.js`:

* `createInitialState()`
* `resetState()`
* Helper fuer History-Begrenzung
* optional `MAX_HISTORY_LENGTH = 60`

Der State soll mindestens enthalten:

```js
mission
telemetry
telemetryHistory
science
scienceHistory
commands
logs
alerts
simulation
ui
```

## 5. Logger-Service bauen

In `src/services/logger.js`:

* `createLogEntry()`
* `addLog()`
* maximale Loglaenge begrenzen, z. B. 200 Eintraege

Erster benoetigter Eintrag:

```text
INFO | Simulation | Simulation started
```

## 6. Mission-Simulation bauen

In `src/simulation/mission.js`:

* Missionszeit fortschreiben
* Kommunikationsverzoegerung leicht variieren
* Ground-Station-Status setzen
* Instrument Mode initial `NOMINAL`
* Space-Weather-Level initial `QUIET`

Fuer den ersten Schnitt reicht Mission State. Telemetry und Science duerfen zunaechst einfache Platzhalter liefern.

## 7. Main Loop bauen

In `src/main.js`:

* State initialisieren
* Log "Simulation started" erzeugen
* Event Listener fuer Pause, Resume, Reset binden
* `setInterval` fuer Tick starten
* pro Tick State aktualisieren
* danach rendern

Tick-Reihenfolge:

```text
1. pruefen, ob simulation.running true ist
2. mission aktualisieren
3. tickCount erhoehen
4. lastTickAt setzen
5. UI rendern
```

## 8. Mission Overview rendern

In `src/ui/missionOverview.js`:

Anzeigen:

* Mission elapsed time
* Position
* Verbindung
* Kommunikationsverzoegerung
* Instrumentenmodus
* letzter Kontakt
* Datenrate
* Space-Weather-Level
* Alarmstatus

Noch keine Charts. Wichtig ist, dass echte State-Werte sichtbar aktualisiert werden.

## 9. Operations Log rendern

In `src/ui/operationsLog.js`:

* neueste Eintraege sichtbar machen
* Schweregrad anzeigen
* Subsystem anzeigen
* Nachricht anzeigen
* Zeitstempel formatiert anzeigen

## 10. Simulation Controls rendern und binden

Controls:

* Pause
* Resume
* Reset

Verhalten:

* Pause setzt `simulation.running = false`
* Resume setzt `simulation.running = true`
* Reset erzeugt neuen Initial-State und neuen Start- oder Reset-Logeintrag

## 11. Erste manuelle Verifikation

Pruefen:

* `index.html` laedt ohne Server im Browser
* keine Console Errors
* Mission elapsed time steigt
* Pause stoppt sichtbare Aktualisierung
* Resume setzt Aktualisierung fort
* Reset setzt Mission State zurueck
* Operations Log zeigt Start, Pause, Resume und Reset

## 12. Danach weiter mit M2

Wenn der erste Schnitt stabil ist:

* Telemetrie-Simulation ausbauen
* Telemetrie-Cards rendern
* Statusampeln implementieren
* Historie auf 60 Werte begrenzen
* erste Active Alerts erzeugen

## Done-Kriterium

Der Start ist fertig, wenn die App als strukturierte Vanilla-JS-Anwendung bootet und ein kompletter Datenfluss vom Simulationtick bis zum gerenderten Mission Overview sichtbar ist.
