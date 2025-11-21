import React, { useState } from 'react';
import Head from 'next/head';
import Layout from '../components/Layout';
import IdeaCard from '../components/IdeaCard';
import ideaService, { SortOption } from '../services/IdeaService';
import { Idea } from '../types/Idea';

type Campus = 'Marseille' | 'Nice' | null;

const ClassementPage: React.FC = () => {
  const [selectedCampus, setSelectedCampus] = useState<Campus>(null);
  const [sortBy, setSortBy] = useState<SortOption>('upvotes');
  const [refreshCounter, setRefreshCounter] = useState(0);

  // Récupérer toutes les idées
  const allIdeas = ideaService.getAllIdeas();
  
  // Fonction pour parser les dates au format français
  const parseFrenchDate = (dateStr: string): Date => {
    try {
      // Mappings des mois français vers anglais
      const monthsMap: {[key: string]: string} = {
        'Jan': 'Jan', 'Fév': 'Feb', 'Mar': 'Mar', 'Avr': 'Apr',
        'Mai': 'May', 'Juin': 'Jun', 'Juil': 'Jul', 'Aoû': 'Aug',
        'Sep': 'Sep', 'Oct': 'Oct', 'Nov': 'Nov', 'Déc': 'Dec'
      };
      
      // Diviser la date en jour, mois, année
      const parts = dateStr.split(' ');
      if (parts.length === 3) {
        const day = parts[0];
        let month = parts[1];
        const year = parts[2];
        
        // Convertir le mois si nécessaire
        if (monthsMap[month]) {
          month = monthsMap[month];
        }
        
        // Créer une date au format anglais
        const dateObj = new Date(`${day} ${month} ${year}`);
        if (!isNaN(dateObj.getTime())) {
          return dateObj;
        }
      }
      
      // Fallback à la date actuelle
      return new Date();
    } catch (e) {
      console.error("Erreur lors du parsing de la date:", dateStr, e);
      // Fallback à la date actuelle en cas d'erreur
      return new Date();
    }
  };
  
  // Filtrer par campus sélectionné
  const filteredIdeas = selectedCampus 
    ? allIdeas.filter(idea => idea.tags.includes(selectedCampus))
    : allIdeas;
  
  // Trier les idées
  const sortedIdeas = [...filteredIdeas].sort((a, b) => {
    if (sortBy === 'upvotes') {
      return b.upvotes - a.upvotes;
    } else if (sortBy === 'date') {
      // Utiliser parseFrenchDate pour convertir les dates françaises
      const dateA = parseFrenchDate(a.date).getTime();
      const dateB = parseFrenchDate(b.date).getTime();
      return dateB - dateA;
    } else {
      return a.title.localeCompare(b.title);
    }
  });

  // Gérer le rafraîchissement après un upvote
  const handleToggleUpvote = (id: string) => {
    const result = ideaService.toggleUpvote(id);
    if (result.idea) {
      setRefreshCounter(prev => prev + 1);
    }
  };

  // Générer les badges pour les positions
  const getRankBadge = (index: number) => {
    if (index === 0) return <span className="text-xl">🥇</span>;
    if (index === 1) return <span className="text-xl">🥈</span>;
    if (index === 2) return <span className="text-xl">🥉</span>;
    return <span className="font-bold">{index + 1}</span>;
  };

  return (
    <Layout>
      <Head>
        <title>Classement des idées | Centrale Méditerranée</title>
        <meta name="description" content="Découvrez le classement des meilleures idées de Centrale Méditerranée" />
      </Head>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* En-tête */}
        <div className="mb-10">
          <h1 className="text-3xl font-medium text-gray-900 mb-2">Classement des idées</h1>
          <p className="text-lg text-gray-600">
            Découvrez les meilleures idées par campus
          </p>
        </div>

        {/* Filtres par campus */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setSelectedCampus(null)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              selectedCampus === null 
                ? 'bg-blue-600 text-white font-medium' 
                : 'bg-gray-100 hover:bg-gray-200'
            }`}
          >
            Tous les campus
          </button>
          <button
            onClick={() => setSelectedCampus('Marseille')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              selectedCampus === 'Marseille' 
                ? 'bg-blue-600 text-white font-medium' 
                : 'bg-gray-100 hover:bg-gray-200'
            }`}
          >
            Campus Marseille
          </button>
          <button
            onClick={() => setSelectedCampus('Nice')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              selectedCampus === 'Nice' 
                ? 'bg-blue-600 text-white font-medium' 
                : 'bg-gray-100 hover:bg-gray-200'
            }`}
          >
            Campus Nice
          </button>
        </div>
        
        {/* Options de tri */}
        <div className="flex gap-2 mb-8">
          <span className="text-gray-500 mr-2">Trier par:</span>
          <button
            onClick={() => setSortBy('upvotes')}
            className={`px-3 py-1 text-sm rounded transition-colors ${
              sortBy === 'upvotes' 
                ? 'bg-gray-800 text-white' 
                : 'bg-gray-100 hover:bg-gray-200'
            }`}
          >
            Popularité
          </button>
          <button
            onClick={() => setSortBy('date')}
            className={`px-3 py-1 text-sm rounded transition-colors ${
              sortBy === 'date' 
                ? 'bg-gray-800 text-white' 
                : 'bg-gray-100 hover:bg-gray-200'
            }`}
          >
            Date
          </button>
        </div>

        {/* Tableau de classement */}
        <div className="bg-white rounded-lg overflow-hidden shadow mb-8">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-16">
                  Rang
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Idée
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-32">
                  Upvotes
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-32">
                  Campus
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sortedIdeas.map((idea, index) => (
                <tr key={idea.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center justify-center w-8 h-8 bg-gray-100 rounded-full">
                      {getRankBadge(index)}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <h3 className="text-gray-900 font-medium">{idea.title}</h3>
                      <p className="text-gray-500 text-sm truncate max-w-md">
                        {idea.description.length > 100 
                          ? `${idea.description.substring(0, 100)}...` 
                          : idea.description}
                      </p>
                      <p className="text-gray-400 text-xs mt-1">
                        Par {idea.author}
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button 
                      onClick={() => handleToggleUpvote(idea.id)}
                      className={`flex items-center gap-1 px-3 py-1 rounded-full ${
                        ideaService.isIdeaUpvoted(idea.id)
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L4.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                      </svg>
                      <span>{idea.upvotes}</span>
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {idea.tags.includes('Marseille') && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                        Marseille
                      </span>
                    )}
                    {idea.tags.includes('Nice') && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Nice
                      </span>
                    )}
                    {!idea.tags.includes('Marseille') && !idea.tags.includes('Nice') && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        Non spécifié
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {sortedIdeas.length === 0 && (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <p className="text-gray-500 mb-2">Aucune idée trouvée pour ce campus</p>
            <button
              onClick={() => setSelectedCampus(null)}
              className="text-blue-600 hover:underline text-sm"
            >
              Afficher toutes les idées
            </button>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ClassementPage; 