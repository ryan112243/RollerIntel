import { Flame } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { CoinLogo } from "@/components/ui/CoinLogo";
import { LeagueBadge } from "@/components/ui/LeagueBadge";
import { USD_RULES } from "@/constants/coins";
import { cn } from "@/lib/utils";
import { useConfigStore } from "@/stores/useConfigStore";
import { useLeagueStore } from "@/stores/useLeagueStore";
import { calculateAllCoins } from "@/utils/rewardEngine";
import { formatFixed, formatNumber, formatUsd } from "@/utils/formatters";

export default function CoinsToMinePage() {
  const { i18n, t } = useTranslation();
  const coinPricesUsd = useConfigStore((state) => state.coinPricesUsd);
  const withdrawMinimums = useConfigStore((state) => state.withdrawMinimums);
  const { allocationPercents, blockRewards, blockTimes, calculationMode, networkPowers, selectedLeague, userPower } = useLeagueStore();

  const engineAllocationPercents = useMemo(() => {
    if (calculationMode === "bestCoin") {
      return Object.fromEntries(Object.keys(allocationPercents).map((coin) => [coin, 100])) as typeof allocationPercents;
    }
    return allocationPercents;
  }, [allocationPercents, calculationMode]);

  const rows = calculateAllCoins({
    league: selectedLeague,
    userPower,
    allocationPercents: engineAllocationPercents,
    networkPowers,
    blockRewards,
    blockTimes,
    coinPricesUsd,
    rltUsd: coinPricesUsd.RLT,
  });

  const sorted = [...rows].sort((a, b) => {
    const aGame = USD_RULES[a.coin] === "zero";
    const bGame = USD_RULES[b.coin] === "zero";
    if (aGame !== bGame) {
      return aGame ? 1 : -1;
    }
    return b.usdPerDay - a.usdPerDay || a.coin.localeCompare(b.coin);
  });

  const MONTH_DAYS = 30;

  return (
    <section className="grid gap-6">
      <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur xl:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/65">{t("coins.usingAssumption")}</p>
            <h1 className="mt-3 font-display text-4xl font-semibold text-white">{t("coins.title")}</h1>
            <p className="mt-3 max-w-3xl text-white/60">{t("coins.description")}</p>
          </div>
          <LeagueBadge league={selectedLeague} />
        </div>

        <div className="mt-6 rounded-3xl border border-white/10 bg-slate-950/45 p-4 text-sm text-white/70">
          {t("coins.adjustHint")}
        </div>
      </div>

      <div className="grid gap-3">
        {sorted.map((row, index) => {
          const isGameOnly = USD_RULES[row.coin] === "zero";
          const monthlyAmount = row.perDay * MONTH_DAYS;
          const monthlyUsd = row.usdPerDay * MONTH_DAYS;
          const withdrawMin = withdrawMinimums[row.coin] ?? 0;
          const daysToWithdraw = withdrawMin > 0 && row.perDay > 0 ? withdrawMin / row.perDay : null;
          const withdrawLabel = withdrawMin > 0 ? (daysToWithdraw === null ? "-" : formatNumber(daysToWithdraw, i18n.language, 2)) : t("coins.notWithdrawable");

          return (
          <article key={row.coin} className="grid items-start gap-4 rounded-[1.75rem] border border-white/10 bg-slate-950/55 p-4 backdrop-blur md:grid-cols-[1.1fr_0.8fr_0.8fr]">
            <div className="flex items-center gap-4">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/5 text-sm font-semibold text-white/70">
                #{index + 1}
              </div>
              <CoinLogo coin={row.coin} />
              <div>
                <p className="text-lg font-semibold text-white">{row.coin}</p>
                <p className="text-sm text-white/45">
                  {t("calculator.networkPower")}: {formatNumber(networkPowers[row.coin].value, i18n.language, 4)} {networkPowers[row.coin].unit}
                </p>
                <p className="text-sm text-white/45">
                  {t("calculator.coinPrice")}: {formatUsd(row.priceUsd, i18n.language)}
                </p>
                <p className="text-sm text-white/45">
                  {t("coins.share")}: {formatFixed(row.sharePercent, 6)}%
                </p>
                {isGameOnly ? (
                  <p className="mt-1 text-xs text-amber-200/80">{t("calculator.gameToken")}</p>
                ) : null}
              </div>
            </div>
            <div>
              <p className="text-sm text-white/45">{t("coins.dailyReward")}</p>
              <p className="mt-2 text-xl font-semibold text-white">{formatFixed(row.perDay, 6)}</p>
              <p className="mt-1 text-sm text-white/45">{t("coins.dailyUsdValue", { value: formatUsd(row.usdPerDay, i18n.language) })}</p>
              <p className="mt-3 text-sm text-white/45">{t("coins.monthly30")}: {formatFixed(monthlyAmount, 6)}</p>
              <p className="mt-1 text-sm text-white/45">{t("coins.monthlyUsdValue", { value: formatUsd(monthlyUsd, i18n.language) })}</p>
            </div>
            <div className="justify-self-start md:justify-self-end">
              <div
                className={cn(
                  "rounded-full border px-4 py-2 text-sm font-medium",
                  index === 0 && !isGameOnly
                    ? "border-amber-300/25 bg-amber-400/10 text-amber-100"
                    : "border-white/10 bg-white/5 text-white/70",
                )}
              >
                {index === 0 && !isGameOnly ? (
                  <span className="inline-flex items-center gap-2">
                    <Flame className="h-4 w-4" />
                    {t("calculator.bestChoice")}
                  </span>
                ) : (
                  t("coins.rank", { rank: index + 1 })
                )}
              </div>
              <div className="mt-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/70">
                {t("coins.daysToWithdraw")}: {withdrawLabel}
              </div>
            </div>
          </article>
        )})}
      </div>
    </section>
  );
}
