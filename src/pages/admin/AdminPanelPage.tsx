import { Save, Settings2 } from "lucide-react";
import { useEffect, useState } from "react";

import { CoinLogo } from "@/components/ui/CoinLogo";
import { COINS, USD_RULES } from "@/constants/coins";
import { LEAGUES, type LeagueName } from "@/constants/leagues";
import { cn } from "@/lib/utils";
import { getVisitsCount, resetVisits } from "@/services/siteStats";
import { useConfigStore } from "@/stores/useConfigStore";

type NumberMap = Record<string, number>;

function toNumber(value: string) {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
}

export default function AdminPanelPage() {
  const saveKey = useConfigStore((state) => state.saveKey);
  const announcementEn = useConfigStore((state) => state.announcementEn);
  const coinPricesUsd = useConfigStore((state) => state.coinPricesUsd);
  const blockTimesSeconds = useConfigStore((state) => state.blockTimesSeconds);
  const blockRewardsByLeague = useConfigStore((state) => state.blockRewardsByLeague);
  const tipEnabled = useConfigStore((state) => state.tipEnabled);
  const withdrawMinimums = useConfigStore((state) => state.withdrawMinimums);

  const [activeLeague, setActiveLeague] = useState<LeagueName>("Gold I");
  const [draftCoinPrices, setDraftCoinPrices] = useState<NumberMap>(() => ({ ...coinPricesUsd }));
  const [draftBlockTimes, setDraftBlockTimes] = useState<NumberMap>(() => ({ ...blockTimesSeconds }));
  const [draftRewards, setDraftRewards] = useState<NumberMap>(() => ({ ...(blockRewardsByLeague[activeLeague] ?? {}) }));
  const [draftAnnouncement, setDraftAnnouncement] = useState(announcementEn);
  const [draftTipEnabled, setDraftTipEnabled] = useState(tipEnabled);
  const [draftWithdrawMinimums, setDraftWithdrawMinimums] = useState<NumberMap>(() => ({ ...withdrawMinimums }));

  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [visitsCount, setVisitsCount] = useState<number | null>(null);
  const [isResettingVisits, setIsResettingVisits] = useState(false);

  useEffect(() => {
    let active = true;
    const loadVisits = async () => {
      try {
        const count = await getVisitsCount();
        if (!active) return;
        setVisitsCount(count);
      } catch {
        if (!active) return;
        setVisitsCount(null);
      }
    };

    void loadVisits();

    return () => {
      active = false;
    };
  }, []);

  async function handleResetVisits() {
    if (isResettingVisits) {
      return;
    }

    if (!window.confirm("Reset visits counter to 0?")) {
      return;
    }

    setIsResettingVisits(true);
    try {
      await resetVisits();
      const next = await getVisitsCount();
      setVisitsCount(next);
      console.log("Visits reset to 0");
    } catch (error) {
      console.error("Reset visits failed", error);
    } finally {
      setIsResettingVisits(false);
    }
  }

  function syncLeagueRewards(league: LeagueName) {
    setDraftRewards({ ...(blockRewardsByLeague[league] ?? {}) });
  }

  async function handleSave(key: string, value: unknown) {
    setMessage(null);
    setSavingKey(key);
    try {
      await saveKey(key, value);
      setMessage("Saved");
    } catch {
      setMessage("Save failed");
    } finally {
      setSavingKey(null);
    }
  }

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/5">
            <Settings2 className="h-5 w-5 text-cyan-200" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-white">Admin Panel</h1>
            <p className="mt-1 text-sm text-white/60">Updates are stored in `system_configs`.</p>
          </div>
        </div>
        {message ? (
          <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/70">{message}</div>
        ) : null}
      </header>

      <article className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-[0_25px_60px_rgba(2,6,23,0.65)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">Visits</h2>
            <p className="mt-1 text-sm text-white/55">Visible in admin only.</p>
          </div>
          <button
            type="button"
            onClick={handleResetVisits}
            disabled={isResettingVisits}
            className="inline-flex h-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 px-4 text-sm font-semibold text-white/80 transition hover:bg-white/10 disabled:opacity-60"
          >
            {isResettingVisits ? "Resetting..." : "Reset"}
          </button>
        </div>
        <p className="mt-4 text-3xl font-semibold text-white">{visitsCount ?? "-"}</p>
      </article>

      <article className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-[0_25px_60px_rgba(2,6,23,0.65)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">Announcement Banner</h2>
            <p className="mt-1 text-sm text-white/55">Shown at the top of the public site.</p>
          </div>
          <button
            type="button"
            onClick={() => handleSave("announcement_en", draftAnnouncement)}
            disabled={savingKey === "announcement_en"}
            className="inline-flex h-11 items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 px-4 text-sm font-semibold text-white disabled:opacity-70"
          >
            <Save className="h-4 w-4" />
            {savingKey === "announcement_en" ? "Saving..." : "Save"}
          </button>
        </div>
        <textarea
          value={draftAnnouncement}
          onChange={(e) => setDraftAnnouncement(e.target.value)}
          className="mt-4 min-h-28 w-full resize-y rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-4 text-sm text-white outline-none focus:border-white/20"
          spellCheck={false}
        />
      </article>

      <article className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-[0_25px_60px_rgba(2,6,23,0.65)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">Coin Prices (USD)</h2>
            <p className="mt-1 text-sm text-white/55">RST/HMT stay at 0 USD in calculations; RLT defaults to 1 USD.</p>
          </div>
          <button
            type="button"
            onClick={() => handleSave("coin_prices_usd", draftCoinPrices)}
            disabled={savingKey === "coin_prices_usd"}
            className="inline-flex h-11 items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 px-4 text-sm font-semibold text-white disabled:opacity-70"
          >
            <Save className="h-4 w-4" />
            {savingKey === "coin_prices_usd" ? "Saving..." : "Save"}
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {COINS.map((coin) => (
            <label key={coin} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/50 p-3 text-sm text-white/80">
              <CoinLogo coin={coin} className="h-9 w-9" />
              <span className="w-12 font-semibold">{coin}</span>
              <input
                type="number"
                step="any"
                value={draftCoinPrices[coin] ?? 0}
                onChange={(e) => setDraftCoinPrices((prev) => ({ ...prev, [coin]: toNumber(e.target.value) }))}
                className="ml-auto h-10 w-32 rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white outline-none focus:border-white/20"
              />
            </label>
          ))}
        </div>
      </article>

      <article className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-[0_25px_60px_rgba(2,6,23,0.65)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">Block Time (Seconds)</h2>
            <p className="mt-1 text-sm text-white/55">Default is 600 seconds per coin.</p>
          </div>
          <button
            type="button"
            onClick={() => handleSave("block_times_seconds", draftBlockTimes)}
            disabled={savingKey === "block_times_seconds"}
            className="inline-flex h-11 items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 px-4 text-sm font-semibold text-white disabled:opacity-70"
          >
            <Save className="h-4 w-4" />
            {savingKey === "block_times_seconds" ? "Saving..." : "Save"}
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {COINS.map((coin) => (
            <label key={coin} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/50 p-3 text-sm text-white/80">
              <CoinLogo coin={coin} className="h-9 w-9" />
              <span className="w-12 font-semibold">{coin}</span>
              <input
                type="number"
                step="any"
                value={draftBlockTimes[coin] ?? 600}
                onChange={(e) => setDraftBlockTimes((prev) => ({ ...prev, [coin]: toNumber(e.target.value) }))}
                className="ml-auto h-10 w-32 rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white outline-none focus:border-white/20"
              />
            </label>
          ))}
        </div>
      </article>

      <article className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-[0_25px_60px_rgba(2,6,23,0.65)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">Block Rewards (by League)</h2>
            <p className="mt-1 text-sm text-white/55">Per-block reward for each league and coin.</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={activeLeague}
              onChange={(e) => {
                const next = e.target.value as LeagueName;
                setActiveLeague(next);
                syncLeagueRewards(next);
              }}
              className="h-11 rounded-2xl border border-white/10 bg-slate-950/55 px-4 text-sm font-semibold text-white outline-none focus:border-white/20"
            >
              {LEAGUES.map((league) => (
                <option key={league} value={league} className="bg-slate-950">
                  {league}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => handleSave("block_rewards_by_league", { ...blockRewardsByLeague, [activeLeague]: draftRewards })}
              disabled={savingKey === "block_rewards_by_league"}
              className="inline-flex h-11 items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 px-4 text-sm font-semibold text-white disabled:opacity-70"
            >
              <Save className="h-4 w-4" />
              {savingKey === "block_rewards_by_league" ? "Saving..." : "Save"}
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {COINS.map((coin) => (
            <label key={coin} className={cn("flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/50 p-3 text-sm text-white/80", USD_RULES[coin] === "zero" && "opacity-80")}>
              <CoinLogo coin={coin} className="h-9 w-9" />
              <span className="w-12 font-semibold">{coin}</span>
              <input
                type="number"
                step="any"
                value={draftRewards[coin] ?? 0}
                onChange={(e) => setDraftRewards((prev) => ({ ...prev, [coin]: toNumber(e.target.value) }))}
                className="ml-auto h-10 w-32 rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white outline-none focus:border-white/20"
              />
            </label>
          ))}
        </div>
      </article>

      <article className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-[0_25px_60px_rgba(2,6,23,0.65)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">Withdraw Minimums</h2>
            <p className="mt-1 text-sm text-white/55">Used to calculate days until withdrawal in Coins to Mine.</p>
          </div>
          <button
            type="button"
            onClick={() => handleSave("withdraw_minimums", draftWithdrawMinimums)}
            disabled={savingKey === "withdraw_minimums"}
            className="inline-flex h-11 items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 px-4 text-sm font-semibold text-white disabled:opacity-70"
          >
            <Save className="h-4 w-4" />
            {savingKey === "withdraw_minimums" ? "Saving..." : "Save"}
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {COINS.map((coin) => (
            <label
              key={coin}
              className={cn(
                "flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/50 p-3 text-sm text-white/80",
                USD_RULES[coin] === "zero" && "opacity-80",
              )}
            >
              <CoinLogo coin={coin} className="h-9 w-9" />
              <span className="w-12 font-semibold">{coin}</span>
              <input
                type="number"
                step="any"
                value={draftWithdrawMinimums[coin] ?? 0}
                onChange={(e) => setDraftWithdrawMinimums((prev) => ({ ...prev, [coin]: toNumber(e.target.value) }))}
                className="ml-auto h-10 w-32 rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white outline-none focus:border-white/20"
              />
            </label>
          ))}
        </div>
      </article>

      <article className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-[0_25px_60px_rgba(2,6,23,0.65)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">Tip Me Page</h2>
            <p className="mt-1 text-sm text-white/55">Hide the route and navbar item when disabled.</p>
          </div>
          <button
            type="button"
            onClick={() => handleSave("tip_enabled", draftTipEnabled)}
            disabled={savingKey === "tip_enabled"}
            className="inline-flex h-11 items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 px-4 text-sm font-semibold text-white disabled:opacity-70"
          >
            <Save className="h-4 w-4" />
            {savingKey === "tip_enabled" ? "Saving..." : "Save"}
          </button>
        </div>

        <label className="mt-4 flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-4 text-sm text-white/75">
          <span className="font-semibold text-white/85">Enable Tip Me page</span>
          <input
            type="checkbox"
            checked={draftTipEnabled}
            onChange={(e) => setDraftTipEnabled(e.target.checked)}
            className="h-5 w-5 accent-cyan-400"
          />
        </label>
      </article>
    </section>
  );
}
