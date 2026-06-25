import { supabase } from "@/lib/supabase";

export async function incrementVisits() {
  const { error } = await supabase.rpc("increment_visits");
  if (error) {
    throw error;
  }
}

export async function getVisitsCount() {
  const { data, error } = await supabase.from("site_stats").select("visits_count").eq("id", "global").maybeSingle();
  if (error) {
    throw error;
  }

  return Number(data?.visits_count ?? 0);
}

export async function resetVisits() {
  const { error } = await supabase.rpc("reset_visits");
  if (error) {
    throw error;
  }
}

