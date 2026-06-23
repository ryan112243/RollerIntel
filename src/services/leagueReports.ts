import { supabase } from "@/lib/supabase";
import { COINS, type CoinSymbol } from "@/constants/coins";
import type { LeagueName } from "@/constants/leagues";

type PowerReportRow = {
  network_powers: Record<string, number> | null;
};

export interface LeagueCoinSummary {
  league: LeagueName;
  sampleSize: number;
  avgNetworkPowersHs: Record<CoinSymbol, number>;
}

function emptyPowerMap(): Record<CoinSymbol, number> {
  return Object.fromEntries(COINS.map((coin) => [coin, 0])) as Record<CoinSymbol, number>;
}

export async function fetchLeagueCoinSummary(league: LeagueName, limit = 200): Promise<LeagueCoinSummary> {
  const { data, error } = await supabase
    .from("power_reports")
    .select("network_powers")
    .eq("league", league)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw error;
  }

  const rows = (data ?? []) as PowerReportRow[];
  const totals = emptyPowerMap();
  let count = 0;

  for (const row of rows) {
    if (!row.network_powers) {
      continue;
    }
    count += 1;
    for (const coin of COINS) {
      const value = row.network_powers[coin];
      if (typeof value === "number" && Number.isFinite(value)) {
        totals[coin] += value;
      }
    }
  }

  const avg = emptyPowerMap();
  if (count > 0) {
    for (const coin of COINS) {
      avg[coin] = totals[coin] / count;
    }
  }

  return {
    league,
    sampleSize: count,
    avgNetworkPowersHs: avg,
  };
}

