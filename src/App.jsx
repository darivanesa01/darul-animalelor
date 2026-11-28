import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';

import LandingPage from './comp/LandingPage';
import LoginPage from './comp/LoginPage';
import AIChatPage from './comp/AIChatPage';
import CabinetPage from './comp/CabinetPage';
import BibliotecaPage from './comp/BibliotecaPage';
import AdminPage from './comp/AdminPage';
import ResursaPage from './comp/ResursaPage';
import PaymentSuccess from './comp/PaymentSuccess';
import LegalPage from './comp/LegalPage';
import BookPage from './comp/BookPage';
import { LanguageProvider } from './i18n/LanguageContext';

const ADMIN_EMAIL = 'admin@darulanimalelor.ro';

const ProtectedAdminRoute = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-xl font-bold bg-[#F9F8F6]">Se verifică accesul securizat...</div>;
  }

  if (!user || user.email !== ADMIN_EMAIL) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  return (
    <LanguageProvider>
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/ai-chat" element={<AIChatPage />} />
          <Route path="/cabinet" element={<CabinetPage />} />
          <Route path="/biblioteca" element={<BibliotecaPage />} />
          <Route path="/resursa/:id" element={<ResursaPage />} />
          <Route path="/carte" element={<BookPage />} />
          <Route path="/payment-success" element={<PaymentSuccess />} />
          <Route path="/termeni" element={<LegalPage kind="terms" />} />
          <Route path="/confidentialitate" element={<LegalPage kind="privacy" />} />
          <Route path="/admin" element={<ProtectedAdminRoute><AdminPage /></ProtectedAdminRoute>} />
        </Routes>
      </Router>
    </LanguageProvider>
  );
}

export default App;