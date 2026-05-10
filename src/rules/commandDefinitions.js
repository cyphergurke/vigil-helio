export const COMMAND_STATUSES = [
  "DRAFT",
  "VALIDATED",
  "QUEUED",
  "UPLINKED",
  "ACKNOWLEDGED",
  "EXECUTING",
  "COMPLETED",
  "VERIFIED",
  "REJECTED",
  "TIMEOUT",
  "ABORTED",
  "FAILED"
];

export const COMMAND_DEFINITIONS = [
  {
    type: "SET_MODE_SCIENCE",
    label: "Set Mode: Science",
    criticality: "Medium",
    description: "Prepare MAGPIE for science data acquisition.",
    parameters: [],
    preconditions: ["Instrument must not be in SAFE_MODE.", "No acquisition may be running."],
    impacts: [
      "instrumentMode -> SCIENCE_MODE",
      "Science cadence becomes active.",
      "Data rate and storage growth increase after verification."
    ],
    verification: ["housekeeping.instrumentMode == SCIENCE_MODE", "scienceCadence == ACTIVE"]
  },
  {
    type: "SET_MODE_CALIBRATION",
    label: "Set Mode: Calibration",
    criticality: "Medium",
    description: "Switch instrument subsystems into calibration mode.",
    parameters: [],
    preconditions: ["Instrument must not be in SAFE_MODE.", "No acquisition may be running."],
    impacts: [
      "instrumentMode -> CALIBRATION",
      "Science acquisition stops.",
      "Calibration pipeline becomes ready."
    ],
    verification: ["housekeeping.instrumentMode == CALIBRATION", "calibrationStatus == READY"]
  },
  {
    type: "CAPTURE_MAGNETOGRAM",
    label: "Capture Magnetogram",
    criticality: "Medium",
    description: "Acquire a simulated magnetic field image product.",
    parameters: [
      {
        name: "durationSeconds",
        label: "Duration",
        type: "select",
        options: [30, 60, 120],
        defaultValue: 60,
        unit: "s"
      },
      {
        name: "cadenceSeconds",
        label: "Cadence",
        type: "select",
        options: [5, 10, 20],
        defaultValue: 10,
        unit: "s"
      }
    ],
    impacts: [
      "Creates a simulated magnetogram acquisition.",
      "Requires SCIENCE_MODE."
    ],
    preconditions: ["Instrument mode must be SCIENCE_MODE.", "No other acquisition may be running."],
    verification: ["acquisitionState == IDLE", "New magnetogram product is logged."]
  },
  {
    type: "ADJUST_EXPOSURE",
    label: "Adjust Exposure",
    criticality: "Low",
    description: "Update detector exposure timing.",
    parameters: [
      {
        name: "exposureMs",
        label: "Exposure",
        type: "select",
        options: [25, 50, 100, 250, 500, 1000],
        defaultValue: 100,
        unit: "ms"
      }
    ],
    impacts: ["Detector exposure setting is updated after telemetry verification."],
    preconditions: ["Detector chain must be available."],
    verification: ["detector.exposureMs matches requested value."]
  },
  {
    type: "ENABLE_COMPRESSION",
    label: "Enable Compression",
    criticality: "Low",
    description: "Enable onboard image compression.",
    parameters: [
      {
        name: "profile",
        label: "Profile",
        type: "select",
        options: ["LOSSLESS", "BALANCED", "HIGH_RATIO"],
        defaultValue: "BALANCED"
      }
    ],
    impacts: ["Compression ratio rises.", "CPU load rises.", "Downlink data rate falls."],
    preconditions: ["CPU load must be below 80 percent."],
    verification: ["compressionRatio increases", "cpuLoad remains below limit"]
  },
  {
    type: "DISABLE_COMPRESSION",
    label: "Disable Compression",
    criticality: "Low",
    description: "Disable onboard image compression.",
    parameters: [],
    impacts: ["Compression ratio falls.", "CPU load decreases.", "Raw data rate may rise."],
    preconditions: ["Data handling subsystem must be available."],
    verification: ["compressionRatio returns near raw-product baseline"]
  },
  {
    type: "REQUEST_HEALTH_REPORT",
    label: "Request Health Report",
    criticality: "Low",
    description: "Request a simulated instrument health snapshot.",
    parameters: [
      {
        name: "detailLevel",
        label: "Detail Level",
        type: "select",
        options: ["SUMMARY", "FULL"],
        defaultValue: "SUMMARY"
      }
    ],
    impacts: ["Adds a health-report request to the simulated command stream."],
    preconditions: ["Housekeeping telemetry link must be available."],
    verification: ["Health report entry appears in Operations Log."]
  },
  {
    type: "ENTER_SAFE_MODE",
    label: "Enter Safe Mode",
    criticality: "High",
    description: "Place the instrument into a protective safe configuration.",
    parameters: [
      {
        name: "reason",
        label: "Reason",
        type: "text",
        defaultValue: "operator-request"
      }
    ],
    impacts: [
      "Instrument mode changes to SAFE_MODE after telemetry verification.",
      "Science acquisition is suspended."
    ],
    preconditions: ["Always allowed as a protective command."],
    verification: ["housekeeping.instrumentMode == SAFE_MODE", "scienceCadence == STOPPED"],
    critical: true
  },
  {
    type: "RESET_DETECTOR_CHAIN",
    label: "Reset Detector Chain",
    criticality: "High",
    description: "Reset detector electronics and acquisition chain.",
    parameters: [],
    impacts: [
      "Detector electronics are reset after telemetry verification.",
      "Blocked while a magnetogram acquisition is in progress."
    ],
    preconditions: ["No acquisition may be running.", "Instrument must not be in SAFE_MODE."],
    verification: ["Detector chain returns READY.", "Detector temperature remains in range."],
    critical: true
  }
];

export function getCommandDefinition(type) {
  return COMMAND_DEFINITIONS.find((definition) => definition.type === type) ?? null;
}

export function getDefaultCommandType() {
  return COMMAND_DEFINITIONS[0].type;
}

export function createDefaultParameters(type) {
  const definition = getCommandDefinition(type);
  if (!definition) return {};

  return Object.fromEntries(
    definition.parameters.map((parameter) => [parameter.name, parameter.defaultValue ?? ""])
  );
}
