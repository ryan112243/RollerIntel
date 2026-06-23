import { create } from "zustand";

import type { LeagueName } from "@/constants/leagues";
import { COINS, type CoinSymbol } from "@/constants/coins";
import type { CoinBlockTimeInput, CoinNetworkPowerInput } from "@/utils/rewardEngine";
import type { PowerUnit, TimeUnit } from "@/utils/powerUnits";

interface LeagueState {
  selectedLeague: LeagueName;
  userPower: {
    value: number;
    unit: PowerUnit;
  };
  networkPowers: Record<CoinSymbol, CoinNetworkPowerInput>;
  blockTimes: Record<CoinSymbol, CoinBlockTimeInput>;
  blockRewards: Record<CoinSymbol, number>;
  setSelectedLeague: (league: LeagueName) => void;
  setUserPowerValue: (value: number) => void;
  setUserPowerUnit: (unit: PowerUnit) => void;
  setNetworkPowerValue: (coin: CoinSymbol, value: number) => void;
  setNetworkPowerUnit: (coin: CoinSymbol, unit: PowerUnit) => void;
  setBlockTimeValue: (coin: CoinSymbol, value: number) => void;
  setBlockTimeUnit: (coin: CoinSymbol, unit: TimeUnit) => void;
  setBlockReward: (coin: CoinSymbol, value: number) => void;
  hydrateDefaults: (payload: {
    networkPowers?: Partial<Record<CoinSymbol, CoinNetworkPowerInput>>;
    blockTimes?: Partial<Record<CoinSymbol, CoinBlockTimeInput>>;
    blockRewards?: Partial<Record<CoinSymbol, number>>;
  }) => void;
  applyCalculatorSnapshot: (payload: {
    selectedLeague: LeagueName;
    userPower: LeagueState["userPower"];
    networkPowers: Record<CoinSymbol, CoinNetworkPowerInput>;
    blockTimes: Record<CoinSymbol, CoinBlockTimeInput>;
    blockRewards: Record<CoinSymbol, number>;
  }) => void;
}

function buildCoinRecord<T>(builder: (coin: CoinSymbol) => T) {
  return Object.fromEntries(COINS.map((coin) => [coin, builder(coin)])) as Record<CoinSymbol, T>;
}

export const useLeagueStore = create<LeagueState>((set) => ({
  selectedLeague: "Bronze I",
  userPower: { value: 0, unit: "Th/s" },
  networkPowers: buildCoinRecord(() => ({ value: 1, unit: "Eh/s" })),
  blockTimes: buildCoinRecord(() => ({ value: 600, unit: "Seconds" })),
  blockRewards: buildCoinRecord(() => 0),
  setSelectedLeague: (selectedLeague) => set({ selectedLeague }),
  setUserPowerValue: (value) => set((state) => ({ userPower: { ...state.userPower, value } })),
  setUserPowerUnit: (unit) => set((state) => ({ userPower: { ...state.userPower, unit } })),
  setNetworkPowerValue: (coin, value) =>
    set((state) => ({ networkPowers: { ...state.networkPowers, [coin]: { ...state.networkPowers[coin], value } } })),
  setNetworkPowerUnit: (coin, unit) =>
    set((state) => ({ networkPowers: { ...state.networkPowers, [coin]: { ...state.networkPowers[coin], unit } } })),
  setBlockTimeValue: (coin, value) =>
    set((state) => ({ blockTimes: { ...state.blockTimes, [coin]: { ...state.blockTimes[coin], value } } })),
  setBlockTimeUnit: (coin, unit) =>
    set((state) => ({ blockTimes: { ...state.blockTimes, [coin]: { ...state.blockTimes[coin], unit } } })),
  setBlockReward: (coin, value) => set((state) => ({ blockRewards: { ...state.blockRewards, [coin]: value } })),
  hydrateDefaults: ({ networkPowers, blockTimes, blockRewards }) =>
    set((state) => ({
      networkPowers: networkPowers ? { ...state.networkPowers, ...networkPowers } : state.networkPowers,
      blockTimes: blockTimes ? { ...state.blockTimes, ...blockTimes } : state.blockTimes,
      blockRewards: blockRewards ? { ...state.blockRewards, ...blockRewards } : state.blockRewards,
    })),
  applyCalculatorSnapshot: ({ selectedLeague, userPower, networkPowers, blockTimes, blockRewards }) =>
    set({
      selectedLeague,
      userPower,
      networkPowers,
      blockTimes,
      blockRewards,
    }),
}));
