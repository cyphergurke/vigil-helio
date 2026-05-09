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
