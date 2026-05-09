export function renderDashboardPanels(root = document) {
  renderTelemetryDashboard(root.getElementById("telemetry-dashboard"));
  renderSolarMonitor(root.getElementById("solar-monitor"));
  renderImageViewer(root.getElementById("image-viewer"));
  renderCommandPanel(root.getElementById("command-panel"));
  renderActiveAlerts(root.getElementById("active-alerts"));
}

function renderTelemetryDashboard(container) {
  if (!container) return;

  container.innerHTML = `
    <h2>Telemetry <span class="status-pill status-normal">Nominal</span></h2>
    <div class="panel-stack">
      <div class="mini-grid">
        <div class="mini-card">
          <span>Detector Temp</span>
          <strong>-42.8 C</strong>
          <div class="bar-meter"><span style="width: 38%"></span></div>
        </div>
        <div class="mini-card">
          <span>Power Draw</span>
          <strong>418 W</strong>
          <div class="bar-meter"><span style="width: 54%"></span></div>
        </div>
        <div class="mini-card">
          <span>Storage</span>
          <strong>63%</strong>
          <div class="bar-meter warning"><span style="width: 63%"></span></div>
        </div>
        <div class="mini-card">
          <span>Pointing Error</span>
          <strong>0.18 arcsec</strong>
          <div class="bar-meter"><span style="width: 24%"></span></div>
        </div>
      </div>
    </div>
  `;
}

function renderSolarMonitor(container) {
  if (!container) return;

  container.innerHTML = `
    <h2>Solar Monitor <span class="status-pill status-warning">Watch</span></h2>
    <div class="panel-stack">
      <div class="solar-strip">
        <div>
          <span class="panel-kicker">Sunspots</span>
          <strong>84</strong>
        </div>
        <div>
          <span class="panel-kicker">Flux</span>
          <strong>147 sfu</strong>
        </div>
        <div>
          <span class="panel-kicker">Flare Risk</span>
          <strong>18%</strong>
        </div>
      </div>
      <p class="placeholder">MAGPIE science stream reserved for upcoming samples.</p>
    </div>
  `;
}

function renderImageViewer(container) {
  if (!container) return;

  container.innerHTML = `
    <h2>Image Viewer <span class="status-pill status-normal">Standby</span></h2>
    <div class="panel-stack">
      <div class="image-frame" aria-label="Simulated solar product placeholder">
        <div class="image-target"></div>
      </div>
      <p class="placeholder">Product: MAGPIE photosphere preview</p>
    </div>
  `;
}

function renderCommandPanel(container) {
  if (!container) return;

  container.innerHTML = `
    <h2>Command Panel <span class="status-pill status-normal">Draft</span></h2>
    <div class="panel-stack">
      <div class="command-preview">
        <span>Selected command</span>
        <strong>REQUEST_HEALTH_REPORT</strong>
      </div>
      <div class="input-row">
        <label>
          <span class="field-label">Parameter Set</span>
          <input class="text-field" type="text" value="health.quicklook" readonly>
        </label>
        <button class="button button-secondary" type="button">Queue Draft</button>
      </div>
    </div>
  `;
}

function renderActiveAlerts(container) {
  if (!container) return;

  container.innerHTML = `
    <h2>Active Alerts <span class="status-pill status-normal">Clear</span></h2>
    <div class="alert-row">
      <span>Current alert state</span>
      <strong>No active alerts</strong>
      <span>Rules service is ready for later telemetry evaluation.</span>
    </div>
  `;
}
