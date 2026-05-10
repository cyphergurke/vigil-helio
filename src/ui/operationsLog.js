import { formatTimestamp } from "../utils/format.js";

export function renderOperationsLog(container, state, options = {}) {
  if (!container) return;

  const logs = state?.logs ?? [];
  const scienceLogs = logs.filter(isScienceLog);
  const technicalLogs = logs.filter((entry) => !isScienceLog(entry));
  const title = options.title ?? "Operations Log";

  if (options.category === "technical") {
    container.innerHTML = `
      <h2>${escapeHtml(title)}</h2>
      <div class="log-groups log-groups-single">
        ${renderLogGroup("Technical / Command Log", technicalLogs, "technical")}
      </div>
    `;
    return;
  }

  if (options.category === "science") {
    container.innerHTML = `
      <h2>${escapeHtml(title)}</h2>
      <div class="log-groups log-groups-single">
        ${renderLogGroup("Solar / Science Event Log", scienceLogs, "science")}
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <h2>${escapeHtml(title)}</h2>
    <div class="log-groups">
      ${renderLogGroup("Technical / Command Log", technicalLogs, "technical")}
      ${renderLogGroup("Solar / Science Event Log", scienceLogs, "science")}
    </div>
  `;
}

function renderLogGroup(title, logs, category) {
  const entries = logs.map((entry) => `
    <li class="log-entry log-entry-${escapeHtml(String(entry.severity ?? "INFO").toLowerCase())}">
      <span>${escapeHtml(formatTimestamp(entry.timestamp))}</span>
      <strong>${escapeHtml(entry.severity ?? "INFO")}</strong>
      <span>${escapeHtml(entry.subsystem ?? "System")}</span>
      <span>${escapeHtml(formatCode(entry.code))}</span>
      <span>${escapeHtml(formatMessage(entry))}</span>
    </li>
  `).join("");

  return `
    <section class="log-group log-group-${escapeHtml(category)}">
      <div class="log-group-header">
        <strong>${escapeHtml(title)}</strong>
        <span>${escapeHtml(logs.length)} entries</span>
      </div>
      <ul class="log-list">${entries || renderEmptyLogEntry(category)}</ul>
    </section>
  `;
}

function renderEmptyLogEntry(category = "technical") {
  return `
    <li class="log-entry">
      <span>--</span>
      <strong>INFO</strong>
      <span>${escapeHtml(category === "science" ? "Solar Activity" : "System")}</span>
      <span>--</span>
      <span>No ${escapeHtml(category === "science" ? "science event" : "technical")} log entries</span>
    </li>
  `;
}

function isScienceLog(entry) {
  const severity = String(entry?.severity ?? "").toUpperCase();
  const subsystem = String(entry?.subsystem ?? "").toLowerCase();
  return severity === "SCIENCE_EVENT" || subsystem.includes("solar") || subsystem.includes("science");
}

function formatCode(code) {
  return code === null || code === undefined || code === "" ? "--" : code;
}

function formatMessage(entry) {
  const message = entry.message ?? "--";
  const repeatCount = entry.repeatCount ?? 1;
  return repeatCount > 1 ? `${message} (x${repeatCount})` : message;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
