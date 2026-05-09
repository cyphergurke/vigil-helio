export const MAX_LOG_ENTRIES = 200;
export const LOG_SEVERITIES = [
  "INFO",
  "NOTICE",
  "WARNING",
  "CRITICAL",
  "COMMAND",
  "SCIENCE_EVENT"
];

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `log-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function createLogEntry({ severity = "INFO", subsystem = "System", message, code = null }) {
  return {
    id: createId(),
    timestamp: new Date().toISOString(),
    severity: normalizeSeverity(severity),
    subsystem,
    message,
    code,
    repeatCount: 1
  };
}

export function addLog(state, entry) {
  const nextEntry = createLogEntry(entry);
  const previousEntry = state.logs.at(-1);

  if (isRepeatEntry(previousEntry, nextEntry)) {
    previousEntry.timestamp = nextEntry.timestamp;
    previousEntry.repeatCount = (previousEntry.repeatCount ?? 1) + 1;
    return state;
  }

  state.logs = [...state.logs, nextEntry].slice(-MAX_LOG_ENTRIES);
  return state;
}

function normalizeSeverity(severity) {
  const normalizedSeverity = String(severity ?? "INFO").toUpperCase();
  return LOG_SEVERITIES.includes(normalizedSeverity) ? normalizedSeverity : "INFO";
}

function isRepeatEntry(previousEntry, nextEntry) {
  if (!previousEntry) return false;

  return previousEntry.severity === nextEntry.severity
    && previousEntry.subsystem === nextEntry.subsystem
    && previousEntry.message === nextEntry.message
    && previousEntry.code === nextEntry.code;
}
