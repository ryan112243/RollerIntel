import { COINS, DEFAULT_BLOCK_TIMES_SECONDS, type CoinSymbol, DEFAULT_COIN_PRICES_USD, USD_RULES } from "@/constants/coins";
import { BLOCK_REWARDS, BLOCK_TIME_MINUTES } from "@/constants/rewards";
import type { LeagueName } from "@/constants/leagues";
import { toHashPerSecond, type PowerUnit } from "@/utils/powerUnits";

export type CoinNetworkPowerInput = {
  value: number;
  unit: PowerUnit;
};

export type CoinBlockTimeInput = {
  value: number;
  unit: "Seconds" | "Minutes";
};

export interface CoinCalculationInput {
  league: LeagueName;
  userPower: {
    value: number;
    unit: PowerUnit;
  };
  allocationPercents?: Partial<Record<CoinSymbol, number>>;
  networkPowers: Partial<Record<CoinSymbol, CoinNetworkPowerInput>>;
  blockRewards?: Partial<Record<CoinSymbol, number>>;
  blockTimes?: Partial<Record<CoinSymbol, CoinBlockTimeInput>>;
  coinPricesUsd?: Partial<Record<CoinSymbol, number>>;
  rltUsd?: number;
}

export interface CoinEarningRow {
  coin: CoinSymbol;
  allocatedPowerHs: number;
  sharePercent: number;
  perBlock: number;
  perHour: number;
  perDay: number;
  perWeek: number;
  perMonth: number;
  usdPerDay: number;
  usdPerMonth: number;
  blockReward: number;
  blockTimeSeconds: number;
  networkPowerHs: number;
  priceUsd: number;
}

const DEFAULT_SECONDS_IN_MONTH = 30 * 86400;

const rewardMap = BLOCK_REWARDS as Record<LeagueName, Record<string, number>>;

export function getDefaultBlockTimeSeconds() {
  return BLOCK_TIME_MINUTES * 60;
}

export function resolveUsdPrice(coin: CoinSymbol, input: CoinCalculationInput) {
  const rule = USD_RULES[coin];
  if (rule === "zero") {
    return 0;
  }

  if (rule === "fixed_1") {
    return input.rltUsd ?? 1;
  }

  return input.coinPricesUsd?.[coin] ?? DEFAULT_COIN_PRICES_USD[coin];
}

export function resolveBlockReward(league: LeagueName, coin: CoinSymbol, input: CoinCalculationInput) {
  const override = input.blockRewards?.[coin];
  if (typeof override === "number" && Number.isFinite(override)) {
    return override;
  }

  const reward = rewardMap[league]?.[coin];
  return typeof reward === "number" ? reward : 0;
}

export function resolveBlockTimeSeconds(coin: CoinSymbol, input: CoinCalculationInput) {
  const override = input.blockTimes?.[coin];
  if (override && Number.isFinite(override.value) && override.value > 0) {
    return override.unit === "Minutes" ? override.value * 60 : override.value;
  }

  return DEFAULT_BLOCK_TIMES_SECONDS[coin] ?? getDefaultBlockTimeSeconds();
}

export function resolveNetworkPowerHs(coin: CoinSymbol, input: CoinCalculationInput) {
  const network = input.networkPowers[coin];
  if (!network || !Number.isFinite(network.value) || network.value <= 0) {
    return 0;
  }

  return toHashPerSecond(network.value, network.unit);
}

export function calculateForCoin(input: CoinCalculationInput, coin: CoinSymbol): CoinEarningRow {
  const userPowerHs = toHashPerSecond(input.userPower.value, input.userPower.unit);
  const allocationPercent = Math.max(0, input.allocationPercents?.[coin] ?? 0);
  const allocatedPowerHs = userPowerHs * (allocationPercent / 100);
  const networkPowerHs = resolveNetworkPowerHs(coin, input);
  const blockReward = resolveBlockReward(input.league, coin, input);
  const blockTimeSeconds = resolveBlockTimeSeconds(coin, input);

  const perBlock = networkPowerHs > 0 ? (allocatedPowerHs / networkPowerHs) * blockReward : 0;
  const sharePercent = networkPowerHs > 0 ? (allocatedPowerHs / networkPowerHs) * 100 : 0;
  const perSecond = blockTimeSeconds > 0 ? perBlock / blockTimeSeconds : 0;
  const perHour = perSecond * 3600;
  const perDay = perSecond * 86400;
  const perWeek = perDay * 7;
  const perMonth = perSecond * DEFAULT_SECONDS_IN_MONTH;

  const priceUsd = resolveUsdPrice(coin, input);
  const usdPerDay = perDay * priceUsd;
  const usdPerMonth = perMonth * priceUsd;

  return {
    coin,
    allocatedPowerHs,
    sharePercent,
    perBlock,
    perHour,
    perDay,
    perWeek,
    perMonth,
    usdPerDay,
    usdPerMonth,
    blockReward,
    blockTimeSeconds,
    networkPowerHs,
    priceUsd,
  };
}

export function calculateAllCoins(input: CoinCalculationInput) {
  return COINS.map((coin) => calculateForCoin(input, coin));
}

export function calculateTotalsUsd(rows: CoinEarningRow[]) {
  return rows.reduce(
    (acc, row) => {
      acc.dailyUsd += row.usdPerDay;
      acc.monthlyUsd += row.usdPerMonth;
      return acc;
    },
    { dailyUsd: 0, monthlyUsd: 0 },
  );
}
