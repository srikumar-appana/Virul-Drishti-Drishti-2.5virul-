import { useState, useCallback, useEffect } from 'react';
import { Language } from '../types/lidar';
import en from '../locales/en.json';
import hi from '../locales/hi.json';
import te from '../locales/te.json';

const translations: Record<Language, any> = {
  en,
  hi,
  te,
};

export function useTranslation() {
  const [currentLang, setCurrentLangState] = useState<Language>(() => {
    const saved = localStorage.getItem('virul_drishti_lang') as Language;
    return saved && ['en', 'hi', 'te'].includes(saved) ? saved : 'en';
  });

  const setLanguage = useCallback((lang: Language) => {
    setCurrentLangState(lang);
    localStorage.setItem('virul_drishti_lang', lang);
  }, []);

  const t = useCallback((path: string): string => {
    const keys = path.split('.');
    let current = translations[currentLang];
    
    for (const key of keys) {
      if (current && typeof current === 'object' && key in current) {
        current = current[key];
      } else {
        // Fallback to English
        let fallback = translations.en;
        for (const fKey of keys) {
          if (fallback && typeof fallback === 'object' && fKey in fallback) {
            fallback = fallback[fKey];
          } else {
            return path;
          }
        }
        return typeof fallback === 'string' ? fallback : path;
      }
    }
    
    return typeof current === 'string' ? current : path;
  }, [currentLang]);

  return {
    language: currentLang,
    setLanguage,
    t,
  };
}
