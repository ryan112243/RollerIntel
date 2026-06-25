import { supabase } from "@/lib/supabase";
import { LEAGUES, type LeagueName } from "@/constants/leagues";
import { toHashPerSecond, type PowerUnit } from "@/utils/powerUnits";

type PowerReportRow = {
  league: LeagueName;
  personal_power: number | null;
  power_unit: PowerUnit | null;
};

export interface LeaguePowerBucket {
  league: LeagueName;
  sampleSize: number;
  avgPowerPhs: number;
  sharePercent: number;
}

export async function fetchLeaguePowerBuckets(limit = 1000): Promise<LeaguePowerBucket[]> {
  const { data, error } = await supabase
    .from("power_reports")
    .select("league, personal_power, power_unit")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw error;
  }

  const rows = (data ?? []) as PowerReportRow[];
  const totalsHs = new Map<LeagueName, number>(LEAGUES.map((league) => [league, 0]));
  const counts = new Map<LeagueName, number>(LEAGUES.map((league) => [league, 0]));

  for (const row of rows) {
    if (!row.league || typeof row.personal_power !== "number" || !row.power_unit) {
      continue;
    }
    totalsHs.set(row.league, (totalsHs.get(row.league) ?? 0) + toHashPerSecond(row.personal_power, row.power_unit));
    counts.set(row.league, (counts.get(row.league) ?? 0) + 1);
  }

  const totalSamples = Array.from(counts.values()).reduce((sum, value) => sum + value, 0);
  return LEAGUES.map((league) => {
    const sampleSize = counts.get(league) ?? 0;
    const avgHs = sampleSize > 0 ? (totalsHs.get(league) ?? 0) / sampleSize : 0;
    return {
      league,
      sampleSize,
      avgPowerPhs: avgHs / 1e15,
      sharePercent: totalSamples > 0 ? (sampleSize / totalSamples) * 100 : 0,
    };
  });
}
