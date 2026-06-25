import { ActivitySquare, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { LEAGUE_COLORS, LEAGUES, type LeagueName } from "@/constants/leagues";
import { fetchLeaguePowerBuckets, type LeaguePowerBucket } from "@/services/leagueReports";
import { formatNumber } from "@/utils/formatters";

export default function LeaguePowerPage() {
  const { i18n, t } = useTranslation();
  const [selectedLeague, setSelectedLeague] = useState<LeagueName>("Bronze I");
  const [buckets, setBuckets] = useState<LeaguePowerBucket[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setErrorMessage(null);
    void fetchLeaguePowerBuckets()
      .then((data) => {
        if (!active) return;
        setBuckets(data);
      })
      .catch(() => {
        if (!active) return;
        setErrorMessage("load_error");
        setBuckets([]);
      })
      .finally(() => {
        if (!active) return;
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const selectedBucket = useMemo(
    () => buckets.find((item) => item.league === selectedLeague) ?? null,
    [buckets, selectedLeague],
  );

  const pieData = useMemo(() => {
    return buckets.filter((item) => item.sampleSize > 0).map((item) => ({ name: item.league, value: item.sharePercent }));
  }, [buckets]);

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
                <p className="text-xs uppercase tracking-[0.25em] text-white/45">{t("leaguePower.averagePower")}</p>
                <p className="mt-1 text-2xl font-semibold text-white">
                  {selectedBucket ? `${formatNumber(selectedBucket.avgPowerPhs, i18n.language, 2)} Ph/s` : "-"}
                </p>
              </div>
            </div>
            <div className="text-right text-sm text-white/60">
              <p className="inline-flex items-center gap-2">
                <Users className="h-4 w-4" />
                {t("leaguePower.sampleSize")}: {selectedBucket?.sampleSize ?? 0}
              </p>
            </div>
          </div>

          <div className="mt-6 h-[360px] rounded-[1.75rem] border border-white/10 bg-white/5 p-4">
            {isLoading ? (
              <div className="grid h-full place-items-center text-sm text-white/60">{t("leaguePower.loading")}</div>
            ) : pieData.length === 0 ? (
              <div className="grid h-full place-items-center text-center text-sm text-white/70">{t("leaguePower.noData")}</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    contentStyle={{ background: "#020617", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 18 }}
                    formatter={(value: number, name: string) => {
                      return [`${formatNumber(value, i18n.language, 2)}%`, name];
                    }}
                  />
                  <Pie data={pieData} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="85%" paddingAngle={2}>
                    {pieData.map((entry, idx) => (
                      <Cell key={entry.name} fill={LEAGUE_COLORS[entry.name as LeagueName] ?? Object.values(LEAGUE_COLORS)[idx % LEAGUES.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {errorMessage ? (
            <div className="mt-4 rounded-2xl border border-rose-400/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
              {t("leaguePower.loadError")}
            </div>
          ) : null}
        </article>

        <article className="grid gap-6">
          <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur xl:p-8">
            <h2 className="text-xs uppercase tracking-[0.25em] text-white/45">{t("leaguePower.selectedLeagueTitle")}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-3xl border border-white/10 bg-slate-950/55 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-white/45">{t("common.league")}</p>
                <p className="mt-3 text-lg font-semibold text-white">{selectedLeague}</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-slate-950/55 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-white/45">{t("leaguePower.averagePower")}</p>
                <p className="mt-3 text-lg font-semibold text-white">
                  {selectedBucket ? `${formatNumber(selectedBucket.avgPowerPhs, i18n.language, 2)} Ph/s` : "-"}
                </p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-slate-950/55 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-white/45">{t("leaguePower.distribution")}</p>
                <p className="mt-3 text-lg font-semibold text-white">
                  {selectedBucket ? `${formatNumber(selectedBucket.sharePercent, i18n.language, 2)}%` : "-"}
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur xl:p-8">
            <h2 className="text-xs uppercase tracking-[0.25em] text-white/45">{t("leaguePower.leagueDistributionTitle")}</h2>
            <div className="mt-4 grid gap-3">
              {buckets.map((bucket) => (
                <div key={bucket.league} className="grid items-center gap-3 rounded-3xl border border-white/10 bg-slate-950/55 p-4 md:grid-cols-[1fr_160px_140px_140px]">
                  <div className="flex items-center gap-3">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: LEAGUE_COLORS[bucket.league] }} />
                    <p className="font-semibold text-white">{bucket.league}</p>
                  </div>
                  <p className="text-sm text-white/70">{formatNumber(bucket.avgPowerPhs, i18n.language, 2)} Ph/s</p>
                  <p className="text-sm text-white/70">{t("leaguePower.samplesValue", { count: bucket.sampleSize })}</p>
                  <p className="text-sm text-white/70">{formatNumber(bucket.sharePercent, i18n.language, 2)}%</p>
                </div>
              ))}
            </div>
          </section>
        </article>
      </div>
    </section>
  );
}
