export function renderSimulationControls(container, state) {
  if (!container) return;

  const running = state?.simulation?.running === true;

  container.innerHTML = `
    <h2>Simulation Controls</h2>
    <div class="control-row">
      <button class="button" type="button" data-action="pause" ${running ? "" : "disabled"}>Pause</button>
      <button class="button" type="button" data-action="resume" ${running ? "disabled" : ""}>Resume</button>
      <button class="button" type="button" data-action="reset">Reset</button>
    </div>
    <p class="placeholder">State: ${running ? "running" : "paused"}</p>
  `;
}

export function bindSimulationControls(container, handlers) {
  if (!container) return;

  container.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button || !container.contains(button) || button.disabled) return;

    const handler = handlers?.[button.dataset.action];
    if (handler) handler();
  });
}
