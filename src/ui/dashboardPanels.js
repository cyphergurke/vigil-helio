import { renderTelemetryDashboard } from "./telemetryDashboard.js";
import { renderSolarMonitor } from "./solarMonitor.js";
import { renderImageViewer } from "./imageViewer.js";
import { renderCommandPanel } from "./commandPanel.js";

export function renderDashboardPanels(root = document, state) {
  renderTelemetryDashboard(root.getElementById("telemetry-dashboard"), state);
  renderSolarMonitor(root.getElementById("solar-monitor"), state);
  renderImageViewer(root.getElementById("image-viewer"), state);
  renderCommandPanel(root.getElementById("command-panel"), state);
}
