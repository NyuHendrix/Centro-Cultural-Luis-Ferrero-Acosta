import { createContext, useCallback, useEffect, useMemo } from 'react';
import { useLocalStorage } from '@/Hooks/useLocalStorage';
import { LANGUAGE_KEY } from '@/Utils/constants';
import { getTranslation } from '@/i18n/translations';

export type Language = 'es' | 'en' | 'zh';

export interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string) => string | string[];
}

export const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: import('react').ReactNode }) {
  const [language, setLanguage] = useLocalStorage<Language>(LANGUAGE_KEY, 'es');

  useEffect(() => {
    document.documentElement.lang = language === 'zh' ? 'zh-Hant' : language === 'en' ? 'en' : 'es';
  }, [language]);

  const updateLanguage = useCallback((nextValue: Language) => {
    setLanguage(nextValue);
  }, [setLanguage]);

  const value: LanguageContextValue = useMemo(
    () => ({ language, setLanguage: updateLanguage, t: (key) => getTranslation(language, key) }),
    [language, updateLanguage],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
