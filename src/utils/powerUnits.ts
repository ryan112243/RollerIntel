export type PowerUnit = "Gh/s" | "Th/s" | "Ph/s" | "Eh/s" | "Zh/s";

export const POWER_UNIT_MULTIPLIER_HS: Record<PowerUnit, number> = {
  "Gh/s": 1e9,
  "Th/s": 1e12,
  "Ph/s": 1e15,
  "Eh/s": 1e18,
  "Zh/s": 1e21,
};

export function toHashPerSecond(value: number, unit: PowerUnit) {
  return value * POWER_UNIT_MULTIPLIER_HS[unit];
}

export function fromHashPerSecond(valueHs: number, unit: PowerUnit) {
  return valueHs / POWER_UNIT_MULTIPLIER_HS[unit];
}

export type TimeUnit = "Seconds" | "Minutes";

export function toSeconds(value: number, unit: TimeUnit) {
  return unit === "Minutes" ? value * 60 : value;
}

export function formatHhMmSs(totalSeconds: number) {
  const rounded = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const seconds = rounded % 60;
  return [hours, minutes, seconds].map((part) => String(part).padStart(2, "0")).join(":");
}
