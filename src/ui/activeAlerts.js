import { getActiveAlerts } from "../services/alerts.js";
import { formatTimestamp } from "../utils/format.js";

export function renderActiveAlerts(container, state, options = {}) {
  if (!container) return;

  const activeAlerts = getActiveAlerts(state);
  const visibleAlerts = filterAlerts(activeAlerts, options.category);
  const highestSeverity = getHighestSeverity(activeAlerts);
  const visibleHighestSeverity = getHighestSeverity(visibleAlerts);
  const title = options.title ?? "Active Alerts";

  if (options.category) {
    container.innerHTML = `
      <h2>
        ${escapeHtml(title)}
        <span class="status-pill status-${escapeHtml(mapSeverityToStatus(visibleHighestSeverity))}">
          ${escapeHtml(formatSummaryLabel(visibleAlerts, visibleHighestSeverity))}
        </span>
      </h2>
      <div class="panel-summary">
        <strong>${escapeHtml(formatCategorySummary(options.category, visibleAlerts))}</strong>
        <span>${escapeHtml(formatCategoryDescription(options.category))}</span>
      </div>
      <div class="alert-list">
        ${visibleAlerts.length ? visibleAlerts.map(renderAlert).join("") : renderEmptyState(options.category)}
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <h2>
      Active Alerts
      <span class="status-pill status-${escapeHtml(mapSeverityToStatus(highestSeverity))}">
        ${escapeHtml(formatSummaryLabel(activeAlerts, highestSeverity))}
      </span>
    </h2>
    <div class="panel-summary">
      <strong>${escapeHtml(formatAlertSplit(activeAlerts))}</strong>
      <span>Current alert state is grouped by operational domain. The Operations Log remains the historical combined stream.</span>
    </div>
    <div class="alert-groups">
      ${renderAlertGroup("Hardware / Instrument Alerts", getTechnicalAlerts(activeAlerts), "technical")}
      ${renderAlertGroup("Solar / Science Events", getScienceAlerts(activeAlerts), "science")}
    </div>
  `;
}

function filterAlerts(alerts, category) {
  if (category === "science") return getScienceAlerts(alerts);
  if (category === "technical") return getTechnicalAlerts(alerts);
  return alerts;
}

function renderAlertGroup(title, alerts, category) {
  const highestSeverity = getHighestSeverity(alerts);

  return `
    <section class="alert-group alert-group-${escapeHtml(category)}">
      <div class="alert-group-header">
        <strong>${escapeHtml(title)}</strong>
        <span class="status-pill status-${escapeHtml(mapSeverityToStatus(highestSeverity))}">
          ${escapeHtml(formatSummaryLabel(alerts, highestSeverity))}
        </span>
      </div>
      <div class="alert-list">
        ${alerts.length ? alerts.map(renderAlert).join("") : renderEmptyState(category)}
      </div>
    </section>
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

function renderEmptyState(category = "technical") {
  const label = category === "science" ? "No active science events" : "No active hardware alerts";
  return `
    <div class="alert-row alert-row-normal">
      <strong>${escapeHtml(label)}</strong>
      <p>Current ${escapeHtml(category === "science" ? "science" : "technical")} alert state is clear.</p>
    </div>
  `;
}

function formatCategorySummary(category, alerts) {
  const label = category === "science" ? "solar sensor alerts" : "hardware alerts";
  return `${alerts.length} active ${label}`;
}

function formatCategoryDescription(category) {
  if (category === "science") {
    return "Solar activity, sensor anomalies, flare risk and science event alerts only.";
  }

  return "Hardware, instrument health, telemetry and mission operations alerts only.";
}

function getTechnicalAlerts(alerts) {
  return alerts.filter((alert) => alert.category !== "science");
}

function getScienceAlerts(alerts) {
  return alerts.filter((alert) => alert.category === "science");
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

function formatAlertSplit(alerts) {
  const technicalCount = getTechnicalAlerts(alerts).length;
  const scienceCount = getScienceAlerts(alerts).length;
  return `${technicalCount} technical / ${scienceCount} science active`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
