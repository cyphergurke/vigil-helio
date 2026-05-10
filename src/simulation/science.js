import { randomBetween } from "../utils/random.js";

const COMPLEXITY_LEVELS = ["Alpha", "Beta", "Beta-Gamma", "Delta"];

export function createScienceSample(
  previousSample = {},
  { tickCount = 0, now = new Date().toISOString() } = {}
) {
  previousSample = previousSample ?? {};

  const jellyfishSurge = isInWindow(tickCount, 47, 4);
  const flareSurge = isInWindow(tickCount, 59, 5);
  const fluxSurge = isInWindow(tickCount, 71, 3);
  const activeRegionsMerging = isInWindow(tickCount, 83, 3);

  const sunspotNumber = roundTo(generateSmoothValue(previousSample.sunspotNumber, 84, 46, 37, 4, tickCount, 20, 170), 0);
  const meanMagneticFluxGauss = roundTo(
    clamp(
      generateSmoothValue(previousSample.meanMagneticFluxGauss, 1450, 520, 43, 55, tickCount, 600, 2700)
        + (fluxSurge ? 430 : 0),
      600,
      2700
    ),
    0
  );
  const flareProbabilityPercent = roundTo(
    clamp(
      generateSmoothValue(previousSample.flareProbabilityPercent, 34, 30, 29, 4, tickCount, 2, 96)
        + (flareSurge ? 36 : 0),
      0,
      100
    ),
    0
  );
  const jellyfishEventScore = roundTo(
    clamp(
      generateSmoothValue(previousSample.jellyfishEventScore, 22, 42, 31, 5, tickCount, 0, 100)
        + (jellyfishSurge ? 38 : 0),
      0,
      100
    ),
    0
  );
  const activeRegionCount = roundTo(
    generateSmoothValue(previousSample.activeRegionCount, 6, 3, 53, 1, tickCount, 1, 12),
    0
  );
  const solarWindEstimateKms = roundTo(
    generateSmoothValue(previousSample.solarWindEstimateKms, 430, 130, 41, 18, tickCount, 280, 760),
    0
  );
  const solarRotationPhaseDeg = roundTo(((previousSample.solarRotationPhaseDeg ?? 128) + 1.9) % 360, 1);
  const magneticComplexity = getMagneticComplexity(meanMagneticFluxGauss, flareProbabilityPercent, tickCount);
  const predictedEvents = getPredictedEvents({
    jellyfishEventScore,
    flareProbabilityPercent,
    activeRegionsMerging
  });

  return {
    timestamp: now,
    sunspotNumber,
    meanMagneticFluxGauss,
    activeRegionCount,
    flareProbabilityPercent,
    cmeRisk: getCmeRisk(flareProbabilityPercent, meanMagneticFluxGauss),
    jellyfishEventScore,
    magneticComplexity,
    solarWindEstimateKms,
    solarRotationPhaseDeg,
    activeRegionsMerging,
    predictedEvents
  };
}

function generateSmoothValue(previousValue, base, amplitude, period, noise, tickCount, min, max) {
  const previous = Number.isFinite(previousValue) ? previousValue : base;
  const target = base + Math.sin(tickCount / period) * amplitude + randomBetween(-noise, noise);
  return clamp(previous * 0.62 + target * 0.38, min, max);
}

function getMagneticComplexity(meanMagneticFluxGauss, flareProbabilityPercent, tickCount) {
  if (meanMagneticFluxGauss > 2150 || flareProbabilityPercent > 82 || isInWindow(tickCount, 67, 5)) {
    return "Delta";
  }

  if (meanMagneticFluxGauss > 1650 || flareProbabilityPercent > 58) return "Beta-Gamma";
  if (meanMagneticFluxGauss > 1050) return "Beta";
  return COMPLEXITY_LEVELS[0];
}

function getCmeRisk(flareProbabilityPercent, meanMagneticFluxGauss) {
  if (flareProbabilityPercent > 72 || meanMagneticFluxGauss > 2100) return "high";
  if (flareProbabilityPercent > 38 || meanMagneticFluxGauss > 1500) return "medium";
  return "low";
}

function getPredictedEvents({ jellyfishEventScore, flareProbabilityPercent, activeRegionsMerging }) {
  const events = [];

  if (jellyfishEventScore > 80) {
    events.push({ type: "JELLYFISH_EVENT", label: "Magnetic Jellyfish Event" });
  }

  if (flareProbabilityPercent > 70) {
    events.push({ type: "FLARE_WARNING", label: "Flare precursor warning" });
  }

  if (activeRegionsMerging) {
    events.push({ type: "ACTIVE_REGION_MERGE", label: "Active regions merging" });
  }

  return events;
}

function isInWindow(tickCount, period, width) {
  if (tickCount < period) return false;
  const phase = tickCount % period;
  return phase > 0 && phase <= width;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function roundTo(value, precision) {
  const factor = 10 ** precision;
  return Math.round(value * factor) / factor;
}
