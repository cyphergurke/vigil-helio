import { evaluateTelemetry } from "../rules/telemetryRules.js";
import { formatNumber, formatTimestamp } from "../utils/format.js";

const TELEMETRY_CARDS = [
  {
    field: "detectorTemperatureC",
    label: "Detector Temperature",
    unit: "C",
    digits: 1,
    sparkline: true,
    purpose: "Detector safety",
    impact: "Thermal drift can suspend science acquisition."
  },
  {
    field: "opticsBenchTemperatureC",
    label: "Optics Bench Temperature",
    unit: "C",
    digits: 1,
    purpose: "Optical stability",
    impact: "Bench drift reduces image calibration confidence."
  },
  {
    field: "powerConsumptionW",
    label: "Power Consumption",
    unit: "W",
    digits: 0,
    purpose: "Power margin",
    impact: "Out-of-family power can force mode changes."
  },
  {
    field: "dataRateMbps",
    label: "Data Rate",
    unit: "Mbit/s",
    digits: 1,
    sparkline: true,
    purpose: "Downlink capacity",
    impact: "Low rate delays image product return."
  },
  {
    field: "onboardStoragePercent",
    label: "Onboard Storage",
    unit: "%",
    digits: 0,
    sparkline: true,
    purpose: "Storage pressure",
    impact: "High fill level risks acquisition pauses."
  },
  {
    field: "pointingErrorArcsec",
    label: "Pointing Error",
    unit: "arcsec",
    digits: 2,
    purpose: "Pointing quality",
    impact: "Poor pointing degrades science products."
  },
  {
    field: "radiationCounterCps",
    label: "Radiation Counter",
    unit: "cps",
    digits: 0,
    sparkline: true,
    purpose: "Radiation environment",
    impact: "Radiation spikes can protectively limit operations."
  },
  {
    field: "instrumentVoltageV",
    label: "Instrument Voltage",
    unit: "V",
    digits: 2,
    purpose: "Power bus health",
    impact: "Voltage excursions can invalidate commands."
  },
  {
    field: "cpuLoadPercent",
    label: "CPU Load",
    unit: "%",
    digits: 0,
    sparkline: true,
    purpose: "Onboard processing",
    impact: "Sustained load can delay compression and products."
  },
  {
    field: "compressionRatio",
    label: "Compression Ratio",
    unit: "x",
    digits: 1,
    purpose: "Data handling",
    impact: "Compression affects rate, storage and product fidelity."
  }
];

export function renderTelemetryDashboard(container, state) {
  if (!container) return;

  const sample = state?.telemetry ?? {};
  const statuses = evaluateTelemetry(sample);
  const overallStatus = getOverallStatus(statuses);

  container.innerHTML = `
    <h2>
      Instrument Health
      <span class="status-pill status-${overallStatus}">${escapeHtml(overallStatus)}</span>
    </h2>
    <div class="panel-summary">
      <strong>${escapeHtml(formatHealthSummary(statuses))}</strong>
      <span>Hardware and instrument telemetry only. Solar activity is tracked in the Science Situation workspace.</span>
    </div>
    <div class="telemetry-grid">
      ${TELEMETRY_CARDS.map((card) => renderTelemetryCard(card, sample, statuses, state)).join("")}
    </div>
  `;
}

function renderTelemetryCard(card, sample, statuses, state) {
  const status = statuses[card.field] ?? "critical";
  const value = formatNumber(sample[card.field], { digits: card.digits });
  const timestamp = formatTimestamp(sample.timestamp);
  const history = state?.telemetryHistory?.[card.field] ?? [];

  return `
    <article class="telemetry-card telemetry-card-${status}">
      <div class="telemetry-card-header">
        <span class="telemetry-name">${escapeHtml(card.label)}</span>
        <span class="status-light status-light-${status}" aria-label="${escapeHtml(status)}"></span>
      </div>
      <div class="telemetry-value">
        <strong>${escapeHtml(value)}</strong>
        <span>${escapeHtml(card.unit)}</span>
      </div>
      <div class="telemetry-meta">
        <span>Status</span>
        <strong class="status-text-${status}">${escapeHtml(status)}</strong>
      </div>
      <div class="telemetry-purpose">
        <span>${escapeHtml(card.purpose)}</span>
        <p>${escapeHtml(card.impact)}</p>
      </div>
      <div class="telemetry-meta">
        <span>Sample</span>
        <time datetime="${escapeHtml(sample.timestamp ?? "")}">${escapeHtml(timestamp)}</time>
      </div>
      ${card.sparkline ? renderSparkline(history, card.label, status) : ""}
    </article>
  `;
}

function renderSparkline(history, label, status) {
  const points = getSparklinePoints(history);
  const latestStatus = getLatestHistoryStatus(history) ?? status;

  if (points.length < 2) {
    return `
      <div class="sparkline sparkline-empty" aria-label="${escapeHtml(label)} history">
        <span>No history</span>
      </div>
    `;
  }

  return `
    <svg
      class="sparkline sparkline-${latestStatus}"
      viewBox="0 0 100 28"
      preserveAspectRatio="none"
      role="img"
      aria-label="${escapeHtml(label)} recent history"
    >
      <polyline points="${escapeHtml(points.join(" "))}"></polyline>
    </svg>
  `;
}

function getSparklinePoints(history) {
  const values = history
    .map((point) => point?.value)
    .filter((value) => Number.isFinite(value));

  if (values.length < 2) return [];

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const lastIndex = values.length - 1;

  return values.map((value, index) => {
    const x = lastIndex === 0 ? 0 : (index / lastIndex) * 100;
    const y = 26 - ((value - min) / range) * 24;

    return `${roundSvgCoordinate(x)},${roundSvgCoordinate(y)}`;
  });
}

function getLatestHistoryStatus(history) {
  const latestPoint = history.at(-1);
  return latestPoint?.status;
}

function roundSvgCoordinate(value) {
  return Math.round(value * 10) / 10;
}

function getOverallStatus(statuses) {
  const values = Object.values(statuses);
  if (values.includes("critical")) return "critical";
  if (values.includes("warning")) return "warning";
  return "normal";
}

function formatHealthSummary(statuses) {
  const values = Object.values(statuses);
  const criticalCount = values.filter((status) => status === "critical").length;
  const warningCount = values.filter((status) => status === "warning").length;

  if (criticalCount) return `${criticalCount} critical technical channel${criticalCount === 1 ? "" : "s"}`;
  if (warningCount) return `${warningCount} warning technical channel${warningCount === 1 ? "" : "s"}`;
  return "All technical channels nominal";
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
