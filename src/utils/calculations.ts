import { BLOCKS_PER_DAY, BLOCK_REWARDS } from "@/constants/rewards";
import { getNextLeague, LEAGUE_POWER_BASELINES, type LeagueName } from "@/constants/leagues";

export interface CoinEstimate {
  coin: string;
  blockReward: number;
  dailyReward: number;
}

export interface UpgradeInsight {
  nextLeague: LeagueName | null;
  currentIndex: number;
  nextIndex: number | null;
  deltaPercent: number | null;
  networkPowerNow: number;
  networkPowerNext: number | null;
  status: "good" | "caution" | "wait" | "none";
}

const rewardMap = BLOCK_REWARDS as Record<LeagueName, Record<string, number>>;

export function calculateDailyReward(blockReward: number, personalPower: number, networkPower: number) {
  if (personalPower <= 0 || networkPower <= 0) {
    return 0;
  }

  const share = personalPower / networkPower;
  return blockReward * BLOCKS_PER_DAY * share;
}

export function estimateCoinsForLeague(league: LeagueName, personalPower: number, networkPower: number): CoinEstimate[] {
  return Object.entries(rewardMap[league])
    .map(([coin, blockReward]) => ({
      coin,
      blockReward,
      dailyReward: calculateDailyReward(blockReward, personalPower, networkPower),
    }))
    .sort((left, right) => right.dailyReward - left.dailyReward);
}

export function calculateRewardIndex(league: LeagueName, personalPower: number, networkPower: number) {
  return estimateCoinsForLeague(league, personalPower, networkPower).reduce((total, entry) => total + entry.dailyReward, 0);
}

export function getUpgradeInsight(league: LeagueName, personalPower: number): UpgradeInsight {
  const nextLeague = getNextLeague(league);
  const networkPowerNow = LEAGUE_POWER_BASELINES[league];
  const currentIndex = calculateRewardIndex(league, personalPower, networkPowerNow);

  if (!nextLeague) {
    return {
      nextLeague: null,
      currentIndex,
      nextIndex: null,
      deltaPercent: null,
      networkPowerNow,
      networkPowerNext: null,
      status: "none",
    };
  }

  const networkPowerNext = LEAGUE_POWER_BASELINES[nextLeague];
  const nextIndex = calculateRewardIndex(nextLeague, personalPower, networkPowerNext);
  const deltaPercent = currentIndex === 0 ? 0 : ((nextIndex - currentIndex) / currentIndex) * 100;

  let status: UpgradeInsight["status"] = "caution";
  if (deltaPercent >= 8) {
    status = "good";
  } else if (deltaPercent <= -4) {
    status = "wait";
  }

  return {
    nextLeague,
    currentIndex,
    nextIndex,
    deltaPercent,
    networkPowerNow,
    networkPowerNext,
    status,
  };
}
