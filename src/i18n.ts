import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import de from "@/locales/de/common.json";
import en from "@/locales/en/common.json";
import es from "@/locales/es/common.json";
import fr from "@/locales/fr/common.json";
import ja from "@/locales/ja/common.json";
import ko from "@/locales/ko/common.json";
import pt from "@/locales/pt/common.json";
import zhTW from "@/locales/zh-TW/common.json";

const resources = {
  "zh-TW": { translation: zhTW },
  en: { translation: en },
  es: { translation: es },
  pt: { translation: pt },
  fr: { translation: fr },
  de: { translation: de },
  ja: { translation: ja },
  ko: { translation: ko },
};

const LANGUAGE_STORAGE_KEY = "rollerintel-language";
const LANGUAGE_VERSION_KEY = "rollerintel-language-version";
const LANGUAGE_VERSION = "3";

const savedLanguage =
  window.localStorage.getItem(LANGUAGE_VERSION_KEY) === LANGUAGE_VERSION
    ? window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
    : null;
const initialLanguage = savedLanguage && savedLanguage in resources ? savedLanguage : "en";

i18n.use(initReactI18next).init({
  resources,
  lng: initialLanguage,
  fallbackLng: "en",
  debug: false,
  interpolation: {
    escapeValue: false,
  },
});

i18n.on("languageChanged", (language) => {
  window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  window.localStorage.setItem(LANGUAGE_VERSION_KEY, LANGUAGE_VERSION);
});

export default i18n;
