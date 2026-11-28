import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';

import { useLang } from '../i18n/LanguageContext';
import { LIBRARY_TRANSLATIONS } from '../i18n/libraryTranslations';

const BibliotecaPage = () => {
  const [selectedFilter, setSelectedFilter] = useState('Toate');
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');

  const { lang, ui } = useLang();
  const copy = LIBRARY_TRANSLATIONS[lang] ?? LIBRARY_TRANSLATIONS.ro;

  const [resurse, setResurse] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchResurse = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'resurse'));
        setResurse(querySnapshot.docs.map((document) => ({ id: document.id, ...document.data() })));
      } catch (error) {
        console.error("Eroare la aducerea resurselor: ", error);
      } finally {
        setLoading(false);
      }
    };

    fetchResurse();
  }, []);

  const categorii = ['Toate', 'Sfaturi', 'Protocoale', 'Video'];

  const resurseFiltrate = resurse.filter(item => {
    const matchesFilter = selectedFilter === 'Toate' || item.categorie === selectedFilter;

    const matchesSearch = (item.titlu || '').toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  return (
    <div className="font-sans text-gray-900 bg-[#F9F8F6] min-h-screen pb-20">

      <div className="bg-[#161D27] text-white py-16 px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#5C8D38_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div className="relative z-10 max-w-3xl mx-auto space-y-4">
          <Link to="/" className="text-sm font-medium text-gray-400 hover:text-white transition">{ui.legalBack}</Link>
          <h1 className="text-4xl font-bold md:text-5xl tracking-tight">{copy.title}</h1>
          <p className="text-gray-300 text-base max-w-xl mx-auto">
            {copy.intro}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 mt-12">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between gap-6">

          <div className="flex flex-wrap gap-2">
            {categorii.map((cat) => (
              <button
                key={copy.categories[cat]}
                onClick={() => setSelectedFilter(cat)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition cursor-pointer ${
                  selectedFilter === cat
                    ? 'bg-customGreen text-white shadow-md'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                }`}
              >
                {copy.categories[cat]}
              </button>
            ))}
          </div>

          <div className="relative w-full md:max-w-xs flex items-center bg-gray-50 rounded-xl px-4 py-2.5 border border-gray-100 focus-within:border-customGreen transition">
            <svg className="h-5 w-5 text-gray-400 mr-2 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder={copy.search}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent text-sm text-gray-700 outline-none"
            />
          </div>

        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 mt-10">
        {loading ? (
          <div className="text-center py-20">
            <p className="text-gray-500 font-medium">{copy.loading}</p>
          </div>
        ) : resurseFiltrate.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
            <p className="text-gray-500 font-medium">{copy.empty}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
            {resurseFiltrate.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between group h-full"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-customGreen bg-green-50 px-3 py-1 rounded-full">
                      {copy.categories[item.categorie] ?? item.categorie}
                    </span>

                    {item.isPremium ? (
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 bg-amber-50 px-3 py-1 rounded-full">
                        <span>🔒</span> {copy.premium}
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-gray-400 bg-gray-100 px-3 py-1 rounded-full">
                        {copy.free}
                      </span>
                    )}
                  </div>

                  {item.linkCoperta?.trim() && (
                    <div className="w-full h-44 mb-4 rounded-2xl overflow-hidden bg-gray-100">
                      <img
                        src={item.linkCoperta}
                        alt={item.titlu}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                    </div>
                  )}

                  <h3 className="text-lg font-bold text-gray-900 group-hover:text-customGreen transition line-clamp-2 leading-snug text-center">
                    {item.titlu}
                  </h3>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-50">
                  <button
                    onClick={() => navigate(`/resursa/${item.id}`)}
                    className="text-sm font-bold text-center w-full py-2.5 bg-gray-50 hover:bg-customGreen hover:text-white rounded-xl transition cursor-pointer text-gray-700 block"
                  >
                    {item.isPremium ? copy.premiumDetails : copy.open}
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BibliotecaPage;