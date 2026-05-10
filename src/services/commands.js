import {
  createDefaultParameters,
  getCommandDefinition
} from "../rules/commandDefinitions.js";
import { validateCommand } from "../rules/commandRules.js";
import { addLog } from "./logger.js";

const COMMAND_FAILURE_RATE = 0.08;
const LIFECYCLE_STEP_MS = 900;
const OPERATOR_ID = "LOCAL_SIM";
const lifecycleTimersByState = new WeakMap();

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `cmd-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function createCommandDraft(type, parameters = {}) {
  const definition = getCommandDefinition(type);
  const normalizedParameters = {
    ...createDefaultParameters(type),
    ...normalizeParameters(definition, parameters)
  };

  return {
    id: createId(),
    type,
    parameters: normalizedParameters,
    createdAt: new Date().toISOString(),
    validationStatus: "DRAFT",
    executionStatus: "DRAFT",
    resultMessage: "",
    requiresConfirmation: Boolean(definition?.critical),
    confirmed: false,
    operator: OPERATOR_ID,
    source: "COMMAND_PANEL",
    modeBefore: null,
    modeAfter: null,
    history: [{ status: "DRAFT", timestamp: new Date().toISOString() }]
  };
}

export function updateCommandDraft(draft, type, parameters = {}) {
  const previousDraft = draft?.type === type ? draft : createCommandDraft(type);
  const definition = getCommandDefinition(type);

  return {
    ...previousDraft,
    type,
    parameters: {
      ...createDefaultParameters(type),
      ...normalizeParameters(definition, parameters)
    },
    validationStatus: "DRAFT",
    executionStatus: "DRAFT",
    resultMessage: "",
    requiresConfirmation: Boolean(definition?.critical),
    confirmed: false,
    history: [{ status: "DRAFT", timestamp: new Date().toISOString() }]
  };
}

export function createCommandPreview(command, state) {
  const definition = getCommandDefinition(command?.type);
  if (!definition) {
    return {
      label: "Unknown command",
      description: "No command selected.",
      parameters: {},
      criticality: "Unknown",
      preconditions: [],
      impacts: ["Select a command type to prepare a draft."],
      verification: [],
      critical: false
    };
  }

  return {
    label: definition.label,
    description: definition.description,
    parameters: command?.parameters ?? {},
    criticality: definition.criticality ?? (definition.critical ? "High" : "Low"),
    preconditions: definition.preconditions ?? [],
    impacts: createPreviewImpacts(definition, command, state),
    verification: definition.verification ?? [],
    critical: Boolean(definition.critical)
  };
}

export function validateCommandDraft(state) {
  const draft = state?.ui?.commandDraft;
  const validation = validateCommand(draft, state);

  if (!draft) return validation;

  const nextDraft = {
    ...draft,
    validationStatus: validation.valid ? "VALIDATED" : "FAILED",
    executionStatus: validation.valid ? "VALIDATED" : "FAILED",
    resultMessage: formatValidationMessage(validation),
    modeBefore: state?.mission?.instrumentMode ?? null,
    modeAfter: getExpectedMode(draft),
    history: appendCommandHistory(draft, validation.valid ? "VALIDATED" : "FAILED")
  };

  state.ui.commandDraft = nextDraft;

  if (validation.valid) {
    state.commands = upsertCommand(state.commands, nextDraft);
    addCommandLog(state, nextDraft, "VALIDATED", formatValidationLogMessage(validation));
  } else {
    addCommandLog(state, nextDraft, "FAILED", nextDraft.resultMessage);
  }

  return validation;
}

export function setCommandConfirmation(state, confirmed) {
  if (!state?.ui?.commandDraft) return state;
  state.ui.commandDraft = {
    ...state.ui.commandDraft,
    confirmed: Boolean(confirmed)
  };
  state.commands = upsertCommand(state.commands, state.ui.commandDraft);
  return state;
}

export function startCommandLifecycle(state, commandId, { onUpdate } = {}) {
  const command = findCommand(state, commandId);
  if (!command) return { started: false, message: "Command not found." };

  const validation = validateCommand(command, state);
  if (!validation.valid) {
    updateCommand(state, command.id, {
      validationStatus: "FAILED",
      executionStatus: "FAILED",
      resultMessage: validation.messages.join(" ")
    });
    addCommandLog(state, findCommand(state, command.id), "FAILED", validation.messages.join(" "));
    onUpdate?.();
    return { started: false, message: validation.messages.join(" ") };
  }

  if (command.requiresConfirmation && !command.confirmed) {
    const message = "Safety confirmation is required before queueing this command.";
    updateCommand(state, command.id, {
      resultMessage: message
    });
    addCommandLog(state, findCommand(state, command.id), "FAILED", message);
    onUpdate?.();
    return { started: false, message };
  }

  transitionCommand(state, command.id, "QUEUED", "Command queued for simulated uplink.");
  onUpdate?.();

  scheduleLifecycleStep(state, command.id, () => {
    transitionCommand(state, command.id, "UPLINKED", "Command uplinked through simulated ground contact.");
    onUpdate?.();
  }, LIFECYCLE_STEP_MS);

  scheduleLifecycleStep(state, command.id, () => {
    const failed = Math.random() < COMMAND_FAILURE_RATE;
    if (failed) {
      transitionCommand(state, command.id, "TIMEOUT", "UPLINK_TIMEOUT: no spacecraft acknowledgement received.");
    } else {
      transitionCommand(state, command.id, "ACKNOWLEDGED", "Command accepted by spacecraft command handler.");
    }
    onUpdate?.();
  }, LIFECYCLE_STEP_MS * 2);

  scheduleLifecycleStep(state, command.id, () => {
    if (!canContinueLifecycle(state, command.id)) return;
    transitionCommand(state, command.id, "EXECUTING", getExecutingMessage(findCommand(state, command.id)));
    applyExecutingEffects(state, command.id);
    onUpdate?.();
  }, LIFECYCLE_STEP_MS * 3);

  scheduleLifecycleStep(state, command.id, () => {
    if (!canContinueLifecycle(state, command.id)) return;
    transitionCommand(state, command.id, "COMPLETED", "Onboard execution completed; awaiting housekeeping verification.");
    applyCompletedEffects(state, command.id);
    onUpdate?.();
  }, LIFECYCLE_STEP_MS * 4);

  scheduleLifecycleStep(state, command.id, () => {
    if (!canContinueLifecycle(state, command.id)) return;
    applyVerifiedEffects(state, command.id);
    transitionCommand(state, command.id, "VERIFIED", getVerifiedMessage(findCommand(state, command.id)));
    onUpdate?.();
  }, LIFECYCLE_STEP_MS * 5);

  return { started: true, message: "Lifecycle started." };
}

export function cancelCommandLifecycles(state) {
  const timers = lifecycleTimersByState.get(state);
  if (!timers) return;

  timers.forEach((timerId) => clearTimeout(timerId));
  timers.clear();
}

function normalizeParameters(definition, parameters) {
  if (!definition) return {};

  return Object.fromEntries(
    definition.parameters.map((parameter) => {
      const value = parameters[parameter.name] ?? parameter.defaultValue ?? "";
      return [parameter.name, parameter.type === "number" ? Number(value) : value];
    })
  );
}

function createPreviewImpacts(definition, command, state) {
  const impacts = [...(definition.impacts ?? [])];

  if (command?.type === "CAPTURE_MAGNETOGRAM") {
    impacts.push(`Current instrument mode: ${state?.mission?.instrumentMode ?? "--"}.`);
  }

  if (command?.type === "ADJUST_EXPOSURE") {
    impacts.push(`Requested exposure: ${command.parameters?.exposureMs ?? "--"} ms.`);
  }

  if (definition.critical) {
    impacts.push("Requires explicit safety confirmation before queueing.");
  }

  return impacts;
}

function formatValidationMessage(validation) {
  if (!validation.valid) return validation.messages.join(" ");
  if (validation.warnings?.length) return `Validation passed with warning: ${validation.warnings.join(" ")}`;
  return "Validation passed.";
}

function formatValidationLogMessage(validation) {
  if (validation.warnings?.length) return `Command draft validated with warning: ${validation.warnings.join(" ")}`;
  return "Command draft validated.";
}

function appendCommandHistory(command, status) {
  return [
    ...(command?.history ?? []),
    { status, timestamp: new Date().toISOString() }
  ];
}

function upsertCommand(commands = [], command) {
  const index = commands.findIndex((item) => item.id === command.id);
  if (index === -1) return [...commands, command];

  return commands.map((item) => (item.id === command.id ? command : item));
}

function findCommand(state, commandId) {
  if (state?.ui?.commandDraft?.id === commandId) return state.ui.commandDraft;
  return (state?.commands ?? []).find((command) => command.id === commandId) ?? null;
}

function updateCommand(state, commandId, updates) {
  const currentCommand = findCommand(state, commandId);
  if (!currentCommand) return null;

  const nextCommand = {
    ...currentCommand,
    ...updates,
    history: updates.executionStatus
      ? appendCommandHistory(currentCommand, updates.executionStatus)
      : currentCommand.history
  };

  if (state.ui.commandDraft?.id === commandId) {
    state.ui.commandDraft = nextCommand;
  }
  state.commands = upsertCommand(state.commands, nextCommand);
  return nextCommand;
}

function transitionCommand(state, commandId, status, message) {
  const nextCommand = updateCommand(state, commandId, {
    validationStatus: ["FAILED", "REJECTED", "TIMEOUT", "ABORTED"].includes(status) ? "FAILED" : "VALIDATED",
    executionStatus: status,
    resultMessage: message
  });

  if (nextCommand) addCommandLog(state, nextCommand, status, message);
}

function canContinueLifecycle(state, commandId) {
  const command = findCommand(state, commandId);
  return Boolean(command && !["FAILED", "REJECTED", "TIMEOUT", "ABORTED"].includes(command.executionStatus));
}

function scheduleLifecycleStep(state, commandId, callback, delayMs) {
  const timerId = setTimeout(() => {
    const timers = lifecycleTimersByState.get(state);
    timers?.delete(timerId);

    if (!findCommand(state, commandId)) return;
    callback();
  }, delayMs);

  let timers = lifecycleTimersByState.get(state);
  if (!timers) {
    timers = new Set();
    lifecycleTimersByState.set(state, timers);
  }
  timers.add(timerId);
}

function addCommandLog(state, command, status, message) {
  addLog(state, {
    severity: "COMMAND",
    subsystem: "Command",
    code: command?.type ?? "COMMAND",
    message: `${shortCommandId(command?.id)} ${status}: ${message}`
  });
}

function shortCommandId(commandId) {
  return String(commandId ?? "cmd").slice(0, 8);
}

function getExpectedMode(command) {
  if (command?.type === "SET_MODE_SCIENCE") return "SCIENCE_MODE";
  if (command?.type === "SET_MODE_CALIBRATION") return "CALIBRATION";
  if (command?.type === "ENTER_SAFE_MODE") return "SAFE_MODE";
  return null;
}

function getExecutingMessage(command) {
  if (command?.type === "SET_MODE_SCIENCE") return "Instrument is transitioning to SCIENCE_MODE.";
  if (command?.type === "SET_MODE_CALIBRATION") return "Instrument is transitioning to CALIBRATION.";
  if (command?.type === "ENTER_SAFE_MODE") return "Instrument is entering SAFE_MODE.";
  if (command?.type === "CAPTURE_MAGNETOGRAM") return "Magnetogram acquisition is running.";
  if (command?.type === "ADJUST_EXPOSURE") return "Detector exposure update is executing.";
  if (command?.type?.includes("COMPRESSION")) return "Data handling configuration is executing.";
  return "Command execution is in progress.";
}

function getVerifiedMessage(command) {
  const expectedMode = getExpectedMode(command);
  if (expectedMode) return `Housekeeping telemetry confirms instrumentMode = ${expectedMode}.`;
  if (command?.type === "CAPTURE_MAGNETOGRAM") return "Telemetry confirms acquisition complete and product is available.";
  if (command?.type === "ADJUST_EXPOSURE") return `Telemetry confirms exposureMs = ${command.parameters?.exposureMs ?? "--"}.`;
  if (command?.type === "ENABLE_COMPRESSION") return "Telemetry confirms compression enabled and data-rate reduction.";
  if (command?.type === "DISABLE_COMPRESSION") return "Telemetry confirms compression disabled.";
  if (command?.type === "REQUEST_HEALTH_REPORT") return "Operations log confirms health report received.";
  if (command?.type === "RESET_DETECTOR_CHAIN") return "Telemetry confirms detector chain READY.";
  return "Telemetry verification complete.";
}

function applyExecutingEffects(state, commandId) {
  const command = findCommand(state, commandId);
  if (!command) return;

  const expectedMode = getExpectedMode(command);
  if (expectedMode) {
    state.mission.pendingInstrumentMode = expectedMode;
  }

  if (command.type === "CAPTURE_MAGNETOGRAM") {
    state.mission.acquisitionState = "RUNNING";
    state.telemetry.onboardStoragePercent = clampTelemetry((state.telemetry.onboardStoragePercent ?? 0) + 2, 0, 99);
    state.telemetry.dataRateMbps = clampTelemetry((state.telemetry.dataRateMbps ?? 0) + 1.4, 0, 20);
  }
}

function applyCompletedEffects(state, commandId) {
  const command = findCommand(state, commandId);
  if (!command) return;

  if (command.type === "CAPTURE_MAGNETOGRAM") {
    state.mission.acquisitionState = "IDLE";
  }
}

function applyVerifiedEffects(state, commandId) {
  const command = findCommand(state, commandId);
  if (!command) return;

  if (command.type === "SET_MODE_SCIENCE") {
    state.mission.instrumentMode = "SCIENCE_MODE";
    state.mission.pendingInstrumentMode = null;
    state.mission.scienceCadence = "ACTIVE";
    state.mission.calibrationStatus = "STANDBY";
    state.telemetry.dataRateMbps = clampTelemetry((state.telemetry.dataRateMbps ?? 0) + 2.2, 0, 20);
    state.telemetry.onboardStoragePercent = clampTelemetry((state.telemetry.onboardStoragePercent ?? 0) + 1, 0, 99);
  }

  if (command.type === "SET_MODE_CALIBRATION") {
    state.mission.instrumentMode = "CALIBRATION";
    state.mission.pendingInstrumentMode = null;
    state.mission.scienceCadence = "STOPPED";
    state.mission.calibrationStatus = "READY";
    state.telemetry.dataRateMbps = clampTelemetry((state.telemetry.dataRateMbps ?? 0) - 1.2, 0, 20);
  }

  if (command.type === "ENTER_SAFE_MODE") {
    state.mission.instrumentMode = "SAFE_MODE";
    state.mission.pendingInstrumentMode = null;
    state.mission.acquisitionState = "IDLE";
    state.mission.scienceCadence = "STOPPED";
    state.mission.calibrationStatus = "SAFE";
    state.mission.currentScenario = "Safe mode command verified";
    state.telemetry.powerConsumptionW = clampTelemetry((state.telemetry.powerConsumptionW ?? 110) - 22, 40, 200);
    state.telemetry.dataRateMbps = clampTelemetry((state.telemetry.dataRateMbps ?? 0) - 2, 0, 20);
  }

  if (command.type === "CAPTURE_MAGNETOGRAM") {
    state.telemetry.onboardStoragePercent = clampTelemetry((state.telemetry.onboardStoragePercent ?? 0) + 4, 0, 99);
    addLog(state, {
      severity: "COMMAND",
      subsystem: "Image Product",
      code: "MAGNETOGRAM_CAPTURE",
      message: `${shortCommandId(command.id)} magnetogram product simulated.`
    });
  }

  if (command.type === "ADJUST_EXPOSURE") {
    state.mission.exposureMs = Number(command.parameters?.exposureMs ?? state.mission.exposureMs);
    state.telemetry.detectorTemperatureC = roundTelemetry((state.telemetry.detectorTemperatureC ?? -32) + 0.2, 1);
  }

  if (command.type === "ENABLE_COMPRESSION") {
    state.mission.compressionEnabled = true;
    state.telemetry.compressionRatio = clampTelemetry((state.telemetry.compressionRatio ?? 3.4) + 1.4, 1, 9);
    state.telemetry.cpuLoadPercent = clampTelemetry((state.telemetry.cpuLoadPercent ?? 30) + 8, 0, 100);
    state.telemetry.dataRateMbps = clampTelemetry((state.telemetry.dataRateMbps ?? 0) - 1.2, 0, 20);
  }

  if (command.type === "DISABLE_COMPRESSION") {
    state.mission.compressionEnabled = false;
    state.telemetry.compressionRatio = clampTelemetry((state.telemetry.compressionRatio ?? 3.4) - 1.4, 1, 9);
    state.telemetry.cpuLoadPercent = clampTelemetry((state.telemetry.cpuLoadPercent ?? 30) - 5, 0, 100);
    state.telemetry.dataRateMbps = clampTelemetry((state.telemetry.dataRateMbps ?? 0) + 0.8, 0, 20);
  }

  if (command.type === "RESET_DETECTOR_CHAIN") {
    state.telemetry.detectorTemperatureC = -34;
    state.telemetry.cpuLoadPercent = clampTelemetry((state.telemetry.cpuLoadPercent ?? 30) + 4, 0, 100);
  }

  state.mission.lastVerifiedCommand = command.type;
  updateCommand(state, command.id, {
    modeAfter: state.mission.instrumentMode
  });
}

function clampTelemetry(value, min, max) {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, roundTelemetry(value, 1)));
}

function roundTelemetry(value, precision) {
  const factor = 10 ** precision;
  return Math.round(value * factor) / factor;
}
