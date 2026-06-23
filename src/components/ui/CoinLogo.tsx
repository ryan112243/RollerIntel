import { cn } from "@/lib/utils";

const localLogoMap: Record<string, string> = {
  DOGE: new URL("../../../DOGE.png", import.meta.url).href,
  HMT: new URL("../../../HMT.png", import.meta.url).href,
  RLT: new URL("../../../RLT.png", import.meta.url).href,
  RST: new URL("../../../RST.png", import.meta.url).href,
  XRP: new URL("../../../XRP.png", import.meta.url).href,
};

const logoSlugMap: Record<string, string> = {
  ALGO: "algorand-algo",
  BNB: "bnb-bnb",
  BTC: "bitcoin-btc",
  CELO: "celo-celo",
  DOGE: "dogecoin-doge",
  ETH: "ethereum-eth",
  LTC: "litecoin-ltc",
  POL: "polygon-matic",
  SOL: "solana-sol",
  TON: "toncoin-ton",
  TRX: "tron-trx",
  USDT: "tether-usdt",
  XRP: "xrp-xrp",
};

interface CoinLogoProps {
  coin: string;
  className?: string;
}

export function CoinLogo({ coin, className }: CoinLogoProps) {
  const localSrc = localLogoMap[coin];
  const slug = logoSlugMap[coin];

  if (localSrc) {
    return (
      <img
        src={localSrc}
        alt={`${coin} logo`}
        className={cn("h-10 w-10 rounded-full border border-white/10 bg-slate-900/40 object-cover p-1", className)}
        loading="lazy"
      />
    );
  }

  if (!slug) {
    return (
      <span className={cn("inline-flex h-10 min-w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 px-2 text-xs font-semibold text-white/80", className)}>
        {coin}
      </span>
    );
  }

  return (
    <img
      src={`https://cryptologos.cc/logos/${slug}-logo.png?v=040`}
      alt={`${coin} logo`}
      className={cn("h-10 w-10 rounded-full border border-white/10 bg-slate-900/40 object-cover p-1", className)}
      loading="lazy"
    />
  );
}
