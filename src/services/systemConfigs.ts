import { supabase } from "@/lib/supabase";
import type { SystemConfig, SystemConfigUpsertInput } from "@/types/systemConfigs";

export async function getSystemConfig(key: string) {
  const { data, error } = await supabase.from("system_configs").select("key, value, updated_at").eq("key", key).maybeSingle();
  if (error) {
    throw error;
  }

  return data as SystemConfig | null;
}

export async function listSystemConfigs() {
  const { data, error } = await supabase.from("system_configs").select("key, value, updated_at").order("key", { ascending: true });
  if (error) {
    throw error;
  }

  return (data ?? []) as SystemConfig[];
}

export async function upsertSystemConfig(input: SystemConfigUpsertInput) {
  const { data, error } = await supabase.from("system_configs").upsert({ key: input.key, value: input.value }).select("key, value, updated_at").single();
  if (error) {
    throw error;
  }

  return data as SystemConfig;
}

export async function deleteSystemConfig(key: string) {
  const { error } = await supabase.from("system_configs").delete().eq("key", key);
  if (error) {
    throw error;
  }
}
