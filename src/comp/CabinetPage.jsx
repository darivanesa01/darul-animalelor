import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signOut, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

const STRIPE_RENEW_LINK = "https://buy.stripe.com/test_eVq14n4eSatmeNf1rC3ZK00";

const CabinetPage = () => {
  const navigate = useNavigate();

  const [currentUser, setCurrentUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        try {
          const userDocRef = doc(db, 'users', user.uid);
          const userSnap = await getDoc(userDocRef);

          if (userSnap.exists()) {
            setUserData(userSnap.data());
          }
        } catch (error) {
          console.error("Eroare la preluarea datelor:", error);
        }
      } else {
        navigate('/login');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error("Eroare la delogare:", error);
    }
  };

  const formatareDataExpirare = (timestamp) => {
    if (!timestamp) return "Dată nesetată";
    const data = timestamp.toDate();
    return data.toLocaleDateString('ro-RO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const scurtaturi = [
    { id: 1, to: '/biblioteca', title: 'Biblioteca de resurse', subtitle: 'Ghiduri, sfaturi și protocoale de îngrijire', img: '/img/dog-bath.webp' },
    { id: 2, to: '/ai-chat', title: 'Asistentul AI', subtitle: 'Orientare pas cu pas pentru animalul tău', img: '/img/diana-orange-cat.webp' },
    { id: 3, to: '/#faq', title: 'Întrebări frecvente', subtitle: 'Răspunsuri rapide la întrebările des întâlnite', img: '/img/cat-dog-hug.webp' },
  ];

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-[#F9F8F6]">Se încarcă datele...</div>;
  }

  return (
    <div className="font-sans text-gray-900 bg-[#F9F8F6] min-h-screen pb-20">

      <section className="w-full max-w-7xl mx-auto px-4 py-6">
        <div className="relative min-h-[400px] w-full overflow-hidden rounded-[40px] bg-gray-900 text-white shadow-2xl flex flex-col justify-between">

          <img
            src="/img/cat-dog-hug.webp"
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-40"
          />

          <header className="relative z-10 w-full p-6 md:p-10">
            <div className="mx-auto flex max-w-7xl items-center justify-between">

              <div className="flex-1 flex justify-start">
                <Link to="/" className="flex items-center"><img src="/img/logo.png" alt="Animals Gift – Darul Animalelor" className="h-12 w-auto rounded-2xl bg-white/95 px-3 py-1.5 object-contain shadow-md" /></Link>
              </div>

              <nav className="hidden md:flex gap-6 md:gap-8 justify-center">
                <Link to="/" className="text-sm font-medium hover:text-gray-300 transition">Acasă</Link>
              </nav>

              <div className="flex-1 flex justify-end items-center gap-4 z-10">
                <button onClick={handleLogout} className="text-sm font-medium hover:text-gray-300 transition cursor-pointer">
                  Logout
                </button>
              </div>

            </div>
          </header>

          <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center justify-center px-6 pb-20 text-center my-auto">
            <h1 className="text-3xl font-bold md:text-5xl leading-tight">
              Bun venit în cabinetul tău!
            </h1>
            <p className="mt-4 text-gray-300 text-sm md:text-base">
              {currentUser?.email}
            </p>
          </div>

        </div>
      </section>

      <main className="w-full max-w-7xl mx-auto px-4 mt-8 space-y-8">

        <section className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Abonamentul meu</h2>
          <div className="w-full border-t border-gray-100 my-4" />

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            <div>
              <p className="text-sm font-bold text-gray-800">Status Acces Premium:</p>

              {userData?.isPremium ? (
                userData?.premiumExpiresAt ? (
                  <p className="text-sm font-medium text-green-600 mt-1">
                    Activ până la: {formatareDataExpirare(userData.premiumExpiresAt)}
                  </p>
                ) : (
                  <p className="text-sm font-medium text-amber-500 mt-1">
                    Activ (Dată nesetată. Te rugăm să reînnoiești)
                  </p>
                )
              ) : (
                <p className="text-sm font-medium text-red-500 mt-1">
                  Inactiv (Nu ai abonament)
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-4">
              <a
                href={`${STRIPE_RENEW_LINK}?prefilled_email=${encodeURIComponent(currentUser?.email || '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#5C8D38] text-white text-sm font-bold px-8 py-3 rounded-full shadow-sm hover:opacity-90 transition cursor-pointer inline-block text-center"
              >
                Reînnoiește accesul (30 zile)
              </a>
            </div>
          </div>
        </section>

        <section className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Scurtături</h2>
          <div className="w-full border-t border-gray-100 my-4" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {scurtaturi.map((item) => (
              <Link key={item.id} to={item.to} className="flex items-center gap-4 p-2 rounded-2xl hover:bg-gray-50 transition">
                <img src={item.img} alt="" loading="lazy" className="w-14 h-14 rounded-xl object-cover shrink-0 shadow-sm" />
                <div>
                  <h3 className="text-sm font-bold text-gray-900 leading-snug">{item.title}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">{item.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

      </main>

    </div>
  );
};

export default CabinetPage;
