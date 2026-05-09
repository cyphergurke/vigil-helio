export function renderSimulationControls(container, state) {
  if (!container) return;

  container.innerHTML = `
    <h2>Simulation Controls</h2>
    <div class="control-row">
      <button class="button" type="button" data-action="pause">Pause</button>
      <button class="button" type="button" data-action="resume">Resume</button>
      <button class="button" type="button" data-action="reset">Reset</button>
    </div>
    <p class="placeholder">State: ${state.simulation.running ? "running" : "paused"}</p>
  `;
}
