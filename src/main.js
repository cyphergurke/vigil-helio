import {
  SCIENCE_HISTORY_FIELDS,
  TELEMETRY_HISTORY_FIELDS,
  addHistoryPoint,
  createInitialState,
  resetState
} from "./state/store.js";
import {
  evaluateTelemetry,
  evaluateTelemetryAnomalies,
  getTelemetryAnomalySources
} from "./rules/telemetryRules.js";
import {
  evaluateScienceAnomalies,
  getScienceAnomalySources
} from "./rules/scienceRules.js";
import { syncAnomalyAlerts, syncTelemetryAlerts } from "./services/alerts.js";
import { addLog } from "./services/logger.js";
import { updateMission } from "./simulation/mission.js";
import { createScienceSample } from "./simulation/science.js";
import { createTelemetrySample } from "./simulation/telemetry.js";
import { renderApp } from "./ui/render.js";
import { bindSimulationControls } from "./ui/simulationControls.js";

export function runSimulationTick(state, root = document) {
  if (!state.simulation.running) return state;

  const nextTickCount = state.simulation.tickCount + 1;
  const now = new Date().toISOString();

  state.mission = updateMission(state.mission, {
    deltaSeconds: state.simulation.speed,
    tickCount: nextTickCount,
    now
  });

  const telemetrySample = createTelemetrySample(state.telemetry, {
    tickCount: nextTickCount,
    now
  });
  const telemetryStatuses = evaluateTelemetry(telemetrySample);
  const telemetryAnomalies = evaluateTelemetryAnomalies(telemetrySample, state.telemetryHistory, { now });
  const scienceSample = createScienceSample(state.science, {
    tickCount: nextTickCount,
    now
  });
  const scienceAnomalies = evaluateScienceAnomalies(scienceSample, state.scienceHistory);

  state.telemetry = telemetrySample;
  state.science = scienceSample;
  state.mission.dataRateMbps = telemetrySample.dataRateMbps;
  state.mission.spaceWeatherLevel = deriveSpaceWeatherLevel(scienceSample, scienceAnomalies);
  TELEMETRY_HISTORY_FIELDS.forEach((fieldName) => {
    state.telemetryHistory = addHistoryPoint(state.telemetryHistory, fieldName, {
      timestamp: telemetrySample.timestamp,
      value: telemetrySample[fieldName],
      status: telemetryStatuses[fieldName] ?? "normal"
    });
  });
  SCIENCE_HISTORY_FIELDS.forEach((fieldName) => {
    state.scienceHistory = addHistoryPoint(state.scienceHistory, fieldName, {
      timestamp: scienceSample.timestamp,
      value: scienceSample[fieldName]
    });
  });
  syncTelemetryAlerts(state, telemetryStatuses, telemetrySample);
  syncAnomalyAlerts(state, telemetryAnomalies, getTelemetryAnomalySources());
  syncAnomalyAlerts(state, scienceAnomalies, getScienceAnomalySources());

  state.simulation.tickCount = nextTickCount;
  state.simulation.lastTickAt = now;

  renderApp(state, root);
  return state;
}

export function pauseSimulation(state, root = document) {
  if (!state.simulation.running) return state;

  state.simulation.running = false;
  addLog(state, {
    severity: "NOTICE",
    subsystem: "Simulation",
    message: "Simulation paused"
  });
  renderApp(state, root);
  return state;
}

export function resumeSimulation(state, root = document) {
  if (state.simulation.running) return state;

  state.simulation.running = true;
  addLog(state, {
    severity: "NOTICE",
    subsystem: "Simulation",
    message: "Simulation resumed"
  });
  renderApp(state, root);
  return state;
}

export function resetSimulation(state, root = document) {
  const freshState = resetState();
  Object.keys(state).forEach((key) => {
    delete state[key];
  });
  Object.assign(state, freshState);
  addLog(state, {
    severity: "NOTICE",
    subsystem: "Simulation",
    message: "Simulation reset"
  });
  renderApp(state, root);
  return state;
}

export function startApp(root = document) {
  const state = createInitialState();
  addLog(state, {
    severity: "INFO",
    subsystem: "Simulation",
    message: "Simulation started"
  });
  renderApp(state, root);
  bindSimulationControls(root.getElementById("simulation-controls"), {
    pause: () => pauseSimulation(state, root),
    resume: () => resumeSimulation(state, root),
    reset: () => resetSimulation(state, root)
  });

  setInterval(() => {
    runSimulationTick(state, root);
  }, state.simulation.tickMs);

  globalThis.__HELIO_ODDITY_STATE__ = state;

  return state;
}

if (typeof document !== "undefined") {
  globalThis.__HELIO_ODDITY_MODULE_LOADED__ = true;
  startApp(document);
}

function deriveSpaceWeatherLevel(scienceSample, scienceAnomalies = []) {
  if (scienceAnomalies.some((anomaly) => anomaly.severity === "critical")) return "SEVERE";
  if (scienceSample.cmeRisk === "high" || scienceAnomalies.length > 0) return "STORM";
  if (scienceSample.cmeRisk === "medium" || scienceSample.flareProbabilityPercent > 45) return "ELEVATED";
  return "QUIET";
}
