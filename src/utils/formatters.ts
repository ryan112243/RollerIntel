export function formatCompactNumber(value: number, locale: string) {
  return new Intl.NumberFormat(locale, {
    maximumFractionDigits: 2,
    notation: "compact",
  }).format(value);
}

export function formatNumber(value: number, locale: string, digits = 4) {
  return new Intl.NumberFormat(locale, {
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatFixed(value: number, digits: number) {
  if (!Number.isFinite(value)) {
    return (0).toFixed(digits);
  }

  return value.toFixed(digits);
}

export function formatUsd(value: number, locale = "en-US") {
  return new Intl.NumberFormat(locale, { style: "currency", currency: "USD" }).format(value);
}

export function formatPercent(value: number, locale: string) {
  return new Intl.NumberFormat(locale, {
    maximumFractionDigits: 2,
    signDisplay: "always",
  }).format(value) + "%";
}

export function formatPower(value: number, locale: string) {
  if (value >= 1000000) {
    return `${formatNumber(value / 1000000, locale, 2)} PH/s`;
  }

  if (value >= 1000) {
    return `${formatNumber(value / 1000, locale, 2)} TH/s`;
  }

  return `${formatNumber(value, locale, 2)} GH/s`;
}

export function formatHashrateHs(valueHs: number, locale: string) {
  const abs = Math.abs(valueHs);
  const units = [
    { unit: "H/s", value: 1 },
    { unit: "KH/s", value: 1e3 },
    { unit: "MH/s", value: 1e6 },
    { unit: "GH/s", value: 1e9 },
    { unit: "TH/s", value: 1e12 },
    { unit: "PH/s", value: 1e15 },
    { unit: "EH/s", value: 1e18 },
    { unit: "ZH/s", value: 1e21 },
  ];

  const best = [...units].reverse().find((item) => abs >= item.value) ?? units[0];
  return `${formatNumber(valueHs / best.value, locale, 3)} ${best.unit}`;
}
