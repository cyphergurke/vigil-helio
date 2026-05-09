export function updateMission(mission, deltaSeconds = 1) {
  return {
    ...mission,
    elapsedSeconds: mission.elapsedSeconds + deltaSeconds,
    communicationDelaySeconds: mission.communicationDelaySeconds,
    lastContactAt: new Date().toISOString()
  };
}
