import { useState } from 'react';
import { Link } from 'react-router-dom';

import { useLang } from '../i18n/LanguageContext';
import { BOOK_TRANSLATIONS } from '../i18n/bookTranslations';

const facebookUrl = 'https://www.facebook.com/share/1jB2Df7jro/?mibextid=wwXIfr';
const controlStyle =
  'rounded-full border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-customBeige';

const cardVisibility = ['block', 'hidden md:block', 'hidden lg:block'];

const placeholderReviews = [
  { quote: 'Diana mi-a dat sfaturile și îndrumările de care aveam nevoie, dar mai ales încrederea că totul va fi bine, pentru mine Diana a apărut atunci când aveam cea mai mare nevoie. Nu pot spune că ne cunoaștem foarte bine (atât cât ne permite timpul și distanța), dar de câte ori am avut nevoie de un sfat și îndrumare a fost acolo, și întotdeauna m-a îndrumat bine, mereu am avut încredere în ea. Îți mulțumesc că ești întotdeauna dispusă să ajuți cu sfaturi și îndrumări, dar mai ales mulțumesc că îți pasă și de suflețelele care ne fac viața mai frumoasă!', author: 'Cristina L.' },
  { quote: 'Nu mulți înțeleg cât de greu este cu animăluțele.. ele nu pot spune unde le doare, nu pot explica ce simt, iar de aceea este NEPREȚUIT să întâlnești un OM ca DIANA, care știe să observe, să îndrume și să ofere informații atât de valoroase. Diana nu oferă doar sfaturi – oferă implicare, suflet, răbdare și dorința sinceră de a ajuta. Iar asta se simte enorm. ❤️🙏🙏😇 Suntem profund recunoscători pentru tot ce ai făcut pentru Lucky! 🐶✨', author: 'Diana N.' },
  { quote: 'Pisoiul meu Otto, bland, bun, iubitor si inimos( are o inima si pe spate), intr-o zi, aparent fara motiv, a dormit toata ziua. Am zis ca are chef de leneveala. Noaptea doarme pe mana mea si atunci am simtit ca e mai cald ca de obicei si ca are nasucul cald si uscat. A doua zi era la fel si atunci am intrebat-o pe Diana Maria Ungureanu ce ar folosi in acest caz. In dimineata cand l-am vazut langa castron mieunand ca vrea mancare, am stiut ca i-a trecut si ca e ok.', author: 'Liliana G.' },
  { quote: 'Va multumesc si va sunt profund recunoscatoare pentru sprijinul, sustinerea si profesionalismul de care ati dat dovada atunci cand v-am rugat sa ma ajutati cu problemele digestive ale catelusei mele iubite, Bella. Am invatat de la Dvs, totodata, si cum sa verific in ce stare este catelusa, si sunt mult mai atenta la semne. Intre mine si Bella exista o relatie deosebita, eu ii inteleg privirile si ea, ma intreaba din priviri, cand ne plimbam( eu o plimb fara lesa de ani de zile) in ce directie o luam cand ajungem la o intersectie.', author: 'Paulina I.' },
  { quote: 'Am apelat la Diana și ceea ce mi-a rămas în suflet din acea experiență a fost, înainte de toate, felul ei de a fi. Cu multă blândețe și răbdare, a încercat să înțeleagă ce se întâmplă cu cățelușa, ne-a ascultat, ne-a pus întrebări și ne-a îndrumat pas cu pas. Diana nu ne-a oferit doar sfaturi, ci și acea stare de calm și încredere de care aveam nevoie în acel moment. Iar un gest care pentru mine a contat enorm a fost faptul că a doua zi ne-a scris să ne întrebe cum se mai simte cățelușa. Nu a fost doar o conversație încheiată odată cu sfaturile oferite, ci am simțit că îi pasă cu adevărat.', author: 'Sorina' },
  { quote: 'buna ziua! apelez iar pt un sfat, de ceva vreme s-a aciuat o pisica pe acoperisul terasei si se pare ca nu prea mai coboara. Ii dau apa si mancare acolo sus. De curand am reusit s-o prind, am sterilizat-o, am tinut-o in baie pana s-a recuperat. […] Buna! vestile sunt foarte bune, pisicuta cu tusea e mult mai bine, in ultimul timp cred ca am auzit-o de vreo 2 ori ca tuseste foarte slab. Iti multumesc mult!', author: 'Lali' },
  { quote: 'Diana dragă,iti sunt foarte recunoscatoare pentru susținerea din partea ta pentru ca pisicuța mea Mimy-Luna să se simtă din nou bine🐈🥰. Mimy-Luna devenise apatică,nu avea poftă de mâncare iar pe piele îi apăruseră răni și chiar îi cadea blănița acolo.Datorită uleiurilor și îndrumarea din partea ta,Mimy-Luna astăzi este "plină de viața",jucăușă iar blănița îi stralucește 🐱❤️ Cu recunoștința infinită,Mimi-Luna 🥰🐈 și Mihaela!', author: 'Mihaela' },
  { quote: 'Ai fost prezentă de fiecare dată când am avut nevoie de tine și te-am solicitat. Fără să ceri nimic, fără să mă faci vreodată să simt că deranjez sau că este prea mult. Te-ai implicat cu tot ceea ce știai și ai încercat de fiecare dată să-mi oferi informația, susținerea și sprijinul de care aveam nevoie. Dar pentru mine ceea ce ai făcut a mers mult mai departe de Mițișor. Îți mulțumesc pentru fiecare moment în care ai răspuns, pentru răbdare, pentru timpul tău și pentru implicarea ta sinceră. Și îți mulțumesc că faci ceea ce faci cu atât de multă pasiune și cu suflet. Nu m-ai ajutat doar să înțeleg ce încearcă el să transmită sau cum să gestionez anumite situații cu el. Ai încercat să mă ajuți să mă înțeleg și pe mine. Pentru mine ai fost acolo atunci când am avut nevoie. Iar lucrul acesta nu se uită. 🤍', author: 'Cristina C.' },
];

const bookPhotos = [
  { src: '/img/coperta.jpg', alt: 'Coperta cărții Darul animalelor' },
  { src: '/img/spate.jpg', alt: 'Coperta cărții Darul animalelor' },
  { src: '/img/cuprins.jpg', alt: 'Coperta cărții Darul animalelor' },
  { src: '/img/prefata.jpg', alt: 'Coperta cărții Darul animalelor' },
  { src: '/img/fragment.jpg', alt: 'Coperta cărții Darul animalelor' },
];

const bookDescription = (
  <>
    <p><em>O punte de grijă, echilibru și conștiință.</em></p>

    <p>
      Povestea acestei cărți începe cu Leida. Iubirea ei și suferința pe care am
      traversat-o împreună m-au condus spre aromaterapia veterinară și m-au învățat
      să ascult și să înțeleg mai bine animalele, dar și pe mine însămi.
    </p>

    <p>
      <em>Darul animalelor</em> îmbină povestea noastră cu un ghid practic despre
      74 de uleiuri esențiale, utilizarea lor în siguranță și susținerea holistică
      a oamenilor și animalelor. Prin această carte, aleg să împărtășesc darul
      primit de la Leida.
    </p>
  </>
);

export default function BookPage({
  title = 'Darul Animalelor',
  description = bookDescription,
  reviews = placeholderReviews,
}) {
  const { lang } = useLang();
  const copy = BOOK_TRANSLATIONS[lang] ?? {};
const hero = {
  intro: 'Un ghid despre aromaterapie veterinară și legătura cu animalele care ne însoțesc.',
  order: 'Comandă cartea',
  contents: 'Vezi cuprinsul',
  orderNote: 'Comenzi prin mesaj pe Facebook.',
  story: 'Totul a început cu Leida',
  ...copy.hero,
};
const bookTitle = copy.title ?? title;
const reviewQuotes = reviews === placeholderReviews ? copy.quotes : undefined;

const pageDescription = copy.story && description === bookDescription ? (
  <>
    <p><em>{copy.tagline}</em></p>
    <p>{copy.story}</p>
    <p><em>{bookTitle}</em> {copy.summary}</p>
  </>
) : description;
  const [index, setIndex] = useState(0);
  const firstReview = reviews.length ? index % reviews.length : 0;
  const visibleReviews = [
    ...reviews.slice(firstReview),
    ...reviews.slice(0, firstReview),
  ].slice(0, 3);

  function moveReview(step) {
    setIndex((current) => (current + step + reviews.length) % reviews.length);
  }

  return (
    <main className="min-h-screen bg-white font-sans text-gray-900">
<header className="relative overflow-hidden bg-[#161D27] text-white">
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 opacity-10 bg-[radial-gradient(#5C8D38_1px,transparent_1px)] [background-size:16px_16px]"
  />

  <div className="relative mx-auto grid max-w-[1440px] items-center gap-10 px-6 py-12 sm:px-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16 lg:px-12 lg:py-20">
    <div className="min-w-0">
      <Link to="/" className="mb-5 inline-block text-sm font-medium text-gray-400 transition hover:text-white">
        {copy.back ?? '← Înapoi la Acasă'}
      </Link>

      <p className="text-lg font-semibold text-customBeige sm:text-2xl">
        Diana Ungureanu
      </p>
      <h1 className="mt-4 max-w-[11ch] text-[clamp(2.85rem,8vw,8rem)] leading-[0.95] font-extrabold tracking-[-0.06em] [overflow-wrap:anywhere]">
        {bookTitle}
      </h1>
      <p className="mt-7 max-w-[35rem] text-xl leading-relaxed text-gray-300 sm:text-2xl lg:text-3xl">
        {hero.intro}
      </p>

      <div className="mt-9 flex flex-wrap gap-3">
        <a
          href="#book-contact"
          className="inline-flex min-h-12 items-center gap-3 rounded-xl bg-customBeige px-5 py-3 font-semibold text-[#161D27] transition hover:bg-white sm:px-6 sm:py-4 sm:text-lg"
        >
          {hero.order}<span aria-hidden="true">↗</span>
        </a>
        <a
          href="#book-contents"
          className="inline-flex min-h-12 items-center gap-3 rounded-xl border border-gray-500 px-5 py-3 font-semibold text-white transition hover:bg-white/10 sm:px-6 sm:py-4 sm:text-lg"
        >
          {hero.contents}<span aria-hidden="true">↓</span>
        </a>
      </div>

      <p className="mt-4 text-sm text-gray-300 sm:text-base">{hero.orderNote}</p>
    </div>

    <img
      src="/img/carte.png"
      alt={copy.photoAlt ?? 'Diana Ungureanu cu cartea ei'}
      width="900"
      height="1125"
      className="aspect-[4/5] w-full max-w-[570px] justify-self-center rounded-[2rem] border border-white/15 object-cover lg:justify-self-end"
    />
  </div>
</header>

<section aria-labelledby="book-title" className="bg-customBeige">
  <div className="mx-auto grid max-w-[1440px] items-start gap-8 px-6 py-12 sm:px-10 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] lg:gap-14 lg:px-12 lg:py-16">
    <div className="flex justify-center rounded-[2rem] bg-black/[0.04] p-6 sm:p-8">
      <img
        src="/img/coperta.jpg"
        alt={copy.galleryAlt ?? 'Coperta cărții Darul animalelor'}
        width="902"
        height="1280"
        className="h-auto w-full max-w-[270px] rounded-md shadow-lg"
      />
    </div>

    <div>
      <h2 id="book-title" className="text-3xl font-bold tracking-tight md:text-4xl">
        {hero.story}
      </h2>
      <div className="mt-6 space-y-4 whitespace-pre-line text-lg leading-relaxed text-gray-700 lg:text-xl">
        {pageDescription}
      </div>
    </div>
  </div>
</section>

      {visibleReviews.length > 0 && (
        <section aria-labelledby="book-reviews" className="mx-auto max-w-6xl px-6 py-12 md:py-16">
          <h2 id="book-reviews" className="mb-6 text-3xl font-bold tracking-tight">
            {copy.reviews ?? 'Ce spun cititorii'}
          </h2>
          <div aria-live="polite" className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {visibleReviews.map((review, offset) => (
              <figure
                key={(firstReview + offset) % reviews.length}
                className={`rounded-3xl border border-gray-100 bg-white p-6 shadow-sm ${cardVisibility[offset]}`}
              >
                <blockquote className="text-lg leading-relaxed text-gray-700">
                  „{reviewQuotes?.[review.author] ?? review.quote}”
                </blockquote>
                <figcaption className="mt-4 font-semibold">{review.author}</figcaption>
              </figure>
            ))}
          </div>
          {reviews.length > 1 && (
            <div className="mt-4 flex items-center justify-between gap-2">
              <button type="button" onClick={() => moveReview(-1)} className={controlStyle}>
                {copy.previous ?? 'Anterior'}
              </button>
              <span className="text-sm text-gray-600">{firstReview + 1} / {reviews.length}</span>
              <button type="button" onClick={() => moveReview(1)} className={controlStyle}>
                	{copy.next ?? 'Următor'}
              </button>
            </div>
          )}
        </section>
      )}

{bookPhotos.length > 0 && (
  <section aria-labelledby="book-gallery" className="mx-auto max-w-6xl px-6 pb-12 pt-4 md:pb-16">
    <h2 id="book-gallery" className="mb-6 text-3xl font-bold tracking-tight">
      {copy.gallery ?? 'Galerie foto'}
    </h2>

    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {bookPhotos.map(({ src, alt }) => (
  <li
    key={src}
    id={src === '/img/cuprins.jpg' ? 'book-contents' : undefined}
    className="scroll-mt-6 overflow-hidden rounded-3xl bg-customBeige shadow-sm"
  >
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className="aspect-[4/3] w-full object-cover"
    />
  </li>
))}
    </ul>
  </section>
)}

      <section aria-labelledby="book-contact" className="bg-[#161D27] text-white">
  <div className="mx-auto flex max-w-6xl flex-col items-start gap-5 px-6 py-9 md:flex-row md:items-center md:justify-between md:py-11">
    <div>
      <h2 id="book-contact" className="text-2xl font-bold tracking-tight md:text-3xl">
        {copy.contact ?? 'Contactează-ne'}
      </h2>
      <p className="mt-2 text-base text-gray-300">
        {copy.contactText ?? 'Ai întrebări despre carte? Scrie-i Dianei.'}
      </p>
    </div>

    <a
      href={facebookUrl}
      className="rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold transition hover:border-white/60 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
    >
      {copy.facebook ?? 'Darul Animalelor pe Facebook'}
    </a>
  </div>
</section>
    </main>
  );
}