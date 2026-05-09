import { renderDashboardPanels } from "./dashboardPanels.js";
import { renderActiveAlerts } from "./activeAlerts.js";
import { renderMissionOverview } from "./missionOverview.js";
import { renderOperationsLog } from "./operationsLog.js";
import { renderSimulationControls } from "./simulationControls.js";

export function renderApp(state, root = document) {
  renderMissionOverview(root.getElementById("mission-overview"), state);
  renderSimulationControls(root.getElementById("simulation-controls"), state);
  renderDashboardPanels(root, state);
  renderActiveAlerts(root.getElementById("active-alerts"), state);
  renderOperationsLog(root.getElementById("operations-log"), state);
}
