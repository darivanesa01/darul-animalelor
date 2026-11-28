import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { db, auth } from '../firebase';

const PaymentSuccess = () => {
  const [status, setStatus] = useState('Se activează abonamentul tău Premium...');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const userDocRef = doc(db, 'users', user.uid);
          const userSnap = await getDoc(userDocRef);

          let dataBaza = new Date();

          if (userSnap.exists()) {
            const userData = userSnap.data();

            if (userData.isPremium && userData.premiumExpiresAt) {
              const dataExpirareCurenta = userData.premiumExpiresAt.toDate();
              const azi = new Date();

              if (dataExpirareCurenta > azi) {
                dataBaza = dataExpirareCurenta;
              }
            }
          }

          const nouaDataExpirare = new Date(dataBaza);
          nouaDataExpirare.setMonth(nouaDataExpirare.getMonth() + 1);

          await updateDoc(userDocRef, {
            isPremium: true,
            premiumExpiresAt: nouaDataExpirare
          });

          setStatus('🎉 Felicitări! Accesul tău Premium a fost prelungit cu o lună.');
        } catch (error) {
          console.error("Eroare la actualizarea contului:", error);
          setStatus('Plata a reuşit, dar a apărut o eroare la actualizarea contului. Te rugăm să ne contactezi.');
        }
      } else {
        setStatus('Nu ești logat. Te rugăm să te autentifici pentru a activa abonamentul.');
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#F9F8F6] p-6 text-center font-sans">
      <div className="bg-[#FFFFFF] p-10 rounded-3xl shadow-sm border border-gray-100 max-w-md w-full space-y-6">
        <div className="text-6xl">✨</div>
        <h1 className="text-2xl font-extrabold text-[#3A2D46]">{status}</h1>
        <p className="text-gray-500 text-sm leading-relaxed">
          Îți mulțumim! Acum ai acces nelimitat la toate resursele exclusive din bibliotecă.
        </p>
        <Link
          to="/cabinet"
          className="inline-block w-full rounded-full bg-[#5C8D38] px-6 py-3.5 text-sm font-bold text-white hover:opacity-90 transition shadow-md"
        >
          Mergi la Cabinet
        </Link>
      </div>
    </div>
  );
};

export default PaymentSuccess;