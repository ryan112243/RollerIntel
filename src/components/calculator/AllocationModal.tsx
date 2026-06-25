import { X } from "lucide-react";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { CoinLogo } from "@/components/ui/CoinLogo";
import { COINS, type CoinSymbol } from "@/constants/coins";

interface AllocationModalProps {
  allocations: Record<CoinSymbol, number>;
  totalPercent: number;
  onClose: () => void;
  onChange: (coin: CoinSymbol, value: number) => void;
}

const PIE_COLORS = [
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
  "#fb923c",
  "#2dd4bf",
  "#818cf8",
];

export function AllocationModal({ allocations, totalPercent, onClose, onChange }: AllocationModalProps) {
  const { t } = useTranslation();
  const pieData = COINS.map((coin) => ({ coin, value: allocations[coin] ?? 0 })).filter((item) => item.value > 0);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/70 px-4 py-6 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl rounded-[2rem] border border-white/10 bg-slate-950/95 p-5 shadow-[0_30px_100px_rgba(2,6,23,0.8)] sm:p-6 xl:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-cyan-200/65">{t("calculator.powerSplit")}</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">{t("calculator.allocateYourPower")}</h2>
            <p className="mt-2 text-sm text-white/60">{t("calculator.allocateYourPowerHint")}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/75 transition hover:bg-white/10"
            aria-label={t("calculator.closeAllocator")}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-4">
            <div className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip formatter={(value: number, name: string) => [`${value.toFixed(2)}%`, name]} />
                  <Pie data={pieData} dataKey="value" nameKey="coin" innerRadius="55%" outerRadius="85%" paddingAngle={2}>
                    {pieData.map((entry, index) => (
                      <Cell key={entry.coin} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div
              className={`mt-4 rounded-2xl border px-4 py-3 text-sm ${
                totalPercent > 100
                  ? "border-rose-400/25 bg-rose-500/10 text-rose-100"
                  : totalPercent === 100
                    ? "border-emerald-400/25 bg-emerald-500/10 text-emerald-100"
                    : "border-white/10 bg-white/5 text-white/70"
              }`}
            >
              {t("calculator.totalAllocationShort")}: {totalPercent.toFixed(2)}%
            </div>
          </div>

          <div className="grid gap-3">
            {COINS.map((coin) => (
              <div key={coin} className="rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
                <div className="flex items-center gap-3">
                  <CoinLogo coin={coin} />
                  <div className="min-w-16 font-semibold text-white">{coin}</div>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={allocations[coin] ?? 0}
                    onChange={(event) => onChange(coin, Number(event.target.value) || 0)}
                    className="ml-auto h-10 w-28 rounded-2xl border border-white/10 bg-slate-950/50 px-3 text-right font-mono text-sm text-white outline-none focus:border-white/20"
                  />
                  <span className="text-sm text-white/60">%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="0.01"
                  value={allocations[coin] ?? 0}
                  onChange={(event) => onChange(coin, Number(event.target.value) || 0)}
                  className="mt-4 h-2 w-full accent-cyan-400"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

