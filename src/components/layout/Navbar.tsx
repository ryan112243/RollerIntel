import { Menu, X } from "lucide-react";
import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { cn } from "@/lib/utils";
import { useConfigStore } from "@/stores/useConfigStore";

export function Navbar() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const tipEnabled = useConfigStore((state) => state.tipEnabled);
  const isLoaded = useConfigStore((state) => state.isLoaded);
  const shouldShowTip = !isLoaded || tipEnabled;

  const navItems = [
    { to: "/calculator", key: "nav.calculator" },
    { to: "/coins-to-mine", key: "nav.coins" },
    { to: "/league-power", key: "nav.leaguePower" },
    { to: "/about", key: "nav.about" },
    ...(shouldShowTip ? [{ to: "/tip-me", key: "nav.tip" as const }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-4 px-4 py-4 sm:px-6">
        <NavLink to="/calculator" className="flex items-center gap-3 text-white">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 text-sm font-black tracking-[0.2em] text-white shadow-[0_15px_40px_rgba(34,211,238,0.28)]">
            RI
          </div>
          <div>
            <p className="font-display text-lg font-semibold">{t("brand")}</p>
            <p className="text-xs uppercase tracking-[0.22em] text-white/45">{t("tagline")}</p>
          </div>
        </NavLink>

        <button
          type="button"
          onClick={() => setIsOpen((current) => !current)}
          className="ml-auto inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white sm:hidden"
          aria-label={t("nav.toggleNavigation")}
        >
          {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        <nav
          className={cn(
            "hidden w-full flex-col gap-2 rounded-3xl border border-white/10 bg-slate-950/90 p-3 sm:ml-auto sm:flex sm:w-auto sm:flex-row sm.items-center sm:border-0 sm:bg-transparent sm:p-0",
            isOpen && "flex",
          )}
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) =>
                cn(
                  "rounded-full px-4 py-2 text-sm font-medium text-white/65 transition hover:bg-white/8 hover:text-white",
                  isActive && "bg-white/10 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]",
                )
              }
            >
              {t(item.key)}
            </NavLink>
          ))}
          <LanguageSwitcher />
        </nav>
      </div>
    </header>
  );
}
