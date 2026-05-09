import { randomBetween } from "../utils/random.js";

const TELEMETRY_PROFILES = {
  detectorTemperatureC: {
    base: -32.5,
    amplitude: 10.8,
    period: 34,
    noise: 0.8,
    precision: 1,
    min: -49,
    max: -16
  },
  opticsBenchTemperatureC: {
    base: 4.2,
    amplitude: 13.8,
    period: 43,
    noise: 0.7,
    precision: 1,
    min: -13,
    max: 24
  },
  powerConsumptionW: {
    base: 118,
    amplitude: 39,
    period: 27,
    noise: 4,
    precision: 0,
    min: 72,
    max: 174
  },
  dataRateMbps: {
    base: 5.6,
    amplitude: 4.1,
    period: 19,
    noise: 0.55,
    precision: 1,
    min: 0,
    max: 13.8
  },
  onboardStoragePercent: {
    base: 43,
    amplitude: 38,
    period: 61,
    noise: 1.4,
    precision: 0,
    min: 2,
    max: 92
  },
  pointingErrorArcsec: {
    base: 1.35,
    amplitude: 1.05,
    period: 23,
    noise: 0.2,
    precision: 2,
    min: 0.05,
    max: 5.2
  },
  radiationCounterCps: {
    base: 38,
    amplitude: 29,
    period: 31,
    noise: 5,
    precision: 0,
    min: 1,
    max: 138
  },
  instrumentVoltageV: {
    base: 28.1,
    amplitude: 0.98,
    period: 37,
    noise: 0.05,
    precision: 2,
    min: 26.7,
    max: 29.3
  },
  cpuLoadPercent: {
    base: 34,
    amplitude: 32,
    period: 17,
    noise: 4.5,
    precision: 0,
    min: 4,
    max: 82
  },
  compressionRatio: {
    base: 3.8,
    amplitude: 1.9,
    period: 29,
    noise: 0.25,
    precision: 1,
    min: 1.2,
    max: 8.7
  }
};

export const TELEMETRY_FIELDS = Object.keys(TELEMETRY_PROFILES);

export function createTelemetrySample(
  previousSample = {},
  { tickCount = 0, now = new Date().toISOString() } = {}
) {
  const sample = { timestamp: now };

  TELEMETRY_FIELDS.forEach((fieldName, index) => {
    const profile = TELEMETRY_PROFILES[fieldName];
    const previousValue = Number.isFinite(previousSample[fieldName])
      ? previousSample[fieldName]
      : profile.base;
    const generatedValue = generateTelemetryValue(fieldName, profile, previousValue, tickCount, index);

    sample[fieldName] = roundTo(generatedValue, profile.precision);
  });

  return sample;
}

function generateTelemetryValue(fieldName, profile, previousValue, tickCount, index) {
  const scenarioValue = getScenarioValue(fieldName, tickCount);
  if (Number.isFinite(scenarioValue)) return scenarioValue;

  const phase = (tickCount + index * 3) / profile.period;
  const target = profile.base + Math.sin(phase) * profile.amplitude;
  const noisyTarget = target + randomBetween(-profile.noise, profile.noise);
  const outlierOffset = getOutlierOffset(profile, tickCount, index);
  const nextValue = previousValue * 0.68 + (noisyTarget + outlierOffset) * 0.32;

  return clamp(nextValue, profile.min, profile.max);
}

function getScenarioValue(fieldName, tickCount) {
  const phase = tickCount % 140;

  if (fieldName === "detectorTemperatureC" && phase >= 18 && phase <= 20) return -18.2;
  if (fieldName === "onboardStoragePercent" && phase >= 36 && phase <= 39) return 91;
  if (fieldName === "radiationCounterCps" && phase === 54) return 168;
  if (fieldName === "dataRateMbps" && phase >= 66 && phase <= 68) return 0;
  if (fieldName === "pointingErrorArcsec" && phase >= 78 && phase <= 80) return 4.9;
  if (fieldName === "cpuLoadPercent" && phase >= 92 && phase <= 124) return 91;

  return null;
}

function getOutlierOffset(profile, tickCount, index) {
  if (tickCount <= 0) return 0;

  const warmOffset = tickCount % (53 + index * 7) === 0 ? profile.amplitude * 1.15 : 0;
  const coolOffset = tickCount % (71 + index * 5) === 0 ? profile.amplitude * -1 : 0;

  return warmOffset + coolOffset;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function roundTo(value, precision) {
  const factor = 10 ** precision;
  return Math.round(value * factor) / factor;
}
