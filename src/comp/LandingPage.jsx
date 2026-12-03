import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, getDocs, query, limit, orderBy } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { useLang } from '../i18n/LanguageContext';
import LanguageSwitcher from '../i18n/LanguageSwitcher';
import { CONTACT } from '../i18n/ui';

const STRIPE_LINK = 'https://buy.stripe.com/test_eVq14n4eSatmeNf1rC3ZK00';
const FALLBACK_ARTICLE_IMG = '/img/cat-dog-hug.webp';

const Check = ({ className = 'h-5 w-5' }) => (
  <svg className={`${className} shrink-0 text-customGreen`} fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
    <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
  </svg>
);

const SectionTitle = ({ children, className = '' }) => (
  <h2 className={`text-3xl font-bold tracking-tight text-gray-900 md:text-4xl ${className}`}>{children}</h2>
);

const FAQItem = ({ q, intro, items }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border-b border-gray-200 last:border-b-0">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left text-base font-bold text-gray-900 md:text-lg"
      >
        <span>{q}</span>
        <svg
          className={`h-6 w-6 shrink-0 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {isOpen && (
        <div className="space-y-3 pb-6 text-sm leading-relaxed text-gray-600 md:text-base">
          <p className="font-medium text-gray-800">{intro}</p>
          <ol className="space-y-3">
            {items.map((item, i) => (
              <li key={i} className="flex gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-customGreen/10 text-xs font-bold text-customGreen">{i + 1}</span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
};

const initials = (name) => name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');

const TestimonialCard = ({ name, paras, more, less }) => {
  const [open, setOpen] = useState(false);
  const shown = open ? paras : paras.slice(0, 3);
  const collapsible = paras.length > 3;
  return (
    <figure className="flex h-full flex-col rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
      <div className="mb-4 flex text-yellow-400" aria-hidden="true">
        {[...Array(5)].map((_, i) => (
          <svg key={i} className="h-5 w-5 fill-current" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
      <blockquote className="flex-1 space-y-3 text-sm leading-relaxed text-gray-600">
        {shown.map((p, i) => <p key={i}>{p}</p>)}
        {collapsible && (
          <button type="button" onClick={() => setOpen(!open)} className="cursor-pointer text-sm font-semibold text-customGreen hover:underline">
            {open ? less : more}
          </button>
        )}
      </blockquote>
      <figcaption className="mt-6 flex items-center gap-4 border-t border-gray-100 pt-5">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-customGreen/15 text-sm font-bold text-customGreen" aria-hidden="true">{initials(name)}</span>
        <span className="font-bold text-gray-900">{name}</span>
      </figcaption>
    </figure>
  );
};

const ArticleCard = ({ title, imgUrl, overlayText, onPrev, onNext, prevLabel, nextLabel }) => (
  <div className="group relative overflow-hidden rounded-2xl bg-white shadow-md">
    <img
      src={imgUrl}
      alt={title}
      loading="lazy"
      className="h-96 w-full object-cover transition-transform duration-500 group-hover:scale-105"
    />
    <div className="absolute inset-x-0 bottom-0 bg-[#161D27] p-6 text-white">
      <p className="min-h-[3rem] text-left font-bold leading-snug line-clamp-2">{title}</p>
      <div className="mt-4 flex items-center justify-between gap-2">
        <p className="text-sm text-gray-300">{overlayText}</p>
        <div className="flex gap-2">
          <button type="button" aria-label={prevLabel} onClick={onPrev} className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-customGreen transition hover:bg-green-700">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          </button>
          <button type="button" aria-label={nextLabel} onClick={onNext} className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-customGreen transition hover:bg-green-700">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
          </button>
        </div>
      </div>
    </div>
  </div>
);

const LandingPage = () => {
  const { ui, content, testimonials } = useLang();
  const [activeSlide, setActiveSlide] = useState(0);
  const [storyOpen, setStoryOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [allArticles, setAllArticles] = useState([]);
  const [evenimente, setEvenimente] = useState([]);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  const maxSlide = Math.max(0, allArticles.length - 3);
  const handleNext = () => setActiveSlide((prev) => (prev < maxSlide ? prev + 1 : 0));
  const handlePrev = () => setActiveSlide((prev) => (prev > 0 ? prev - 1 : maxSlide));

  useEffect(() => {
    const incarcaContinut = async () => {
      try {
        const articoleSnapshot = await getDocs(query(collection(db, 'resurse'), limit(30)));
        setAllArticles(articoleSnapshot.docs
          .map((document) => ({ id: document.id, ...document.data(), overlayText: document.data().categorie }))
          .sort((a, b) => (b.dataAdaugarii?.seconds || 0) - (a.dataAdaugarii?.seconds || 0)));
        const evenimenteSnapshot = await getDocs(query(collection(db, 'evenimente'), orderBy('dataEveniment', 'asc'), limit(3)));
        setEvenimente(evenimenteSnapshot.docs.map((document) => ({ id: document.id, ...document.data() })));
      } catch (error) {
        console.error('Eroare la încărcarea conținutului public:', error);
      }
    };
    incarcaContinut();
  }, []);

  useEffect(() => {
    if (location.hash) {
      const element = document.getElementById(location.hash.replace('#', ''));
      if (element) setTimeout(() => element.scrollIntoView({ behavior: 'smooth' }), 100);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location]);

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
    } catch (error) {
      console.error('Eroare la delogare:', error);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchText.trim();
    navigate(q ? `/biblioteca?q=${encodeURIComponent(q)}` : '/biblioteca');
  };

  const closeMenu = () => setMenuOpen(false);
  const navLinks = [
    { to: '/', label: ui.nav.home },
    { to: '/#about', label: ui.nav.about },
    { to: '/biblioteca', label: ui.nav.library },
    { to: '/#events', label: ui.nav.events },
    { to: '/#articles', label: ui.nav.blog },
    { to: '/ai-chat', label: ui.nav.ai },
    { to: '/#contact', label: ui.nav.contact },
    { to: '/carte', label: ui.nav.carte },
  ];
  const navClass = 'text-sm font-medium text-white transition hover:text-gray-300';

  const authBlock = user ? (
    <>
      <Link to="/cabinet" className="rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-[#5C8D38] shadow-sm transition hover:bg-gray-100">{ui.cabinet}</Link>
      <button type="button" onClick={handleLogout} className="cursor-pointer text-sm font-medium text-gray-200 transition hover:text-red-300">{ui.logout}</button>
    </>
  ) : (
    <Link to="/login" className="text-sm font-medium text-white transition hover:text-gray-300">{ui.login}</Link>
  );

  const paragraphs = storyOpen ? content.story : content.story.slice(0, 4);

  return (
    <div className="font-sans text-gray-900">
      <section className="mx-auto w-full max-w-7xl px-4 py-6">
        <div className="relative overflow-hidden rounded-[28px] bg-[#2b1d12] text-white shadow-2xl md:rounded-[40px]">
          <header className="relative z-20 bg-[#2b1d12] px-4 py-3 md:absolute md:inset-x-0 md:top-0 md:bg-transparent md:bg-gradient-to-b md:from-black/75 md:via-black/65 md:to-transparent md:px-8 md:py-5">
            <div className="flex items-center gap-4">
              <Link to="/" aria-label="Darul Animalelor" className="shrink-0 rounded-2xl bg-white/95 px-3 py-1.5 shadow-md">
                <img src="/img/logo.png" alt={ui.logoAlt} className="h-11 w-auto object-contain md:h-12" />
              </Link>
              <nav className="hidden min-w-0 flex-1 justify-center gap-4 md:flex lg:gap-6">
                {navLinks.map((l) => <Link key={l.to} to={l.to} className={navClass}>{l.label}</Link>)}
              </nav>
              <div className="ml-auto flex shrink-0 items-center gap-3">
                <LanguageSwitcher />
                <div className="hidden items-center gap-3 md:flex">{authBlock}</div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(!menuOpen)}
                  aria-label={menuOpen ? ui.closeMenu : ui.menu}
                  aria-expanded={menuOpen}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/10 md:hidden"
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    {menuOpen
                      ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
                  </svg>
                </button>
              </div>
            </div>
            {menuOpen && (
              <div className="mt-4 flex flex-col gap-1 border-t border-white/15 pt-4 md:hidden">
                {navLinks.map((l) => (
                  <Link key={l.to} to={l.to} onClick={closeMenu} className="rounded-lg px-2 py-2.5 text-base font-medium text-white hover:bg-white/10">{l.label}</Link>
                ))}
                <div className="mt-2 flex items-center gap-4 px-2 py-2">{authBlock}</div>
              </div>
            )}
          </header>

          <div className="relative isolate md:flex md:min-h-[25rem] md:items-center lg:min-h-[30rem]">
  {/* The original banner has lettering on its left side. */}
  <div className="relative aspect-[16/10] overflow-hidden md:absolute md:inset-0 md:aspect-auto">
    <img
      src="/img/banner.png"
      alt={ui.heroAlt}
      width={1916}
      height={821}
      className="absolute right-0 top-1/2 h-auto w-[185%] max-w-none -translate-y-1/2 md:inset-0 md:h-full md:w-full md:translate-y-0 md:object-cover md:object-[right_top]"
      fetchPriority="high"
    />
    <div
      aria-hidden="true"
      className="absolute inset-0 hidden bg-[linear-gradient(to_right,#2b1d12_46%,transparent_60%)] md:block"
    />
  </div>

  <div className="relative px-4 pb-6 pt-5 md:w-1/2 md:px-10 md:pb-10 md:pt-28 lg:px-14">
    <h1 className="text-[clamp(1.75rem,7vw,2.25rem)] font-bold leading-tight tracking-tight md:text-4xl lg:text-5xl">
      {ui.heroTitle}
    </h1>
    <p className="mt-2 max-w-[36ch] text-base leading-relaxed md:text-lg lg:text-xl">
      {ui.heroSubtitle}
    </p>
    <Link
      to="/ai-chat"
      className="mt-5 inline-block rounded-full bg-customGreen px-7 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-[#4a6a3b] md:text-base"
    >
      {ui.consult}
    </Link>
  </div>
</div>
        </div>
      </section>

      <section className="w-full bg-customBeige px-4 py-12 md:px-10 md:py-20">
        <div className="mx-auto max-w-7xl space-y-10">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
            <div className="space-y-8 lg:col-span-2">
              <div id="about" className="scroll-mt-6 overflow-hidden rounded-3xl bg-white shadow-lg">
                <div className="grid grid-cols-1 md:grid-cols-5">
                  <div className="md:col-span-2">
                    <img
                      src="/img/diana-black-cat.webp"
                      alt={ui.storyAlt}
                      loading="lazy"
                      className="aspect-[4/5] w-full object-cover object-top md:sticky md:top-6"
                    />
                  </div>
                  <div className="p-6 md:col-span-3 md:p-10">
                    <h2 className="mb-2 text-3xl font-bold tracking-tight text-gray-900 md:text-4xl">{ui.story}</h2>
                    <p className="mb-5 text-lg font-semibold leading-snug text-customGreen">{content.storyTitle}</p>
                    <div className="relative">
                      <div className="space-y-4 text-sm leading-relaxed text-gray-700 md:text-base">
                        {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
                      </div>
                      {!storyOpen && <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent" />}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (storyOpen) document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
                        setStoryOpen(!storyOpen);
                      }}
                      aria-expanded={storyOpen}
                      className="mt-5 cursor-pointer rounded-full border border-customGreen px-6 py-2.5 text-sm font-semibold text-customGreen transition hover:bg-customGreen hover:text-white"
                    >
                      {storyOpen ? ui.readLess : ui.readMore}
                    </button>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl bg-white p-8 shadow-lg md:p-10">
                <h3 className="mb-6 text-2xl font-bold text-gray-900">{ui.includes}</h3>
                <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {content.learn.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-gray-700 md:text-base">
                      <Check className="mt-0.5 h-5 w-5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <aside className="space-y-6">
              <form onSubmit={handleSearch} role="search" className="flex items-center rounded-3xl border border-gray-100 bg-white p-4 shadow-lg">
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder={ui.search}
                  aria-label={ui.search}
                  className="w-full bg-transparent px-4 py-2 text-sm text-gray-700 outline-none"
                />
                <button type="submit" aria-label={ui.searchBtn} className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-customGreen text-white transition hover:opacity-90">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                </button>
              </form>

              <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-lg">
                <h3 className="mb-4 border-b border-gray-100 pb-2 text-xl font-bold text-gray-900">{ui.categories}</h3>
                <ul>
                  {content.topics.map((cat) => (
                    <li key={cat} className="border-b border-gray-50 last:border-0">
                      <Link to={`/biblioteca?q=${encodeURIComponent(cat)}`} className="flex items-center justify-between gap-2 py-2.5 text-sm text-gray-700 transition hover:text-customGreen">
                        <span>{cat}</span>
                        <svg className="h-4 w-4 shrink-0 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div id="events" className="scroll-mt-6 rounded-3xl border border-gray-100 bg-white p-6 shadow-lg">
                <h3 className="mb-4 border-b border-gray-100 pb-2 text-xl font-bold text-gray-900">{ui.upcomingEvents}</h3>
                <div className="space-y-4">
                  {evenimente.length === 0 ? (
                    <p className="text-sm text-gray-500">{ui.noEvents}</p>
                  ) : evenimente.map((eveniment) => (
                    <div key={eveniment.id} className="flex items-start gap-3 border-b border-gray-50 pb-3 last:border-0">
                      {eveniment.linkImagine
                        ? <img src={eveniment.linkImagine} alt={eveniment.titlu} className="h-14 w-14 shrink-0 rounded-xl object-cover" />
                        : <div className="h-14 w-14 shrink-0 rounded-xl bg-green-50" />}
                      <div>
                        <h4 className="mb-1 text-xs font-bold leading-snug text-gray-900">{eveniment.titlu}</h4>
                        <p className="text-[11px] text-gray-400">{eveniment.dataEveniment} · {eveniment.locatie}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          </div>
          <div className="w-full rounded-3xl bg-white p-6 shadow-lg md:p-12">
            <SectionTitle className="mb-8">{ui.trustTitle}</SectionTitle>
            <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {['cat-dog-hug', 'dog-bath', 'diana-orange-cat'].map((name, i) => (
                <div key={name} className="overflow-hidden rounded-2xl shadow-sm">
                  <img src={`/img/${name}.webp`} alt={ui.trustAlts[i]} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                </div>
              ))}
            </div>
            <div className="max-w-4xl space-y-4 text-sm leading-relaxed text-gray-600 md:text-base">
              {content.trust.map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </div>
          <div className="w-full scroll-mt-6 rounded-3xl bg-white p-6 shadow-lg md:p-12" id="faq">
            <SectionTitle className="mb-6">{ui.faqTitle}</SectionTitle>
            <div>
              {content.faq.map((item) => <FAQItem key={item.q} {...item} />)}
            </div>
          </div>
        </div>
      </section>
      <section className="w-full px-4 py-16 md:px-10 md:py-28">
        <div className="mx-auto max-w-7xl scroll-mt-6" id="subscription">
          <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-2 md:gap-20">
            <div className="overflow-hidden rounded-3xl shadow-lg">
              <img src="/img/dog-rest.webp" alt={ui.premiumAlt} loading="lazy" className="aspect-[4/5] w-full object-cover" />
            </div>
            <div>
              <h2 className="mb-8 text-3xl font-bold tracking-tight text-gray-900 md:text-5xl">{ui.premiumTitle}</h2>
              <ul className="mb-10 space-y-4">
                {content.premium.map((item) => (
                  <li key={item} className="flex items-center gap-3 text-base text-gray-700 md:text-lg">
                    <Check className="h-6 w-6" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <a href={STRIPE_LINK} target="_blank" rel="noopener noreferrer" className="inline-block cursor-pointer rounded-full bg-customGreen px-8 py-3 text-center text-base font-medium text-white transition hover:opacity-90">
                {ui.premiumCta}
              </a>
            </div>
          </div>
        </div>
      </section>
      <section className="w-full bg-customBeige px-4 py-16 md:px-10 md:py-28">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-12 text-3xl font-bold tracking-tight text-gray-900 md:mb-16 md:text-5xl">{ui.testiTitle}</h2>
          <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-3">
            {testimonials.map((t) => <TestimonialCard key={t.name} {...t} more={ui.testiMore} less={ui.testiLess} />)}
          </div>
        </div>
      </section>
      <section className="w-full px-4 py-16 md:px-10 md:py-28">
        <div className="mx-auto max-w-7xl scroll-mt-6" id="articles">
          <div className="mb-12 flex flex-wrap items-center justify-between gap-4 md:mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 md:text-5xl">{ui.articlesTitle}</h2>
            <Link to="/biblioteca" className="rounded-full bg-customGreen px-8 py-3 text-base font-medium text-white shadow-lg transition hover:opacity-90">{ui.seeAll}</Link>
          </div>

          {allArticles.length === 0 ? (
            <p className="rounded-3xl border border-dashed border-gray-200 py-16 text-center text-gray-500">{ui.noArticles}</p>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
                {allArticles.slice(activeSlide, activeSlide + 3).map((art) => (
                  <Link to={`/resursa/${art.id}`} key={art.id} className="block transition hover:-translate-y-1">
                    <ArticleCard
                      title={art.titlu || art.title}
                      imgUrl={art.linkCoperta || art.imgUrl || FALLBACK_ARTICLE_IMG}
                      overlayText={art.overlayText || ui.article}
                      prevLabel={ui.prev}
                      nextLabel={ui.next}
                      onPrev={(e) => { e.preventDefault(); handlePrev(); }}
                      onNext={(e) => { e.preventDefault(); handleNext(); }}
                    />
                  </Link>
                ))}
              </div>
              {allArticles.length > 3 && (
                <div className="mt-12 flex items-center justify-center gap-2">
                  {Array.from({ length: maxSlide + 1 }, (_, dotIndex) => (
                    <button
                      key={dotIndex}
                      type="button"
                      aria-label={`${dotIndex + 1}`}
                      onClick={() => setActiveSlide(dotIndex)}
                      className={`h-3 cursor-pointer rounded-full transition-all duration-300 ${activeSlide === dotIndex ? 'w-8 bg-customGreen' : 'w-3 bg-gray-300'}`}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <footer id="contact" className="w-full border-t border-gray-800 bg-[#161616] px-6 pb-10 pt-20 text-white md:px-10">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 pb-16 md:grid-cols-4">
          <div className="space-y-5">
            <img src="/img/logo.png" alt={ui.logoAlt} className="h-16 w-auto rounded-xl bg-white/95 px-2 py-1" />
            <p className="text-sm leading-relaxed text-gray-400">{content.tagline}</p>
            <ul className="space-y-3 text-sm text-gray-300">
              <li><a href={`mailto:${CONTACT.email}`} className="flex items-center gap-3 transition hover:text-white"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-800">✉</span><span className="break-all">{CONTACT.email}</span></a></li>
              <li><a href={`tel:${CONTACT.phoneHref}`} className="flex items-center gap-3 transition hover:text-white"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-800">☎</span><span>{CONTACT.phone}</span></a></li>
              <li className="flex items-center gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-800">⌖</span><span>{CONTACT.place}</span></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-6 text-lg font-bold text-white">{ui.footer.menu}</h4>
            <ul className="space-y-3 text-sm text-gray-400">
              <li><Link to="/#subscription" className="transition hover:text-white">+ {ui.footer.subscriptions}</Link></li>
              <li><Link to="/#articles" className="transition hover:text-white">+ {ui.footer.articles}</Link></li>
              <li><Link to="/#about" className="transition hover:text-white">+ {ui.footer.about}</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-6 text-lg font-bold text-white">{ui.footer.legal}</h4>
            <ul className="space-y-3 text-sm text-gray-400">
              <li><Link to="/termeni" className="transition hover:text-white">+ {ui.footer.terms}</Link></li>
              <li><Link to="/confidentialitate" className="transition hover:text-white">+ {ui.footer.privacy}</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-6 text-lg font-bold text-white">{ui.footer.help}</h4>
            <ul className="space-y-3 text-sm text-gray-400">
              <li><Link to="/#faq" className="transition hover:text-white">+ {ui.footer.faq}</Link></li>
              <li><a href={`mailto:${CONTACT.email}`} className="transition hover:text-white">+ {ui.footer.contact}</a></li>
            </ul>
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 border-t border-gray-800 pt-8 md:flex-row">
          <p className="text-sm text-gray-500">{ui.footer.rights}</p>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-400">{ui.footer.follow}:</span>
            <div className="flex gap-3">
              <a href={CONTACT.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-700 text-gray-300 transition hover:bg-white hover:text-black">
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" /></svg>
              </a>
              <a href={CONTACT.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-700 text-gray-300 transition hover:bg-white hover:text-black">
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8zM9.600 15.600V8.400l6.200 3.600-6.200 3.600z" /></svg>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
