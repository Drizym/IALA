import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/Home';
import IdeasPage from './pages/Ideas';
import Submit from './pages/Submit';
import './styles/main.css';

const App: React.FC = () => {
  return (
    <Router>
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/ideas" element={<IdeasPage />} />
            <Route path="/classement" element={<IdeasPage />} />
            <Route path="/classement-des-idees" element={<IdeasPage />} />
            <Route path="/idees" element={<IdeasPage />} />
            <Route path="/submit" element={<Submit />} />
            <Route path="*" element={
              <div className="max-w-7xl mx-auto px-4 py-16 text-center">
                <h1 className="text-3xl font-bold mb-4 text-neutral-800">Page non trouvée</h1>
                <p className="mb-8 text-neutral-600">La page que vous cherchez n'existe pas.</p>
                <a href="/" className="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors">
                  Retour à l'accueil
                </a>
              </div>
            } />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
};

export default App;