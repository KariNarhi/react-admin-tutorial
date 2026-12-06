import i18next from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";
import type { I18nProvider } from "react-admin";
import raEnglish from "ra-language-english";
import raFinnish from "ra-language-finnish";
import en from "./locales/en/translation.json";
import fi from "./locales/fi/translation.json";

type Messages = { [key: string]: string | Messages };

// react-admin's language packs use Polyglot syntax ("%{name}", "one |||| many"); i18next wants
// "{{name}}" and separate "_one" / "_other" keys. (This is what ra-i18n-i18next's
// convertRaTranslationsToI18next does; it is inlined because that package would pull in a second,
// older copy of i18next and react-i18next.)
const fromPolyglot = (messages: Messages): Messages => {
  const out: Messages = {};
  for (const [key, value] of Object.entries(messages)) {
    if (typeof value !== "string") {
      out[key] = fromPolyglot(value);
      continue;
    }
    const [one, other] = value.split(" |||| ").map((m) => m.replace(/%\{(\w+)\}/g, "{{$1}}"));
    if (other === undefined) out[key] = one ?? "";
    else {
      out[`${key}_one`] = one ?? "";
      out[`${key}_other`] = other;
    }
  }
  return out;
};

export const locales = [
  { locale: "en", name: "English" },
  { locale: "fi", name: "Suomi" },
];

// Translations are bundled, so init is synchronous and the first render already has text. The app's
// own keys (src/locales, managed with i18next-cli) win over react-admin's built-in messages.
void i18next
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    initAsync: false,
    resources: {
      en: { translation: { ...fromPolyglot(raEnglish as Messages), ...en } },
      fi: { translation: { ...fromPolyglot(raFinnish as Messages), ...fi } },
    },
    supportedLngs: locales.map((l) => l.locale),
    fallbackLng: "en",
    nsSeparator: false, // react-admin passes free text such as "Mrs. Dennis: x" as keys
    interpolation: { escapeValue: false }, // React escapes
    react: { useSuspense: false },
    detection: { order: ["localStorage", "navigator"], caches: ["localStorage"] },
  });

const syncHtmlLang = (lng: string) => {
  document.documentElement.lang = lng;
};
syncHtmlLang(i18next.resolvedLanguage ?? "en");
i18next.on("languageChanged", syncHtmlLang);

/** The i18n provider react-admin uses for its own messages and the locale menu in the app bar. */
export const i18nProvider: I18nProvider = {
  translate: (key, options = {}) => {
    const { _: defaultValue, smart_count: count, ...values } = options as Record<string, unknown>;
    return i18next.t(key, { defaultValue, count, ...values }) as string;
  },
  changeLocale: async (locale) => {
    await i18next.changeLanguage(locale);
  },
  getLocale: () => i18next.resolvedLanguage ?? "en",
  getLocales: () => locales,
};

export default i18next;
