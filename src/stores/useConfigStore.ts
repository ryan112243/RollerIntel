import { create } from "zustand";

import { DEFAULT_BLOCK_TIMES_SECONDS, DEFAULT_COIN_PRICES_USD, type CoinSymbol } from "@/constants/coins";
import { BLOCK_REWARDS } from "@/constants/rewards";
import type { LeagueName } from "@/constants/leagues";
import { DEFAULT_WITHDRAW_MINIMUMS } from "@/constants/withdrawMinimums";
import { fetchCoinGeckoPricesUsd } from "@/services/coinGecko";
import { getSystemConfig, upsertSystemConfig } from "@/services/systemConfigs";
import type { PowerUnit } from "@/utils/powerUnits";

export type CoinMapNumber = Record<CoinSymbol, number>;

export type RewardsByLeague = Record<LeagueName, Partial<Record<CoinSymbol, number>>>;

export type TipQrImageUrls = Record<string, string>;

interface ConfigState {
  coinPricesUsd: CoinMapNumber;
  coinPricesUpdatedAt: string | null;
  blockTimesSeconds: CoinMapNumber;
  blockRewardsByLeague: RewardsByLeague;
  defaultNetworkPowers: Partial<Record<CoinSymbol, { value: number; unit: PowerUnit }>>;
  tipEnabled: boolean;
  tipQrImageUrls: TipQrImageUrls;
  withdrawMinimums: Partial<Record<CoinSymbol, number>>;
  isLoaded: boolean;
  load: () => Promise<void>;
  saveKey: (key: string, value: unknown) => Promise<void>;
  refreshLivePrices: () => Promise<void>;
}

const rewardsByLeagueDefault = BLOCK_REWARDS as unknown as RewardsByLeague;

export const useConfigStore = create<ConfigState>((set, get) => ({
  coinPricesUsd: { ...DEFAULT_COIN_PRICES_USD },
  coinPricesUpdatedAt: null,
  blockTimesSeconds: { ...DEFAULT_BLOCK_TIMES_SECONDS },
  blockRewardsByLeague: rewardsByLeagueDefault,
  defaultNetworkPowers: {},
  tipEnabled: true,
  tipQrImageUrls: {},
  withdrawMinimums: { ...DEFAULT_WITHDRAW_MINIMUMS },
  isLoaded: false,
  load: async () => {
    const keys = [
      "coin_prices_usd",
      "block_times_seconds",
      "block_rewards_by_league",
      "default_network_powers",
      "tip_enabled",
      "tip_qr_image_urls",
      "withdraw_minimums",
    ];

    const results = await Promise.all(
      keys.map(async (key) => {
        try {
          return await getSystemConfig(key);
        } catch {
          return null;
        }
      }),
    );

    const byKey = new Map(results.filter(Boolean).map((item) => [item!.key, item!.value]));

    const coinPricesUsd = (byKey.get("coin_prices_usd") as CoinMapNumber | undefined) ?? get().coinPricesUsd;
    const blockTimesSeconds = (byKey.get("block_times_seconds") as CoinMapNumber | undefined) ?? get().blockTimesSeconds;
    const blockRewardsByLeague = (byKey.get("block_rewards_by_league") as RewardsByLeague | undefined) ?? get().blockRewardsByLeague;
    const defaultNetworkPowers =
      (byKey.get("default_network_powers") as ConfigState["defaultNetworkPowers"] | undefined) ?? get().defaultNetworkPowers;
    const tipEnabled = (byKey.get("tip_enabled") as boolean | undefined) ?? get().tipEnabled;
    const tipQrImageUrls = (byKey.get("tip_qr_image_urls") as TipQrImageUrls | undefined) ?? get().tipQrImageUrls;
    const withdrawMinimums =
      (byKey.get("withdraw_minimums") as ConfigState["withdrawMinimums"] | undefined) ?? get().withdrawMinimums;

    set({
      coinPricesUsd,
      blockTimesSeconds,
      blockRewardsByLeague,
      defaultNetworkPowers,
      tipEnabled,
      tipQrImageUrls,
      withdrawMinimums,
      isLoaded: true,
    });
  },
  saveKey: async (key, value) => {
    await upsertSystemConfig({ key, value });
    await get().load();
  },
  refreshLivePrices: async () => {
    const base = get().coinPricesUsd;
    const coins = Object.keys(base) as CoinSymbol[];
    const live = await fetchCoinGeckoPricesUsd(coins);
    const next: CoinMapNumber = { ...base, ...live };
    next.RLT = base.RLT || 1;
    next.RST = 0;
    next.HMT = 0;
    set({ coinPricesUsd: next, coinPricesUpdatedAt: new Date().toISOString() });
  },
}));
