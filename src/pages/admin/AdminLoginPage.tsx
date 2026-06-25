import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { setAdminAuthed } from "@/lib/adminSession";

type LocationState = { from?: string } | null;

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const expectedPassword = (import.meta.env.VITE_ADMIN_PASSWORD as string | undefined) ?? "ryan0314";

  const redirectTo = useMemo(() => {
    const state = location.state as LocationState;
    return state?.from ?? "/admin/panel";
  }, [location.state]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      if (password !== expectedPassword) {
        setErrorMessage("Wrong password");
        return;
      }
      setAdminAuthed(true);
      navigate(redirectTo, { replace: true });
    } catch {
      setErrorMessage("Authentication failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-xl">
      <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-[0_25px_60px_rgba(2,6,23,0.65)] sm:p-8">
        <h1 className="text-2xl font-semibold text-white">Admin</h1>
        <p className="mt-1 text-sm text-white/60">Enter the password to manage announcement and system settings.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block space-y-2">
            <span className="text-sm font-medium text-white/80">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 text-sm text-white outline-none ring-0 transition focus:border-white/20"
              autoComplete="current-password"
              required
            />
          </label>

          {errorMessage ? (
            <div className="rounded-2xl border border-rose-400/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
              {errorMessage}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-11 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 px-4 text-sm font-semibold text-white shadow-[0_20px_50px_rgba(59,130,246,0.35)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? "Checking..." : "Login"}
          </button>
        </form>
      </div>
    </section>
  );
}
