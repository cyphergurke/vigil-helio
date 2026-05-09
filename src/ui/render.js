import { renderDashboardPanels } from "./dashboardPanels.js";
import { renderMissionOverview } from "./missionOverview.js";
import { renderOperationsLog } from "./operationsLog.js";
import { renderSimulationControls } from "./simulationControls.js";

export function renderApp(state, root = document) {
  renderMissionOverview(root.getElementById("mission-overview"), state);
  renderSimulationControls(root.getElementById("simulation-controls"), state);
  renderDashboardPanels(root, state);
  renderOperationsLog(root.getElementById("operations-log"), state);
}
