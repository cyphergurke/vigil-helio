# Meilensteine: HELIO-ODDITY Console

Dieses Dokument leitet aus den Anforderungen in `docs/requirements.md` eine umsetzbare Roadmap fuer die Vanilla-JavaScript-Webapp ab. Die Reihenfolge ist so gewaehlt, dass zuerst ein stabiles Fundament entsteht und danach die operativen, wissenschaftlichen und interaktiven Funktionen ergaenzt werden.

## M0: Projektgrundlage und statische Shell

**Ziel:** Die Anwendung laeuft direkt im Browser und besitzt eine klare, wartbare Grundstruktur ohne Build-System.

**Umfang:**

* `index.html`, `styles.css` und modulare JavaScript-Dateien anlegen
* Single-Page-Dashboard als Grundlayout vorbereiten
* Bereiche fuer Mission Status, Telemetrie, Solar Monitor, Image Viewer, Command Panel, Operations Log und Active Alerts platzieren
* dunkles Missionskontroll-Design mit Statusfarben und kompakter Informationsdichte definieren
* keine externen Frontend-Frameworks oder CDN-Abhaengigkeiten verwenden

**Akzeptanzkriterien:**

* Die App kann offline durch Oeffnen von `index.html` gestartet werden
* Alle Hauptbereiche sind sichtbar und responsive angeordnet
* HTML, CSS und JavaScript sind in nachvollziehbare Dateien getrennt
* Es werden keine verbotenen Bibliotheken wie React, Vue, Angular, jQuery, Bootstrap oder Tailwind verwendet

## M1: Simulationskern und Datenmodell

**Ziel:** Die App erzeugt kontinuierlich lokale Dummy-Daten fuer Mission, Telemetrie und Wissenschaftswerte.

**Umfang:**

* Datenmodelle fuer Mission State, Telemetry Sample, Science Sample, Command und Log Entry definieren
* Simulations-Ticker implementieren
* Mission elapsed time, Instrumentenmodus, Kommunikationsverzoegerung, Datenrate und Ground-Station-Status simulieren
* Telemetrieparameter mit Normalbereichen erzeugen
* Solar-Activity-Parameter inklusive Jellyfish Event Score erzeugen
* Simulationssteuerung fuer Pause, Fortsetzen und Reset vorbereiten

**Akzeptanzkriterien:**

* Neue Simulationswerte entstehen automatisch in einem festen Intervall
* Die Simulation kann pausiert, fortgesetzt und zurueckgesetzt werden
* Dummy-Daten bleiben lokal im Browser
* Fehlerhafte oder fehlende Simulationswerte bringen die App nicht zum Absturz

## M2: Mission Overview und Live Telemetry Dashboard

**Ziel:** Die technischen Betriebsdaten werden live angezeigt, bewertet und historisiert.

**Umfang:**

* Mission Overview mit Missionszeit, L5-Position, Verbindung, Lichtlaufzeit, Instrumentenmodus, letztem Kontakt, Datenrate, Space-Weather-Level und Alarmstatus rendern
* Telemetrie-Cards fuer alle definierten Parameter erstellen
* Statusampeln fuer `normal`, `warning` und `critical` implementieren
* Zeitstempel und Einheiten fuer jeden Wert anzeigen
* kurze Historie fuer ausgewaehlte Parameter speichern
* einfache Sparkline- oder Mini-Chart-Darstellung fuer Verlaufskurven integrieren

**Akzeptanzkriterien:**

* Alle Telemetrieparameter aus dem Anforderungsdokument sind sichtbar
* Kritische Grenzwerte werden visuell eindeutig markiert
* Ausgewaehlte Werte zeigen die letzten ca. 60 Messpunkte
* Aktualisierungen laufen fluessig und verursachen keine auffaelligen Layout-Spruenge

## M3: Solar Activity Monitor

**Ziel:** Wissenschaftliche Simulationsdaten werden als eigenes Operations-Panel dargestellt.

**Umfang:**

* Sonnenflecken-Index, Magnetfeldstaerke, Flare-Wahrscheinlichkeit, koronale Aktivitaet, aktive Regionen und Sonnenrotationsphase anzeigen
* CME Risk und Magnetic Complexity als gut erkennbare Zustandswerte darstellen
* Jellyfish Event Score berechnen und visualisieren
* vorhergesagte Ereignisse aus Simulationswerten ableiten
* wissenschaftliche Schwellenwerte fuer auffaellige Aktivitaet vorbereiten

**Akzeptanzkriterien:**

* Alle Science-Parameter aus dem Anforderungsdokument werden live aktualisiert
* Hohe Flare-Wahrscheinlichkeit, hoher Jellyfish Event Score und komplexe Magnetfeldzustaende sind visuell erkennbar
* Das Panel wirkt wie ein wissenschaftliches Instrumentenpanel, nicht wie eine generische Statistikseite

## M4: Simulated Image Viewer

**Ziel:** Die App bietet eine ueberzeugende technische Visualisierung der simulierten Sonnenoberflaeche.

**Umfang:**

* Sonnenscheibe mit Canvas oder SVG darstellen
* aktive Regionen, Magnetfeld-Vektoren und Anomalien als Overlays rendern
* Umschaltung zwischen Datenprodukten implementieren:
  * White Light View
  * Magnetogram View
  * Velocity Map
  * Flare Risk Map
  * Jellyfish Event Overlay
  * Instrument Noise Map
* visuelle Darstellung an Science-Sample und aktuelle Simulationslage koppeln

**Akzeptanzkriterien:**

* Mindestens sechs Datenprodukte sind umschaltbar
* Aktive Regionen und Anomalien veraendern sich passend zur Simulation
* Die Visualisierung ist nicht fotorealistisch, wirkt aber technisch plausibel
* Der Viewer bleibt auch bei laufenden Updates performant

## M5: Operations Log und Active Alerts

**Ziel:** Alle relevanten Ereignisse und aktiven Probleme sind zentral nachvollziehbar.

**Umfang:**

* Log-Service fuer chronologische Eintraege implementieren
* Schweregrade `INFO`, `NOTICE`, `WARNING`, `CRITICAL`, `COMMAND` und `SCIENCE_EVENT` unterstuetzen
* Telemetrie-Warnungen, Moduswechsel, Kommandos, Anomalien, Kommunikationsabbrueche und Datenprodukt-Erzeugung protokollieren
* Active-Alerts-Bereich fuer aktuelle Warnungen und kritische Zustaende erstellen
* optionale Fehlercodes in Logeintraegen anzeigen

**Akzeptanzkriterien:**

* Jeder Logeintrag enthaelt Zeitstempel, Schweregrad, Subsystem, Nachricht und optional Fehlercode
* Aktive Alarme sind getrennt vom historischen Log sichtbar
* Automatische Systementscheidungen sind im Log nachvollziehbar
* Wiederkehrende Warnungen werden sinnvoll gehandhabt, ohne das Log unbrauchbar zu fluten

## M6: Anomaly Detection

**Ziel:** Die Simulation erkennt technische und wissenschaftliche Anomalien regelbasiert.

**Umfang:**

* Regeln fuer technische Anomalien implementieren:
  * Detektortemperatur ueber Grenzwert
  * Speicherfuellstand ueber 90 %
  * Strahlungszaehler mit starkem Anstieg
  * Datenrate gleich 0
  * Pointing Error zu hoch
  * CPU Load laenger als 30 Sekunden ueber 85 %
* Regeln fuer wissenschaftliche Anomalien implementieren:
  * sehr hohe magnetische Komplexitaet
  * Jellyfish Event Score ueber 80
  * Flare-Wahrscheinlichkeit ueber 70 %
  * ploetzlicher Anstieg der Magnetfeldstaerke
  * verschmelzende aktive Regionen
* erkannte Anomalien mit Alerts, Log und Visualisierung verbinden

**Akzeptanzkriterien:**

* Jede definierte Beispielanomalie kann durch die Simulation ausgeloest werden
* Technische und wissenschaftliche Anomalien werden unterscheidbar dargestellt
* Kritische Zustaende beeinflussen Mission Overview und Active Alerts
* Anomalie-Erkennung ist robust gegen fehlende oder unplausible Einzelwerte

## M7: Command Preparation Panel

**Ziel:** Nutzer koennen simulierte Instrumentenkommandos vorbereiten, pruefen und ausfuehren.

**Umfang:**

* Kommandoauswahl fuer alle definierten Beispielkommandos anbieten
* Parameterfelder fuer Kommandos mit Eingaben wie Belichtungszeit oder Kompressionsoptionen erstellen
* Kommando-Vorschau vor Ausfuehrung anzeigen
* Validierungsregeln implementieren:
  * `CAPTURE_MAGNETOGRAM` nur im Science Mode
  * `ADJUST_EXPOSURE` nur mit erlaubten Werten
  * `RESET_DETECTOR_CHAIN` nicht waehrend einer Aufnahme
  * `ENTER_SAFE_MODE` immer erlaubt
* Sicherheitsbestaetigung fuer kritische Kommandos einbauen
* Statuskette `DRAFT`, `VALIDATED`, `QUEUED`, `UPLINKED`, `ACKNOWLEDGED`, `FAILED` simulieren

**Akzeptanzkriterien:**

* Kommandos werden niemals direkt ohne Vorschau ausgefuehrt
* Ungueltige Kommandos sind blockiert und zeigen eine konkrete Begruendung
* Kritische Kommandos verlangen eine explizite Sicherheitsbestaetigung
* Ausgefuehrte Kommandos erscheinen mit Statusverlauf im Operations Log
* Kommandos koennen simuliert fehlschlagen und erzeugen nachvollziehbare Logeintraege

## M8: Integration, Robustheit und Portfolio-Polish

**Ziel:** Alle Module arbeiten zusammen und die App wirkt wie eine fertige Portfolio-Demo.

**Umfang:**

* Datenfluss zwischen Simulation, UI, Logging, Alerts, Anomaly Detection und Commands pruefen
* Performance bei kontinuierlichen Updates optimieren
* leere, fehlerhafte und extreme Simulationszustaende abfangen
* UI-Details fuer Kontrollzentrum-Anmutung verfeinern
* Tastatur- und Mausbedienung fuer zentrale Controls pruefen
* README oder kurze Projektdokumentation ergaenzen

**Akzeptanzkriterien:**

* Die App laeuft mehrere Minuten stabil ohne sichtbare Fehler
* Reset bringt Mission State, Telemetrie, Science-Werte, Alerts und Log in einen definierten Zustand
* Die Bedienung bleibt auch bei aktiven Alarmen und laufenden Kommandos verstaendlich
* Der Code ist modular genug, dass Simulation, Rendering, Validierung, Logging und Alarmregeln getrennt nachvollziehbar sind

## M9: Operations-Struktur und Bedienlogik schaerfen

**Ziel:** Die Console soll nicht nur vollstaendig wirken, sondern operativ klarer werden. Hardware-/Instrumentenbetrieb, Solar-Science-Lage und Command-Vorbereitung sollen jeweils eigene, verstaendliche Arbeitsbereiche bekommen.

**Ausgangsproblem:**

* Karten und Widgets wirken teilweise wie gleichwertige Datenkaesten, obwohl manche operative Prioritaet haben.
* Hardware-Alerts und Solar-/Science-Alerts sind fachlich unterschiedlich, werden aber noch zu stark gemeinsam dargestellt.
* Das Command Panel ist funktional vorhanden, aber der Nutzerfuehrung fehlt noch ein klarer Ablauf von Auswahl ueber Validierung bis Uplink.

**Umfang:**

* Informationsarchitektur ueberarbeiten:
  * Hardware / Instrument Health als eigener Arbeitsbereich oder klar getrennte Panel-Gruppe
  * Solar Activity / Science Events als eigener Arbeitsbereich oder klar getrennte Panel-Gruppe
  * Mission Overview als globale Zusammenfassung beibehalten
* Alert-Darstellung fachlich trennen:
  * Hardware Alerts / Instrument Alerts
  * Solar Alerts / Science Events
  * Operations Log bleibt als historischer Gesamtstrom erhalten
* Karten- und Widget-Logik schaerfen:
  * Primaerstatus, Detailwerte, Verlauf und Empfehlung klar unterscheiden
  * unklare oder redundante Karten zusammenfassen
  * Statushierarchie fuer `normal`, `warning`, `critical` konsistent machen
* Command Panel ueberarbeiten:
  * Ablauf sichtbar machen: Select -> Parameter -> Preview -> Validate -> Confirm -> Queue/Uplink
  * erklaeren, warum ein Command gerade blockiert oder erlaubt ist
  * kritische Commands deutlicher markieren
  * letzte Command-History besser lesbar machen

**Akzeptanzkriterien:**

* Hardware- und Solar-Probleme sind auf einen Blick unterscheidbar.
* Nutzer koennen gezielt zu Hardware Health, Solar Activity und Commands wechseln oder diese Bereiche klar getrennt scannen.
* Command Panel ist ohne Kenntnis des Codes verstaendlich bedienbar.
* Alerts verlieren nicht ihre zentrale Sichtbarkeit, sind aber fachlich gruppiert.
* Keine neue externe Abhaengigkeit und keine Abkehr von Vanilla JS.

**Nicht tun:**

* keine neue Backend- oder Routing-Abhaengigkeit
* keine komplette Neuentwicklung des Dashboards
* keine fachliche Vermischung von Hardware-Regeln und Science-Regeln

## Empfohlene Lieferreihenfolge

1. M0 - Projektgrundlage und statische Shell
2. M1 - Simulationskern und Datenmodell
3. M2 - Mission Overview und Live Telemetry Dashboard
4. M5 - Operations Log und Active Alerts
5. M6 - Anomaly Detection
6. M3 - Solar Activity Monitor
7. M4 - Simulated Image Viewer
8. M7 - Command Preparation Panel
9. M8 - Integration, Robustheit und Portfolio-Polish
10. M9 - Operations-Struktur und Bedienlogik schaerfen

M5 und M6 sind bewusst vor den spaeteren Visualisierungen empfohlen, weil Logging und Alarmregeln als Querschnittsfunktionen fast alle weiteren Module stuetzen.
