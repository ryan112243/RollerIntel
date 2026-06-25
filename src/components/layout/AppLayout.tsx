import { Outlet } from "react-router-dom";
import { useEffect } from "react";

import { Navbar } from "@/components/layout/Navbar";
import { useConfigStore } from "@/stores/useConfigStore";

const VISIT_SESSION_KEY = "rollerintel-visit-tracked";

export function AppLayout() {
  const load = useConfigStore((state) => state.load);
  const refreshLivePrices = useConfigStore((state) => state.refreshLivePrices);
  const refreshVisits = useConfigStore((state) => state.refreshVisits);
  const announcementEn = useConfigStore((state) => state.announcementEn);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (window.sessionStorage.getItem(VISIT_SESSION_KEY) === "1") {
      return;
    }

    window.sessionStorage.setItem(VISIT_SESSION_KEY, "1");
    void refreshVisits();
  }, [refreshVisits]);

  useEffect(() => {
    const run = async () => {
      try {
        await refreshLivePrices();
      } catch {
        return;
      }
    };

    void run();
    const timer = window.setInterval(() => {
      void run();
    }, 60_000);

    return () => {
      window.clearInterval(timer);
    };
  }, [refreshLivePrices]);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.16),transparent_24%),radial-gradient(circle_at_top_right,rgba(96,165,250,0.14),transparent_28%),linear-gradient(180deg,#020617_0%,#081225_50%,#030712_100%)] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:72px_72px] opacity-20" />
      {announcementEn ? (
        <div className="relative z-20 border-b border-cyan-300/15 bg-cyan-400/10">
          <div className="mx-auto w-full max-w-7xl px-4 py-2 text-center text-sm text-cyan-50 sm:px-6">
            {announcementEn}
          </div>
        </div>
      ) : null}
      <Navbar />
      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:py-10">
        <Outlet />
      </main>
      <footer className="relative z-10 border-t border-white/10 bg-slate-950/40 py-6">
        <div className="mx-auto w-full max-w-7xl px-4 text-center text-sm text-white/55 sm:px-6">
          © {new Date().getFullYear()} RollerIntel
        </div>
      </footer>
    </div>
  );
}
