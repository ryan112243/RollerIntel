import { useEffect } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import { clearAdminAuthed, isAdminAuthed } from "@/lib/adminSession";
import { cn } from "@/lib/utils";
import { useConfigStore } from "@/stores/useConfigStore";

export function AdminLayout() {
  const navigate = useNavigate();
  const authed = isAdminAuthed();
  const loadConfigs = useConfigStore((state) => state.load);
  const configLoaded = useConfigStore((state) => state.isLoaded);

  useEffect(() => {
    if (!configLoaded) {
      void loadConfigs();
    }
  }, [configLoaded, loadConfigs]);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.16),transparent_24%),radial-gradient(circle_at_top_right,rgba(96,165,250,0.14),transparent_28%),linear-gradient(180deg,#020617_0%,#081225_50%,#030712_100%)] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:72px_72px] opacity-20" />
      <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-7xl items-center gap-4 px-4 py-4 sm:px-6">
          <NavLink to="/calculator" className="flex items-center gap-3 text-white">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 text-sm font-black tracking-[0.2em] text-white shadow-[0_15px_40px_rgba(34,211,238,0.28)]">
              RI
            </div>
            <div>
              <p className="font-display text-lg font-semibold">Admin</p>
              <p className="text-xs uppercase tracking-[0.22em] text-white/45">System configs</p>
            </div>
          </NavLink>

          <nav className="ml-auto flex items-center gap-2">
            <NavLink
              to="/admin/system-configs"
              className={({ isActive }) =>
                cn(
                  "rounded-full px-4 py-2 text-sm font-medium text-white/65 transition hover:bg-white/8 hover:text-white",
                  isActive && "bg-white/10 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]",
                )
              }
            >
              System Configs
            </NavLink>
            <button
              type="button"
              disabled={!authed}
              onClick={() => {
                clearAdminAuthed();
                navigate("/admin", { replace: true });
              }}
              className={cn(
                "rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10",
                !authed && "cursor-not-allowed opacity-50 hover:bg-white/5",
              )}
            >
              Logout
            </button>
          </nav>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:py-10">
        <Outlet />
      </main>
    </div>
  );
}
