import { createInitialState } from "./state/store.js";
import { addLog } from "./services/logger.js";
import { updateMission } from "./simulation/mission.js";
import { renderApp } from "./ui/render.js";

export function runSimulationTick(state, root = document) {
  if (!state.simulation.running) return state;

  const nextTickCount = state.simulation.tickCount + 1;
  const now = new Date().toISOString();

  state.mission = updateMission(state.mission, {
    deltaSeconds: state.simulation.speed,
    tickCount: nextTickCount,
    now
  });
  state.simulation.tickCount = nextTickCount;
  state.simulation.lastTickAt = now;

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
