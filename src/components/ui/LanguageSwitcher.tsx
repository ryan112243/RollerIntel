import { useTranslation } from "react-i18next";

const options = [
  { value: "en", label: "English" },
  { value: "zh-TW", label: "繁體中文" },
  { value: "es", label: "Español" },
  { value: "pt", label: "Português" },
  { value: "fr", label: "Français" },
  { value: "de", label: "Deutsch" },
  { value: "ja", label: "日本語" },
  { value: "ko", label: "한국어" },
];

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();

  return (
    <label className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/80">
      <span className="hidden text-xs uppercase tracking-[0.2em] text-white/50 sm:inline">{t("language")}</span>
      <select
        aria-label={t("language")}
        value={i18n.language}
        onChange={(event) => i18n.changeLanguage(event.target.value)}
        className="bg-transparent text-sm font-medium outline-none"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-slate-950 text-white">
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
