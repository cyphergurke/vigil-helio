const TELEMETRY_NORMAL_RANGES = {
  detectorTemperatureC: [-45, -20],
  opticsBenchTemperatureC: [-10, 20],
  powerConsumptionW: [80, 160],
  dataRateMbps: [0.5, 12],
  onboardStoragePercent: [0, 85],
  pointingErrorArcsec: [0, 4],
  radiationCounterCps: [0, 120],
  instrumentVoltageV: [27, 29],
  cpuLoadPercent: [5, 70],
  compressionRatio: [1.5, 8]
};

const TELEMETRY_ANOMALY_SOURCES = [
  "anomaly.telemetry.detectorTemperatureHigh",
  "anomaly.telemetry.storageHigh",
  "anomaly.telemetry.radiationSpike",
  "anomaly.telemetry.dataRateZero",
  "anomaly.telemetry.pointingErrorHigh",
  "anomaly.telemetry.cpuLoadSustained"
];

export function evaluateTelemetry(sample = {}) {
  return Object.fromEntries(
    Object.entries(TELEMETRY_NORMAL_RANGES).map(([fieldName, [min, max]]) => [
      fieldName,
      getTelemetryStatus(sample[fieldName], min, max)
    ])
  );
}

export function getTelemetryStatus(value, min, max) {
  if (!Number.isFinite(value)) return "critical";

  const range = max - min;
  const warningMargin = range * 0.08;
  const criticalMargin = range * 0.2;

  if (value < min - criticalMargin || value > max + criticalMargin) return "critical";
  if (value < min || value > max) return "warning";
  if (value <= min + warningMargin || value >= max - warningMargin) return "warning";

  return "normal";
}

export function evaluateTelemetryAnomalies(sample = {}, history = {}, { now = sample.timestamp } = {}) {
  const anomalies = [];

  if (isAbove(sample.detectorTemperatureC, -20)) {
    anomalies.push(createTelemetryAnomaly({
      severity: sample.detectorTemperatureC > -16 ? "critical" : "warning",
      subsystem: "Thermal Control",
      code: "TEL_DETECTOR_TEMP_HIGH",
      title: "Detector temperature above limit",
      message: `Detector temperature is ${formatValue(sample.detectorTemperatureC, "C")}.`,
      source: "anomaly.telemetry.detectorTemperatureHigh"
    }));
  }

  if (isAbove(sample.onboardStoragePercent, 90)) {
    anomalies.push(createTelemetryAnomaly({
      severity: sample.onboardStoragePercent >= 95 ? "critical" : "warning",
      subsystem: "Data Handling",
      code: "TEL_STORAGE_HIGH",
      title: "Onboard storage above 90 percent",
      message: `Onboard storage is ${formatValue(sample.onboardStoragePercent, "%")}.`,
      source: "anomaly.telemetry.storageHigh"
    }));
  }

  const radiationSpike = getSharpIncrease(sample.radiationCounterCps, history.radiationCounterCps);
  if (radiationSpike) {
    anomalies.push(createTelemetryAnomaly({
      severity: sample.radiationCounterCps >= 160 ? "critical" : "warning",
      subsystem: "Radiation Monitor",
      code: "TEL_RADIATION_SPIKE",
      title: "Radiation counter rising sharply",
      message: `Radiation counter rose by ${formatValue(radiationSpike.delta, "cps")} to ${formatValue(sample.radiationCounterCps, "cps")}.`,
      source: "anomaly.telemetry.radiationSpike"
    }));
  }

  if (sample.dataRateMbps === 0) {
    anomalies.push(createTelemetryAnomaly({
      severity: "critical",
      subsystem: "Communications",
      code: "TEL_DATA_RATE_ZERO",
      title: "Data rate dropped to zero",
      message: "Instrument data rate is 0 Mbps.",
      source: "anomaly.telemetry.dataRateZero"
    }));
  }

  if (isAbove(sample.pointingErrorArcsec, 4)) {
    anomalies.push(createTelemetryAnomaly({
      severity: sample.pointingErrorArcsec >= 6 ? "critical" : "warning",
      subsystem: "Attitude Control",
      code: "TEL_POINTING_ERROR_HIGH",
      title: "Pointing error above limit",
      message: `Pointing error is ${formatValue(sample.pointingErrorArcsec, "arcsec")}.`,
      source: "anomaly.telemetry.pointingErrorHigh"
    }));
  }

  const cpuLoadDuration = getSustainedDurationAboveThreshold(
    sample.cpuLoadPercent,
    history.cpuLoadPercent,
    85,
    now
  );
  if (cpuLoadDuration >= 30) {
    anomalies.push(createTelemetryAnomaly({
      severity: cpuLoadDuration >= 60 ? "critical" : "warning",
      subsystem: "Onboard Computer",
      code: "TEL_CPU_LOAD_SUSTAINED",
      title: "CPU load sustained above 85 percent",
      message: `CPU load has stayed above 85 percent for ${Math.round(cpuLoadDuration)} seconds.`,
      source: "anomaly.telemetry.cpuLoadSustained"
    }));
  }

  return anomalies;
}

export function getTelemetryAnomalySources() {
  return TELEMETRY_ANOMALY_SOURCES;
}

function createTelemetryAnomaly({ severity, subsystem, code, title, message, source }) {
  return {
    type: "technical",
    severity,
    subsystem,
    code,
    title,
    message,
    source
  };
}

function getSharpIncrease(currentValue, history = []) {
  if (!Number.isFinite(currentValue)) return null;

  const recentValues = history
    .map((point) => point?.value)
    .filter((value) => Number.isFinite(value))
    .slice(-5);

  if (!recentValues.length) return null;

  const previousValue = recentValues.at(-1);
  const baseline = recentValues.reduce((sum, value) => sum + value, 0) / recentValues.length;
  const delta = currentValue - previousValue;
  const baselineDelta = currentValue - baseline;

  if (delta >= 45 || (baselineDelta >= 35 && currentValue >= baseline * 1.6)) {
    return { delta: Math.max(delta, baselineDelta) };
  }

  return null;
}

function getSustainedDurationAboveThreshold(currentValue, history = [], threshold, now) {
  if (!Number.isFinite(currentValue) || currentValue <= threshold) return 0;

  const points = [
    ...history,
    { timestamp: now, value: currentValue }
  ]
    .filter((point) => Number.isFinite(point?.value) && point.timestamp)
    .sort((left, right) => new Date(left.timestamp).getTime() - new Date(right.timestamp).getTime());

  let firstHighTimestamp = null;
  let latestHighTimestamp = null;

  for (let index = points.length - 1; index >= 0; index -= 1) {
    const point = points[index];

    if (point.value <= threshold) break;

    const pointTime = new Date(point.timestamp).getTime();
    if (Number.isNaN(pointTime)) break;

    firstHighTimestamp = pointTime;
    latestHighTimestamp ??= pointTime;
  }

  if (firstHighTimestamp === null || latestHighTimestamp === null) return 0;
  return Math.max(0, (latestHighTimestamp - firstHighTimestamp) / 1000);
}

function isAbove(value, threshold) {
  return Number.isFinite(value) && value > threshold;
}

function formatValue(value, unit) {
  if (!Number.isFinite(value)) return `invalid ${unit}`;
  return `${value} ${unit}`;
}
