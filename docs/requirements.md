Hier ist ein belastbares Konzept als **Anforderungsdokument**, noch ohne Code.

# Projektidee: **HELIO-ODDITY Console**

Eine framework-freie Webanwendung zur Simulation einer Instrument-Operations-Konsole für eine fiktive ESA/Vigil-nahe Sonnenmission.

Die Software visualisiert Live-Dummy-Daten eines imaginären Instruments namens:

## **MAGPIE — Magnetic Photosphere Imager & Event Explorer**

MAGPIE beobachtet die Sonnenphotosphäre aus einer L5-ähnlichen Position und erkennt ungewöhnliche magnetische Muster, Sonnenflecken-Aktivität, Flare-Vorläufer und „Anomalien“, die absichtlich etwas verrückt sind, aber wissenschaftlich plausibel wirken.

Beispiel für die verrückte Komponente:

> Das System erkennt sogenannte **Magnetic Jellyfish Events**: großflächige, sich ausbreitende Magnetfeldstrukturen auf der Sonnenoberfläche, die in der Simulation wie lebende Muster wirken und potenziell mit koronalen Massenauswürfen korrelieren.

Das ist nicht real als Fachbegriff, aber nah genug an Solarphysik, Magnetfeldern, Weltraumwetter und Instrumentenbetrieb, um für ein Portfolio-Projekt passend zu sein.

---

# Ziel der Software

Die Anwendung soll demonstrieren, dass du ein **Live-Daten-Dashboard für ein wissenschaftliches Weltrauminstrument** entwickeln kannst, ohne React, Vue, Angular oder andere externe Frontend-Frameworks.

Die Software soll zeigen:

1. Live-Telemetrie anzeigen
2. simulierte Instrumentendaten visualisieren
3. Kommandos vorbereiten
4. Betriebszustände überwachen
5. Alarme und Anomalien erkennen
6. UI sauber mit HTML, CSS und Vanilla JavaScript strukturieren
7. realistische Missionssoftware-Denke zeigen: Sicherheit, Nachvollziehbarkeit, Status, Logs

---

# Annahmen

Die Anwendung ist **keine echte Missionssoftware** und steuert kein reales Instrument.

Sie simuliert:

* ein Sonnenbeobachtungsinstrument
* einen Datenstrom mit Telemetrie
* Bild- und Magnetfelddaten
* Anomalien
* einfache Kommandos
* Betriebszustände
* Kommunikationsverzögerungen
* operative Logs

Die Dummy-Daten dürfen vollständig lokal im Browser erzeugt werden.

---

# Zielnutzer

## 1. Instrument Operations Engineer

Überwacht den Zustand des Instruments, erkennt Probleme und bereitet Kommandos vor.

## 2. Scientist / Solar Physicist

Beobachtet simulierte Sonnenaktivität und interpretiert Magnetfeldmuster.

## 3. Ground Segment Operator

Achtet auf Verbindung, Datenrate, Speicherfüllstand und Kommandostatus.

---

# Hauptmodule der Anwendung

## 1. Mission Overview

Eine Übersichtsseite mit dem aktuellen Missionsstatus.

Anzeigen:

* Missionszeit
* simulierte Position: L5-Orbit
* Verbindung zur Bodenstation
* Lichtlaufzeit / Kommunikationsverzögerung
* Instrumentenmodus
* letzter erfolgreicher Kontakt
* Datenrate
* aktueller Space-Weather-Level
* aktiver Alarmstatus

Beispielzustände:

* `NOMINAL`
* `SCIENCE_MODE`
* `CALIBRATION`
* `SAFE_MODE`
* `DOWNLINK_ONLY`
* `ANOMALY_DETECTED`

---

## 2. Live Telemetry Dashboard

Visualisierung technischer Dummy-Telemetrie.

Anforderungen:

* Werte sollen sich automatisch aktualisieren
* kritische Grenzwerte sollen visuell markiert werden
* historische Werte sollen als kleine Verlaufskurven sichtbar sein
* jeder Wert soll Einheit, Status und Zeitstempel besitzen

Dummy-Telemetrie:

| Parameter                | Einheit | Normalbereich |
| ------------------------ | ------: | ------------: |
| Detector Temperature     |      °C |   -45 bis -20 |
| Optics Bench Temperature |      °C |   -10 bis +20 |
| Power Consumption        |       W |    80 bis 160 |
| Data Rate                |  Mbit/s |    0.5 bis 12 |
| Onboard Storage          |       % |      0 bis 85 |
| Pointing Error           |  arcsec |       0 bis 4 |
| Radiation Counter        |     cps |     0 bis 120 |
| Instrument Voltage       |       V |     27 bis 29 |
| CPU Load                 |       % |      5 bis 70 |
| Compression Ratio        |       x |     1.5 bis 8 |

---

## 3. Solar Activity Monitor

Ein wissenschaftliches Panel für simulierte Sonnenaktivität.

Anzeigen:

* Sonnenflecken-Index
* Magnetfeldstärke
* Flare-Wahrscheinlichkeit
* koronale Aktivität
* simulierte aktive Regionen
* „Magnetic Jellyfish Event“-Erkennung
* Sonnenrotationsphase
* vorhergesagte Ereignisse

Dummy-Daten:

| Parameter             | Einheit / Typ                     |
| --------------------- | --------------------------------- |
| Sunspot Number        | Zahl                              |
| Mean Magnetic Flux    | Gauss                             |
| Active Region Count   | Zahl                              |
| Flare Probability     | %                                 |
| CME Risk              | niedrig / mittel / hoch           |
| Jellyfish Event Score | 0–100                             |
| Magnetic Complexity   | Alpha / Beta / Beta-Gamma / Delta |
| Solar Wind Estimate   | km/s                              |

---

## 4. Simulated Image Viewer

Ein Bildbereich, der keine echten Sonnenbilder braucht, sondern künstlich generierte Daten anzeigen kann.

Anforderungen:

* Darstellung einer simulierten Sonnenscheibe
* Overlay für aktive Regionen
* Overlay für Magnetfeld-Vektoren
* Markierung von Anomalien
* Umschalten zwischen mehreren Datenprodukten

Datenprodukte:

* White Light View
* Magnetogram View
* Velocity Map
* Flare Risk Map
* Jellyfish Event Overlay
* Instrument Noise Map

Wichtig: Das muss nicht fotorealistisch sein. Für ein Portfolio reicht eine überzeugende technische Visualisierung.

---

## 5. Command Preparation Panel

Ein Bereich, in dem Kommandos vorbereitet, geprüft und simuliert ausgeführt werden.

Keine echte Steuerung, nur Simulation.

Beispielkommandos:

| Kommando                | Beschreibung                               |
| ----------------------- | ------------------------------------------ |
| `SET_MODE_SCIENCE`      | Instrument in Wissenschaftsmodus versetzen |
| `SET_MODE_CALIBRATION`  | Kalibriersequenz starten                   |
| `CAPTURE_MAGNETOGRAM`   | Magnetogramm aufnehmen                     |
| `ADJUST_EXPOSURE`       | Belichtungszeit ändern                     |
| `ENABLE_COMPRESSION`    | Datenkompression aktivieren                |
| `DISABLE_COMPRESSION`   | Datenkompression deaktivieren              |
| `REQUEST_HEALTH_REPORT` | Health-Report abrufen                      |
| `ENTER_SAFE_MODE`       | Safe Mode simulieren                       |
| `RESET_DETECTOR_CHAIN`  | Detektorkette zurücksetzen                 |

Anforderungen:

* Kommandos dürfen nicht sofort ausgeführt werden
* jedes Kommando braucht eine Vorschau
* kritische Kommandos brauchen eine Sicherheitsbestätigung
* ungültige Kommandos sollen blockiert werden
* ausgeführte Kommandos erscheinen im Operations Log
* Kommandos haben Status:

  * `DRAFT`
  * `VALIDATED`
  * `QUEUED`
  * `UPLINKED`
  * `ACKNOWLEDGED`
  * `FAILED`

---

## 6. Operations Log

Ein chronologisches Log aller Ereignisse.

Logeinträge:

* Telemetrie-Warnungen
* Moduswechsel
* simulierte Kommandos
* erkannte Anomalien
* Kommunikationsabbrüche
* Datenprodukt-Erzeugung
* automatische Systementscheidungen

Jeder Eintrag enthält:

* Zeitstempel
* Schweregrad
* Subsystem
* Nachricht
* optionalen Fehlercode

Schweregrade:

* `INFO`
* `NOTICE`
* `WARNING`
* `CRITICAL`
* `COMMAND`
* `SCIENCE_EVENT`

Beispiel:

> `SCIENCE_EVENT | Solar Monitor | Magnetic Jellyfish Event detected in Active Region AR-4242`

---

## 7. Anomaly Detection

Die Anwendung soll einfache Regeln verwenden, um Anomalien in Dummy-Daten zu erkennen.

Beispiele:

## Technische Anomalien

* Detektortemperatur steigt über Grenzwert
* Speicherfüllstand über 90 %
* Strahlungszähler steigt plötzlich stark an
* Datenrate fällt auf 0
* Pointing Error zu hoch
* CPU Load länger als 30 Sekunden über 85 %

## Wissenschaftliche Anomalien

* sehr hohe magnetische Komplexität
* Jellyfish Event Score über 80
* Flare-Wahrscheinlichkeit über 70 %
* plötzlicher Anstieg der Magnetfeldstärke
* mehrere aktive Regionen verschmelzen in der Simulation

---

# Kernanforderungen

## Funktionale Anforderungen

### FR-001: Live-Datenstrom

Die Anwendung muss kontinuierlich Dummy-Telemetrie erzeugen und anzeigen.

### FR-002: Statusampeln

Jeder kritische Telemetriewert muss einen Zustand besitzen:

* normal
* warning
* critical

### FR-003: Historische Verlaufsspeicherung

Die Anwendung muss für ausgewählte Parameter eine kurze Historie halten, zum Beispiel die letzten 60 Werte.

### FR-004: Simulierte Sonnenansicht

Die Anwendung muss eine visuelle Darstellung der Sonnenoberfläche anzeigen.

### FR-005: Datenprodukt-Umschaltung

Der Nutzer muss zwischen verschiedenen simulierten Beobachtungsmodi wechseln können.

### FR-006: Kommandoerstellung

Der Nutzer muss simulierte Instrumentenkommandos erstellen können.

### FR-007: Kommandovalidierung

Kommandos müssen vor Ausführung geprüft werden.

Beispiele:

* `CAPTURE_MAGNETOGRAM` ist nur im Science Mode erlaubt
* `ADJUST_EXPOSURE` darf nur erlaubte Werte verwenden
* `RESET_DETECTOR_CHAIN` ist nicht erlaubt, wenn gerade eine Aufnahme läuft
* `ENTER_SAFE_MODE` ist immer erlaubt

### FR-008: Operations Log

Alle relevanten Ereignisse müssen im Log erscheinen.

### FR-009: Alarmbereich

Aktive Warnungen und kritische Zustände müssen zentral sichtbar sein.

### FR-010: Simulationssteuerung

Der Nutzer muss die Simulation pausieren, fortsetzen und zurücksetzen können.

---

# Nichtfunktionale Anforderungen

## NFR-001: Keine externen Frontend-Frameworks

Die Anwendung soll ohne React, Vue, Angular, Svelte oder ähnliche Frameworks entwickelt werden.

Erlaubt im strengen Modus:

* HTML
* CSS
* JavaScript
* Browser APIs
* SVG
* Canvas
* Web Components optional

Nicht verwenden:

* React
* Vue
* Angular
* Svelte
* jQuery
* Bootstrap
* Tailwind

## NFR-002: Kein Build-System erforderlich

Die Anwendung soll direkt im Browser lauffähig sein.

Beispiel:

* `index.html`
* `styles.css`
* `main.js`
* lokale Datenmodule

## NFR-003: Offline-fähig

Die Demo soll ohne Internet funktionieren.

## NFR-004: Wartbare Struktur

Die Software soll modular aufgebaut sein:

* Datenmodell
* Simulation
* UI Rendering
* Kommandoverarbeitung
* Logging
* Validierung
* Alarmregeln

## NFR-005: Bedienbarkeit

Die UI soll wie ein technisches Kontrollzentrum wirken, aber nicht überladen sein.

## NFR-006: Nachvollziehbarkeit

Jede automatische Entscheidung und jedes Kommando muss im Log nachvollziehbar sein.

## NFR-007: Robustheit

Fehlerhafte Simulationsdaten dürfen die Anwendung nicht abstürzen lassen.

## NFR-008: Performance

Die Anwendung soll auch bei kontinuierlichen Updates flüssig bleiben.

---

# Vorgeschlagene Seitenstruktur

## Variante A: Single-Page Dashboard

Eine Seite mit mehreren Panels:

1. Header / Mission Status
2. Telemetry Cards
3. Solar Activity Monitor
4. Image Viewer
5. Command Panel
6. Operations Log
7. Active Alerts

Das ist für ein Portfolio wahrscheinlich die beste Variante.

---

# UI-Anforderungen

Die Oberfläche soll aussehen wie eine reduzierte Missionskontrolle.

## Layout

* dunkler Hintergrund
* klare Kartenbereiche
* technische Typografie
* Statusfarben
* kompakte Tabellen
* Live-Indikatoren
* keine verspielte App-Ästhetik

## Wichtige UI-Komponenten

* Statuskarten
* Live-Charts
* Log-Tabelle
* Kommandoformular
* Sonnenvisualisierung
* Alarmbanner
* Modusumschalter
* Simulationskontrollen

---

# Dummy-Datenmodell

## Mission State

Enthält:

* mission elapsed time
* spacecraft position
* communication delay
* ground station status
* instrument mode
* current scenario
* simulation speed

## Telemetry Sample

Enthält:

* timestamp
* detector temperature
* optics temperature
* power consumption
* data rate
* storage level
* pointing error
* radiation counter
* voltage
* CPU load
* compression ratio

## Science Sample

Enthält:

* timestamp
* sunspot number
* magnetic flux
* active region count
* flare probability
* CME risk
* jellyfish event score
* magnetic complexity
* solar wind estimate

## Command

Enthält:

* command id
* command type
* parameters
* creation time
* validation status
* execution status
* result message

## Log Entry

Enthält:

* timestamp
* severity
* subsystem
* message
* optional code

---

# Simulationsszenarien

Die Anwendung sollte mehrere Szenarien anbieten.

## Szenario 1: Nominal Science Operations

Alles läuft normal. Das Instrument nimmt regelmäßig Daten auf.

## Szenario 2: Rising Solar Activity

Sonnenflecken, Magnetfeldstärke und Flare-Wahrscheinlichkeit steigen langsam.

## Szenario 3: Radiation Storm

Der Strahlungszähler steigt stark an. Das System empfiehlt Safe Mode.

## Szenario 4: Magnetic Jellyfish Event

Eine ungewöhnliche Magnetfeldstruktur entsteht. Die Software markiert sie als wissenschaftliches Ereignis.

## Szenario 5: Downlink Bottleneck

Der Speicher läuft voll, weil die Datenrate zu niedrig ist.

## Szenario 6: Pointing Instability

Der Pointing Error steigt. Bildqualität und wissenschaftlicher Wert sinken.

---

# Akzeptanzkriterien

Die erste brauchbare Version ist fertig, wenn:

1. die Anwendung ohne Frameworks im Browser startet
2. Live-Dummy-Daten sichtbar aktualisiert werden
3. mindestens zehn Telemetrieparameter angezeigt werden
4. mindestens fünf Wissenschaftsparameter angezeigt werden
5. mindestens drei Szenarien auswählbar sind
6. eine simulierte Sonnenansicht vorhanden ist
7. mindestens fünf Kommandos vorbereitet werden können
8. Kommandos validiert werden
9. Alarme automatisch entstehen
10. alle Ereignisse im Operations Log erscheinen
11. die Simulation pausiert und zurückgesetzt werden kann
12. die Anwendung ohne Internet funktioniert

---

# Bewusst nicht im Umfang

Nicht Teil der ersten Version:

* echtes Backend
* echte ESA/Vigil-Daten
* Authentifizierung
* echte Missionskommandos
* wissenschaftlich korrekte Magnetfeldsimulation
* Datenbank
* Benutzerverwaltung
* Deployment
* 3D-Orbitmodell
* echte FITS-Dateien

Das wäre sonst zu groß und würde vom eigentlichen Ziel ablenken: eine saubere, framework-freie Operations-UI.

---

# Portfolio-Wert

Dieses Projekt wäre für die ausgeschriebene Stelle stark, weil es genau die Schnittstelle trifft:

* Web-Frontend ohne externe Frameworks
* Live-Datenvisualisierung
* Instrumentenbetrieb
* Kommandierung
* Telemetrie
* Testszenarien
* wissenschaftlicher Kontext
* robuste UI-Struktur
* Space-Mission-Feeling

Der stärkste Satz für später im Anschreiben wäre ungefähr:

> Ich habe eine framework-freie browserbasierte Operations-Konsole entwickelt, die Live-Telemetrie, simulierte Sonnenbeobachtungsdaten, Kommandovalidierung, Alarmregeln und ein Operations Log für ein fiktives Weltrauminstrument visualisiert.
