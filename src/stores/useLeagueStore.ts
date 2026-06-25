import { create } from "zustand";

import type { LeagueName } from "@/constants/leagues";
import { COINS, type CoinSymbol } from "@/constants/coins";
import type { CoinBlockTimeInput, CoinNetworkPowerInput } from "@/utils/rewardEngine";
import type { PowerUnit, TimeUnit } from "@/utils/powerUnits";

interface LeagueState {
  selectedLeague: LeagueName;
  calculationMode: "bestCoin" | "earnings";
  userPower: {
    value: number;
    unit: PowerUnit;
  };
  allocationPercents: Record<CoinSymbol, number>;
  networkPowers: Record<CoinSymbol, CoinNetworkPowerInput>;
  blockTimes: Record<CoinSymbol, CoinBlockTimeInput>;
  blockRewards: Record<CoinSymbol, number>;
  setSelectedLeague: (league: LeagueName) => void;
  setCalculationMode: (mode: LeagueState["calculationMode"]) => void;
  setUserPowerValue: (value: number) => void;
  setUserPowerUnit: (unit: PowerUnit) => void;
  setAllocationPercent: (coin: CoinSymbol, value: number) => void;
  setNetworkPowerValue: (coin: CoinSymbol, value: number) => void;
  setNetworkPowerUnit: (coin: CoinSymbol, unit: PowerUnit) => void;
  setBlockTimeValue: (coin: CoinSymbol, value: number) => void;
  setBlockTimeUnit: (coin: CoinSymbol, unit: TimeUnit) => void;
  setBlockReward: (coin: CoinSymbol, value: number) => void;
  hydrateDefaults: (payload: {
    allocationPercents?: Partial<Record<CoinSymbol, number>>;
    networkPowers?: Partial<Record<CoinSymbol, CoinNetworkPowerInput>>;
    blockTimes?: Partial<Record<CoinSymbol, CoinBlockTimeInput>>;
    blockRewards?: Partial<Record<CoinSymbol, number>>;
  }) => void;
  applyCalculatorSnapshot: (payload: {
    selectedLeague: LeagueName;
    calculationMode?: LeagueState["calculationMode"];
    userPower: LeagueState["userPower"];
    allocationPercents: Record<CoinSymbol, number>;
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
  calculationMode: "bestCoin",
  userPower: { value: 0, unit: "Th/s" },
  allocationPercents: buildCoinRecord(() => 0),
  networkPowers: buildCoinRecord(() => ({ value: 1, unit: "Eh/s" })),
  blockTimes: buildCoinRecord(() => ({ value: 600, unit: "Seconds" })),
  blockRewards: buildCoinRecord(() => 0),
  setSelectedLeague: (selectedLeague) => set({ selectedLeague }),
  setCalculationMode: (calculationMode) => set({ calculationMode }),
  setUserPowerValue: (value) => set((state) => ({ userPower: { ...state.userPower, value } })),
  setUserPowerUnit: (unit) => set((state) => ({ userPower: { ...state.userPower, unit } })),
  setAllocationPercent: (coin, value) =>
    set((state) => ({
      allocationPercents: { ...state.allocationPercents, [coin]: Math.max(0, Math.min(100, value)) },
    })),
  setNetworkPowerValue: (coin, value) =>
    set((state) => ({ networkPowers: { ...state.networkPowers, [coin]: { ...state.networkPowers[coin], value } } })),
  setNetworkPowerUnit: (coin, unit) =>
    set((state) => ({ networkPowers: { ...state.networkPowers, [coin]: { ...state.networkPowers[coin], unit } } })),
  setBlockTimeValue: (coin, value) =>
    set((state) => ({ blockTimes: { ...state.blockTimes, [coin]: { ...state.blockTimes[coin], value } } })),
  setBlockTimeUnit: (coin, unit) =>
    set((state) => ({ blockTimes: { ...state.blockTimes, [coin]: { ...state.blockTimes[coin], unit } } })),
  setBlockReward: (coin, value) => set((state) => ({ blockRewards: { ...state.blockRewards, [coin]: value } })),
  hydrateDefaults: ({ allocationPercents, networkPowers, blockTimes, blockRewards }) =>
    set((state) => ({
      allocationPercents: allocationPercents ? { ...state.allocationPercents, ...allocationPercents } : state.allocationPercents,
      networkPowers: networkPowers ? { ...state.networkPowers, ...networkPowers } : state.networkPowers,
      blockTimes: blockTimes ? { ...state.blockTimes, ...blockTimes } : state.blockTimes,
      blockRewards: blockRewards ? { ...state.blockRewards, ...blockRewards } : state.blockRewards,
    })),
  applyCalculatorSnapshot: ({ selectedLeague, calculationMode, userPower, allocationPercents, networkPowers, blockTimes, blockRewards }) =>
    set({
      selectedLeague,
      calculationMode: calculationMode ?? "bestCoin",
      userPower,
      allocationPercents,
      networkPowers,
      blockTimes,
      blockRewards,
    }),
}));
