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

const savedLanguage = window.localStorage.getItem("rollerintel-language");
const initialLanguage = savedLanguage && savedLanguage in resources ? savedLanguage : "zh-TW";

i18n.use(initReactI18next).init({
  resources,
  lng: initialLanguage,
  fallbackLng: "zh-TW",
  debug: false,
  interpolation: {
    escapeValue: false,
  },
});

i18n.on("languageChanged", (language) => {
  window.localStorage.setItem("rollerintel-language", language);
});

export default i18n;
