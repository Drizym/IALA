import React, { useState } from 'react';
import Layout from '../components/Layout';
import IdeaCard from '../components/IdeaCard';
import ideaService, { SortOption } from '../services/IdeaService';
import { Idea } from '../types/Idea';

type FilterTag = string | null;
type ViewMode = 'grid' | 'ranking';

const IdeasPage: React.FC = () => {
  const [sortBy, setSortBy] = useState<SortOption>('upvotes');
  const [filterTag, setFilterTag] = useState<FilterTag>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('ranking');
  const [refreshCounter, setRefreshCounter] = useState(0);

  // Extraire tous les tags uniques de toutes les idées
  const allTags = ideaService.getAllTags();

  // Filtrer et trier les idées
  const filteredAndSortedIdeas = ideaService.getFilteredAndSortedIdeas(searchTerm, filterTag, sortBy);

  // Fonction pour gérer les upvotes
  const handleToggleUpvote = (id: string) => {
    const result = ideaService.toggleUpvote(id);
    if (result.idea) {
      // Incrémenter le compteur pour forcer un rafraîchissement
      setRefreshCounter(refreshCounter + 1);
    }
  };

  // Générer les éléments de médaille pour le classement
  const getRankBadge = (index: number) => {
    if (index === 0) {
      return (
        <div className="relative">
          <div className="w-12 h-12 rounded-full bg-gradient-to-r from-yellow-300 to-yellow-500 flex items-center justify-center shadow-lg border-2 border-yellow-200">
            <div className="absolute inset-0 rounded-full bg-yellow-400 animate-pulse opacity-40"></div>
            <span className="text-2xl">🏆</span>
          </div>
          <div className="absolute -bottom-1 -right-1 bg-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center border border-yellow-400">1</div>
        </div>
      );
    }
    if (index === 1) {
      return (
        <div className="relative">
          <div className="w-11 h-11 rounded-full bg-gradient-to-r from-gray-300 to-gray-400 flex items-center justify-center shadow-md border-2 border-gray-200">
            <span className="text-xl">🥈</span>
          </div>
          <div className="absolute -bottom-1 -right-1 bg-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center border border-gray-300">2</div>
        </div>
      );
    }
    if (index === 2) {
      return (
        <div className="relative">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-amber-600 to-amber-800 flex items-center justify-center shadow-md border-2 border-amber-400">
            <span className="text-lg">🥉</span>
          </div>
          <div className="absolute -bottom-1 -right-1 bg-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center border border-amber-500">3</div>
        </div>
      );
    }
    
    return (
      <div className="flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-b from-gray-100 to-gray-200 border border-gray-300 shadow-sm">
        <span className="text-sm font-semibold text-gray-700">{index + 1}</span>
      </div>
    );
  };

  // Fonction pour générer les badges de tendance
  const getTrendBadge = (upvotes: number) => {
    if (upvotes > 100) {
      return (
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white text-xs px-2 py-1 rounded-full font-medium flex items-center">
          <span className="mr-1">🔥</span> Tendance
        </div>
      );
    }
    if (upvotes > 70) {
      return (
        <div className="bg-gradient-to-r from-blue-400 to-blue-500 text-white text-xs px-2 py-1 rounded-full font-medium flex items-center">
          <span className="mr-1">📈</span> Populaire
        </div>
      );
    }
    return null;
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-gradient-to-r from-primary-600 to-primary-800 rounded-xl p-8 mb-8 text-white shadow-lg">
          <h1 className="text-4xl font-bold mb-3">
            Centrale Méditerranée - Boîte à Idées
          </h1>
          <p className="text-primary-100 max-w-3xl">
            Ensemble, façonnons l'avenir de notre école ! Découvrez et soutenez les propositions innovantes de la communauté Centrale Méditerranée pour améliorer notre campus, nos formations et notre impact.
          </p>
        </div>

        {/* Barre de recherche et filtres */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Recherche */}
            <div className="relative flex-grow max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Rechercher des idées..."
                className="w-full pl-10 pr-10 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button 
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-400 hover:text-neutral-600"
                  onClick={() => setSearchTerm('')}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>

            {/* Tri */}
            <div className="flex items-center">
              <span className="text-neutral-600 mr-2 text-sm hidden md:inline">Trier par:</span>
              <div className="flex space-x-2">
                <button 
                  onClick={() => setSortBy('upvotes')}
                  className={`px-4 py-2 text-sm rounded-lg transition-all ${sortBy === 'upvotes' 
                    ? 'bg-primary-600 text-white shadow-md' 
                    : 'bg-neutral-100 text-neutral-800 hover:bg-neutral-200'}`}
                >
                  <span className="mr-1">👍</span> Upvotes
                </button>
                <button 
                  onClick={() => setSortBy('date')}
                  className={`px-4 py-2 text-sm rounded-lg transition-all ${sortBy === 'date' 
                    ? 'bg-primary-600 text-white shadow-md' 
                    : 'bg-neutral-100 text-neutral-800 hover:bg-neutral-200'}`}
                >
                  <span className="mr-1">📅</span> Date
                </button>
                <button 
                  onClick={() => setSortBy('title')}
                  className={`px-4 py-2 text-sm rounded-lg transition-all ${sortBy === 'title' 
                    ? 'bg-primary-600 text-white shadow-md' 
                    : 'bg-neutral-100 text-neutral-800 hover:bg-neutral-200'}`}
                >
                  <span className="mr-1">🔤</span> Titre
                </button>
              </div>
            </div>

            {/* Vue */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode('ranking')}
                className={`px-4 py-2 text-sm rounded-lg transition-all flex items-center ${viewMode === 'ranking'
                  ? 'bg-primary-600 text-white shadow-md'
                  : 'bg-neutral-100 text-neutral-800 hover:bg-neutral-200'}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                Classement
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`px-4 py-2 text-sm rounded-lg transition-all flex items-center ${viewMode === 'grid'
                  ? 'bg-primary-600 text-white shadow-md'
                  : 'bg-neutral-100 text-neutral-800 hover:bg-neutral-200'}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
                Grille
              </button>
            </div>
          </div>

          {/* Filtres par tags */}
          <div className="mt-6">
            <h3 className="text-sm font-medium text-neutral-700 mb-3">Filtrer par catégorie:</h3>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setFilterTag(null)}
                className={`px-3 py-1.5 text-xs rounded-full transition-all ${
                  filterTag === null
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'bg-neutral-100 text-neutral-800 hover:bg-neutral-200'
                }`}
              >
                Toutes
              </button>
              {allTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => setFilterTag(tag)}
                  className={`px-3 py-1.5 text-xs rounded-full transition-all ${
                    filterTag === tag
                      ? 'bg-primary-600 text-white shadow-sm'
                      : 'bg-neutral-100 text-neutral-800 hover:bg-neutral-200'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Résultats */}
        <div className="flex items-center mb-6">
          <div className="h-px flex-grow bg-neutral-200"></div>
          <p className="px-4 text-neutral-600 font-medium">
            {filteredAndSortedIdeas.length} idée{filteredAndSortedIdeas.length !== 1 ? 's' : ''} trouvée{filteredAndSortedIdeas.length !== 1 ? 's' : ''}
          </p>
          <div className="h-px flex-grow bg-neutral-200"></div>
        </div>

        {/* Liste des idées - Vue Classement */}
        {filteredAndSortedIdeas.length > 0 ? (
          viewMode === 'ranking' ? (
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-neutral-50 border-b border-neutral-200">
                    <tr>
                      <th scope="col" className="px-6 py-4 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider w-24">
                        Rang
                      </th>
                      <th scope="col" className="px-6 py-4 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                        Idée
                      </th>
                      <th scope="col" className="px-6 py-4 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider whitespace-nowrap">
                        Auteur
                      </th>
                      <th scope="col" className="px-6 py-4 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider whitespace-nowrap">
                        Upvotes
                      </th>
                      <th scope="col" className="px-6 py-4 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                        Catégories
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {filteredAndSortedIdeas.map((idea, index) => (
                      <tr key={idea.id} className={`hover:bg-neutral-50 transition ${index < 3 ? 'bg-neutral-50/40' : ''}`}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex justify-center">
                            {getRankBadge(index)}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-start">
                            <div>
                              <div className="text-sm font-medium text-neutral-900 mb-1 flex items-center">
                                {idea.title}
                                {getTrendBadge(idea.upvotes) && (
                                  <span className="ml-2">{getTrendBadge(idea.upvotes)}</span>
                                )}
                              </div>
                              <div className="text-sm text-neutral-500 line-clamp-2">{idea.description}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-medium text-sm mr-2">
                              {idea.author.split(' ')[0][0]}{idea.author.split(' ')[1]?.[0] || ''}
                            </div>
                            <span className="text-sm text-neutral-500">{idea.author}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <button 
                              onClick={() => handleToggleUpvote(idea.id)}
                              className={`flex items-center bg-green-50 text-green-600 rounded-full px-3 py-1 hover:bg-green-100 transition-colors ${ideaService.isIdeaUpvoted(idea.id) ? 'bg-green-100' : ''}`}
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L4.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                              </svg>
                              <span className="font-medium">{idea.upvotes}</span>
                            </button>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-wrap gap-1">
                            {idea.tags.map(tag => (
                              <span key={tag} className="px-2 py-1 rounded-full text-xs bg-primary-50 text-primary-600 font-medium">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAndSortedIdeas.map((idea, index) => (
                <div key={idea.id} className="relative">
                  {index < 3 && (
                    <div className="absolute -top-3 -left-3 z-10">
                      {getRankBadge(index)}
                    </div>
                  )}
                  <div className="relative bg-white rounded-xl shadow-md overflow-hidden transform transition-all hover:scale-[1.02] hover:shadow-lg">
                    <div className="p-5">
                      <div className="flex justify-between items-center mb-3">
                        <div className="flex items-center">
                          <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-medium text-sm mr-2">
                            {idea.author.split(' ')[0][0]}{idea.author.split(' ')[1]?.[0] || ''}
                          </div>
                          <span className="text-sm text-neutral-500">{idea.author}</span>
                        </div>
                        <span className="text-xs text-neutral-400">{idea.date}</span>
                      </div>
                      
                      <h3 className="text-lg font-medium text-neutral-900 mb-2 line-clamp-1">{idea.title}</h3>
                      <p className="text-neutral-600 text-sm mb-3 line-clamp-3">{idea.description}</p>
                      
                      <div className="flex flex-wrap gap-1 mb-4">
                        {idea.tags.map(tag => (
                          <span key={tag} className="px-2 py-1 rounded-full text-xs bg-primary-50 text-primary-600 font-medium">
                            {tag}
                          </span>
                        ))}
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <div className="flex items-center">
                          <button 
                            onClick={() => handleToggleUpvote(idea.id)}
                            className={`flex items-center bg-green-50 text-green-600 rounded-full px-3 py-1 hover:bg-green-100 transition-colors ${ideaService.isIdeaUpvoted(idea.id) ? 'bg-green-100' : ''}`}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L4.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                            </svg>
                            <span className="font-medium">{idea.upvotes}</span>
                          </button>
                        </div>
                        
                        {getTrendBadge(idea.upvotes)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="text-center py-16 bg-white rounded-xl shadow-md">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-neutral-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-neutral-600 mb-4 text-lg">Aucune idée ne correspond à vos critères de recherche.</p>
            <button
              onClick={() => {
                setSearchTerm('');
                setFilterTag(null);
              }}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors shadow-sm"
            >
              Réinitialiser les filtres
            </button>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default IdeasPage;