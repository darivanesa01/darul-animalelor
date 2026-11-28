import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { db, auth } from '../firebase';

const STRIPE_PAYMENT_LINK = "https://buy.stripe.com/test_eVq14n4eSatmeNf1rC3ZK00";

const hasActivePremium = (userData) => {
  if (userData.isPremium !== true && userData.isPremium !== 'true') return false;
  if (!userData.premiumExpiresAt) return true;
  return userData.premiumExpiresAt.toDate() > new Date();
};

const ResursaPage = () => {
  const { id } = useParams();
  const [resursa, setResursa] = useState(null);
  const [loading, setLoading] = useState(true);

  const [currentUser, setCurrentUser] = useState(null);
  const [isPremiumUser, setIsPremiumUser] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (!user) {
        setIsPremiumUser(false);
        return;
      }
      try {
        const userSnap = await getDoc(doc(db, 'users', user.uid));
        setIsPremiumUser(userSnap.exists() && hasActivePremium(userSnap.data()));
      } catch (error) {
        console.error('Eroare la verificare premium:', error);
        setIsPremiumUser(false);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const fetchResursa = async () => {
      try {
        const docRef = doc(db, 'resurse', id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setResursa({ id: docSnap.id, ...docSnap.data() });
        }
      } catch (error) {
        console.error("Eroare la preluare resursă:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchResursa();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F9F8F6] flex items-center justify-center font-bold text-gray-600">
        Se încarcă resursa...
      </div>
    );
  }

  if (!resursa) {
    return (
      <div className="min-h-screen bg-[#F9F8F6] flex flex-col items-center justify-center gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Resursa nu a fost găsită!</h1>
        <Link to="/biblioteca" className="text-customGreen font-medium hover:underline">
          ← Înapoi la Bibliotecă
        </Link>
      </div>
    );
  }

  if (resursa.isPremium && !isPremiumUser) {
    return (
      <div className="min-h-screen bg-[#F9F8F6] flex flex-col items-center justify-center p-6">
        <div className="bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-amber-200 max-w-lg w-full text-center space-y-6">
          <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto text-2xl">
            🔒
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-gray-900">Resursă Exclusivă Premium</h1>
            <p className="text-gray-600 text-sm leading-relaxed">
              Această resursă este disponibilă doar membrilor cu abonament activ. Fă upgrade pentru a debloca conținutul complet.
            </p>
          </div>

          <div className="pt-4 flex flex-col gap-3">
            {currentUser ? (
              <a
                href={`${STRIPE_PAYMENT_LINK}?prefilled_email=${encodeURIComponent(currentUser.email)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 bg-amber-600 text-white font-bold rounded-full text-sm hover:bg-amber-700 transition shadow-md"
              >
                Alege Abonamentul
              </a>
            ) : (
              <Link
                to="/login"
                className="w-full py-3.5 bg-amber-600 text-white font-bold rounded-full text-sm hover:bg-amber-700 transition shadow-md block"
              >
                Loghează-te pentru a cumpăra
              </Link>
            )}

            <Link
              to="/biblioteca"
              className="text-sm font-medium text-gray-500 hover:text-gray-800 transition py-2"
            >
              ← Înapoi la Bibliotecă
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9F8F6] font-sans text-gray-900 pb-20">

      <div className="bg-[#161D27] text-white py-12 px-6">
        <div className="max-w-4xl mx-auto space-y-4">
          <Link to="/biblioteca" className="text-sm font-medium text-gray-400 hover:text-white transition">
            ← Înapoi la Bibliotecă
          </Link>

          <div className="flex items-center gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-customGreen bg-green-950 px-3 py-1 rounded-full border border-customGreen/30">
              {resursa.categorie}
            </span>
            {resursa.isPremium && (
              <span className="text-xs font-semibold text-amber-400 bg-amber-950 px-3 py-1 rounded-full border border-amber-500/30">
                🔒 Resursă Premium
              </span>
            )}
          </div>

          <h1 className="text-3xl md:text-4xl font-bold leading-tight">{resursa.titlu}</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 mt-10 space-y-8">

        {resursa.linkCoperta && (
          <div className="w-full max-h-[400px] overflow-hidden rounded-3xl shadow-sm">
            <img src={resursa.linkCoperta} alt={resursa.titlu} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="bg-white p-8 md:p-10 rounded-3xl shadow-sm border border-gray-100 space-y-6">
          <h2 className="text-2xl font-bold text-gray-900">Descriere / Conținut</h2>
          <p className="text-gray-700 leading-relaxed whitespace-pre-line text-base">{resursa.descriere}</p>

          {resursa.linkResursa && (
            <div className="pt-6 border-t border-gray-100">
              <a
                href={resursa.linkResursa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#5C8D38] text-white font-bold rounded-full hover:opacity-90 transition shadow-md cursor-pointer"
              >
                <span>Accesează Materialul (PDF / Video)</span> →
              </a>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};

export default ResursaPage;