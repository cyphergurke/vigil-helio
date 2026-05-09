import { formatTimestamp } from "../utils/format.js";

export function renderOperationsLog(container, state) {
  if (!container) return;

  const logs = state?.logs ?? [];
  const entries = logs.map((entry) => `
    <li class="log-entry log-entry-${escapeHtml(String(entry.severity ?? "INFO").toLowerCase())}">
      <span>${escapeHtml(formatTimestamp(entry.timestamp))}</span>
      <strong>${escapeHtml(entry.severity ?? "INFO")}</strong>
      <span>${escapeHtml(entry.subsystem ?? "System")}</span>
      <span>${escapeHtml(formatCode(entry.code))}</span>
      <span>${escapeHtml(formatMessage(entry))}</span>
    </li>
  `).join("");

  container.innerHTML = `
    <h2>Operations Log</h2>
    <ul class="log-list">${entries || renderEmptyLogEntry()}</ul>
  `;
}

function renderEmptyLogEntry() {
  return `
    <li class="log-entry">
      <span>--</span>
      <strong>INFO</strong>
      <span>System</span>
      <span>--</span>
      <span>No log entries</span>
    </li>
  `;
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
