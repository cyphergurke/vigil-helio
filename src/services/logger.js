export const MAX_LOG_ENTRIES = 200;

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `log-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function createLogEntry({ severity = "INFO", subsystem = "System", message, code = null }) {
  return {
    id: createId(),
    timestamp: new Date().toISOString(),
    severity,
    subsystem,
    message,
    code
  };
}

export function addLog(state, entry) {
  state.logs = [...state.logs, createLogEntry(entry)].slice(-MAX_LOG_ENTRIES);
  return state;
}
