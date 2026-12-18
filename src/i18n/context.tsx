import { useContext, type ReactNode } from "react";
import { useLocaleStore, type Locale } from "../stores/localeStore";
import { enMessages, type Messages } from "./en";
import { LocaleOverrideContext } from "./overrideContext";
import { zhMessages } from "./zh";

const MESSAGES: Record<Locale, Messages> = {
  en: enMessages,
  "zh-CN": zhMessages,
};

export function LocaleOverrideProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  return (
    <LocaleOverrideContext.Provider value={locale}>
      {children}
    </LocaleOverrideContext.Provider>
  );
}

export function useLocale(): Locale {
  const override = useContext(LocaleOverrideContext);
  const storeLocale = useLocaleStore(state => state.locale);
  return override ?? storeLocale;
}

export function useI18n() {
  const override = useContext(LocaleOverrideContext);
  const locale = useLocale();
  const switchCount = useLocaleStore(state => state.switchCount);
  const setLocale = useLocaleStore(state => state.setLocale);
  const toggleLocale = useLocaleStore(state => state.toggleLocale);
  return {
    locale,
    switchCount: override ? 0 : switchCount,
    t: MESSAGES[locale],
    setLocale,
    toggleLocale,
  };
}
