import {
  COMMAND_DEFINITIONS,
  createDefaultParameters,
  getCommandDefinition
} from "../rules/commandDefinitions.js";
import {
  createCommandPreview,
  updateCommandDraft
} from "../services/commands.js";
import { validateCommand } from "../rules/commandRules.js";
import { formatTimestamp } from "../utils/format.js";

export function ensureCommandDraft(state) {
  if (state?.ui?.commandDraft) return state.ui.commandDraft;

  state.ui.commandDraft = updateCommandDraft(
    null,
    state.ui.selectedCommandType,
    state.ui.commandDraftParameters
  );
  state.ui.selectedCommandType = state.ui.commandDraft.type;
  state.ui.commandDraftParameters = state.ui.commandDraft.parameters;
  return state.ui.commandDraft;
}

export function renderCommandPanel(container, state) {
  if (!container) return;

  const draft = ensureCommandDraft(state);
  const renderKey = getCommandRenderKey(draft, state);
  if (container.dataset.commandRenderKey === renderKey) return;

  const definition = getCommandDefinition(draft.type);
  const preview = createCommandPreview(draft, state);
  const validationPreview = validateCommand(draft, state);
  const canQueue = draft.executionStatus === "VALIDATED";
  const needsConfirmation = draft.requiresConfirmation && !draft.confirmed;
  const blockedReason = getBlockedReason(draft, validationPreview, needsConfirmation);
  const terminal = isTerminalStatus(draft.executionStatus);
  const inFlight = hasLifecycleStarted(draft.executionStatus) && !terminal;

  container.innerHTML = `
    <h2>
      Command Panel
      <span class="status-pill ${getStatusClass(draft.executionStatus)}">${escapeHtml(draft.executionStatus)}</span>
    </h2>
    <div class="command-panel">
      ${renderCommandFlow(draft, validationPreview)}

      <label class="command-field">
        <span class="field-label">Command Type</span>
        <select class="text-field" data-command-type>
          ${COMMAND_DEFINITIONS.map((item) => `
            <option value="${escapeHtml(item.type)}" ${item.type === draft.type ? "selected" : ""}>
              ${escapeHtml(item.type)}
            </option>
          `).join("")}
        </select>
      </label>

      ${renderCriticalBanner(definition)}

      <div class="command-parameters" aria-label="Command parameters">
        ${renderParameterFields(definition, draft.parameters)}
      </div>

      <section class="command-preview" aria-label="Command preview">
        <span>Draft Preview</span>
        <strong>${escapeHtml(preview.label)}</strong>
        <p>${escapeHtml(preview.description)}</p>
        <dl class="command-preview-list">
          <div>
            <dt>Criticality</dt>
            <dd>${escapeHtml(preview.criticality)}</dd>
          </div>
          <div>
            <dt>Source</dt>
            <dd>COMMAND_PANEL</dd>
          </div>
        </dl>
        ${renderPreviewParameters(preview.parameters)}
        ${renderPreviewList("Preconditions", preview.preconditions)}
        ${renderImpacts(preview.impacts)}
        ${renderPreviewList("Verification", preview.verification)}
      </section>

      ${renderCommandGuidance(draft, validationPreview, blockedReason)}
      ${renderConfirmation(draft)}

      ${renderCommandActions({ canQueue, needsConfirmation, terminal, inFlight })}

      ${renderCommandHistory(draft, state)}
    </div>
  `;
  container.dataset.commandRenderKey = renderKey;
}

function renderCommandFlow(draft, validationPreview) {
  const stepStates = getCommandStepStates(draft, validationPreview);

  return `
    <ol class="command-flow" aria-label="Command preparation flow">
      ${stepStates.map((step) => `
        <li class="command-flow-step command-flow-step-${escapeHtml(step.state)}">
          <span>${escapeHtml(step.index)}</span>
          <strong>${escapeHtml(step.label)}</strong>
        </li>
      `).join("")}
    </ol>
  `;
}

function getCommandStepStates(draft, validationPreview) {
  const lifecycleStarted = hasLifecycleStarted(draft.executionStatus);
  const validated = draft.validationStatus === "VALIDATED" || lifecycleStarted;
  const queued = lifecycleStarted;
  const accepted = ["ACKNOWLEDGED", "EXECUTING", "COMPLETED", "VERIFIED"].includes(draft.executionStatus);
  const verified = draft.executionStatus === "VERIFIED";
  const confirmed = !draft.requiresConfirmation || draft.confirmed;
  const failed = isFailureStatus(draft.executionStatus);

  return [
    { index: 1, label: "Select", state: "done" },
    { index: 2, label: "Parameter", state: lifecycleStarted || validationPreview.valid ? "done" : failed ? "blocked" : "current" },
    { index: 3, label: "Preview", state: "done" },
    { index: 4, label: "Validate", state: validated ? "done" : failed ? "blocked" : "current" },
    { index: 5, label: "Confirm", state: confirmed ? "done" : validated ? "current" : "pending" },
    { index: 6, label: "Queue / Uplink", state: queued ? "done" : validated && confirmed ? "current" : "pending" },
    { index: 7, label: "Accept", state: accepted ? "done" : queued ? "current" : "pending" },
    { index: 8, label: "Verify", state: verified ? "done" : accepted ? "current" : "pending" }
  ];
}

function renderCriticalBanner(definition) {
  if (!definition?.critical) return "";

  return `
    <div class="command-critical-banner">
      <strong>Critical command</strong>
      <span>Requires explicit safety confirmation before the draft can be queued.</span>
    </div>
  `;
}

export function bindCommandPanel(container, handlers) {
  if (!container) return;

  container.addEventListener("change", (event) => {
    const typeSelect = event.target.closest("[data-command-type]");
    if (typeSelect && container.contains(typeSelect)) {
      handlers?.selectType?.(typeSelect.value);
      return;
    }

    const parameterField = event.target.closest("[data-command-parameter]");
    if (parameterField && container.contains(parameterField)) {
      handlers?.updateParameter?.(parameterField.dataset.commandParameter, parameterField.value);
      return;
    }

    const confirmation = event.target.closest("[data-command-confirmation]");
    if (confirmation && container.contains(confirmation)) {
      handlers?.confirmSafety?.(confirmation.checked);
    }
  });

  container.addEventListener("click", (event) => {
    const button = event.target.closest("[data-command-action]");
    if (!button || !container.contains(button) || button.disabled) return;

    handlers?.[button.dataset.commandAction]?.();
  });
}

export function createDraftForSelection(currentDraft, type) {
  return updateCommandDraft(currentDraft, type, createDefaultParameters(type));
}

function renderParameterFields(definition, parameters) {
  if (!definition?.parameters?.length) {
    return `<p class="placeholder">No parameters required.</p>`;
  }

  return definition.parameters.map((parameter) => `
    <label class="command-field">
      <span class="field-label">${escapeHtml(parameter.label)}${parameter.unit ? ` (${escapeHtml(parameter.unit)})` : ""}</span>
      ${renderInput(parameter, parameters?.[parameter.name])}
    </label>
  `).join("");
}

function renderInput(parameter, value) {
  if (parameter.type === "select") {
    return `
      <select class="text-field" data-command-parameter="${escapeHtml(parameter.name)}">
        ${parameter.options.map((option) => `
          <option value="${escapeHtml(option)}" ${String(option) === String(value) ? "selected" : ""}>${escapeHtml(option)}</option>
        `).join("")}
      </select>
    `;
  }

  return `
    <input
      class="text-field"
      type="${parameter.type === "number" ? "number" : "text"}"
      value="${escapeHtml(value ?? "")}"
      data-command-parameter="${escapeHtml(parameter.name)}"
    >
  `;
}

function renderPreviewParameters(parameters) {
  const entries = Object.entries(parameters ?? {});
  if (!entries.length) return `<p class="placeholder">Parameters: none</p>`;

  return `
    <dl class="command-preview-list">
      ${entries.map(([key, value]) => `
        <div>
          <dt>${escapeHtml(key)}</dt>
          <dd>${escapeHtml(value)}</dd>
        </div>
      `).join("")}
    </dl>
  `;
}

function renderPreviewList(title, items = []) {
  if (!items.length) return "";

  return `
    <div class="command-preview-section">
      <span>${escapeHtml(title)}</span>
      <ul class="command-impact-list">
        ${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
      </ul>
    </div>
  `;
}

function renderImpacts(impacts) {
  return `
    <div class="command-preview-section">
      <span>Expected effects</span>
      <ul class="command-impact-list">
        ${(impacts ?? []).map((impact) => `<li>${escapeHtml(impact)}</li>`).join("")}
      </ul>
    </div>
  `;
}

function renderCommandActions({ canQueue, needsConfirmation, terminal, inFlight }) {
  if (terminal) {
    return `
      <div class="control-row command-actions">
        <button class="button" type="button" data-command-action="newDraft">Create New Draft</button>
      </div>
    `;
  }

  if (inFlight) {
    return `
      <div class="control-row command-actions">
        <button class="button" type="button" disabled>Command In Progress</button>
      </div>
    `;
  }

  return `
    <div class="control-row command-actions">
      <button class="button" type="button" data-command-action="validate">Validate Draft</button>
      <button
        class="button button-secondary"
        type="button"
        data-command-action="queue"
        ${canQueue && !needsConfirmation ? "" : "disabled"}
      >Queue Simulated Uplink</button>
    </div>
  `;
}

function renderCommandGuidance(draft, validationPreview, blockedReason) {
  if (!draft.resultMessage && !blockedReason && validationPreview.valid) {
    return `
      <section class="command-guidance command-guidance-next">
        <strong>Next step</strong>
        <p>Validate the draft before queueing the simulated uplink.</p>
      </section>
    `;
  }

  const className = draft.executionStatus === "FAILED" || blockedReason ? "command-result-error" : "command-result-ok";
  const message = blockedReason || draft.resultMessage || "Validation inputs are ready.";
  const nextStep = getNextStep(draft, validationPreview, blockedReason);

  return `
    <section class="command-guidance ${className}">
      <strong>${blockedReason ? "Blocked" : "Command status"}</strong>
      <p>${escapeHtml(message)}</p>
      <span>${escapeHtml(nextStep)}</span>
    </section>
  `;
}

function renderConfirmation(draft) {
  if (!draft.requiresConfirmation) return "";

  return `
    <label class="command-confirmation">
      <input type="checkbox" data-command-confirmation ${draft.confirmed ? "checked" : ""}>
      <span>Safety confirmation for critical command</span>
    </label>
  `;
}

function renderCommandHistory(draft, state) {
  const history = draft.history ?? [];
  const recentCommands = getCommandArchive(state, draft)
    .slice(-3)
    .reverse();

  return `
    <section class="command-history-panel">
      <div class="command-history-header">
        <strong>Current Lifecycle</strong>
        <span>${escapeHtml(shortCommandId(draft.id))}</span>
      </div>
      <dl class="command-history">
        ${history.slice(-6).map((item) => `
          <div>
            <dt>${escapeHtml(item.status)}</dt>
            <dd>${escapeHtml(formatTimestamp(item.timestamp))}</dd>
          </div>
        `).join("")}
      </dl>
      <div class="command-history-header">
        <strong>Recent Command History</strong>
        <span>${escapeHtml(recentCommands.length ? `${recentCommands.length} recent` : "No prior commands")}</span>
      </div>
      <div class="command-recent-list">
        ${recentCommands.length ? renderCommandArchiveTable(recentCommands) : "<p class=\"placeholder\">No queued command history yet.</p>"}
      </div>
    </section>
  `;
}

function getCommandArchive(state, draft) {
  const commands = state?.commands ?? [];
  if (commands.some((command) => command.id === draft.id)) return commands;
  if (hasLifecycleStarted(draft.executionStatus) || isTerminalStatus(draft.executionStatus)) return [...commands, draft];
  return commands;
}

function renderCommandArchiveTable(commands) {
  return `
    <div class="command-archive" role="table" aria-label="Recent command archive">
      <div class="command-archive-row command-archive-head" role="row">
        <span>Time</span>
        <span>Command</span>
        <span>Result</span>
        <span>Mode Before</span>
        <span>Mode After</span>
        <span>Operator</span>
      </div>
      ${commands.map(renderRecentCommand).join("")}
    </div>
  `;
}

function renderRecentCommand(command) {
  return `
    <div class="command-archive-row" role="row">
      <span>${escapeHtml(formatTimestamp(command.history?.at(-1)?.timestamp ?? command.createdAt))}</span>
      <strong>${escapeHtml(command.type)}</strong>
      <span>${escapeHtml(command.executionStatus)}</span>
      <span>${escapeHtml(command.modeBefore ?? "--")}</span>
      <span>${escapeHtml(command.modeAfter ?? "--")}</span>
      <span>${escapeHtml(command.operator ?? "LOCAL_SIM")}</span>
    </div>
  `;
}

function getCommandRenderKey(draft, state) {
  return JSON.stringify({
    id: draft.id,
    type: draft.type,
    parameters: draft.parameters,
    validationStatus: draft.validationStatus,
    executionStatus: draft.executionStatus,
    resultMessage: draft.resultMessage,
    requiresConfirmation: draft.requiresConfirmation,
    confirmed: draft.confirmed,
    historyLength: draft.history?.length ?? 0,
    recentCommands: (state?.commands ?? []).map((command) => ({
      id: command.id,
      executionStatus: command.executionStatus,
      historyLength: command.history?.length ?? 0,
      modeBefore: command.modeBefore ?? null,
      modeAfter: command.modeAfter ?? null
    })),
    instrumentMode: state?.mission?.instrumentMode ?? null,
    pendingInstrumentMode: state?.mission?.pendingInstrumentMode ?? null,
    acquisitionState: state?.mission?.acquisitionState ?? null
  });
}

function getStatusClass(status) {
  if (isFailureStatus(status)) return "status-critical";
  if (["QUEUED", "UPLINKED", "ACKNOWLEDGED", "EXECUTING", "COMPLETED"].includes(status)) return "status-warning";
  return "status-normal";
}

function getBlockedReason(draft, validationPreview, needsConfirmation) {
  if (hasLifecycleStarted(draft.executionStatus) || isTerminalStatus(draft.executionStatus)) return "";
  if (!validationPreview.valid) return validationPreview.messages.join(" ");
  if (needsConfirmation) return "Safety confirmation is required before queueing this command.";
  return "";
}

function getNextStep(draft, validationPreview, blockedReason) {
  if (blockedReason) return `Next step: ${validationPreview.valid ? "confirm safety and queue again." : "adjust parameters or mission state, then validate again."}`;
  if (draft.executionStatus === "VALIDATED" && draft.requiresConfirmation && !draft.confirmed) return "Next step: complete safety confirmation.";
  if (draft.executionStatus === "VALIDATED") return "Next step: queue simulated uplink.";
  if (draft.executionStatus === "QUEUED" || draft.executionStatus === "UPLINKED") return "Next step: wait for spacecraft acceptance.";
  if (draft.executionStatus === "ACKNOWLEDGED") return "Next step: wait for onboard execution.";
  if (draft.executionStatus === "EXECUTING") return "Next step: wait for onboard completion.";
  if (draft.executionStatus === "COMPLETED") return "Next step: wait for telemetry verification.";
  if (draft.executionStatus === "VERIFIED") return "Telemetry verified. Create a new draft for the next command.";
  if (isFailureStatus(draft.executionStatus)) return "Next step: create a new draft or choose a safer command.";
  return "Next step: validate the draft.";
}

function hasLifecycleStarted(status) {
  return ["QUEUED", "UPLINKED", "ACKNOWLEDGED", "EXECUTING", "COMPLETED", "VERIFIED"].includes(status);
}

function isTerminalStatus(status) {
  return ["VERIFIED", "FAILED", "REJECTED", "TIMEOUT", "ABORTED"].includes(status);
}

function isFailureStatus(status) {
  return ["FAILED", "REJECTED", "TIMEOUT", "ABORTED"].includes(status);
}

function shortCommandId(commandId) {
  return String(commandId ?? "cmd").slice(0, 8);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
