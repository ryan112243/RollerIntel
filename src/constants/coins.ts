export const COINS = [
  "BTC",
  "ETH",
  "BNB",
  "POL",
  "DOGE",
  "LTC",
  "SOL",
  "TRX",
  "XRP",
  "USDT",
  "RLT",
  "RST",
  "HMT",
] as const;

export type CoinSymbol = (typeof COINS)[number];

export const GAME_ONLY_COINS: CoinSymbol[] = ["RST", "HMT"];

export const USD_RULES: Record<CoinSymbol, "market" | "fixed_1" | "zero"> = {
  BTC: "market",
  ETH: "market",
  BNB: "market",
  POL: "market",
  DOGE: "market",
  LTC: "market",
  SOL: "market",
  TRX: "market",
  XRP: "market",
  USDT: "market",
  RLT: "fixed_1",
  RST: "zero",
  HMT: "zero",
};

export const DEFAULT_COIN_PRICES_USD: Record<CoinSymbol, number> = {
  BTC: 65000,
  ETH: 3000,
  BNB: 600,
  POL: 0.6,
  DOGE: 0.15,
  LTC: 90,
  SOL: 140,
  TRX: 0.12,
  XRP: 0.5,
  USDT: 1,
  RLT: 1,
  RST: 0,
  HMT: 0,
};

export const DEFAULT_BLOCK_TIMES_SECONDS: Record<CoinSymbol, number> = {
  BTC: 600,
  ETH: 600,
  BNB: 600,
  POL: 600,
  DOGE: 600,
  LTC: 600,
  SOL: 600,
  TRX: 600,
  XRP: 600,
  USDT: 600,
  RLT: 600,
  RST: 600,
  HMT: 600,
};

