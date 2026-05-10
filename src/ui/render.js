import { renderDashboardPanels } from "./dashboardPanels.js";
import { renderActiveAlerts } from "./activeAlerts.js";
import { renderMissionOverview } from "./missionOverview.js";
import { renderOperationsLog } from "./operationsLog.js";
import { renderSimulationControls } from "./simulationControls.js";

export function renderApp(state, root = document) {
  renderDashboardPageState(root, state);
  renderMissionOverview(root.getElementById("mission-overview"), state);
  renderSimulationControls(root.getElementById("simulation-controls"), state);
  renderDashboardPanels(root, state);
  renderActiveAlerts(root.getElementById("hardware-alerts"), state, {
    category: "technical",
    title: "Hardware Alerts"
  });
  renderActiveAlerts(root.getElementById("science-alerts"), state, {
    category: "science",
    title: "Solar Sensor Alerts"
  });
  renderOperationsLog(root.getElementById("hardware-log"), state, {
    category: "technical",
    title: "Hardware / Command Log"
  });
  renderOperationsLog(root.getElementById("science-log-stream"), state, {
    category: "science",
    title: "Science Solar Log"
  });
}

function renderDashboardPageState(root, state) {
  const activePanel = state?.ui?.activePanel === "science" ? "science" : "mission";

  root.querySelectorAll("[data-page]").forEach((page) => {
    page.hidden = page.dataset.page !== activePanel;
  });

  root.querySelectorAll("[data-page-target]").forEach((button) => {
    const isActive = button.dataset.pageTarget === activePanel;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-current", isActive ? "page" : "false");
  });
}
