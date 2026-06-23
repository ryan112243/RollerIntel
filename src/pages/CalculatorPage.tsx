import { ArrowUpRight, Gauge, Settings2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { CoinLogo } from "@/components/ui/CoinLogo";
import { LeagueBadge } from "@/components/ui/LeagueBadge";
import { StatCard } from "@/components/ui/StatCard";
import { COINS, GAME_ONLY_COINS, USD_RULES } from "@/constants/coins";
import { getNextLeague, LEAGUES, LEAGUE_POWER_BASELINES, type LeagueName } from "@/constants/leagues";
import { cn } from "@/lib/utils";
import { createPowerReport } from "@/services/powerReports";
import { useConfigStore } from "@/stores/useConfigStore";
import { useLeagueStore } from "@/stores/useLeagueStore";
import { calculateAllCoins, calculateTotalsUsd } from "@/utils/rewardEngine";
import { formatFixed, formatNumber, formatUsd } from "@/utils/formatters";
import { formatHhMmSs, fromHashPerSecond, toHashPerSecond, type PowerUnit, type TimeUnit } from "@/utils/powerUnits";

const reportClasses = {
  idle: "border-white/10 bg-white/5 text-white/65",
  saving: "border-cyan-300/25 bg-cyan-400/10 text-cyan-100/85",
  success: "border-emerald-300/25 bg-emerald-400/10 text-emerald-100/85",
  error: "border-rose-300/25 bg-rose-400/10 text-rose-100/85",
};

export default function CalculatorPage() {
  const { t, i18n } = useTranslation();
  const configLoaded = useConfigStore((state) => state.isLoaded);
  const coinPricesUsd = useConfigStore((state) => state.coinPricesUsd);
  const defaultNetworkPowers = useConfigStore((state) => state.defaultNetworkPowers);
  const blockRewardsByLeague = useConfigStore((state) => state.blockRewardsByLeague);
  const blockTimesSeconds = useConfigStore((state) => state.blockTimesSeconds);

  const {
    applyCalculatorSnapshot,
    blockRewards,
    blockTimes,
    hydrateDefaults,
    networkPowers,
    selectedLeague,
    setBlockReward,
    setBlockTimeUnit,
    setBlockTimeValue,
    setNetworkPowerUnit,
    setNetworkPowerValue,
    setSelectedLeague,
    setUserPowerUnit,
    setUserPowerValue,
    userPower,
  } = useLeagueStore();

  const [reportState, setReportState] = useState<"idle" | "saving" | "success" | "error">("idle");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const hasHydratedBaseDefaultsRef = useRef(false);
  const lastRewardLeagueRef = useRef<LeagueName | null>(null);
  const [userPowerText, setUserPowerText] = useState("");

  useEffect(() => {
    if (!configLoaded) {
      return;
    }

    if (!hasHydratedBaseDefaultsRef.current) {
      hasHydratedBaseDefaultsRef.current = true;
      hydrateDefaults({
        networkPowers: defaultNetworkPowers,
        blockTimes: Object.fromEntries(
          COINS.map((coin) => [coin, { value: blockTimesSeconds[coin] ?? 600, unit: "Seconds" as const }]),
        ) as typeof blockTimes,
      });
    }

    if (lastRewardLeagueRef.current !== selectedLeague) {
      lastRewardLeagueRef.current = selectedLeague;
      const leagueRewards = blockRewardsByLeague[selectedLeague] ?? {};
      hydrateDefaults({
        blockRewards: Object.fromEntries(COINS.map((coin) => [coin, leagueRewards[coin] ?? 0])) as typeof blockRewards,
      });
    }
  }, [blockRewardsByLeague, blockTimes, blockRewards, configLoaded, defaultNetworkPowers, blockTimesSeconds, hydrateDefaults, selectedLeague]);

  useEffect(() => {
    setUserPowerText(userPower.value > 0 ? String(userPower.value) : "");
  }, [userPower.value]);

  const calculationInput = useMemo(
    () => ({
      league: selectedLeague,
      userPower,
      networkPowers,
      blockRewards,
      blockTimes,
      coinPricesUsd,
      rltUsd: coinPricesUsd.RLT,
    }),
    [blockRewards, blockTimes, coinPricesUsd, networkPowers, selectedLeague, userPower],
  );

  const rows = useMemo(() => calculateAllCoins(calculationInput), [calculationInput]);
  const totals = useMemo(() => calculateTotalsUsd(rows), [rows]);

  const sortedRows = useMemo(
    () => [...rows].sort((a, b) => b.usdPerDay - a.usdPerDay || a.coin.localeCompare(b.coin)),
    [rows],
  );

  const bestRow = sortedRows[0];

  const nextLeague = getNextLeague(selectedLeague);
  const nextLeagueRows = useMemo(() => {
    if (!nextLeague) {
      return null;
    }

    const nextRewards = blockRewardsByLeague[nextLeague] ?? {};
    const currentBaseline = LEAGUE_POWER_BASELINES[selectedLeague] ?? 0;
    const nextBaseline = LEAGUE_POWER_BASELINES[nextLeague] ?? 0;
    const ratio = currentBaseline > 0 && nextBaseline > 0 ? nextBaseline / currentBaseline : 1;
    const nextNetworkPowers = Object.fromEntries(
      COINS.map((coin) => {
        const current = networkPowers[coin];
        const currentValue = current?.value ?? 0;
        const currentUnit = current?.unit ?? "Eh/s";
        const nextHs = toHashPerSecond(currentValue, currentUnit) * ratio;
        return [coin, { value: fromHashPerSecond(nextHs, currentUnit), unit: currentUnit }];
      }),
    ) as typeof networkPowers;
    return calculateAllCoins({
      ...calculationInput,
      league: nextLeague,
      networkPowers: nextNetworkPowers,
      blockRewards: Object.fromEntries(COINS.map((coin) => [coin, nextRewards[coin] ?? 0])) as typeof blockRewards,
    });
  }, [blockRewardsByLeague, calculationInput, networkPowers, nextLeague, selectedLeague]);

  const nextTotals = useMemo(() => (nextLeagueRows ? calculateTotalsUsd(nextLeagueRows) : null), [nextLeagueRows]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      setReportState("saving");

      applyCalculatorSnapshot({
        selectedLeague,
        userPower,
        networkPowers,
        blockTimes,
        blockRewards,
      });

      const userPowerHs = toHashPerSecond(userPower.value, userPower.unit);
      const networkPowersHs = Object.fromEntries(
        COINS.map((coin) => [coin, toHashPerSecond(networkPowers[coin]?.value ?? 0, networkPowers[coin]?.unit ?? "Eh/s")]),
      );
      const networkPowerSum = Object.values(networkPowersHs).reduce((sum, value) => sum + value, 0);
      const blockTimesSec = Object.fromEntries(
        COINS.map((coin) => [
          coin,
          blockTimes[coin].unit === "Minutes" ? blockTimes[coin].value * 60 : blockTimes[coin].value,
        ]),
      );

      await createPowerReport({
        league: selectedLeague,
        personal_power: userPower.value,
        network_power: networkPowerSum,
        estimated_daily_total: totals.dailyUsd,
        locale: (i18n.language as "zh-TW" | "en" | "es" | "pt" | "fr" | "de" | "ja" | "ko") ?? "zh-TW",
        user_power_hs: userPowerHs,
        user_power_unit: userPower.unit,
        network_powers: networkPowersHs,
        coin_prices_usd: coinPricesUsd,
        block_times_seconds: blockTimesSec,
        estimated_daily_usd: totals.dailyUsd,
      });
      setReportState("success");
    } catch {
      setReportState("error");
    }
  }

  return (
    <div className="grid gap-6">
      <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-[0_24px_90px_rgba(8,15,35,0.4)] backdrop-blur xl:p-8">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs uppercase tracking-[0.32em] text-cyan-200">
                {t("calculator.eyebrow")}
              </span>
              <LeagueBadge league={selectedLeague} />
            </div>
            <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight text-white md:text-5xl">{t("calculator.title")}</h1>
            <p className="mt-3 max-w-3xl text-white/65">{t("calculator.description")}</p>
          </div>

          <div className="grid w-full gap-3 sm:w-auto sm:min-w-[320px]">
            <StatCard label={t("calculator.totalDailyUsd")} value={formatUsd(totals.dailyUsd, "en-US")} hint={t("calculator.totalMonthlyUsd")} />
            <StatCard
              label={t("calculator.totalMonthlyUsd")}
              value={formatUsd(totals.monthlyUsd, "en-US")}
              hint={bestRow ? `${bestRow.coin} ${formatUsd(bestRow.usdPerDay, "en-US")} (${t("calculator.usdPerDay")})` : undefined}
            />
          </div>
        </div>
      </section>

      <section className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-[0_24px_90px_rgba(8,15,35,0.44)] backdrop-blur xl:p-8">
        <form className="grid gap-6" onSubmit={handleSubmit}>
          <div className="grid gap-4 lg:grid-cols-[0.75fr_1.25fr]">
            <label className="grid gap-2 text-sm text-white/80">
              <span>{t("calculator.leagueLabel")}</span>
              <select
                value={selectedLeague}
                onChange={(event) => setSelectedLeague(event.target.value as LeagueName)}
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none transition focus:border-cyan-300/60"
              >
                {LEAGUES.map((league) => (
                  <option key={league} value={league} className="bg-slate-950">
                    {league}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid gap-2 text-sm text-white/80">
              <span>{t("calculator.userPower")}</span>
              <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
                <input
                  type="number"
                  min="0"
                  value={userPowerText}
                  placeholder="0"
                  onChange={(event) => {
                    setUserPowerText(event.target.value);
                    setUserPowerValue(event.target.value === "" ? 0 : Number(event.target.value) || 0);
                  }}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none transition focus:border-cyan-300/60"
                />
                <select
                  value={userPower.unit}
                  onChange={(event) => setUserPowerUnit(event.target.value as PowerUnit)}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none transition focus:border-cyan-300/60"
                >
                  {["Gh/s", "Th/s", "Ph/s", "Eh/s", "Zh/s"].map((unit) => (
                    <option key={unit} value={unit} className="bg-slate-950">
                      {unit}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/65">{t("calculator.networkPower")}</p>
              <p className="mt-2 text-sm text-white/55">{t("calculator.networkPowerHint")}</p>
            </div>
            <button
              type="button"
              onClick={() => setShowAdvanced((current) => !current)}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white/70 transition hover:bg-white/10"
            >
              <Settings2 className="h-4 w-4" />
              {showAdvanced ? t("calculator.hideAdvanced") : t("calculator.showAdvanced")}
            </button>
          </div>

          <div className="overflow-x-auto rounded-3xl border border-white/10 bg-white/5">
            <table className="w-full min-w-[1120px] table-fixed">
              <thead>
                <tr className="border-b border-white/10 text-left text-xs uppercase tracking-[0.16em] text-white/55">
                  <th className="w-44 px-5 py-4 whitespace-nowrap">{t("calculator.coin")}</th>
                  <th className="w-[26rem] px-5 py-4 whitespace-nowrap">{t("calculator.networkPower")}</th>
                  <th className="w-56 px-5 py-4 whitespace-nowrap">{t("calculator.blockReward")}</th>
                  <th className="w-56 px-5 py-4 whitespace-nowrap">{t("calculator.blockTime")}</th>
                  <th className="w-44 px-5 py-4 whitespace-nowrap">{t("calculator.coinPrice")}</th>
                </tr>
              </thead>
              <tbody>
                {COINS.map((coin) => {
                  const row = rows.find((item) => item.coin === coin);
                  const isGameOnly = USD_RULES[coin] === "zero";

                  return (
                    <tr key={coin} className="border-b border-white/10 last:border-b-0">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <CoinLogo coin={coin} />
                          <div>
                            <p className="font-semibold text-white">{coin}</p>
                            {isGameOnly ? (
                              <p className="mt-1 text-xs text-amber-200/80">{t("calculator.gameToken")}</p>
                            ) : null}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={networkPowers[coin].value}
                            onChange={(event) => setNetworkPowerValue(coin, Number(event.target.value) || 0)}
                            className="h-11 rounded-2xl border border-white/10 bg-slate-950/50 px-4 text-right font-mono text-sm tabular-nums text-white outline-none focus:border-white/20"
                          />
                          <select
                            value={networkPowers[coin].unit}
                            onChange={(event) => setNetworkPowerUnit(coin, event.target.value as PowerUnit)}
                            className="h-11 rounded-2xl border border-white/10 bg-slate-950/50 px-4 text-sm text-white outline-none focus:border-white/20"
                          >
                            {["Gh/s", "Th/s", "Ph/s", "Eh/s", "Zh/s"].map((unit) => (
                              <option key={unit} value={unit} className="bg-slate-950">
                                {unit}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        {showAdvanced ? (
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={blockRewards[coin]}
                            onChange={(event) => setBlockReward(coin, Number(event.target.value) || 0)}
                            className="h-11 w-full rounded-2xl border border-white/10 bg-slate-950/50 px-4 text-right font-mono text-sm tabular-nums text-white outline-none focus:border-white/20"
                          />
                        ) : (
                          <div className="flex h-11 items-center justify-end rounded-2xl border border-white/10 bg-slate-950/35 px-4 font-mono text-sm tabular-nums text-white/75 whitespace-nowrap">
                            {formatFixed(blockRewards[coin], 8)}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        {showAdvanced ? (
                          <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
                            <input
                              type="number"
                              min="0"
                              step="any"
                              value={blockTimes[coin].value}
                              onChange={(event) => setBlockTimeValue(coin, Number(event.target.value) || 0)}
                              className="h-11 rounded-2xl border border-white/10 bg-slate-950/50 px-4 text-sm text-white outline-none focus:border-white/20"
                            />
                            <select
                              value={blockTimes[coin].unit}
                              onChange={(event) => setBlockTimeUnit(coin, event.target.value as TimeUnit)}
                              className="h-11 rounded-2xl border border-white/10 bg-slate-950/50 px-4 text-sm text-white outline-none focus:border-white/20"
                            >
                              {["Seconds", "Minutes"].map((unit) => (
                                <option key={unit} value={unit} className="bg-slate-950">
                                  {unit}
                                </option>
                              ))}
                            </select>
                          </div>
                        ) : (
                          <div className="flex h-11 items-center rounded-2xl border border-white/10 bg-slate-950/35 px-4 font-mono text-xs text-white/75">
                            {formatHhMmSs(blockTimes[coin].unit === "Minutes" ? blockTimes[coin].value * 60 : blockTimes[coin].value)}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right font-mono text-sm font-semibold tabular-nums text-white/85">
                        {row ? formatUsd(row.priceUsd, "en-US") : "-"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(59,130,246,0.4)] transition hover:translate-y-[-1px]"
            >
              <Gauge className="h-4 w-4" />
              {t("calculator.submit")}
            </button>

            <div className={cn("rounded-3xl border px-4 py-3 text-sm", reportClasses[reportState])}>
              {reportState === "saving"
                ? t("calculator.reportSaving")
                : reportState === "success"
                  ? t("calculator.reportSuccess")
                  : reportState === "error"
                    ? t("calculator.reportError")
                    : t("calculator.supabasePending")}
            </div>
          </div>
        </form>
      </section>

      <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur xl:p-8">
        <h2 className="text-2xl font-semibold text-white">{t("calculator.resultsTitle")}</h2>

        <div className="mt-6 overflow-x-auto rounded-3xl border border-white/10 bg-slate-950/45">
          <table className="min-w-[1100px] w-full table-fixed">
            <thead>
              <tr className="border-b border-white/10 text-left text-xs uppercase tracking-[0.16em] text-white/55">
                <th className="w-36 px-5 py-4">{t("calculator.coin")}</th>
                <th className="w-32 px-5 py-4">{t("calculator.share")}</th>
                <th className="w-40 px-5 py-4">{t("calculator.perBlock")}</th>
                <th className="w-40 px-5 py-4">{t("calculator.perHour")}</th>
                <th className="w-40 px-5 py-4">{t("calculator.perDay")}</th>
                <th className="w-40 px-5 py-4">{t("calculator.perWeek")}</th>
                <th className="w-40 px-5 py-4">{t("calculator.perMonth")}</th>
                <th className="w-44 px-5 py-4">{t("calculator.usdPerDay")}</th>
                <th className="w-44 px-5 py-4">{t("calculator.usdPerMonth")}</th>
              </tr>
            </thead>
            <tbody>
              {sortedRows.map((row) => (
                <tr key={row.coin} className="border-b border-white/10 last:border-b-0">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <CoinLogo coin={row.coin} />
                      <div>
                        <p className="font-semibold text-white">{row.coin}</p>
                        {row.coin === bestRow?.coin ? (
                          <p className="mt-1 text-xs text-emerald-200/80">{t("calculator.bestChoice")}</p>
                        ) : GAME_ONLY_COINS.includes(row.coin) ? (
                          <p className="mt-1 text-xs text-amber-200/80">{t("calculator.gameToken")}</p>
                        ) : null}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-white/80">{formatFixed(row.sharePercent, 6)}%</td>
                  <td className="px-5 py-4 font-mono text-xs text-white/80">{formatFixed(row.perBlock, 8)}</td>
                  <td className="px-5 py-4 font-mono text-xs text-white/80">{formatFixed(row.perHour, 4)}</td>
                  <td className="px-5 py-4 font-mono text-xs text-white/80">{formatFixed(row.perDay, 4)}</td>
                  <td className="px-5 py-4 font-mono text-xs text-white/80">{formatFixed(row.perWeek, 4)}</td>
                  <td className="px-5 py-4 font-mono text-xs text-white/80">{formatFixed(row.perMonth, 4)}</td>
                  <td className="px-5 py-4 text-sm font-semibold text-white">{formatUsd(row.usdPerDay, "en-US")}</td>
                  <td className="px-5 py-4 text-sm font-semibold text-white">{formatUsd(row.usdPerMonth, "en-US")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {nextLeague && nextTotals ? (
          <div className="mt-8 rounded-3xl border border-white/10 bg-slate-950/60 p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h3 className="text-lg font-semibold text-white">{t("calculator.upgradeTitle")}</h3>
              <div className="inline-flex items-center gap-2 text-sm text-white/70">
                <LeagueBadge league={nextLeague} className="min-w-[180px]" />
                <ArrowUpRight className="h-4 w-4 text-cyan-200" />
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <StatCard label={selectedLeague} value={formatUsd(totals.dailyUsd, "en-US")} hint={t("calculator.totalDailyUsd")} />
              <StatCard label={nextLeague} value={formatUsd(nextTotals.dailyUsd, "en-US")} hint={t("calculator.totalDailyUsd")} />
              <StatCard
                label={t("calculator.delta")}
                value={formatNumber(nextTotals.dailyUsd - totals.dailyUsd, i18n.language, 2)}
                hint={t("calculator.deltaHint")}
              />
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
