# Datenmodell

Dieses Dokument beschreibt die geplanten Datenstrukturen der HELIO-ODDITY Console. Die Modelle sind bewusst schlicht gehalten, damit sie direkt in Vanilla JavaScript ohne Build-System nutzbar sind.

## App State

Der zentrale State ist die gemeinsame Wahrheit der Anwendung.

```js
{
  mission: MissionState,
  telemetry: TelemetrySample,
  telemetryHistory: TelemetryHistory,
  science: ScienceSample,
  scienceHistory: ScienceHistory,
  commands: Command[],
  logs: LogEntry[],
  alerts: Alert[],
  simulation: SimulationState,
  ui: UiState
}
```

## SimulationState

```js
{
  running: true,
  speed: 1,
  tickMs: 1000,
  tickCount: 0,
  startedAt: Date,
  lastTickAt: Date | null
}
```

Felder:

* `running`: Simulation laeuft oder ist pausiert
* `speed`: Simulationsgeschwindigkeit
* `tickMs`: Basisintervall in Millisekunden
* `tickCount`: Anzahl ausgefuehrter Ticks
* `startedAt`: Startzeit der Simulation
* `lastTickAt`: Zeitpunkt des letzten Ticks

## MissionState

```js
{
  elapsedSeconds: 0,
  spacecraftPosition: "L5-like orbit",
  communicationDelaySeconds: 300,
  groundStationStatus: "CONNECTED",
  instrumentMode: "NOMINAL",
  lastContactAt: Date,
  dataRateMbps: 0,
  spaceWeatherLevel: "QUIET",
  activeAlarmStatus: "NONE",
  currentScenario: "Baseline operations"
}
```

Erlaubte Instrumentenmodi:

* `NOMINAL`
* `SCIENCE_MODE`
* `CALIBRATION`
* `SAFE_MODE`
* `DOWNLINK_ONLY`
* `ANOMALY_DETECTED`

Moegliche Ground-Station-Status:

* `CONNECTED`
* `DEGRADED`
* `CONTACT_LOST`

Moegliche Space-Weather-Level:

* `QUIET`
* `ELEVATED`
* `STORM`
* `SEVERE`

## TelemetrySample

```js
{
  timestamp: Date,
  detectorTemperatureC: -32.5,
  opticsBenchTemperatureC: 4.2,
  powerConsumptionW: 112,
  dataRateMbps: 4.8,
  onboardStoragePercent: 42,
  pointingErrorArcsec: 1.2,
  radiationCounterCps: 35,
  instrumentVoltageV: 28.1,
  cpuLoadPercent: 28,
  compressionRatio: 3.4
}
```

Normalbereiche:

| Feld | Einheit | Normalbereich |
| --- | ---: | ---: |
| `detectorTemperatureC` | C | -45 bis -20 |
| `opticsBenchTemperatureC` | C | -10 bis +20 |
| `powerConsumptionW` | W | 80 bis 160 |
| `dataRateMbps` | Mbit/s | 0.5 bis 12 |
| `onboardStoragePercent` | % | 0 bis 85 |
| `pointingErrorArcsec` | arcsec | 0 bis 4 |
| `radiationCounterCps` | cps | 0 bis 120 |
| `instrumentVoltageV` | V | 27 bis 29 |
| `cpuLoadPercent` | % | 5 bis 70 |
| `compressionRatio` | x | 1.5 bis 8 |

## TelemetryHistory

```js
{
  detectorTemperatureC: TelemetryPoint[],
  opticsBenchTemperatureC: TelemetryPoint[],
  powerConsumptionW: TelemetryPoint[],
  dataRateMbps: TelemetryPoint[],
  onboardStoragePercent: TelemetryPoint[],
  pointingErrorArcsec: TelemetryPoint[],
  radiationCounterCps: TelemetryPoint[],
  instrumentVoltageV: TelemetryPoint[],
  cpuLoadPercent: TelemetryPoint[],
  compressionRatio: TelemetryPoint[]
}
```

```js
{
  timestamp: Date,
  value: number,
  status: "normal" | "warning" | "critical"
}
```

Historien sollen auf ca. 60 Werte pro Parameter begrenzt werden.

## ScienceSample

```js
{
  timestamp: Date,
  sunspotNumber: 84,
  meanMagneticFluxGauss: 1450,
  activeRegionCount: 6,
  flareProbabilityPercent: 34,
  cmeRisk: "medium",
  jellyfishEventScore: 22,
  magneticComplexity: "Beta-Gamma",
  solarWindEstimateKms: 430,
  solarRotationPhaseDeg: 128,
  predictedEvents: []
}
```

Moegliche `cmeRisk`-Werte:

* `low`
* `medium`
* `high`

Moegliche `magneticComplexity`-Werte:

* `Alpha`
* `Beta`
* `Beta-Gamma`
* `Delta`

## ScienceHistory

```js
{
  sunspotNumber: SciencePoint[],
  meanMagneticFluxGauss: SciencePoint[],
  flareProbabilityPercent: SciencePoint[],
  jellyfishEventScore: SciencePoint[],
  solarWindEstimateKms: SciencePoint[]
}
```

```js
{
  timestamp: Date,
  value: number
}
```

## Alert

```js
{
  id: "alert-0001",
  createdAt: Date,
  updatedAt: Date,
  severity: "warning",
  status: "active",
  subsystem: "Telemetry",
  code: "TEL_DETECTOR_TEMP_HIGH",
  title: "Detector temperature above nominal range",
  message: "Detector temperature is -18.4 C.",
  source: "detectorTemperatureC",
  acknowledged: false
}
```

Erlaubte Severities:

* `info`
* `notice`
* `warning`
* `critical`

Erlaubte Status:

* `active`
* `cleared`

## LogEntry

```js
{
  id: "log-0001",
  timestamp: Date,
  severity: "INFO",
  subsystem: "Simulation",
  message: "Simulation started",
  code: null
}
```

Erlaubte Schweregrade:

* `INFO`
* `NOTICE`
* `WARNING`
* `CRITICAL`
* `COMMAND`
* `SCIENCE_EVENT`

Das Log ist historisch. Alerts sind der aktuelle Problemzustand. Ein Alert kann mehrere Logeintraege verursachen, soll aber nicht bei jedem Tick das Log fluten.

## Command

```js
{
  id: "cmd-0001",
  type: "SET_MODE_SCIENCE",
  parameters: {},
  createdAt: Date,
  validationStatus: "DRAFT",
  executionStatus: "DRAFT",
  resultMessage: null,
  requiresConfirmation: false,
  confirmed: false,
  history: []
}
```

Erlaubte Command-Typen:

* `SET_MODE_SCIENCE`
* `SET_MODE_CALIBRATION`
* `CAPTURE_MAGNETOGRAM`
* `ADJUST_EXPOSURE`
* `ENABLE_COMPRESSION`
* `DISABLE_COMPRESSION`
* `REQUEST_HEALTH_REPORT`
* `ENTER_SAFE_MODE`
* `RESET_DETECTOR_CHAIN`

Erlaubte Status:

* `DRAFT`
* `VALIDATED`
* `QUEUED`
* `UPLINKED`
* `ACKNOWLEDGED`
* `FAILED`

Command-History:

```js
{
  timestamp: Date,
  status: "QUEUED",
  message: "Command queued for simulated uplink"
}
```

## UiState

```js
{
  selectedDataProduct: "WHITE_LIGHT",
  selectedCommandType: "SET_MODE_SCIENCE",
  commandDraftParameters: {},
  activePanel: "dashboard"
}
```

Erlaubte Datenprodukte:

* `WHITE_LIGHT`
* `MAGNETOGRAM`
* `VELOCITY_MAP`
* `FLARE_RISK_MAP`
* `JELLYFISH_OVERLAY`
* `INSTRUMENT_NOISE_MAP`

## Namensregeln

* Interne Feldnamen auf Englisch.
* UI-Texte duerfen Englisch oder Deutsch sein, sollen aber konsistent bleiben.
* Einheiten nicht im Feldnamen verstecken, wenn sie in der UI separat gebraucht werden. Fuer dieses Projekt sind sprechende Felder wie `dataRateMbps` aber akzeptiert.
* Statuswerte als Strings und in Konstanten sammeln, sobald sie mehrfach verwendet werden.

## Reset-Regel

Ein Reset muss neu initialisieren:

* `mission`
* `telemetry`
* `telemetryHistory`
* `science`
* `scienceHistory`
* `commands`
* `alerts`
* `simulation.tickCount`
* relevante `ui`-Auswahlwerte

Das Log darf entweder komplett zurueckgesetzt oder mit einem neuen `NOTICE` fuer den Reset fortgefuehrt werden. Fuer den Start ist ein kompletter Reset plus neuer Logeintrag ausreichend.
