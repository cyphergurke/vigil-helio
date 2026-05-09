import { createInitialState } from "./state/store.js";
import { addLog } from "./services/logger.js";
import { renderApp } from "./ui/render.js";

export function startApp(root = document) {
  const state = createInitialState();
  addLog(state, {
    severity: "INFO",
    subsystem: "Simulation",
    message: "Simulation started"
  });
  renderApp(state, root);
  return state;
}

if (typeof document !== "undefined") {
  globalThis.__HELIO_ODDITY_MODULE_LOADED__ = true;
  startApp(document);
}
