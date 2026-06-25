import type { LeagueName } from "@/constants/leagues";
import type { PowerUnit } from "@/utils/powerUnits";

export interface PowerReportInsert {
  league: LeagueName;
  personal_power: number;
  power_unit: PowerUnit;
}
