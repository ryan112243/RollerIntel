import { ActivitySquare, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { CoinLogo } from "@/components/ui/CoinLogo";
import { COINS, USD_RULES, type CoinSymbol } from "@/constants/coins";
import { LEAGUES, type LeagueName } from "@/constants/leagues";
import { fetchLeagueCoinSummary } from "@/services/leagueReports";
import { useConfigStore } from "@/stores/useConfigStore";
import { cn } from "@/lib/utils";
import { formatHashrateHs, formatNumber } from "@/utils/formatters";
import { formatHhMmSs } from "@/utils/powerUnits";

export default function LeaguePowerPage() {
  const { i18n, t } = useTranslation();
  const blockRewardsByLeague = useConfigStore((state) => state.blockRewardsByLeague);
  const blockTimesSeconds = useConfigStore((state) => state.blockTimesSeconds);

  const [selectedLeague, setSelectedLeague] = useState<LeagueName>("Bronze I");
  const [sampleSize, setSampleSize] = useState(0);
  const [avgPowers, setAvgPowers] = useState<Record<CoinSymbol, number> | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setErrorMessage(null);
    void fetchLeagueCoinSummary(selectedLeague)
      .then((summary) => {
        if (!active) return;
        setSampleSize(summary.sampleSize);
        setAvgPowers(summary.avgNetworkPowersHs);
      })
      .catch(() => {
        if (!active) return;
        setErrorMessage("load_error");
        setSampleSize(0);
        setAvgPowers(null);
      })
      .finally(() => {
        if (!active) return;
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedLeague]);

  const leagueRewards = blockRewardsByLeague[selectedLeague] ?? {};

  const totalPower = useMemo(() => {
    if (!avgPowers) return 0;
    return COINS.reduce((sum, coin) => sum + (avgPowers[coin] ?? 0), 0);
  }, [avgPowers]);

  const pieData = useMemo(() => {
    if (!avgPowers) return [];
    return COINS.map((coin) => ({
      coin,
      value: avgPowers[coin] ?? 0,
    })).filter((item) => item.value > 0);
  }, [avgPowers]);

  const pieColors = [
    "#22d3ee",
    "#60a5fa",
    "#a78bfa",
    "#fbbf24",
    "#34d399",
    "#fb7185",
    "#f97316",
    "#38bdf8",
    "#c084fc",
    "#94a3b8",
    "#e2e8f0",
  ];

  const gameCoins: CoinSymbol[] = ["RLT", "RST"];
  const cryptoCoins = COINS.filter((coin) => !gameCoins.includes(coin) && coin !== "HMT");

  return (
    <section className="grid gap-6">
      <article className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur xl:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/65">{t("leaguePower.selectLeague")}</p>
            <h1 className="mt-3 font-display text-4xl font-semibold text-white">{t("leaguePower.title")}</h1>
            <p className="mt-3 max-w-3xl text-white/60">{t("leaguePower.description")}</p>
          </div>
          <select
            value={selectedLeague}
            onChange={(event) => setSelectedLeague(event.target.value as LeagueName)}
            className="h-12 rounded-2xl border border-white/10 bg-slate-950/55 px-4 text-sm font-semibold text-white outline-none focus:border-white/20"
          >
            {LEAGUES.map((league) => (
              <option key={league} value={league} className="bg-slate-950">
                {league}
              </option>
            ))}
          </select>
        </div>
      </article>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <article className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 backdrop-blur xl:p-8">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/5">
                <ActivitySquare className="h-5 w-5 text-cyan-200" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-white/45">{t("leaguePower.totalPower")}</p>
                <p className="mt-1 text-2xl font-semibold text-white">{formatHashrateHs(totalPower, i18n.language)}</p>
              </div>
            </div>
            <div className="text-right text-sm text-white/60">
              <p className="inline-flex items-center gap-2">
                <Users className="h-4 w-4" />
                {t("leaguePower.sampleSize")}: {sampleSize}
              </p>
            </div>
          </div>

          <div className="mt-6 h-[360px] rounded-[1.75rem] border border-white/10 bg-white/5 p-4">
            {isLoading ? (
              <div className="grid h-full place-items-center text-sm text-white/60">Loading...</div>
            ) : sampleSize === 0 || !avgPowers ? (
              <div className="grid h-full place-items-center text-center text-sm text-white/70">{t("leaguePower.noData")}</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    contentStyle={{ background: "#020617", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 18 }}
                    formatter={(value: number, name: string) => {
                      const pct = totalPower > 0 ? (value / totalPower) * 100 : 0;
                      return [`${formatNumber(pct, i18n.language, 2)}% • ${formatHashrateHs(value, i18n.language)}`, name];
                    }}
                  />
                  <Pie data={pieData} dataKey="value" nameKey="coin" innerRadius="55%" outerRadius="85%" paddingAngle={2}>
                    {pieData.map((entry, idx) => (
                      <Cell key={entry.coin} fill={pieColors[idx % pieColors.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {errorMessage ? (
            <div className="mt-4 rounded-2xl border border-rose-400/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
              Load error
            </div>
          ) : null}
        </article>

        <article className="grid gap-6">
          <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur xl:p-8">
            <h2 className="text-xs uppercase tracking-[0.25em] text-white/45">{t("leaguePower.gameCurrencies")}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {gameCoins.map((coin) => {
                const power = avgPowers?.[coin] ?? 0;
                const share = totalPower > 0 ? (power / totalPower) * 100 : 0;
                const reward = leagueRewards[coin] ?? 0;
                const blockTime = blockTimesSeconds[coin] ?? 600;

                return (
                  <div key={coin} className="rounded-3xl border border-white/10 bg-slate-950/55 p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <CoinLogo coin={coin} />
                        <p className="font-semibold text-white">{coin}</p>
                      </div>
                      <p className="text-sm font-semibold text-white/80">{formatNumber(share, i18n.language, 2)}%</p>
                    </div>
                    <div className="mt-4 grid gap-2 text-xs text-white/60">
                      <p>{t("leaguePower.power")}: <span className="text-white/80">{formatHashrateHs(power, i18n.language)}</span></p>
                      <p>{t("leaguePower.activeUsers")}: <span className="text-white/80">{sampleSize}</span></p>
                      <p>{t("leaguePower.perBlock")}: <span className="text-white/80">{reward}</span></p>
                      <p>{t("leaguePower.blockTime")}: <span className="text-white/80">{formatHhMmSs(blockTime)}</span></p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur xl:p-8">
            <h2 className="text-xs uppercase tracking-[0.25em] text-white/45">{t("leaguePower.cryptoCurrencies")}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {cryptoCoins.map((coin) => {
                const power = avgPowers?.[coin] ?? 0;
                const share = totalPower > 0 ? (power / totalPower) * 100 : 0;
                const reward = leagueRewards[coin] ?? 0;
                const blockTime = blockTimesSeconds[coin] ?? 600;

                return (
                  <div key={coin} className={cn("rounded-3xl border border-white/10 bg-slate-950/55 p-4", USD_RULES[coin] === "zero" && "opacity-70")}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <CoinLogo coin={coin} />
                        <p className="font-semibold text-white">{coin}</p>
                      </div>
                      <p className="text-sm font-semibold text-white/80">{formatNumber(share, i18n.language, 2)}%</p>
                    </div>
                    <div className="mt-4 grid gap-2 text-xs text-white/60">
                      <p>{t("leaguePower.power")}: <span className="text-white/80">{formatHashrateHs(power, i18n.language)}</span></p>
                      <p>{t("leaguePower.activeUsers")}: <span className="text-white/80">{sampleSize}</span></p>
                      <p>{t("leaguePower.perBlock")}: <span className="text-white/80">{reward}</span></p>
                      <p>{t("leaguePower.blockTime")}: <span className="text-white/80">{formatHhMmSs(blockTime)}</span></p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </article>
      </div>
    </section>
  );
}
