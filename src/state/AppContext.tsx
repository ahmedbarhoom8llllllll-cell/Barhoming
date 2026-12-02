import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { api } from '../lib/api';
import { formatMoney } from '../lib/format';
import * as mock from '../lib/mock';
import type { CurrencyCode, Locale, StoreSettings } from '../lib/types';
import { ar, en, type TranslationKey } from '../i18n/translations';

type Tone = 'success' | 'error' | 'info';
interface Toast {
  id: number;
  message: string;
  tone: Tone;
}

interface AppContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey) => string;
  settings: StoreSettings;
  updateSettings: (next: StoreSettings) => Promise<void>;
  session: string | null;
  signIn: (username: string, password: string) => boolean;
  setupCredentials: (username: string, password: string) => Promise<void>;
  signOut: () => void;
  money: (value: number, currency?: CurrencyCode) => string;
  notify: (message: string, tone?: Tone) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const initialLocale = (): Locale => {
  const stored = localStorage.getItem('barhoming.locale');
  if (stored === 'ar' || stored === 'en') return stored;
  return 'ar';
};

const initialSession = (): string | null => localStorage.getItem('barhoming.session');

export function AppProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [settings, setSettings] = useState<StoreSettings>(() => {
    try {
      const stored = localStorage.getItem('barhoming.settings');
      return stored ? { ...mock.settings, ...(JSON.parse(stored) as Partial<StoreSettings>) } : mock.settings;
    } catch {
      return mock.settings;
    }
  });
  const [session, setSession] = useState<string | null>(initialSession);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    void api.getSettings().then(setSettings);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('barhoming.locale', locale);
  }, [locale]);

  const setLocale = useCallback((next: Locale) => setLocaleState(next), []);

  const t = useCallback(
    (key: TranslationKey) => (locale === 'ar' ? ar[key] : en[key]),
    [locale],
  );

  const updateSettings = useCallback(async (next: StoreSettings) => {
    const saved = await api.saveSettings(next);
    setSettings({ ...saved });
  }, []);

  const signIn = useCallback((username: string, password: string) => {
    // Demo guard only — real auth is handled by the KV session cookie on /api.
    if (settings.username && username.trim() === settings.username && password === settings.password) {
      localStorage.setItem('barhoming.session', settings.username);
      setSession(settings.username);
      return true;
    }
    return false;
  }, [settings]);

  const setupCredentials = useCallback(async (username: string, password: string) => {
    const clean = username.trim();
    const next: StoreSettings = { ...settings, username: clean, password };
    await api.saveSettings(next);
    setSettings(next);
    localStorage.setItem('barhoming.session', clean);
    setSession(clean);
  }, [settings]);

  const signOut = useCallback(() => {
    localStorage.removeItem('barhoming.session');
    setSession(null);
  }, []);

  const money = useCallback(
    (value: number, currency?: CurrencyCode) => {
      const primary = currency ?? settings.currency;
      const first = formatMoney(value, primary, locale);
      if (!settings.showDualCurrency) return first;
      const secondary: CurrencyCode = primary === 'SYP' ? 'USD' : 'SYP';
      const converted = primary === 'SYP' ? value / settings.sypPerUsd : value * settings.sypPerUsd;
      return `${first} · ${formatMoney(converted, secondary, locale)}`;
    },
    [locale, settings],
  );

  const notify = useCallback((message: string, tone: Tone = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((current) => [...current, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      locale,
      setLocale,
      t,
      settings,
      updateSettings,
      session,
      signIn,
      setupCredentials,
      signOut,
      money,
      notify,
    }),
    [locale, setLocale, t, settings, updateSettings, session, signIn, setupCredentials, signOut, money, notify],
  );

  return (
    <AppContext.Provider value={value}>
      {children}
      <div className="toast-viewport" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast toast--${toast.tone}`}>
            {toast.message}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
}
