import { supabase } from "@/lib/supabase";
import type { PowerReportInsert } from "@/types/powerReports";

export async function createPowerReport(payload: PowerReportInsert) {
  const { error } = await supabase.from("power_reports").insert(payload);
  if (error) {
    throw error;
  }
}

