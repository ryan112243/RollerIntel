export const LEAGUES = [
  "Bronze I",
  "Bronze II",
  "Bronze III",
  "Silver I",
  "Silver II",
  "Silver III",
  "Gold I",
  "Gold II",
  "Gold III",
  "Platinum I",
  "Platinum II",
  "Platinum III",
  "Diamond I",
  "Diamond II",
  "Diamond III",
] as const;

export type LeagueName = (typeof LEAGUES)[number];

export const LEAGUE_POWER_BASELINES: Record<LeagueName, number> = {
  "Bronze I": 180000,
  "Bronze II": 360000,
  "Bronze III": 640000,
  "Silver I": 980000,
  "Silver II": 1450000,
  "Silver III": 2100000,
  "Gold I": 3000000,
  "Gold II": 4300000,
  "Gold III": 6200000,
  "Platinum I": 9200000,
  "Platinum II": 12800000,
  "Platinum III": 17600000,
  "Diamond I": 24800000,
  "Diamond II": 33900000,
  "Diamond III": 45500000,
};

export const LEAGUE_COLORS: Record<LeagueName, string> = {
  "Bronze I": "#c08a58",
  "Bronze II": "#bf8652",
  "Bronze III": "#b96a37",
  "Silver I": "#9cb4d0",
  "Silver II": "#88a7c9",
  "Silver III": "#6f96c4",
  "Gold I": "#e0a539",
  "Gold II": "#f0bb4c",
  "Gold III": "#ffd667",
  "Platinum I": "#8de8f1",
  "Platinum II": "#6fd7e7",
  "Platinum III": "#54c1d4",
  "Diamond I": "#6fb0ff",
  "Diamond II": "#4f89f6",
  "Diamond III": "#3967d7",
};

export const LEAGUE_TIERS: Record<LeagueName, "Bronze" | "Silver" | "Gold" | "Platinum" | "Diamond"> = {
  "Bronze I": "Bronze",
  "Bronze II": "Bronze",
  "Bronze III": "Bronze",
  "Silver I": "Silver",
  "Silver II": "Silver",
  "Silver III": "Silver",
  "Gold I": "Gold",
  "Gold II": "Gold",
  "Gold III": "Gold",
  "Platinum I": "Platinum",
  "Platinum II": "Platinum",
  "Platinum III": "Platinum",
  "Diamond I": "Diamond",
  "Diamond II": "Diamond",
  "Diamond III": "Diamond",
};

export const LEAGUE_ORDER = new Map(LEAGUES.map((league, index) => [league, index]));

export function getNextLeague(currentLeague: LeagueName): LeagueName | null {
  const currentIndex = LEAGUE_ORDER.get(currentLeague) ?? -1;
  if (currentIndex < 0 || currentIndex === LEAGUES.length - 1) {
    return null;
  }

  return LEAGUES[currentIndex + 1];
}

export function getLeagueTier(currentLeague: LeagueName) {
  return LEAGUE_TIERS[currentLeague];
}
