import { evaluateScienceStatus } from "../rules/scienceRules.js";
import { formatNumber, formatTimestamp } from "../utils/format.js";

const SCIENCE_METRICS = [
  {
    field: "sunspotNumber",
    label: "Sunspot Number",
    unit: "",
    digits: 0
  },
  {
    field: "meanMagneticFluxGauss",
    label: "Mean Magnetic Flux",
    unit: "G",
    digits: 0,
    sparkline: true
  },
  {
    field: "activeRegionCount",
    label: "Active Regions",
    unit: "",
    digits: 0
  },
  {
    field: "flareProbabilityPercent",
    label: "Flare Probability",
    unit: "%",
    digits: 0,
    sparkline: true
  },
  {
    field: "solarWindEstimateKms",
    label: "Solar Wind Estimate",
    unit: "km/s",
    digits: 0,
    sparkline: true
  },
  {
    field: "solarRotationPhaseDeg",
    label: "Rotation Phase",
    unit: "deg",
    digits: 1
  }
];

export function renderSolarMonitor(container, state) {
  if (!container) return;

  const sample = state?.science ?? {};
  const statuses = evaluateScienceStatus(sample);
  const overallStatus = getOverallStatus(statuses);
  const predictedEvents = normalizeEvents(sample.predictedEvents);

  container.innerHTML = `
    <h2>
      Solar Activity
      <span class="status-pill status-${escapeHtml(overallStatus)}">${escapeHtml(overallStatus)}</span>
    </h2>
    <div class="panel-summary">
      <strong>${escapeHtml(formatScienceSummary(statuses, predictedEvents))}</strong>
      <span>Science and space-weather context only. Instrument health remains separated in Technical Operations.</span>
    </div>
    <div class="solar-monitor">
      <div class="science-primary-row">
        ${renderStatusBlock("CME Risk", sample.cmeRisk ?? "--", statuses.cmeRisk)}
        ${renderStatusBlock("Magnetic Complexity", sample.magneticComplexity ?? "--", statuses.magneticComplexity)}
      </div>
      ${renderJellyfishScore(sample, statuses)}
      <div class="science-grid">
        ${SCIENCE_METRICS.map((metric) => renderMetric(metric, sample, statuses, state)).join("")}
      </div>
      ${renderPredictedEvents(predictedEvents, statuses.predictedEvents)}
      <div class="science-timestamp">
        <span>Sample</span>
        <time datetime="${escapeHtml(sample.timestamp ?? "")}">${escapeHtml(formatTimestamp(sample.timestamp))}</time>
      </div>
      <div class="solar-response-grid">
        <section id="science-alerts" class="science-widget-pane" aria-labelledby="science-alerts-title">
          <h2 id="science-alerts-title">Solar Sensor Alerts</h2>
        </section>
        <section id="science-log-stream" class="science-widget-pane" aria-labelledby="science-log-stream-title">
          <h2 id="science-log-stream-title">Science Solar Log</h2>
        </section>
      </div>
    </div>
  `;
}

function renderStatusBlock(label, value, status) {
  return `
    <section class="science-status-block science-status-${escapeHtml(status)}">
      <span class="panel-kicker">${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
    </section>
  `;
}

function renderJellyfishScore(sample, statuses) {
  const score = formatNumber(sample.jellyfishEventScore, { digits: 0 });
  const status = statuses.jellyfishEventScore ?? "normal";

  return `
    <section class="jellyfish-gauge jellyfish-gauge-${escapeHtml(status)}">
      <div>
        <span class="panel-kicker">Jellyfish Event Score</span>
        <strong>${escapeHtml(score)}</strong>
      </div>
      <div class="bar-meter ${escapeHtml(status)}" aria-hidden="true">
        <span style="width: ${escapeHtml(getPercentWidth(sample.jellyfishEventScore))}%"></span>
      </div>
    </section>
  `;
}

function renderMetric(metric, sample, statuses, state) {
  const status = statuses[metric.field] ?? "normal";
  const value = formatNumber(sample[metric.field], { digits: metric.digits });
  const history = state?.scienceHistory?.[metric.field] ?? [];

  return `
    <article class="science-metric science-metric-${escapeHtml(status)}">
      <div class="science-metric-header">
        <span>${escapeHtml(metric.label)}</span>
        <span class="status-light status-light-${escapeHtml(status)}" aria-label="${escapeHtml(status)}"></span>
      </div>
      <div class="science-metric-value">
        <strong>${escapeHtml(value)}</strong>
        ${metric.unit ? `<span>${escapeHtml(metric.unit)}</span>` : ""}
      </div>
      ${metric.sparkline ? renderSparkline(history, metric.label, status) : ""}
    </article>
  `;
}

function renderPredictedEvents(events, status) {
  if (!events.length) {
    return `
      <section class="predicted-events predicted-events-normal">
        <span class="panel-kicker">Predicted Events</span>
        <p>No predicted science events.</p>
      </section>
    `;
  }

  return `
    <section class="predicted-events predicted-events-${escapeHtml(status)}">
      <span class="panel-kicker">Predicted Events</span>
      <ul>
        ${events.map((event) => `<li>${escapeHtml(event.label ?? event.type ?? event)}</li>`).join("")}
      </ul>
    </section>
  `;
}

function normalizeEvents(events) {
  if (Array.isArray(events)) return events;
  if (events === null || events === undefined || events === "") return [];
  return [events];
}

function renderSparkline(history, label, status) {
  const points = getSparklinePoints(history);

  if (points.length < 2) {
    return `
      <div class="sparkline sparkline-empty" aria-label="${escapeHtml(label)} history">
        <span>No history</span>
      </div>
    `;
  }

  return `
    <svg
      class="sparkline sparkline-${escapeHtml(status)}"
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

function getOverallStatus(statuses) {
  const values = Object.values(statuses);
  if (values.includes("critical")) return "critical";
  if (values.includes("warning")) return "warning";
  return "normal";
}

function formatScienceSummary(statuses, predictedEvents) {
  const values = Object.values(statuses);
  const criticalCount = values.filter((status) => status === "critical").length;
  const warningCount = values.filter((status) => status === "warning").length;

  if (criticalCount) return `${criticalCount} critical science indicator${criticalCount === 1 ? "" : "s"}`;
  if (predictedEvents.length) return `${predictedEvents.length} predicted science event${predictedEvents.length === 1 ? "" : "s"}`;
  if (warningCount) return `${warningCount} elevated science indicator${warningCount === 1 ? "" : "s"}`;
  return "Solar situation quiet";
}

function getPercentWidth(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, Math.round(value)));
}

function roundSvgCoordinate(value) {
  return Math.round(value * 10) / 10;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
