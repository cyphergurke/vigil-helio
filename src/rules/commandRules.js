import { getCommandDefinition } from "./commandDefinitions.js";

export function validateCommand(command, state) {
  const messages = [];
  const warnings = [];
  const definition = getCommandDefinition(command?.type);

  if (!definition) {
    messages.push("Command type is required.");
    return { valid: false, messages, warnings };
  }

  const parameters = command?.parameters ?? {};
  const mission = state?.mission ?? {};
  const telemetry = state?.telemetry ?? {};

  definition.parameters.forEach((parameter) => {
    const value = parameters[parameter.name];
    if (value === undefined || value === null || value === "") {
      messages.push(`${parameter.label} is required.`);
    }
  });

  if (command.type === "CAPTURE_MAGNETOGRAM" && state?.mission?.instrumentMode !== "SCIENCE_MODE") {
    messages.push("CAPTURE_MAGNETOGRAM is only allowed in SCIENCE_MODE.");
  }

  if (isScienceCommand(command.type) && mission.instrumentMode === "SAFE_MODE") {
    messages.push(`${command.type} is blocked while the instrument is in SAFE_MODE.`);
  }

  if (["SET_MODE_SCIENCE", "SET_MODE_CALIBRATION"].includes(command.type) && mission.instrumentMode === "SAFE_MODE") {
    messages.push(`${command.type} is blocked while the instrument is in SAFE_MODE.`);
  }

  if (isModeChangeCommand(command.type) && mission.acquisitionState === "RUNNING") {
    messages.push(`${command.type} is blocked while acquisitionState is RUNNING.`);
  }

  if (command.type === "SET_MODE_CALIBRATION" && Number(telemetry.onboardStoragePercent) >= 90) {
    messages.push("SET_MODE_CALIBRATION is blocked while onboard storage is at or above 90 percent.");
  } else if (command.type === "SET_MODE_CALIBRATION" && Number(telemetry.onboardStoragePercent) >= 85) {
    warnings.push("Storage level is high. Command is allowed, but calibration products may worsen the downlink bottleneck.");
  }

  if (command.type === "ADJUST_EXPOSURE") {
    const exposureMs = Number(parameters.exposureMs);
    const allowedValues = getParameterOptions(definition, "exposureMs").map(Number);
    if (!allowedValues.includes(exposureMs)) {
      messages.push(`ADJUST_EXPOSURE requires one of: ${allowedValues.join(", ")} ms.`);
    }
  }

  if (command.type === "ENABLE_COMPRESSION" && Number(telemetry.cpuLoadPercent) >= 80) {
    messages.push("ENABLE_COMPRESSION is blocked while CPU load is at or above 80 percent.");
  }

  if (command.type === "RESET_DETECTOR_CHAIN" && hasActiveCapture(state)) {
    messages.push("RESET_DETECTOR_CHAIN is blocked while a magnetogram acquisition is in progress.");
  }

  return {
    valid: messages.length === 0,
    messages,
    warnings
  };
}

function isScienceCommand(type) {
  return [
    "CAPTURE_MAGNETOGRAM",
    "ADJUST_EXPOSURE",
    "ENABLE_COMPRESSION",
    "DISABLE_COMPRESSION"
  ].includes(type);
}

function isModeChangeCommand(type) {
  return [
    "SET_MODE_SCIENCE",
    "SET_MODE_CALIBRATION"
  ].includes(type);
}

function getParameterOptions(definition, name) {
  return definition.parameters.find((parameter) => parameter.name === name)?.options ?? [];
}

function hasActiveCapture(state) {
  const activeStatuses = new Set(["QUEUED", "UPLINKED", "ACKNOWLEDGED", "EXECUTING"]);
  return (state?.commands ?? []).some((command) => (
    command.type === "CAPTURE_MAGNETOGRAM"
    && activeStatuses.has(command.executionStatus)
  ));
}
