import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import IdeaCard from '../components/IdeaCard';
import ideaService, { SortOption } from '../services/IdeaService';
import { motion, AnimatePresence } from 'framer-motion';

// Composant pour une particule explosive
const ExplosionParticle = ({ angle, distance, color, delay, duration }: { angle: number, distance: number, color: string, delay: number, duration: number }) => {
  return (
    <motion.div
      className="absolute w-3 h-3 rounded-full z-50"
      style={{ backgroundColor: color }}
      initial={{ scale: 0 }}
      animate={{ 
        x: Math.cos(angle) * distance, 
        y: Math.sin(angle) * distance,
        scale: [0, 1.5, 0],
        opacity: [0, 1, 0]
      }}
      transition={{ 
        duration: duration,
        delay: delay,
        ease: "easeOut"
      }}
    />
  );
};

// Composant bouton explosif
const ExplosiveButton = ({ children, to }: { children: React.ReactNode, to: string }) => {
  const [exploded, setExploded] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const buttonRef = useRef<HTMLDivElement>(null);
  const [particles, setParticles] = useState<React.ReactNode[]>([]);
  
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    
    // Générer 30 particules avec des angles aléatoires
    const particleElements = [];
    const colors = ['#FF5252', '#FF7B25', '#FFC107', '#4CAF50', '#2196F3', '#9C27B0'];
    
    for (let i = 0; i < 30; i++) {
      const angle = Math.random() * Math.PI * 2; // Angle aléatoire complet (360 degrés)
      const distance = 100 + Math.random() * 150; // Distance aléatoire entre 100 et 250px
      const delay = Math.random() * 0.2; // Délai aléatoire entre 0 et 0.2s
      const duration = 0.5 + Math.random() * 0.7; // Durée aléatoire entre 0.5 et 1.2s
      const color = colors[Math.floor(Math.random() * colors.length)]; // Couleur aléatoire
      
      particleElements.push(
        <ExplosionParticle 
          key={i} 
          angle={angle} 
          distance={distance} 
          color={color} 
          delay={delay} 
          duration={duration} 
        />
      );
    }
    
    setParticles(particleElements);
    setExploded(true);
    
    // Faire disparaître le bouton
    setTimeout(() => {
      setIsVisible(false);
    }, 100);
    
    // Rediriger après l'animation
    setTimeout(() => {
      window.location.href = to;
    }, 800);
  };
  
  return (
    <div className="relative inline-block" ref={buttonRef}>
      {/* Les particules d'explosion */}
      {exploded && particles}
      
      {/* Le bouton */}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ scale: 1 }}
            animate={exploded ? { scale: 0, opacity: 0 } : { scale: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleClick}
            className="cursor-pointer block bg-primary-600 text-white font-medium py-3 px-8 rounded-lg hover:bg-primary-700 transition-colors"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const HomePage: React.FC = () => {
  const [sortBy, setSortBy] = useState<SortOption>('upvotes');
  const [refreshCounter, setRefreshCounter] = useState(0);

  // Récupérer les idées triées selon l'option choisie (limite aux 3 premières)
  const featuredIdeas = ideaService.getSortedIdeas(sortBy).slice(0, 3);
  
  // Fonction pour gérer les upvotes
  const handleToggleUpvote = (id: string) => {
    const result = ideaService.toggleUpvote(id);
    if (result.idea) {
      // Forcer un rafraîchissement des idées
      setRefreshCounter(prev => prev + 1);
    }
  };

  return (
    <Layout>
      <section className="mb-16 pt-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h1 className="text-4xl font-bold text-neutral-800 mb-4">
            Partagez vos idées, trouvez l'inspiration
          </h1>
          <p className="text-lg text-neutral-600 mb-8">
            Découvrez et contribuez aux idées les plus innovantes de notre communauté. Voter, commenter et discuter !
          </p>
          <ExplosiveButton to="/submit">
            Soumettre une idée
          </ExplosiveButton>
        </div>

        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold text-neutral-800">Idées mises en avant</h2>
            <div className="flex space-x-2">
              <button 
                onClick={() => setSortBy('upvotes')}
                className={`px-3 py-1 text-sm rounded-md ${sortBy === 'upvotes' 
                  ? 'bg-primary-600 text-white' 
                  : 'bg-neutral-100 text-neutral-800 hover:bg-neutral-200'}`}
              >
                ↑ Upvotes
              </button>
              <button 
                onClick={() => setSortBy('date')}
                className={`px-3 py-1 text-sm rounded-md ${sortBy === 'date' 
                  ? 'bg-primary-600 text-white' 
                  : 'bg-neutral-100 text-neutral-800 hover:bg-neutral-200'}`}
              >
                Date
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {featuredIdeas.map(idea => (
              <div key={idea.id} className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
                <h3 className="text-xl font-semibold text-neutral-800 mb-2">{idea.title}</h3>
                <p className="text-neutral-600 text-sm mb-4 line-clamp-3">{idea.description}</p>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-neutral-500">Par {idea.author}</span>
                  <button 
                    onClick={() => handleToggleUpvote(idea.id)}
                    className={`flex items-center space-x-1 px-3 py-1.5 rounded-full ${
                      ideaService.isIdeaUpvoted(idea.id) 
                      ? 'bg-green-100 text-green-600' 
                      : 'bg-neutral-100 text-neutral-600 hover:bg-green-50 hover:text-green-500'
                    }`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L4.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                    <span>{idea.upvotes}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center">
            <Link to="/classement" className="text-primary-600 font-medium hover:text-primary-800 transition-colors">
              Voir toutes les idées →
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-b from-neutral-50 to-white py-16">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-neutral-800 mb-3">Comment ça fonctionne ?</h2>
            <p className="text-neutral-600 max-w-2xl mx-auto">
              Notre plateforme vous permet de partager vos idées et de collaborer avec d'autres membres de la communauté.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl shadow-md p-6 text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-neutral-800 mb-2">Partagez</h3>
              <p className="text-neutral-600">
                Soumettez vos idées innovantes et décrivez-les en détail pour que les autres puissent les comprendre.
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6 text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-neutral-800 mb-2">Votez</h3>
              <p className="text-neutral-600">
                Soutenez les idées que vous trouvez intéressantes en leur donnant un upvote pour les faire monter dans le classement.
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6 text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-neutral-800 mb-2">Collaborez</h3>
              <p className="text-neutral-600">
                Discutez, améliorez et développez les idées ensemble pour les transformer en projets concrets.
              </p>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default HomePage;