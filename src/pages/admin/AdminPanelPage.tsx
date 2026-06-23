import { Save, Settings2 } from "lucide-react";
import { useState } from "react";

import { CoinLogo } from "@/components/ui/CoinLogo";
import { COINS, USD_RULES } from "@/constants/coins";
import { LEAGUES, type LeagueName } from "@/constants/leagues";
import { cn } from "@/lib/utils";
import { useConfigStore } from "@/stores/useConfigStore";

type NumberMap = Record<string, number>;

function toNumber(value: string) {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
}

export default function AdminPanelPage() {
  const saveKey = useConfigStore((state) => state.saveKey);
  const coinPricesUsd = useConfigStore((state) => state.coinPricesUsd);
  const blockTimesSeconds = useConfigStore((state) => state.blockTimesSeconds);
  const blockRewardsByLeague = useConfigStore((state) => state.blockRewardsByLeague);
  const tipEnabled = useConfigStore((state) => state.tipEnabled);
  const withdrawMinimums = useConfigStore((state) => state.withdrawMinimums);

  const [activeLeague, setActiveLeague] = useState<LeagueName>("Gold I");
  const [draftCoinPrices, setDraftCoinPrices] = useState<NumberMap>(() => ({ ...coinPricesUsd }));
  const [draftBlockTimes, setDraftBlockTimes] = useState<NumberMap>(() => ({ ...blockTimesSeconds }));
  const [draftRewards, setDraftRewards] = useState<NumberMap>(() => ({ ...(blockRewardsByLeague[activeLeague] ?? {}) }));
  const [draftTipEnabled, setDraftTipEnabled] = useState(tipEnabled);
  const [draftWithdrawMinimums, setDraftWithdrawMinimums] = useState<NumberMap>(() => ({ ...withdrawMinimums }));

  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  function syncLeagueRewards(league: LeagueName) {
    setDraftRewards({ ...(blockRewardsByLeague[league] ?? {}) });
  }

  async function handleSave(key: string, value: unknown) {
    setMessage(null);
    setSavingKey(key);
    try {
      await saveKey(key, value);
      setMessage("已儲存");
    } catch {
      setMessage("儲存失敗，請確認 Supabase system_configs 權限與網路狀態");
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
            <p className="mt-1 text-sm text-white/60">設定會存到 Supabase system_configs</p>
          </div>
        </div>
        {message ? (
          <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/70">{message}</div>
        ) : null}
      </header>

      <article className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-[0_25px_60px_rgba(2,6,23,0.65)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">Coin Prices (USD)</h2>
            <p className="mt-1 text-sm text-white/55">RST/HMT 會在收益計算中強制視為 0 USD；RLT 預設 1 USD</p>
          </div>
          <button
            type="button"
            onClick={() => handleSave("coin_prices_usd", draftCoinPrices)}
            disabled={savingKey === "coin_prices_usd"}
            className="inline-flex h-11 items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 px-4 text-sm font-semibold text-white disabled:opacity-70"
          >
            <Save className="h-4 w-4" />
            {savingKey === "coin_prices_usd" ? "儲存中..." : "儲存"}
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
            <p className="mt-1 text-sm text-white/55">預設 600 秒，可依幣種調整</p>
          </div>
          <button
            type="button"
            onClick={() => handleSave("block_times_seconds", draftBlockTimes)}
            disabled={savingKey === "block_times_seconds"}
            className="inline-flex h-11 items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 px-4 text-sm font-semibold text-white disabled:opacity-70"
          >
            <Save className="h-4 w-4" />
            {savingKey === "block_times_seconds" ? "儲存中..." : "儲存"}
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
            <p className="mt-1 text-sm text-white/55">每個聯賽、每個幣種的 Per block reward</p>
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
              {savingKey === "block_rewards_by_league" ? "儲存中..." : "儲存"}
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
            <p className="mt-1 text-sm text-white/55">用於 Coins to Mine 計算「距離提現還要幾天」。未設定或填 0 會顯示 -</p>
          </div>
          <button
            type="button"
            onClick={() => handleSave("withdraw_minimums", draftWithdrawMinimums)}
            disabled={savingKey === "withdraw_minimums"}
            className="inline-flex h-11 items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 px-4 text-sm font-semibold text-white disabled:opacity-70"
          >
            <Save className="h-4 w-4" />
            {savingKey === "withdraw_minimums" ? "儲存中..." : "儲存"}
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
        <div>
          <h2 className="text-lg font-semibold text-white">Tip Wallet QR Images</h2>
          <p className="mt-1 text-sm text-white/55">
            Tip Me 已改成直接讀取專案根目錄 `wallet/` 內的圖片檔，不再從後台設定圖片網址。
          </p>
          <p className="mt-3 rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-3 text-sm text-white/70">
            目前使用檔名：`base.png`、`ARB.png`、`BNB.png`、`POL.png`、`celo.png`、`SOL.png`、`TON.png`、`TRX.png`、`LTC.png`、`DOGE.png`
          </p>
        </div>
      </article>

      <article className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-[0_25px_60px_rgba(2,6,23,0.65)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">Tip Me Page</h2>
            <p className="mt-1 text-sm text-white/55">停用後會從 Navbar 隱藏，並阻擋 /tip-me 路由</p>
          </div>
          <button
            type="button"
            onClick={() => handleSave("tip_enabled", draftTipEnabled)}
            disabled={savingKey === "tip_enabled"}
            className="inline-flex h-11 items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 px-4 text-sm font-semibold text-white disabled:opacity-70"
          >
            <Save className="h-4 w-4" />
            {savingKey === "tip_enabled" ? "儲存中..." : "儲存"}
          </button>
        </div>

        <label className="mt-4 flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-white/10 bg-slate-950/55 px-4 py-4 text-sm text-white/75">
          <span className="font-semibold text-white/85">啟用 Tip Me 分頁</span>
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
