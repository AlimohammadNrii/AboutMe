import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { DICT } from './dict';

export type Locale = 'fa' | 'en';

type I18nValue = {
  locale: Locale;
  fa: boolean;
  dir: 'rtl' | 'ltr';
  setLocale: (locale: Locale) => void;
  toggle: () => void;
  t: (key: keyof typeof DICT, vars?: Record<string, string | number>) => string;
  /** Picks the right field from a bilingual record. */
  pick: <T>(faValue: T, enValue: T) => T;
};

const I18nContext = createContext<I18nValue | null>(null);

const STORAGE_KEY = 'nouri-locale';

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    if (typeof window === 'undefined') return 'fa';
    return window.localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'fa';
  });

  const fa = locale === 'fa';
  const dir = fa ? 'rtl' : 'ltr';

  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = dir;
    root.classList.toggle('is-fa', fa);
    window.localStorage.setItem(STORAGE_KEY, locale);
  }, [locale, dir, fa]);

  const setLocale = useCallback((next: Locale) => setLocaleState(next), []);
  const toggle = useCallback(() => setLocaleState((prev) => (prev === 'fa' ? 'en' : 'fa')), []);

  const t = useCallback(
    (key: keyof typeof DICT, vars?: Record<string, string | number>) => {
      const entry = DICT[key];
      let value = entry ? (fa ? entry[1] : entry[0]) : String(key);
      if (vars) {
        for (const [k, v] of Object.entries(vars)) value = value.replace(`{${k}}`, String(v));
      }
      return value;
    },
    [fa],
  );

  const pick = useCallback(<T,>(faValue: T, enValue: T) => (fa ? faValue : enValue), [fa]);

  const value = useMemo<I18nValue>(
    () => ({ locale, fa, dir, setLocale, toggle, t, pick }),
    [locale, fa, dir, setLocale, toggle, t, pick],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside LocaleProvider');
  return ctx;
}
