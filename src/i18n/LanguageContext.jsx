import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { UI } from './ui';
import { CONTENT } from './content';
import { TESTIMONIALS } from './testimonials';

export const LANGS = ['ro', 'en', 'it'];
const STORAGE_KEY = 'da_lang';

const readInitial = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (LANGS.includes(saved)) return saved;
  } catch { /* storage indisponibil */ }
  const browser = (navigator.language || 'ro').slice(0, 2).toLowerCase();
  return LANGS.includes(browser) ? browser : 'ro';
};

const LanguageContext = createContext(null);

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(readInitial);

  useEffect(() => {
    document.documentElement.lang = lang;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch { /* ignorat */ }
  }, [lang]);

  const value = useMemo(
    () => ({ lang, setLang, ui: UI[lang], content: CONTENT[lang], testimonials: TESTIMONIALS[lang] }),
    [lang],
  );
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useLang = () => useContext(LanguageContext);
