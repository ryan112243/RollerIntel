export interface TipWallet {
  id: string;
  label: string;
  chain: string;
  symbol: string;
  address: string;
  note: string;
}

const EVM_ADDRESS = "0x219Ac5c16dD7011Ff2c7a6DCF58F82Aa2F4aC88c";

export const TIP_WALLETS: TipWallet[] = [
  { id: "base", label: "Base", chain: "Base", symbol: "BASE", address: EVM_ADDRESS, note: "Base, Arbitrum, BNB, POL, CELO share the same address." },
  { id: "arbitrum", label: "Arbitrum", chain: "Arbitrum", symbol: "ARB", address: EVM_ADDRESS, note: "Base, Arbitrum, BNB, POL, CELO share the same address." },
  { id: "bnb", label: "BNB Chain", chain: "BNB", symbol: "BNB", address: EVM_ADDRESS, note: "Base, Arbitrum, BNB, POL, CELO share the same address." },
  { id: "polygon", label: "Polygon", chain: "POL", symbol: "POL", address: EVM_ADDRESS, note: "Base, Arbitrum, BNB, POL, CELO share the same address." },
  { id: "celo", label: "CELO", chain: "CELO", symbol: "CELO", address: EVM_ADDRESS, note: "Base, Arbitrum, BNB, POL, CELO share the same address." },
  { id: "sol", label: "Solana", chain: "SOL", symbol: "SOL", address: "9LKm1a5gQjb2armKxAeURWWT4RsFgeGPBTESzH1Kikrm", note: "Use the Solana network only." },
  { id: "ton", label: "TON", chain: "TON", symbol: "TON", address: "UQAXHr2R7eGdUJzrm1XiWpwK2olq4IJmu7FfAFlBAHkkdqKc", note: "Use the TON network only." },
  { id: "trx", label: "TRON", chain: "TRX", symbol: "TRX", address: "TKnVf8SdEhYWygiDc5a7k1vBp2KsK63EPc", note: "Use the TRON network only." },
  { id: "ltc", label: "Litecoin", chain: "LTC", symbol: "LTC", address: "ltc1qawuyj9t62ym4hrcjwxupqcmqzh2xqyqv0dse6g", note: "Use the Litecoin network only." },
  { id: "doge", label: "Dogecoin", chain: "DOGE", symbol: "DOGE", address: "DGzKw7ULsF1nWhcoRt6WiBRkBK2mqc7c6p", note: "Use the Dogecoin network only." },
];
