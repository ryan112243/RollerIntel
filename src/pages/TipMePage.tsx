import { Check, Copy, HeartHandshake } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { TIP_WALLETS } from "@/constants/tipWallets";
import { cn } from "@/lib/utils";

const walletQrImageMap: Record<string, string> = {
  base: new URL("../../wallet/base.png", import.meta.url).href,
  arbitrum: new URL("../../wallet/ARB.png", import.meta.url).href,
  bnb: new URL("../../wallet/BNB.png", import.meta.url).href,
  polygon: new URL("../../wallet/POL.png", import.meta.url).href,
  celo: new URL("../../wallet/celo.png", import.meta.url).href,
  sol: new URL("../../wallet/SOL.png", import.meta.url).href,
  ton: new URL("../../wallet/TON.png", import.meta.url).href,
  trx: new URL("../../wallet/TRX.png", import.meta.url).href,
  ltc: new URL("../../wallet/LTC.png", import.meta.url).href,
  doge: new URL("../../wallet/DOGE.png", import.meta.url).href,
};

export default function TipMePage() {
  const { t } = useTranslation();
  const [selectedWalletId, setSelectedWalletId] = useState(TIP_WALLETS[0].id);
  const [copied, setCopied] = useState(false);

  const selectedWallet = TIP_WALLETS.find((wallet) => wallet.id === selectedWalletId) ?? TIP_WALLETS[0];
  const qrImageUrl = walletQrImageMap[selectedWallet.id];

  async function handleCopy() {
    await navigator.clipboard.writeText(selectedWallet.address);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <article className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur xl:p-8">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-rose-400/10 text-rose-200">
          <HeartHandshake className="h-5 w-5" />
        </div>
        <h1 className="mt-5 font-display text-4xl font-semibold text-white">{t("tip.title")}</h1>
        <p className="mt-4 text-white/65">{t("tip.description")}</p>

        <div className="mt-6 grid gap-3">
          <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/65">{t("tip.selectChain")}</p>
          <div className="flex flex-wrap gap-3">
            {TIP_WALLETS.map((wallet) => (
              <button
                key={wallet.id}
                type="button"
                onClick={() => setSelectedWalletId(wallet.id)}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm transition",
                  selectedWalletId === wallet.id
                    ? "border-cyan-300/30 bg-cyan-400/10 text-cyan-100"
                    : "border-white/10 bg-white/5 text-white/65 hover:bg-white/10",
                )}
              >
                {wallet.label}
              </button>
            ))}
          </div>
        </div>
      </article>

      <article className="grid gap-6 rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 backdrop-blur xl:grid-cols-[1fr_300px] xl:p-8">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-white/45">{t("tip.walletAddress")}</p>
          <h2 className="mt-3 text-2xl font-semibold text-white">{selectedWallet.label}</h2>
          <p className="mt-2 text-sm text-cyan-100/75">{selectedWallet.note}</p>

          <div className="mt-6 rounded-[1.75rem] border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.24em] text-white/45">{selectedWallet.chain}</p>
            <p className="mt-3 break-all text-sm leading-7 text-white/80">{selectedWallet.address}</p>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(59,130,246,0.4)]"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? t("common.copied") : t("common.copy")}
          </button>

          <p className="mt-4 text-sm text-white/55">{t("tip.networkNote")}</p>
        </div>

        <div className="flex flex-col items-center justify-center rounded-[1.75rem] border border-white/10 bg-white/5 p-5">
          <p className="text-xs uppercase tracking-[0.25em] text-cyan-200/65">{t("tip.scan")}</p>
          <div className="mt-5 rounded-[1.5rem] bg-white p-4">
            <img src={qrImageUrl} alt={`${selectedWallet.label} QR`} className="h-[220px] w-[220px] rounded-xl object-cover" />
          </div>
        </div>
      </article>
    </section>
  );
}
