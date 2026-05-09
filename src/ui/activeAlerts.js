import { getActiveAlerts } from "../services/alerts.js";
import { formatTimestamp } from "../utils/format.js";

export function renderActiveAlerts(container, state) {
  if (!container) return;

  const activeAlerts = getActiveAlerts(state);
  const highestSeverity = getHighestSeverity(activeAlerts);

  container.innerHTML = `
    <h2>
      Active Alerts
      <span class="status-pill status-${escapeHtml(mapSeverityToStatus(highestSeverity))}">
        ${escapeHtml(formatSummaryLabel(activeAlerts, highestSeverity))}
      </span>
    </h2>
    <div class="alert-list">
      ${activeAlerts.length ? activeAlerts.map(renderAlert).join("") : renderEmptyState()}
    </div>
  `;
}

function renderAlert(alert) {
  const statusClass = mapSeverityToStatus(alert.severity);

  return `
    <article class="alert-row alert-row-${escapeHtml(statusClass)}">
      <div class="alert-row-header">
        <strong>${escapeHtml(alert.title ?? "Active alert")}</strong>
        <span class="status-pill status-${escapeHtml(statusClass)}">${escapeHtml(alert.severity ?? "warning")}</span>
      </div>
      <p>${escapeHtml(alert.message ?? "--")}</p>
      <dl class="alert-meta">
        <div>
          <dt>Type</dt>
          <dd>${escapeHtml(formatCategory(alert.category))}</dd>
        </div>
        <div>
          <dt>Subsystem</dt>
          <dd>${escapeHtml(alert.subsystem ?? "System")}</dd>
        </div>
        <div>
          <dt>Code</dt>
          <dd>${escapeHtml(alert.code ?? "--")}</dd>
        </div>
        <div>
          <dt>Source</dt>
          <dd>${escapeHtml(alert.source ?? "--")}</dd>
        </div>
        <div>
          <dt>Updated</dt>
          <dd>${escapeHtml(formatTimestamp(alert.updatedAt))}</dd>
        </div>
      </dl>
    </article>
  `;
}

function formatCategory(category) {
  if (category === "science") return "Science";
  return "Technical";
}

function renderEmptyState() {
  return `
    <div class="alert-row alert-row-normal">
      <strong>No active alerts</strong>
      <p>Current alert state is clear.</p>
    </div>
  `;
}

function getHighestSeverity(alerts) {
  if (alerts.some((alert) => alert.severity === "critical")) return "critical";
  if (alerts.some((alert) => alert.severity === "warning")) return "warning";
  if (alerts.some((alert) => alert.severity === "notice")) return "notice";
  if (alerts.some((alert) => alert.severity === "info")) return "info";
  return "normal";
}

function mapSeverityToStatus(severity) {
  if (severity === "critical") return "critical";
  if (severity === "warning") return "warning";
  return "normal";
}

function formatSummaryLabel(alerts, severity) {
  if (!alerts.length) return "Clear";
  return `${alerts.length} ${severity}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
