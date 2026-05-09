export const MAX_HISTORY_LENGTH = 60;

export function createInitialState() {
  return {
    mission: {
      elapsedSeconds: 0,
      position: "L5 transfer arc",
      communicationDelaySeconds: 312,
      groundStationStatus: "CONNECTED",
      instrumentMode: "NOMINAL",
      lastContactAt: new Date().toISOString(),
      dataRateKbps: 128,
      spaceWeatherLevel: "QUIET"
    },
    telemetry: null,
    telemetryHistory: [],
    science: null,
    scienceHistory: [],
    commands: [],
    logs: [],
    alerts: [],
    simulation: {
      running: true,
      tickCount: 0,
      speed: 1,
      lastTickAt: null
    },
    ui: {
      selectedPanel: "mission-overview"
    }
  };
}

export function resetState() {
  return createInitialState();
}

export function limitHistory(items, maxLength = MAX_HISTORY_LENGTH) {
  return items.slice(Math.max(0, items.length - maxLength));
}
