export function formatDuration(totalSeconds) {
  if (!Number.isFinite(totalSeconds)) return "--:--:--";

  const hours = Math.floor(totalSeconds / 3600).toString().padStart(2, "0");
  const minutes = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, "0");
  const seconds = Math.floor(totalSeconds % 60).toString().padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
}

export function formatTimestamp(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "--";

  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  }).format(date);
}

export function formatNumber(value, { digits = 0, fallback = "--" } = {}) {
  if (!Number.isFinite(value)) return fallback;
  return value.toFixed(digits);
}
