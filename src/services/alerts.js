export function getActiveAlerts(state) {
  return state.alerts.filter((alert) => alert.active !== false);
}
