function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `cmd-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function createCommandDraft(type, parameters = {}) {
  return {
    id: createId(),
    type,
    parameters,
    createdAt: new Date().toISOString(),
    validationStatus: "DRAFT",
    executionStatus: "DRAFT",
    resultMessage: ""
  };
}
