import { formatDuration, formatTimestamp } from "../utils/format.js";

export function renderMissionOverview(container, state) {
  if (!container) return;

  const { mission } = state;
  container.innerHTML = `
    <h2>Mission Overview</h2>
    <dl class="metric-grid">
      <div><dt>MET</dt><dd>${formatDuration(mission.elapsedSeconds)}</dd></div>
      <div><dt>Position</dt><dd>${mission.spacecraftPosition}</dd></div>
      <div><dt>Connection</dt><dd>${mission.groundStationStatus}</dd></div>
      <div><dt>Delay</dt><dd>${mission.communicationDelaySeconds}s</dd></div>
      <div><dt>Mode</dt><dd>${mission.instrumentMode}</dd></div>
      <div><dt>Last Contact</dt><dd>${formatTimestamp(mission.lastContactAt)}</dd></div>
      <div><dt>Data Rate</dt><dd>${mission.dataRateMbps} Mbps</dd></div>
      <div><dt>Space Weather</dt><dd>${mission.spaceWeatherLevel}</dd></div>
      <div><dt>Alarm Status</dt><dd>${mission.activeAlarmStatus}</dd></div>
      <div><dt>Scenario</dt><dd>${mission.currentScenario}</dd></div>
    </dl>
  `;
}
