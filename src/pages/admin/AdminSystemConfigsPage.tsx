import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { isAdminAuthed } from "@/lib/adminSession";
import { deleteSystemConfig, listSystemConfigs, upsertSystemConfig } from "@/services/systemConfigs";
import type { SystemConfig, SystemConfigUpsertInput } from "@/types/systemConfigs";

type EditableConfig = {
  key: string;
  valueText: string;
  isNew: boolean;
};

function toValueText(value: unknown) {
  try {
    return JSON.stringify(value ?? null, null, 2);
  } catch {
    return "null";
  }
}

function fromValueText(valueText: string) {
  return JSON.parse(valueText);
}

function toEditable(config: SystemConfig): EditableConfig {
  return {
    key: config.key,
    valueText: toValueText(config.value),
    isNew: false,
  };
}

export default function AdminSystemConfigsPage() {
  const navigate = useNavigate();
  const authed = isAdminAuthed();

  const [configs, setConfigs] = useState<EditableConfig[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [deletingKey, setDeletingKey] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!authed) {
      navigate("/admin", { replace: true });
      return;
    }
    setErrorMessage(null);
    setIsLoading(true);
    try {
      const list = await listSystemConfigs();
      setConfigs(list.map(toEditable));
    } catch {
      setErrorMessage("載入失敗，請確認 Supabase 權限與網路狀態");
    } finally {
      setIsLoading(false);
    }
  }, [authed, navigate]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSave(item: EditableConfig) {
    if (!authed) {
      navigate("/admin", { replace: true });
      return;
    }
    setErrorMessage(null);
    setSavingKey(item.key);
    try {
      const input: SystemConfigUpsertInput = {
        key: item.key.trim(),
        value: fromValueText(item.valueText),
      };

      if (!input.key) {
        setErrorMessage("key 不能為空");
        return;
      }

      const saved = await upsertSystemConfig(input);
      setConfigs((prev) => {
        const next = prev
          .filter((c) => c.key !== item.key)
          .filter((c) => !(c.isNew && c.key.trim() === saved.key));
        return [toEditable(saved), ...next].sort((a, b) => a.key.localeCompare(b.key));
      });
    } catch {
      setErrorMessage("儲存失敗：請確認 JSON 格式、key 唯一性、與 Supabase 權限");
    } finally {
      setSavingKey(null);
    }
  }

  async function handleDelete(key: string) {
    if (!authed) {
      navigate("/admin", { replace: true });
      return;
    }
    const ok = window.confirm(`確定刪除 ${key} 嗎？`);
    if (!ok) {
      return;
    }
    setErrorMessage(null);
    setDeletingKey(key);
    try {
      await deleteSystemConfig(key);
      setConfigs((prev) => prev.filter((c) => c.key !== key));
    } catch {
      setErrorMessage("刪除失敗，請確認 Supabase 權限");
    } finally {
      setDeletingKey(null);
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-white">System Configs</h1>
          <p className="mt-1 text-sm text-white/60">value 請填 JSON（例如字串要用雙引號）</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setConfigs((prev) => [
                {
                  key: "",
                  valueText: "{\n  \n}",
                  isNew: true,
                },
                ...prev,
              ])
            }
            className="inline-flex h-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 px-4 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            + 新增
          </button>
          <button
            type="button"
            onClick={load}
            className="inline-flex h-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 px-4 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            重新整理
          </button>
        </div>
      </div>

      {errorMessage ? (
        <div className="rounded-2xl border border-rose-400/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
          {errorMessage}
        </div>
      ) : null}

      <div className="rounded-3xl border border-white/10 bg-white/5 shadow-[0_25px_60px_rgba(2,6,23,0.65)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] table-fixed">
            <thead>
              <tr className="border-b border-white/10 text-left text-xs uppercase tracking-[0.16em] text-white/55">
                <th className="w-56 px-5 py-4">key</th>
                <th className="px-5 py-4">value</th>
                <th className="w-40 px-5 py-4">actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={3} className="px-5 py-10 text-center text-sm text-white/60">
                    載入中...
                  </td>
                </tr>
              ) : configs.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-5 py-10 text-center text-sm text-white/60">
                    目前沒有任何設定
                  </td>
                </tr>
              ) : (
                configs.map((item) => (
                  <tr key={`${item.isNew ? "new-" : ""}${item.key}`} className="border-b border-white/10">
                    <td className="px-5 py-4 align-top">
                      <input
                        value={item.key}
                        disabled={!item.isNew}
                        onChange={(e) =>
                          setConfigs((prev) =>
                            prev.map((c) => (c === item ? { ...c, key: e.target.value } : c)),
                          )
                        }
                        className="h-10 w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 text-sm text-white outline-none focus:border-white/20 disabled:opacity-70"
                        placeholder="e.g. rewards_config"
                      />
                    </td>
                    <td className="px-5 py-4 align-top">
                      <textarea
                        value={item.valueText}
                        onChange={(e) =>
                          setConfigs((prev) =>
                            prev.map((c) => (c === item ? { ...c, valueText: e.target.value } : c)),
                          )
                        }
                        className="min-h-28 w-full resize-y rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-3 font-mono text-xs text-white outline-none focus:border-white/20"
                        spellCheck={false}
                      />
                    </td>
                    <td className="px-5 py-4 align-top">
                      <div className="flex flex-col gap-2">
                        <button
                          type="button"
                          disabled={savingKey === item.key || deletingKey === item.key}
                          onClick={() => handleSave(item)}
                          className="inline-flex h-10 items-center justify-center rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-600 px-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
                        >
                          {savingKey === item.key ? "儲存中..." : "儲存"}
                        </button>
                        <button
                          type="button"
                          disabled={savingKey === item.key || deletingKey === item.key || item.isNew}
                          onClick={() => handleDelete(item.key)}
                          className="inline-flex h-10 items-center justify-center rounded-2xl border border-rose-400/25 bg-rose-500/10 px-3 text-sm font-semibold text-rose-50 transition hover:bg-rose-500/15 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {deletingKey === item.key ? "刪除中..." : "刪除"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
