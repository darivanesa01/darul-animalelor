# Darul Animalelor

Platformă web pentru îngrijirea animalelor de companie: bibliotecă de resurse, cabinet utilizator, panou de administrare și asistent veterinar AI.

## Tehnologii

- React 19, Vite, Tailwind CSS 4
- Firebase Authentication și Cloud Firestore
- Google Gemini (implicit) sau OpenAI, prin API compatibil OpenAI, configurabil cu `AI_PROVIDER`

## Configurare

```bash
npm install
cp .env.example .env
```

Setează `AI_PROVIDER` (`gemini`, implicit, sau `openai`) și cheia corespunzătoare (`OPENAI_API_KEY` / `GEMINI_API_KEY`) în `.env`. Cheia este folosită doar pe server și nu este expusă în browser.

## Rulare

```bash
npm run dev          # dezvoltare, http://localhost:5173
npm run build        # build de producție
npm run preview      # rulează build-ul, http://localhost:4173
```

Adaugă `-- --host` pentru acces din rețeaua locală (ex. `npm run dev -- --host`).

## Publicare pe Vercel

```bash
npm i -g vercel
vercel           # creează un proiect NOU (ex. darul-animalelor)
```

În Vercel → Settings → Environment Variables adaugă `AI_PROVIDER=gemini`, `GEMINI_API_KEY` (sau `OPENAI_API_KEY`) și opțional `AI_MODEL`, apoi:

```bash
vercel --prod
```

În Firebase Console → Authentication → Settings → Authorized domains adaugă domeniul Vercel (ex. `darul-animalelor.vercel.app`).

## Limbi și conținut (RO / EN / IT)

- Textele finale ale site-ului sunt în `src/i18n/` (`content.js` = poveste, FAQ, beneficii, termeni; `testimonials.js`; `ui.js` = navigare, butoane, footer, chat).
- Limba aleasă (comutatorul RO/EN/IT) se păstrează între pagini și vizite.
- Termenii și Politica de confidențialitate: `/termeni` și `/confidentialitate`.
- Pozele și logo-ul sunt în `public/img/`.

## Asistentul AI

Promptul se află în `server/systemPrompt.js` și este construit din documentul „Materiale AI”: Indicatorul de Urgență (coduri de culoare), Scanarea de Siguranță, ghidurile „nu mănâncă”, „apatic” și „deparazitare”, quizul „Cum îmi aleg animalul de companie”. Asistentul răspunde în limba utilizatorului (RO/EN/IT). Pe pagina de chat există butoane rapide pentru fiecare ghid.

## Structură

```
api/chat.js        funcția serverless Vercel pentru /api/chat
server/            handler-ul /api/chat (proxy către furnizorul AI)
src/comp/          paginile aplicației
src/services/      comunicarea cu API-ul
src/firebase.js    inițializare Firebase
```

## Note

- Chatul necesită autentificare. Istoricul conversațiilor se salvează în colecția `chats`.
- Interogarea istoricului folosește un index compus în Firestore (`userId` ASC, `createdAt` DESC).
- Endpoint-ul `/api/chat` rulează în serverul Vite (dev și preview) și, în producție, ca funcție serverless Vercel (`api/chat.js`).
