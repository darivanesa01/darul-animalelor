import { LANGS, useLang } from './LanguageContext';

const LanguageSwitcher = ({ tone = 'dark' }) => {
  const { lang, setLang, ui } = useLang();
  const base = tone === 'dark' ? 'bg-black/40 text-white/85' : 'bg-gray-100 text-gray-600';
  const active = tone === 'dark' ? 'bg-white text-gray-900' : 'bg-white text-gray-900 shadow-sm';
  return (
    <div role="group" aria-label={ui.chooseLang} className={`flex gap-1 rounded-full p-1 text-[11px] backdrop-blur ${base}`}>
      {LANGS.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => setLang(item)}
          aria-pressed={lang === item}
          className={`cursor-pointer rounded-full px-2.5 py-1 font-semibold uppercase transition ${lang === item ? active : 'opacity-80 hover:opacity-100'}`}
        >
          {item}
        </button>
      ))}
    </div>
  );
};

export default LanguageSwitcher;
