export interface SystemConfig {
  key: string;
  value: unknown;
  updated_at: string | null;
}

export interface SystemConfigUpsertInput {
  key: string;
  value: unknown;
}
