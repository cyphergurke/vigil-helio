export const MAX_HISTORY_LENGTH = 60;

export const TELEMETRY_HISTORY_FIELDS = [
  "detectorTemperatureC",
  "opticsBenchTemperatureC",
  "powerConsumptionW",
  "dataRateMbps",
  "onboardStoragePercent",
  "pointingErrorArcsec",
  "radiationCounterCps",
  "instrumentVoltageV",
  "cpuLoadPercent",
  "compressionRatio"
];

export const SCIENCE_HISTORY_FIELDS = [
  "sunspotNumber",
  "meanMagneticFluxGauss",
  "flareProbabilityPercent",
  "jellyfishEventScore",
  "solarWindEstimateKms"
];

export const DEFAULT_COMMAND_TYPE = "SET_MODE_SCIENCE";

export function createInitialState() {
  const now = new Date().toISOString();

  return {
    mission: createInitialMissionState(now),
    telemetry: createInitialTelemetrySample(now),
    telemetryHistory: createEmptyHistory(TELEMETRY_HISTORY_FIELDS),
    science: createInitialScienceSample(now),
    scienceHistory: createEmptyHistory(SCIENCE_HISTORY_FIELDS),
    commands: [],
    logs: [],
    alerts: [],
    simulation: createInitialSimulationState(now),
    ui: createInitialUiState()
  };
}

export function resetState() {
  return createInitialState();
}

export function limitHistory(items, maxLength = MAX_HISTORY_LENGTH) {
  return items.slice(Math.max(0, items.length - maxLength));
}

export function addHistoryPoint(history, fieldName, point, maxLength = MAX_HISTORY_LENGTH) {
  return {
    ...history,
    [fieldName]: limitHistory([...(history[fieldName] ?? []), point], maxLength)
  };
}

export function createEmptyHistory(fields) {
  return Object.fromEntries(fields.map((fieldName) => [fieldName, []]));
}

function createInitialSimulationState(now) {
  return {
    running: true,
    speed: 1,
    tickMs: 1000,
    tickCount: 0,
    startedAt: now,
    lastTickAt: null
  };
}

function createInitialMissionState(now) {
  return {
    elapsedSeconds: 0,
    spacecraftPosition: "L5-like orbit",
    communicationDelaySeconds: 300,
    groundStationStatus: "CONNECTED",
    instrumentMode: "NOMINAL",
    pendingInstrumentMode: null,
    acquisitionState: "IDLE",
    scienceCadence: "STOPPED",
    calibrationStatus: "STANDBY",
    compressionEnabled: false,
    exposureMs: 100,
    lastVerifiedCommand: null,
    lastContactAt: now,
    dataRateMbps: 0,
    spaceWeatherLevel: "QUIET",
    activeAlarmStatus: "NONE",
    currentScenario: "Baseline operations"
  };
}

function createInitialTelemetrySample(now) {
  return {
    timestamp: now,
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
  };
}

function createInitialScienceSample(now) {
  return {
    timestamp: now,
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
  };
}

function createInitialUiState() {
  return {
    selectedDataProduct: "WHITE_LIGHT",
    selectedCommandType: DEFAULT_COMMAND_TYPE,
    commandDraftParameters: {},
    commandDraft: null,
    activePanel: "mission"
  };
}
