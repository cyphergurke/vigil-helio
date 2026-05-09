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
    const operationsLog = document.getElementById("operations-log");
    const now = new Date().toISOString();

    if (missionOverview) {
      missionOverview.innerHTML = `
        <h2>Mission Overview</h2>
        <dl class="metric-grid">
          <div><dt>MET</dt><dd>00:00:00</dd></div>
          <div><dt>Position</dt><dd>L5 transfer arc</dd></div>
          <div><dt>Connection</dt><dd>CONNECTED</dd></div>
          <div><dt>Delay</dt><dd>312s</dd></div>
          <div><dt>Mode</dt><dd>NOMINAL</dd></div>
          <div><dt>Last Contact</dt><dd>${formatTimestamp(now)}</dd></div>
          <div><dt>Data Rate</dt><dd>128 kbps</dd></div>
          <div><dt>Space Weather</dt><dd>QUIET</dd></div>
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

    if (operationsLog) {
      operationsLog.innerHTML = `
        <h2>Operations Log</h2>
        <ul class="log-list">
          <li class="log-entry">
            <span>${formatTimestamp(now)}</span>
            <strong>INFO</strong>
            <span>Simulation</span>
            <span>Simulation started</span>
          </li>
        </ul>
      `;
    }
  }

  window.addEventListener("DOMContentLoaded", function () {
    setTimeout(renderFallback, 0);
  });
})();
