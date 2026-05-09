export function validateCommand(command) {
  return {
    valid: Boolean(command?.type),
    messages: command?.type ? [] : ["Command type is required."]
  };
}
