export function updateMission(mission, { deltaSeconds = 1, tickCount = 0, now = new Date().toISOString() } = {}) {
  const delayVariation = Math.round(Math.sin(tickCount / 5) * 8);
  const dataRateMbps = Number((4.6 + Math.sin(tickCount / 4) * 1.1).toFixed(1));

  return {
    ...mission,
    elapsedSeconds: mission.elapsedSeconds + deltaSeconds,
    communicationDelaySeconds: 300 + delayVariation,
    groundStationStatus: getGroundStationStatus(tickCount),
    instrumentMode: mission.instrumentMode || "NOMINAL",
    lastContactAt: now,
    dataRateMbps
  };
}

function getGroundStationStatus(tickCount) {
  if (tickCount > 0 && tickCount % 45 === 0) return "CONTACT_LOST";
  if (tickCount > 0 && tickCount % 15 === 0) return "DEGRADED";
  return "CONNECTED";
}
