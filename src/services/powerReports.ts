import { supabase } from "@/lib/supabase";
import type { PowerReportInsert } from "@/types/powerReports";

export async function createPowerReport(payload: PowerReportInsert) {
  const { error } = await supabase.from("power_reports").insert({
    league: payload.league,
    personal_power: payload.personal_power,
    power_unit: payload.power_unit,
  });
  if (error) {
    throw error;
  }
}
