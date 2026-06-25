import { ArrowUpRight, Gauge, PieChart, Settings2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { AllocationModal } from "@/components/calculator/AllocationModal";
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

export default function CalculatorPage() {
  const { t, i18n } = useTranslation();
  const configLoaded = useConfigStore((state) => state.isLoaded);
  const coinPricesUsd = useConfigStore((state) => state.coinPricesUsd);
  const defaultNetworkPowers = useConfigStore((state) => state.defaultNetworkPowers);
  const blockRewardsByLeague = useConfigStore((state) => state.blockRewardsByLeague);
  const blockTimesSeconds = useConfigStore((state) => state.blockTimesSeconds);

  const {
    allocationPercents,
    calculationMode,
    blockRewards,
    blockTimes,
    hydrateDefaults,
    networkPowers,
    selectedLeague,
    setCalculationMode,
    setAllocationPercent,
    setBlockTimeUnit,
    setBlockTimeValue,
    setNetworkPowerUnit,
    setNetworkPowerValue,
    setSelectedLeague,
    setUserPowerUnit,
    setUserPowerValue,
    userPower,
  } = useLeagueStore();

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isAllocatorOpen, setIsAllocatorOpen] = useState(false);
  const hasHydratedBaseDefaultsRef = useRef(false);
  const lastRewardLeagueRef = useRef<LeagueName | null>(null);
  const [userPowerText, setUserPowerText] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (calculationMode !== "earnings") {
      setIsAllocatorOpen(false);
    }
  }, [calculationMode]);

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

  const allocationTotal = useMemo(
    () => COINS.reduce((sum, coin) => sum + (allocationPercents[coin] ?? 0), 0),
    [allocationPercents],
  );

  const effectiveAllocationPercents = useMemo(() => {
    if (calculationMode === "bestCoin") {
      return Object.fromEntries(COINS.map((coin) => [coin, 100])) as typeof allocationPercents;
    }

    if (allocationTotal > 100) {
      return Object.fromEntries(COINS.map((coin) => [coin, 0])) as typeof allocationPercents;
    }
    return allocationPercents;
  }, [allocationPercents, allocationTotal, calculationMode]);

  const calculationInput = useMemo(
    () => ({
      league: selectedLeague,
      userPower,
      allocationPercents: effectiveAllocationPercents,
      networkPowers,
      blockRewards,
      blockTimes,
      coinPricesUsd,
      rltUsd: coinPricesUsd.RLT,
    }),
    [blockRewards, blockTimes, coinPricesUsd, effectiveAllocationPercents, networkPowers, selectedLeague, userPower],
  );

  const rows = useMemo(() => calculateAllCoins(calculationInput), [calculationInput]);
  const totals = useMemo(() => calculateTotalsUsd(rows), [rows]);
  const sortedRows = useMemo(
    () => [...rows].sort((a, b) => b.usdPerDay - a.usdPerDay || a.coin.localeCompare(b.coin)),
    [rows],
  );

  const bestRow = sortedRows[0];
  const bestDailyUsd = bestRow?.usdPerDay ?? 0;
  const displayDailyUsd = calculationMode === "earnings" ? totals.dailyUsd : bestDailyUsd;
  const displayWeeklyUsd = displayDailyUsd * 7;
  const displayMonthlyUsd = calculationMode === "earnings" ? totals.monthlyUsd : bestDailyUsd * 30;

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
  const nextLeagueBestDailyUsd = useMemo(() => {
    if (!nextLeagueRows) {
      return 0;
    }
    const sorted = [...nextLeagueRows].sort((a, b) => b.usdPerDay - a.usdPerDay || a.coin.localeCompare(b.coin));
    return sorted[0]?.usdPerDay ?? 0;
  }, [nextLeagueRows]);
  const nextDisplayDailyUsd = calculationMode === "earnings" ? nextTotals?.dailyUsd ?? 0 : nextLeagueBestDailyUsd;

  async function handleSaveLeaguePower() {
    if (userPower.value <= 0 || isSaving) {
      return;
    }

    try {
      setIsSaving(true);
      await createPowerReport({
        league: selectedLeague,
        personal_power: userPower.value,
        power_unit: userPower.unit,
      });
    } catch (error) {
      console.error("Save league power failed", error);
    } finally {
      setIsSaving(false);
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

          <div className="grid w-full gap-3 sm:w-auto sm:min-w-[320px] md:grid-cols-3">
            <StatCard
              label={calculationMode === "earnings" ? t("calculator.totalDailyUsd") : t("calculator.bestUsdPerDay")}
              value={formatUsd(displayDailyUsd, i18n.language)}
              hint={calculationMode === "earnings" ? t("calculator.totalMonthlyUsd") : t("calculator.modeBestCoin")}
            />
            <StatCard
              label={calculationMode === "earnings" ? t("calculator.weeklyUsd") : t("calculator.bestUsdPerWeek")}
              value={formatUsd(displayWeeklyUsd, i18n.language)}
              hint={calculationMode === "earnings" ? t("calculator.weeklyHint") : t("calculator.modeBestCoin")}
            />
            <StatCard
              label={calculationMode === "earnings" ? t("calculator.totalMonthlyUsd") : t("calculator.bestUsdPerMonth")}
              value={formatUsd(displayMonthlyUsd, i18n.language)}
              hint={bestRow ? t("calculator.bestRowHint", { coin: bestRow.coin, value: formatUsd(bestRow.usdPerDay, i18n.language) }) : undefined}
            />
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <article className="min-w-0 rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-[0_24px_90px_rgba(8,15,35,0.44)] backdrop-blur xl:p-8">
          <div className="grid gap-4">
            <label className="grid min-w-0 gap-2 text-sm text-white/80">
              <span>{t("calculator.leagueLabel")}</span>
              <select
                value={selectedLeague}
                onChange={(event) => setSelectedLeague(event.target.value as LeagueName)}
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none transition focus:border-cyan-300/60"
              >
                {LEAGUES.map((league) => (
                  <option key={league} value={league} className="bg-slate-950">
                    {league}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid min-w-0 gap-2 text-sm text-white/80">
              <span>{t("calculator.userPower")}</span>
              <div className="grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1fr)_128px]">
                <input
                  type="number"
                  min="0"
                  value={userPowerText}
                  placeholder="0"
                  onChange={(event) => {
                    setUserPowerText(event.target.value);
                    setUserPowerValue(event.target.value === "" ? 0 : Number(event.target.value) || 0);
                  }}
                  className="min-w-0 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none transition focus:border-cyan-300/60"
                />
                <select
                  value={userPower.unit}
                  onChange={(event) => setUserPowerUnit(event.target.value as PowerUnit)}
                  className="min-w-0 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 outline-none transition focus:border-cyan-300/60"
                >
                  {["Gh/s", "Th/s", "Ph/s", "Eh/s", "Zh/s"].map((unit) => (
                    <option key={unit} value={unit} className="bg-slate-950">
                      {unit}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSaveLeaguePower}
              disabled={isSaving || userPower.value <= 0}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(59,130,246,0.4)] transition hover:translate-y-[-1px] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Gauge className="h-4 w-4" />
              {t("calculator.calculate")}
            </button>
          </div>
        </article>

        <article className="min-w-0 rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-[0_24px_90px_rgba(8,15,35,0.44)] backdrop-blur xl:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/65">{t("calculator.splitAllocatorTitle")}</p>
              <p className="mt-2 text-sm text-white/60">
                {calculationMode === "earnings" ? t("calculator.splitAllocatorHint") : t("calculator.modeBestCoinHint")}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex rounded-full border border-white/10 bg-white/5 p-1 text-sm">
                <button
                  type="button"
                  onClick={() => setCalculationMode("bestCoin")}
                  className={cn(
                    "rounded-full px-3 py-1.5 font-medium transition",
                    calculationMode === "bestCoin" ? "bg-white/10 text-white" : "text-white/70 hover:text-white",
                  )}
                >
                  {t("calculator.modeBestCoin")}
                </button>
                <button
                  type="button"
                  onClick={() => setCalculationMode("earnings")}
                  className={cn(
                    "rounded-full px-3 py-1.5 font-medium transition",
                    calculationMode === "earnings" ? "bg-white/10 text-white" : "text-white/70 hover:text-white",
                  )}
                >
                  {t("calculator.modeEarnings")}
                </button>
              </div>
              <button
                type="button"
                onClick={() => setIsAllocatorOpen(true)}
                disabled={calculationMode !== "earnings"}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white/80 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <PieChart className="h-4 w-4" />
                {t("calculator.openAllocator")}
              </button>
            </div>
          </div>
          {calculationMode === "earnings" ? (
            <div
              className={`mt-4 rounded-2xl border px-4 py-3 text-sm ${
                allocationTotal > 100
                  ? "border-rose-400/25 bg-rose-500/10 text-rose-100"
                  : allocationTotal === 100
                    ? "border-emerald-400/25 bg-emerald-500/10 text-emerald-100"
                    : "border-white/10 bg-slate-950/50 text-white/70"
              }`}
            >
              {t("calculator.totalAllocation")}: {allocationTotal.toFixed(2)}%
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-white/70">
              {t("calculator.modeBestCoinNoSplit")}
            </div>
          )}
        </article>
      </section>

      <article className="min-w-0 rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-[0_24px_90px_rgba(8,15,35,0.44)] backdrop-blur xl:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/65">{t("calculator.networkPowerPanelTitle")}</p>
            <p className="mt-2 text-sm text-white/55">{t("calculator.networkPowerPanelHint")}</p>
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

        <div className="mt-6 grid gap-4">
          {COINS.map((coin) => {
            const row = rows.find((item) => item.coin === coin);
            const isGameOnly = USD_RULES[coin] === "zero";

            return (
              <div
                key={coin}
                className="grid gap-4 rounded-3xl border border-white/10 bg-white/5 p-4 lg:grid-cols-[180px_minmax(0,1fr)] xl:grid-cols-[180px_minmax(0,1fr)_200px_240px_140px]"
              >
                <div className="flex items-center gap-3">
                  <CoinLogo coin={coin} />
                  <div>
                    <p className="font-semibold text-white">{coin}</p>
                    {isGameOnly ? <p className="mt-1 text-xs text-amber-200/80">{t("calculator.gameToken")}</p> : null}
                  </div>
                </div>

                <div className="grid gap-2">
                  <p className="text-xs uppercase tracking-[0.16em] text-white/55">{t("calculator.networkPower")}</p>
                  <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_140px]">
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={networkPowers[coin].value}
                      onChange={(event) => setNetworkPowerValue(coin, Number(event.target.value) || 0)}
                      className="h-11 min-w-0 w-full rounded-2xl border border-white/10 bg-slate-950/50 px-4 text-right font-mono text-sm tabular-nums text-white outline-none focus:border-white/20"
                    />
                    <select
                      value={networkPowers[coin].unit}
                      onChange={(event) => setNetworkPowerUnit(coin, event.target.value as PowerUnit)}
                      className="h-11 min-w-0 w-full rounded-2xl border border-white/10 bg-slate-950/50 px-4 text-sm text-white outline-none focus:border-white/20"
                    >
                      {["Gh/s", "Th/s", "Ph/s", "Eh/s", "Zh/s"].map((unit) => (
                        <option key={unit} value={unit} className="bg-slate-950">
                          {unit}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-2">
                  <p className="text-xs uppercase tracking-[0.16em] text-white/55">{t("calculator.blockReward")}</p>
                  <div className="flex h-11 items-center justify-end rounded-2xl border border-white/10 bg-slate-950/35 px-4 font-mono text-sm tabular-nums text-white/75 whitespace-nowrap">
                    {formatFixed(blockRewards[coin], 8)}
                  </div>
                </div>

                <div className="grid gap-2">
                  <p className="text-xs uppercase tracking-[0.16em] text-white/55">{t("calculator.blockTime")}</p>
                  {showAdvanced ? (
                    <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_140px]">
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={blockTimes[coin].value}
                        onChange={(event) => setBlockTimeValue(coin, Number(event.target.value) || 0)}
                        className="h-11 min-w-0 w-full rounded-2xl border border-white/10 bg-slate-950/50 px-4 text-sm text-white outline-none focus:border-white/20"
                      />
                      <select
                        value={blockTimes[coin].unit}
                        onChange={(event) => setBlockTimeUnit(coin, event.target.value as TimeUnit)}
                        className="h-11 min-w-0 w-full rounded-2xl border border-white/10 bg-slate-950/50 px-4 text-sm text-white outline-none focus:border-white/20"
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
                </div>

                <div className="grid gap-2">
                  <p className="text-xs uppercase tracking-[0.16em] text-white/55">{t("calculator.coinPrice")}</p>
                  <div className="flex h-11 items-center justify-end rounded-2xl border border-white/10 bg-slate-950/35 px-4 font-mono text-sm font-semibold tabular-nums text-white/85">
                    {row ? formatUsd(row.priceUsd, i18n.language) : "-"}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </article>

      <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur xl:p-8">
        <h2 className="text-2xl font-semibold text-white">{t("calculator.resultsTitle")}</h2>

        <div className="mt-6 grid gap-4">
          {sortedRows.map((row) => (
            <div key={row.coin} className="rounded-3xl border border-white/10 bg-slate-950/45 p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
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

                <div className="grid gap-2 text-right">
                  <p className="text-xs uppercase tracking-[0.16em] text-white/55">{t("calculator.usdPerDay")}</p>
                  <p className="text-lg font-semibold text-white">{formatUsd(row.usdPerDay, i18n.language)}</p>
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="grid gap-1">
                  <p className="text-xs uppercase tracking-[0.16em] text-white/55">{t("calculator.splitPercent")}</p>
                  <p className="font-mono text-sm text-white/85">{formatFixed(effectiveAllocationPercents[row.coin] ?? 0, 2)}%</p>
                </div>
                <div className="grid gap-1">
                  <p className="text-xs uppercase tracking-[0.16em] text-white/55">{t("calculator.share")}</p>
                  <p className="font-mono text-sm text-white/85">{formatFixed(row.sharePercent, 6)}%</p>
                </div>
                <div className="grid gap-1">
                  <p className="text-xs uppercase tracking-[0.16em] text-white/55">{t("calculator.usdPerMonth")}</p>
                  <p className="font-mono text-sm font-semibold text-white/90">{formatUsd(row.usdPerMonth, i18n.language)}</p>
                </div>
                <div className="grid gap-1">
                  <p className="text-xs uppercase tracking-[0.16em] text-white/55">{t("calculator.perDay")}</p>
                  <p className="font-mono text-sm text-white/85">{formatFixed(row.perDay, 4)}</p>
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div className="grid gap-1">
                  <p className="text-xs uppercase tracking-[0.16em] text-white/55">{t("calculator.perBlock")}</p>
                  <p className="font-mono text-xs text-white/80">{formatFixed(row.perBlock, 8)}</p>
                </div>
                <div className="grid gap-1">
                  <p className="text-xs uppercase tracking-[0.16em] text-white/55">{t("calculator.perHour")}</p>
                  <p className="font-mono text-xs text-white/80">{formatFixed(row.perHour, 4)}</p>
                </div>
                <div className="grid gap-1">
                  <p className="text-xs uppercase tracking-[0.16em] text-white/55">{t("calculator.perWeek")}</p>
                  <p className="font-mono text-xs text-white/80">{formatFixed(row.perWeek, 4)}</p>
                </div>
                <div className="grid gap-1">
                  <p className="text-xs uppercase tracking-[0.16em] text-white/55">{t("calculator.perMonth")}</p>
                  <p className="font-mono text-xs text-white/80">{formatFixed(row.perMonth, 4)}</p>
                </div>
                <div className="grid gap-1">
                  <p className="text-xs uppercase tracking-[0.16em] text-white/55">{t("calculator.totalMonthlyUsd")}</p>
                  <p className="font-mono text-xs text-white/80">{formatUsd(row.usdPerMonth, i18n.language)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {nextLeague && nextLeagueRows ? (
          <div className="mt-8 rounded-3xl border border-white/10 bg-slate-950/60 p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h3 className="text-lg font-semibold text-white">{t("calculator.upgradeTitle")}</h3>
              <div className="inline-flex items-center gap-2 text-sm text-white/70">
                <LeagueBadge league={nextLeague} className="min-w-[180px]" />
                <ArrowUpRight className="h-4 w-4 text-cyan-200" />
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <StatCard label={selectedLeague} value={formatUsd(displayDailyUsd, i18n.language)} hint={t("calculator.totalDailyUsd")} />
              <StatCard label={nextLeague} value={formatUsd(nextDisplayDailyUsd, i18n.language)} hint={t("calculator.totalDailyUsd")} />
              <StatCard
                label={t("calculator.delta")}
                value={formatNumber(nextDisplayDailyUsd - displayDailyUsd, i18n.language, 2)}
                hint={t("calculator.deltaHint")}
              />
            </div>
          </div>
        ) : null}
      </section>

      {isAllocatorOpen ? (
        <AllocationModal
          allocations={allocationPercents}
          totalPercent={allocationTotal}
          onClose={() => setIsAllocatorOpen(false)}
          onChange={setAllocationPercent}
        />
      ) : null}
    </div>
  );
}
