import { getLeagueTier, type LeagueName } from "@/constants/leagues";
import { cn } from "@/lib/utils";

const badgeThemes = {
  Bronze: "from-amber-700 via-orange-500 to-amber-300 text-amber-50",
  Silver: "from-slate-400 via-sky-200 to-slate-100 text-slate-950",
  Gold: "from-amber-500 via-yellow-300 to-amber-100 text-amber-950",
  Platinum: "from-cyan-500 via-teal-200 to-slate-100 text-slate-950",
  Diamond: "from-blue-600 via-sky-300 to-indigo-100 text-blue-950",
};

interface LeagueBadgeProps {
  league: LeagueName;
  className?: string;
}

export function LeagueBadge({ league, className }: LeagueBadgeProps) {
  const tier = getLeagueTier(league);

  return (
    <div
      className={cn(
        "inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-3 py-2 shadow-[0_10px_30px_rgba(0,0,0,0.2)] backdrop-blur",
        className,
      )}
    >
      <span className={cn("grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br ring-1 ring-white/40", badgeThemes[tier])}>
        <svg viewBox="0 0 48 48" className="h-6 w-6 fill-current">
          <path d="M24 4 38 12v12c0 9.5-5.8 16-14 20-8.2-4-14-10.5-14-20V12L24 4Zm0 8.5-6.8 3.8v7.2c0 5.8 2.9 10.1 6.8 12.6 3.9-2.5 6.8-6.8 6.8-12.6v-7.2L24 12.5Z" />
        </svg>
      </span>
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-white/50">{tier}</p>
        <p className="text-sm font-semibold text-white">{league}</p>
      </div>
    </div>
  );
}
