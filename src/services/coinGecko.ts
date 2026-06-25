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

let lastFetchFailedAt = 0;

export async function fetchCoinGeckoPricesUsd(coins: CoinSymbol[]) {
  const ids = coins.map((coin) => COINGECKO_IDS[coin]).filter(Boolean) as string[];
  if (ids.length === 0) {
    return {};
  }

  if (Date.now() - lastFetchFailedAt < 10 * 60 * 1000) {
    return {};
  }

  const rawUrl = `https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(ids.join(","))}&vs_currencies=usd`;
  const proxiedUrls = [
    `https://corsproxy.io/?${encodeURIComponent(rawUrl)}`,
  ];

  let json: Record<string, { usd?: number }> | null = null;
  for (const url of proxiedUrls) {
    try {
      const response = await fetch(url, { cache: "no-store" });
      if (!response.ok) {
        continue;
      }
      json = (await response.json()) as Record<string, { usd?: number }>;
      break;
    } catch {
      continue;
    }
  }

  if (!json) {
    lastFetchFailedAt = Date.now();
    return {};
  }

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
