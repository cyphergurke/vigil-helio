import { renderTelemetryDashboard } from "./telemetryDashboard.js";
import { formatNumber } from "../utils/format.js";

export function renderDashboardPanels(root = document, state) {
  renderTelemetryDashboard(root.getElementById("telemetry-dashboard"), state);
  renderSolarMonitor(root.getElementById("solar-monitor"), state);
  renderImageViewer(root.getElementById("image-viewer"));
  renderCommandPanel(root.getElementById("command-panel"));
}

function renderSolarMonitor(container, state) {
  if (!container) return;

  const science = state?.science ?? {};
  const status = getSolarMonitorStatus(science, state?.alerts ?? []);
  const predictedEvents = science.predictedEvents ?? [];

  container.innerHTML = `
    <h2>Solar Monitor <span class="status-pill status-${escapeHtml(status)}">${escapeHtml(status)}</span></h2>
    <div class="panel-stack">
      <div class="solar-strip">
        <div>
          <span class="panel-kicker">Sunspots</span>
          <strong>${escapeHtml(formatNumber(science.sunspotNumber))}</strong>
        </div>
        <div>
          <span class="panel-kicker">Flux</span>
          <strong>${escapeHtml(formatNumber(science.meanMagneticFluxGauss))} G</strong>
        </div>
        <div>
          <span class="panel-kicker">Flare Risk</span>
          <strong>${escapeHtml(formatNumber(science.flareProbabilityPercent))}%</strong>
        </div>
        <div>
          <span class="panel-kicker">Jellyfish</span>
          <strong>${escapeHtml(formatNumber(science.jellyfishEventScore))}</strong>
        </div>
      </div>
      <div class="command-preview">
        <span>Magnetic Complexity</span>
        <strong>${escapeHtml(science.magneticComplexity ?? "--")}</strong>
      </div>
      <p class="placeholder">${escapeHtml(formatPredictedEvents(predictedEvents))}</p>
    </div>
  `;
}

function renderImageViewer(container) {
  if (!container) return;

  container.innerHTML = `
    <h2>Image Viewer <span class="status-pill status-normal">Standby</span></h2>
    <div class="panel-stack">
      <div class="image-frame" aria-label="Simulated solar product placeholder">
        <div class="image-target"></div>
      </div>
      <p class="placeholder">Product: MAGPIE photosphere preview</p>
    </div>
  `;
}

function renderCommandPanel(container) {
  if (!container) return;

  container.innerHTML = `
    <h2>Command Panel <span class="status-pill status-normal">Draft</span></h2>
    <div class="panel-stack">
      <div class="command-preview">
        <span>Selected command</span>
        <strong>REQUEST_HEALTH_REPORT</strong>
      </div>
      <div class="input-row">
        <label>
          <span class="field-label">Parameter Set</span>
          <input class="text-field" type="text" value="health.quicklook" readonly>
        </label>
        <button class="button button-secondary" type="button">Queue Draft</button>
      </div>
    </div>
  `;
}

function getSolarMonitorStatus(science, alerts) {
  const hasCriticalScienceAlert = alerts.some((alert) => (
    alert.status === "active"
    && alert.category === "science"
    && alert.severity === "critical"
  ));
  const hasScienceAlert = alerts.some((alert) => alert.status === "active" && alert.category === "science");

  if (hasCriticalScienceAlert) return "critical";
  if (hasScienceAlert || science.cmeRisk === "high") return "warning";
  return "normal";
}

function formatPredictedEvents(events) {
  if (!events.length) return "No predicted science events.";
  return events.map((event) => event.label ?? event.type ?? event).join(", ");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
