import type { CoinSymbol } from "@/constants/coins";

const COINGECKO_IDS: Partial<Record<CoinSymbol, string>> = {
  BTC: "bitcoin",
  ETH: "ethereum",
  BNB: "binancecoin",
  POL: "matic-network",
  DOGE: "dogecoin",
  LTC: "litecoin",
  SOL: "solana",
  TRX: "tron",
  XRP: "ripple",
  USDT: "tether",
};

export async function fetchCoinGeckoPricesUsd(coins: CoinSymbol[]) {
  const ids = coins.map((coin) => COINGECKO_IDS[coin]).filter(Boolean) as string[];
  if (ids.length === 0) {
    return {};
  }

  const url = `https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(ids.join(","))}&vs_currencies=usd`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`coingecko_error_${response.status}`);
  }

  const json = (await response.json()) as Record<string, { usd?: number }>;

  const result: Partial<Record<CoinSymbol, number>> = {};
  for (const coin of coins) {
    const id = COINGECKO_IDS[coin];
    if (!id) continue;
    const usd = json[id]?.usd;
    if (typeof usd === "number" && Number.isFinite(usd)) {
      result[coin] = usd;
    }
  }

  return result;
}

