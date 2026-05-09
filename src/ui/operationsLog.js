import { formatTimestamp } from "../utils/format.js";

export function renderOperationsLog(container, state) {
  if (!container) return;

  const entries = state.logs.map((entry) => `
    <li class="log-entry">
      <span>${formatTimestamp(entry.timestamp)}</span>
      <strong>${entry.severity}</strong>
      <span>${entry.subsystem}</span>
      <span>${entry.message}</span>
    </li>
  `).join("");

  container.innerHTML = `
    <h2>Operations Log</h2>
    <ul class="log-list">${entries}</ul>
  `;
}
