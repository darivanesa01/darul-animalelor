import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLogin, setIsLogin] = useState(true);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        await setDoc(doc(db, 'users', user.uid), {
          email: user.email,
          isPremium: false,
          createdAt: new Date()
        });
      }

      navigate('/');

    } catch (err) {
      console.error("Codul erorii Firebase:", err.code);

      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        setError('Email sau parolă incorectă!');
      } else if (err.code === 'auth/too-many-requests') {
        setError('Prea multe încercări eșuate! Contul tău a fost blocat temporar. Încearcă mai târziu.');
      } else if (err.code === 'auth/email-already-in-use') {
        setError('Acest email este deja asociat unui cont existent!');
      } else if (err.code === 'auth/weak-password') {
        setError('Parola trebuie să aibă cel puțin 6 caractere.');
      } else {
        setError('A apărut o eroare neașteptată. Încearcă din nou.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-customBeige flex flex-col items-center justify-center p-6">
      <div className="bg-white p-8 rounded-3xl shadow-lg max-w-md w-full text-center space-y-6">

        <h1 className="text-3xl font-bold text-gray-900">
          {isLogin ? 'Autentificare' : 'Creare Cont'}
        </h1>

        {error && <p className="text-red-500 text-sm font-medium">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            maxLength={100}
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-customGreen transition"
            required
          />
          <input
            type="password"
            maxLength={128}
            placeholder={isLogin ? "Parolă" : "Parolă (min. 6 caractere)"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-customGreen transition"
            required
          />
          <button
            type="submit"
            className="w-full bg-customGreen text-white py-3 rounded-full font-medium shadow-lg hover:opacity-90 transition cursor-pointer"
          >
            {isLogin ? 'Intră în cont' : 'Creează contul'}
          </button>
        </form>

        <div className="pt-4 border-t border-gray-100">
          <p className="text-sm text-gray-600">
            {isLogin ? "Nu ai un cont încă? " : "Ai deja un cont? "}
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
              }}
              className="text-customGreen font-bold hover:underline cursor-pointer"
            >
              {isLogin ? "Creează unul nou" : "Autentifică-te"}
            </button>
          </p>
        </div>

        <Link to="/" className="block text-sm text-gray-500 hover:underline">
          ← Înapoi la pagina principală
        </Link>
      </div>
    </div>
  );
};

export default LoginPage;