import { addLog } from "./logger.js";

const ALERT_SEVERITIES = ["info", "notice", "warning", "critical"];
const STATUS_TO_ALERT_SEVERITY = {
  warning: "warning",
  critical: "critical"
};
const ALERT_TO_LOG_SEVERITY = {
  info: "INFO",
  notice: "NOTICE",
  warning: "WARNING",
  critical: "CRITICAL"
};

const TELEMETRY_ALERTS = {
  detectorTemperatureC: {
    subsystem: "Telemetry",
    code: "TEL_DETECTOR_TEMP",
    title: "Detector temperature outside nominal range",
    label: "Detector temperature",
    unit: "C"
  },
  opticsBenchTemperatureC: {
    subsystem: "Telemetry",
    code: "TEL_OPTICS_TEMP",
    title: "Optics bench temperature outside nominal range",
    label: "Optics bench temperature",
    unit: "C"
  },
  powerConsumptionW: {
    subsystem: "Power",
    code: "PWR_CONSUMPTION",
    title: "Power consumption outside nominal range",
    label: "Power consumption",
    unit: "W"
  },
  dataRateMbps: {
    subsystem: "Communications",
    code: "COM_DATA_RATE",
    title: "Data rate outside nominal range",
    label: "Data rate",
    unit: "Mbps"
  },
  onboardStoragePercent: {
    subsystem: "Data Handling",
    code: "DHS_STORAGE",
    title: "Onboard storage outside nominal range",
    label: "Onboard storage",
    unit: "%"
  },
  pointingErrorArcsec: {
    subsystem: "Attitude Control",
    code: "ACS_POINTING_ERROR",
    title: "Pointing error outside nominal range",
    label: "Pointing error",
    unit: "arcsec"
  },
  radiationCounterCps: {
    subsystem: "Radiation Monitor",
    code: "RAD_COUNTER",
    title: "Radiation counter outside nominal range",
    label: "Radiation counter",
    unit: "cps"
  },
  instrumentVoltageV: {
    subsystem: "Power",
    code: "PWR_INSTRUMENT_VOLTAGE",
    title: "Instrument voltage outside nominal range",
    label: "Instrument voltage",
    unit: "V"
  },
  cpuLoadPercent: {
    subsystem: "Onboard Computer",
    code: "OBC_CPU_LOAD",
    title: "CPU load outside nominal range",
    label: "CPU load",
    unit: "%"
  },
  compressionRatio: {
    subsystem: "Data Handling",
    code: "DHS_COMPRESSION_RATIO",
    title: "Compression ratio outside nominal range",
    label: "Compression ratio",
    unit: "x"
  }
};

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `alert-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function getActiveAlerts(state) {
  return (state?.alerts ?? []).filter((alert) => alert.status === "active");
}

export function syncTelemetryAlerts(state, telemetryStatuses = {}, telemetrySample = {}) {
  Object.entries(TELEMETRY_ALERTS).forEach(([source, config]) => {
    const telemetryStatus = telemetryStatuses[source] ?? "normal";
    const severity = STATUS_TO_ALERT_SEVERITY[telemetryStatus];

    if (severity) {
      upsertAlert(state, {
        severity,
        subsystem: config.subsystem,
        code: config.code,
        title: config.title,
        message: `${config.label} is ${formatTelemetryValue(telemetrySample[source], config.unit)}.`,
        source
      });
      return;
    }

    clearAlert(state, source);
  });

  state.mission.activeAlarmStatus = deriveActiveAlarmStatus(state);
  return state;
}

export function syncAnomalyAlerts(state, anomalies = [], knownSources = []) {
  const activeSources = new Set();

  anomalies.forEach((anomaly) => {
    if (!anomaly?.source) return;

    activeSources.add(anomaly.source);
    upsertAlert(state, {
      severity: anomaly.severity,
      subsystem: anomaly.subsystem,
      code: anomaly.code,
      title: anomaly.title,
      message: anomaly.message,
      source: anomaly.source,
      category: anomaly.type,
      logSeverity: anomaly.logSeverity
    });
  });

  knownSources.forEach((source) => {
    if (!activeSources.has(source)) {
      clearAlert(state, source);
    }
  });

  state.mission.activeAlarmStatus = deriveActiveAlarmStatus(state);
  return state;
}

export function upsertAlert(state, alertData) {
  const now = new Date().toISOString();
  const severity = normalizeSeverity(alertData.severity);
  const existingAlert = (state.alerts ?? []).find((alert) => alert.source === alertData.source);

  if (!existingAlert) {
    const alert = {
      id: createId(),
      createdAt: now,
      updatedAt: now,
      severity,
      status: "active",
      subsystem: alertData.subsystem ?? "System",
      code: alertData.code ?? null,
      title: alertData.title ?? "Active alert",
      message: alertData.message ?? "--",
      source: alertData.source,
      category: alertData.category ?? "technical",
      logSeverity: alertData.logSeverity ?? null,
      acknowledged: false
    };

    state.alerts = [...(state.alerts ?? []), alert];
    logAlertRaised(state, alert);
    return alert;
  }

  const wasActive = existingAlert.status === "active";
  const severityChanged = existingAlert.severity !== severity;

  existingAlert.updatedAt = now;
  existingAlert.severity = severity;
  existingAlert.status = "active";
  existingAlert.subsystem = alertData.subsystem ?? existingAlert.subsystem;
  existingAlert.code = alertData.code ?? existingAlert.code;
  existingAlert.title = alertData.title ?? existingAlert.title;
  existingAlert.message = alertData.message ?? existingAlert.message;
  existingAlert.category = alertData.category ?? existingAlert.category;
  existingAlert.logSeverity = alertData.logSeverity ?? existingAlert.logSeverity;

  if (!wasActive || severityChanged) {
    logAlertRaised(state, existingAlert);
  }

  return existingAlert;
}

export function clearAlert(state, source) {
  const alert = (state.alerts ?? []).find((item) => item.source === source && item.status === "active");
  if (!alert) return null;

  alert.status = "cleared";
  alert.updatedAt = new Date().toISOString();

  addLog(state, {
    severity: "NOTICE",
    subsystem: alert.subsystem,
    message: `${alert.title} cleared`,
    code: alert.code
  });

  return alert;
}

export function deriveActiveAlarmStatus(state) {
  const activeAlerts = getActiveAlerts(state);

  if (activeAlerts.some((alert) => alert.severity === "critical")) return "CRITICAL";
  if (activeAlerts.some((alert) => alert.severity === "warning")) return "WARNING";
  if (activeAlerts.some((alert) => alert.severity === "notice")) return "NOTICE";
  if (activeAlerts.some((alert) => alert.severity === "info")) return "INFO";
  return "NONE";
}

function logAlertRaised(state, alert) {
  addLog(state, {
    severity: alert.logSeverity ?? ALERT_TO_LOG_SEVERITY[alert.severity] ?? "WARNING",
    subsystem: alert.subsystem,
    message: alert.title,
    code: alert.code
  });
}

function normalizeSeverity(severity) {
  const normalizedSeverity = String(severity ?? "warning").toLowerCase();
  return ALERT_SEVERITIES.includes(normalizedSeverity) ? normalizedSeverity : "warning";
}

function formatTelemetryValue(value, unit) {
  if (!Number.isFinite(value)) return `invalid ${unit}`;
  return `${value} ${unit}`;
}
