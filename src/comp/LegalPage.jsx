import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../i18n/LanguageContext';
import LanguageSwitcher from '../i18n/LanguageSwitcher';

const Para = ({ text }) => {
  const m = text.match(/^([^:]{2,40}):\s+(.*)$/s);
  return (
    <p className="leading-relaxed text-gray-700">
      {m ? (<><strong className="font-semibold text-gray-900">{m[1]}:</strong> {m[2]}</>) : text}
    </p>
  );
};

const LegalPage = ({ kind }) => {
  const { ui, content } = useLang();
  const doc = content[kind];

  useEffect(() => { window.scrollTo({ top: 0 }); }, [kind]);

  return (
    <div className="min-h-screen bg-[#F9F8F6] font-sans text-gray-900">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-6 pt-8">
        <Link to="/" className="text-sm font-medium text-gray-500 transition hover:text-customGreen">{ui.legalBack}</Link>
        <LanguageSwitcher tone="light" />
      </div>
      <main className="mx-auto max-w-3xl px-6 py-10 pb-24">
        <article className="space-y-5 rounded-3xl border border-gray-100 bg-white p-8 shadow-sm md:p-12">
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{doc.title}</h1>
          {doc.paras.map((p, i) => <Para key={i} text={p} />)}
        </article>
        <nav className="mt-6 flex flex-wrap justify-center gap-6 text-sm text-gray-500">
          <Link to="/termeni" className="hover:text-customGreen">{ui.footer.terms}</Link>
          <Link to="/confidentialitate" className="hover:text-customGreen">{ui.footer.privacy}</Link>
        </nav>
      </main>
    </div>
  );
};

export default LegalPage;
