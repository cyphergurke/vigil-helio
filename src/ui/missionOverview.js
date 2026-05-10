import { formatDuration, formatNumber, formatTimestamp } from "../utils/format.js";

const PLACEHOLDER = "--";

export function renderMissionOverview(container, state) {
  if (!container) return;

  const mission = state?.mission ?? {};
  const metrics = [
    ["MET", formatDuration(mission.elapsedSeconds)],
    ["Position", formatValue(mission.spacecraftPosition)],
    ["Connection", formatValue(mission.groundStationStatus)],
    ["Delay", formatWithUnit(mission.communicationDelaySeconds, "s")],
    ["Mode", formatValue(mission.instrumentMode)],
    ["Pending Mode", formatValue(mission.pendingInstrumentMode)],
    ["Acquisition", formatValue(mission.acquisitionState)],
    ["Science Cadence", formatValue(mission.scienceCadence)],
    ["Calibration", formatValue(mission.calibrationStatus)],
    ["Last Contact", formatTimestamp(mission.lastContactAt)],
    ["Data Rate", formatWithUnit(mission.dataRateMbps, "Mbps", 1)],
    ["Space Weather", formatValue(mission.spaceWeatherLevel)],
    ["Alarm Status", formatValue(mission.activeAlarmStatus)]
  ];

  container.innerHTML = `
    <h2>Mission Overview</h2>
    <dl class="metric-grid">
      ${metrics.map(([label, value]) => renderMetric(label, value)).join("")}
    </dl>
  `;
}

function renderMetric(label, value) {
  return `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`;
}

function formatValue(value) {
  return value === null || value === undefined || value === "" ? PLACEHOLDER : String(value);
}

function formatWithUnit(value, unit, digits = 0) {
  const formattedValue = formatNumber(value, { digits });
  return formattedValue === PLACEHOLDER ? PLACEHOLDER : `${formattedValue} ${unit}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
