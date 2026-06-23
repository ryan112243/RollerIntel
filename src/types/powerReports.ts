import type { LeagueName } from "@/constants/leagues";

export interface PowerReportInsert {
  league: LeagueName;
  personal_power: number;
  network_power: number;
  estimated_daily_total: number;
  locale: "zh-TW" | "en" | "es" | "pt" | "fr" | "de" | "ja" | "ko";
  user_power_hs: number;
  user_power_unit: string;
  network_powers: Record<string, number>;
  coin_prices_usd: Record<string, number>;
  block_times_seconds: Record<string, number>;
  estimated_daily_usd: number;
}
