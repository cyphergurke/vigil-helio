(function () {
  function formatTimestamp(value) {
    return new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    }).format(new Date(value));
  }

  function renderFallback() {
    if (globalThis.__HELIO_ODDITY_MODULE_LOADED__) return;

    const missionOverview = document.getElementById("mission-overview");
    const simulationControls = document.getElementById("simulation-controls");
    const telemetryDashboard = document.getElementById("telemetry-dashboard");
    const solarMonitor = document.getElementById("solar-monitor");
    const imageViewer = document.getElementById("image-viewer");
    const commandPanel = document.getElementById("command-panel");
    const hardwareAlerts = document.getElementById("hardware-alerts");
    const hardwareLog = document.getElementById("hardware-log");
    let scienceAlerts = document.getElementById("science-alerts");
    let scienceLog = document.getElementById("science-log-stream");
    const now = new Date().toISOString();

    if (missionOverview) {
      missionOverview.innerHTML = `
        <h2>Mission Overview</h2>
        <dl class="metric-grid">
          <div><dt>MET</dt><dd>00:00:00</dd></div>
          <div><dt>Position</dt><dd>L5-like orbit</dd></div>
          <div><dt>Connection</dt><dd>CONNECTED</dd></div>
          <div><dt>Delay</dt><dd>300s</dd></div>
          <div><dt>Mode</dt><dd>NOMINAL</dd></div>
          <div><dt>Last Contact</dt><dd>${formatTimestamp(now)}</dd></div>
          <div><dt>Data Rate</dt><dd>0 Mbps</dd></div>
          <div><dt>Space Weather</dt><dd>QUIET</dd></div>
          <div><dt>Alarm Status</dt><dd>NONE</dd></div>
          <div><dt>Scenario</dt><dd>Baseline operations</dd></div>
        </dl>
      `;
    }

    if (simulationControls) {
      simulationControls.innerHTML = `
        <h2>Simulation Controls</h2>
        <div class="control-row">
          <button class="button" type="button" data-action="pause">Pause</button>
          <button class="button" type="button" data-action="resume">Resume</button>
          <button class="button" type="button" data-action="reset">Reset</button>
        </div>
        <p class="placeholder">State: running</p>
      `;
    }

    if (telemetryDashboard) {
      telemetryDashboard.innerHTML = `
        <h2>Telemetry <span class="status-pill status-normal">Nominal</span></h2>
        <div class="mini-grid">
          <div class="mini-card"><span>Detector Temp</span><strong>-42.8 C</strong></div>
          <div class="mini-card"><span>Power Draw</span><strong>418 W</strong></div>
          <div class="mini-card"><span>Storage</span><strong>63%</strong></div>
          <div class="mini-card"><span>Pointing Error</span><strong>0.18 arcsec</strong></div>
        </div>
      `;
    }

    if (solarMonitor) {
      solarMonitor.innerHTML = `
        <h2>Solar Monitor <span class="status-pill status-warning">Watch</span></h2>
        <div class="solar-strip">
          <div><span class="panel-kicker">Sunspots</span><strong>84</strong></div>
          <div><span class="panel-kicker">Flux</span><strong>147 sfu</strong></div>
          <div><span class="panel-kicker">Flare Risk</span><strong>18%</strong></div>
        </div>
        <div class="solar-response-grid">
          <section id="science-alerts" class="science-widget-pane" aria-labelledby="science-alerts-title">
            <h2 id="science-alerts-title">Solar Sensor Alerts</h2>
          </section>
          <section id="science-log-stream" class="science-widget-pane" aria-labelledby="science-log-stream-title">
            <h2 id="science-log-stream-title">Science Solar Log</h2>
          </section>
        </div>
      `;
      scienceAlerts = document.getElementById("science-alerts");
      scienceLog = document.getElementById("science-log-stream");
    }

    if (imageViewer) {
      imageViewer.innerHTML = `
        <h2>Image Viewer <span class="status-pill status-normal">Standby</span></h2>
        <div class="image-frame" aria-label="Simulated solar product placeholder">
          <div class="image-target"></div>
        </div>
      `;
    }

    if (commandPanel) {
      commandPanel.innerHTML = `
        <h2>Command Panel <span class="status-pill status-normal">Draft</span></h2>
        <div class="command-preview">
          <span>Selected command</span>
          <strong>REQUEST_HEALTH_REPORT</strong>
        </div>
      `;
    }

    if (hardwareAlerts) {
      hardwareAlerts.innerHTML = `
        <h2>Hardware Alerts <span class="status-pill status-normal">Clear</span></h2>
        <div class="alert-row">
          <span>Current hardware state</span>
          <strong>No active hardware alerts</strong>
        </div>
      `;
    }

    if (scienceAlerts) {
      scienceAlerts.innerHTML = `
        <h2>Solar Sensor Alerts <span class="status-pill status-normal">Clear</span></h2>
        <div class="alert-row">
          <span>Current science state</span>
          <strong>No active solar sensor alerts</strong>
        </div>
      `;
    }

    if (hardwareLog) {
      hardwareLog.innerHTML = `
        <h2>Hardware / Command Log</h2>
        <ul class="log-list">
          <li class="log-entry">
            <span>${formatTimestamp(now)}</span>
            <strong>INFO</strong>
            <span>Simulation</span>
            <span>--</span>
            <span>Simulation started</span>
          </li>
        </ul>
      `;
    }

    if (scienceLog) {
      scienceLog.innerHTML = `
        <h2>Science Solar Log</h2>
        <ul class="log-list">
          <li class="log-entry">
            <span>--</span>
            <strong>INFO</strong>
            <span>Solar Activity</span>
            <span>--</span>
            <span>No science event log entries</span>
          </li>
        </ul>
      `;
    }
  }

  window.addEventListener("DOMContentLoaded", function () {
    setTimeout(renderFallback, 0);
  });
})();
