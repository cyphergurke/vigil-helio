const SCIENCE_ANOMALY_SOURCES = [
  "anomaly.science.magneticComplexityHigh",
  "anomaly.science.jellyfishEventHigh",
  "anomaly.science.flareProbabilityHigh",
  "anomaly.science.magneticFluxSpike",
  "anomaly.science.activeRegionsMerging"
];

export function evaluateScienceStatus(sample = {}) {
  return {
    sunspotNumber: getNumericStatus(sample.sunspotNumber, 130, 160),
    meanMagneticFluxGauss: getNumericStatus(sample.meanMagneticFluxGauss, 1700, 2200),
    activeRegionCount: getNumericStatus(sample.activeRegionCount, 8, 11),
    flareProbabilityPercent: getNumericStatus(sample.flareProbabilityPercent, 55, 75),
    cmeRisk: getCmeRiskStatus(sample.cmeRisk),
    jellyfishEventScore: getNumericStatus(sample.jellyfishEventScore, 60, 80),
    magneticComplexity: getMagneticComplexityStatus(sample.magneticComplexity),
    solarWindEstimateKms: getNumericStatus(sample.solarWindEstimateKms, 560, 680),
    solarRotationPhaseDeg: "normal",
    predictedEvents: (sample.predictedEvents ?? []).length ? "warning" : "normal"
  };
}

export function evaluateScienceAnomalies(sample = {}, history = {}) {
  const anomalies = [];

  if (sample.magneticComplexity === "Delta") {
    anomalies.push(createScienceAnomaly({
      severity: "critical",
      code: "SCI_MAG_COMPLEXITY_DELTA",
      title: "Very high magnetic complexity",
      message: "Magnetic complexity reached Delta classification.",
      source: "anomaly.science.magneticComplexityHigh"
    }));
  }

  if (isAbove(sample.jellyfishEventScore, 80)) {
    anomalies.push(createScienceAnomaly({
      severity: sample.jellyfishEventScore >= 92 ? "critical" : "warning",
      code: "SCI_JELLYFISH_EVENT",
      title: "Magnetic Jellyfish Event score high",
      message: `Jellyfish Event Score is ${formatValue(sample.jellyfishEventScore, "")}.`,
      source: "anomaly.science.jellyfishEventHigh"
    }));
  }

  if (isAbove(sample.flareProbabilityPercent, 70)) {
    anomalies.push(createScienceAnomaly({
      severity: sample.flareProbabilityPercent >= 85 ? "critical" : "warning",
      code: "SCI_FLARE_PROBABILITY_HIGH",
      title: "Flare probability above 70 percent",
      message: `Flare probability is ${formatValue(sample.flareProbabilityPercent, "%")}.`,
      source: "anomaly.science.flareProbabilityHigh"
    }));
  }

  const fluxSpike = getSharpFluxIncrease(sample.meanMagneticFluxGauss, history.meanMagneticFluxGauss);
  if (fluxSpike) {
    anomalies.push(createScienceAnomaly({
      severity: sample.meanMagneticFluxGauss >= 2400 ? "critical" : "warning",
      code: "SCI_MAG_FLUX_SPIKE",
      title: "Magnetic field strength rising sharply",
      message: `Mean magnetic flux rose by ${formatValue(fluxSpike.delta, "G")} to ${formatValue(sample.meanMagneticFluxGauss, "G")}.`,
      source: "anomaly.science.magneticFluxSpike"
    }));
  }

  if (hasActiveRegionMerge(sample)) {
    anomalies.push(createScienceAnomaly({
      severity: "warning",
      code: "SCI_ACTIVE_REGIONS_MERGING",
      title: "Active regions merging in simulation",
      message: "Solar activity model reports merging active regions.",
      source: "anomaly.science.activeRegionsMerging"
    }));
  }

  return anomalies;
}

export function getScienceAnomalySources() {
  return SCIENCE_ANOMALY_SOURCES;
}

function createScienceAnomaly({ severity, code, title, message, source }) {
  return {
    type: "science",
    severity,
    subsystem: "Solar Activity",
    code,
    title,
    message,
    source,
    logSeverity: "SCIENCE_EVENT"
  };
}

function getSharpFluxIncrease(currentValue, history = []) {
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

  if (delta >= 350 || (baselineDelta >= 300 && currentValue >= baseline * 1.18)) {
    return { delta: Math.max(delta, baselineDelta) };
  }

  return null;
}

function hasActiveRegionMerge(sample) {
  if (sample.activeRegionsMerging === true) return true;
  return (sample.predictedEvents ?? []).some((event) => {
    const type = typeof event === "string" ? event : event?.type;
    return type === "ACTIVE_REGION_MERGE";
  });
}

function isAbove(value, threshold) {
  return Number.isFinite(value) && value > threshold;
}

function formatValue(value, unit) {
  if (!Number.isFinite(value)) return `invalid ${unit}`;
  return `${value}${unit ? ` ${unit}` : ""}`;
}

function getNumericStatus(value, warningThreshold, criticalThreshold) {
  if (!Number.isFinite(value)) return "critical";
  if (value >= criticalThreshold) return "critical";
  if (value >= warningThreshold) return "warning";
  return "normal";
}

function getCmeRiskStatus(cmeRisk) {
  if (cmeRisk === "high") return "critical";
  if (cmeRisk === "medium") return "warning";
  return "normal";
}

function getMagneticComplexityStatus(magneticComplexity) {
  if (magneticComplexity === "Delta") return "critical";
  if (magneticComplexity === "Beta-Gamma") return "warning";
  return "normal";
}
