import React, { useState, useEffect } from 'react';
import { NextPage } from 'next';
import Head from 'next/head';
import Layout from '../components/Layout';
import IdeaCard from '../components/IdeaCard';
import { motion } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import ideaService, { SortOption } from '../services/IdeaService';
import { Idea } from '../types/Idea';

// Type pour le critère de tri
type SortCriteria = SortOption;

// Animation variants simplifiés
const fadeIn = {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0.4 } }
};

const staggerContainer = {
    initial: { opacity: 0 },
    animate: { 
        opacity: 1,
        transition: { 
            staggerChildren: 0.1,
            delayChildren: 0.1
        }
    }
};

const ExplorePage: NextPage = () => {
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [sortBy, setSortBy] = useState<SortCriteria>("upvotes");
    const [displayCount, setDisplayCount] = useState(9);
    const [refreshCounter, setRefreshCounter] = useState(0);
    const [ideas, setIdeas] = useState<Idea[]>([]);
    const [filteredAndSortedIdeas, setFilteredAndSortedIdeas] = useState<Idea[]>([]);
    
    // Charger les idées et les filtrer au montage et quand refreshCounter change
    useEffect(() => {
        const loadedIdeas = ideaService.getAllIdeas();
        setIdeas(loadedIdeas);

        const filtered = ideaService.getFilteredAndSortedIdeas(searchTerm, selectedCategory, sortBy);
        setFilteredAndSortedIdeas(filtered);
    }, [searchTerm, selectedCategory, sortBy, refreshCounter]);
    
    // Obtenir toutes les catégories (tags) uniques
    const allCategories = ideaService.getAllTags();
    
    // Limiter le nombre d'idées affichées
    const displayedIdeas = filteredAndSortedIdeas.slice(0, displayCount);

    // Gérer la recherche
    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(e.target.value);
        setDisplayCount(9);
    };

    // Gérer le changement de catégorie
    const handleCategoryChange = (category: string) => {
        setSelectedCategory(selectedCategory === category ? null : category);
        setDisplayCount(9);
    };

    // Gérer le changement de tri
    const handleSortChange = (sortCriteria: SortCriteria) => {
        setSortBy(sortCriteria);
    };

    // Charger plus d'idées
    const loadMore = () => {
        setDisplayCount(prev => prev + 9);
    };
    
    // Gérer les upvotes
    const handleToggleUpvote = (id: string) => {
        const result = ideaService.toggleUpvote(id);
        if (result.idea) {
            setRefreshCounter(prev => prev + 1);
        }
    };

    return (
        <Layout>
            <Head>
                <title>Explorer les idées | Centrale Méditerranée</title>
                <meta name="description" content="Découvrez et explorez les idées innovantes de la communauté Centrale Méditerranée" />
            </Head>

            <main className="bg-gradient-to-b from-gray-50 to-white min-h-screen">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
                    {/* En-tête élégant */}
                    <motion.div 
                        className="mb-10 text-center"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <h1 className="text-4xl font-light tracking-tight mb-4 text-gray-900">
                            Explorer <span className="font-medium bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-blue-700">les idées</span>
                        </h1>
                        <p className="text-lg text-gray-600 max-w-2xl mx-auto font-light">
                            Découvrez l'innovation à travers les idées de la communauté Centrale Méditerranée
                        </p>
                    </motion.div>

                    {/* Barre de recherche flottante */}
                    <motion.div 
                        className="mb-12 max-w-3xl mx-auto"
                        variants={fadeIn}
                        initial="initial"
                        animate="animate"
                    >
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <Input
                                type="text"
                                placeholder="Rechercher une idée..."
                                value={searchTerm}
                                onChange={handleSearch}
                                className="pl-10 pr-4 py-3 w-full bg-white shadow-sm rounded-full border-0 focus:ring-2 focus:ring-primary-500"
                            />
                        </div>
                    </motion.div>

                    {/* Conteneur des filtres et résultats */}
                    <div className="flex flex-col md:flex-row gap-8">
                        {/* Filtres latéraux */}
                        <motion.div 
                            className="w-full md:w-64 flex-shrink-0 space-y-6"
                            variants={fadeIn}
                            initial="initial"
                            animate="animate"
                        >
                            {/* Options de tri */}
                            <div className="bg-white shadow-sm rounded-2xl p-5 border border-gray-100">
                                <h3 className="text-lg font-medium text-gray-800 mb-4">Trier par</h3>
                                <div className="flex flex-col space-y-2">
                                    <button 
                                        onClick={() => handleSortChange("upvotes")}
                                        className={`flex items-center py-2 px-3 rounded-xl transition ${
                                            sortBy === "upvotes" 
                                                ? "bg-primary-50 text-primary-600" 
                                                : "hover:bg-gray-50"
                                        }`}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z" clipRule="evenodd" />
                                        </svg>
                                        Popularité
                                    </button>
                                    <button 
                                        onClick={() => handleSortChange("date")}
                                        className={`flex items-center py-2 px-3 rounded-xl transition ${
                                            sortBy === "date" 
                                                ? "bg-primary-50 text-primary-600" 
                                                : "hover:bg-gray-50"
                                        }`}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                                        </svg>
                                        Date
                                    </button>
                                </div>
                            </div>

                            {/* Catégories */}
                            <div className="bg-white shadow-sm rounded-2xl p-5 border border-gray-100">
                                <h3 className="text-lg font-medium text-gray-800 mb-4">Catégories</h3>
                                <div className="flex flex-col space-y-2 max-h-80 overflow-y-auto pr-2">
                                    <button
                                        onClick={() => setSelectedCategory(null)}
                                        className={`text-left py-2 px-3 rounded-xl transition ${
                                            selectedCategory === null 
                                                ? "bg-primary-50 text-primary-600 font-medium" 
                                                : "hover:bg-gray-50"
                                        }`}
                                    >
                                        Toutes les catégories
                                    </button>
                                    {allCategories.map(category => (
                                        <button
                                            key={category}
                                            onClick={() => handleCategoryChange(category)}
                                            className={`text-left py-2 px-3 rounded-xl transition ${
                                                selectedCategory === category 
                                                    ? "bg-primary-50 text-primary-600 font-medium" 
                                                    : "hover:bg-gray-50"
                                            }`}
                                        >
                                            {category}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </motion.div>

                        {/* Grille d'idées */}
                        <div className="flex-grow">
                            <div className="mb-6 flex justify-between items-center">
                                <h2 className="text-xl font-medium text-gray-900">
                                    {selectedCategory 
                                        ? `${selectedCategory}` 
                                        : searchTerm 
                                            ? `Résultats pour "${searchTerm}"` 
                                            : "Toutes les idées"}
                                </h2>
                                <p className="text-sm text-gray-500">{filteredAndSortedIdeas.length} idée(s)</p>
                            </div>

                            {/* Affichage des idées */}
                            {displayedIdeas.length > 0 ? (
                                <>
                                    <motion.div 
                                        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
                                        variants={staggerContainer}
                                        initial="initial"
                                        animate="animate"
                                    >
                                        {displayedIdeas.map((idea) => (
                                            <motion.div 
                                                key={idea.id} 
                                                variants={fadeIn}
                                                whileHover={{ y: -5, transition: { duration: 0.2 } }}
                                                className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden border border-gray-100 h-full flex flex-col"
                                            >
                                                <div className="p-6 flex-grow">
                                                    <div className="flex justify-between items-start mb-4">
                                                        <h3 className="text-lg font-medium text-gray-900 leading-tight">{idea.title}</h3>
                                                        <button 
                                                            onClick={() => handleToggleUpvote(idea.id)}
                                                            className={`flex items-center justify-center p-2 rounded-full transition-colors ${
                                                                ideaService.isIdeaUpvoted(idea.id)
                                                                    ? "bg-primary-100 text-primary-600" 
                                                                    : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                                                            }`}
                                                        >
                                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                                <path fillRule="evenodd" d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L4.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                                                        {idea.description}
                                                    </p>
                                                    <div className="flex flex-wrap gap-1 mb-4">
                                                        {idea.tags.map((tag, idx) => (
                                                            <span 
                                                                key={idx} 
                                                                className="inline-block bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-full"
                                                            >
                                                                {tag}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="border-t border-gray-100 p-4 flex justify-between items-center bg-gray-50">
                                                    <span className="text-sm text-gray-500 flex items-center">
                                                        <span className="mr-2">{idea.author}</span>
                                                    </span>
                                                    <div className="flex items-center text-sm">
                                                        <span className="flex items-center text-primary-600 font-medium">
                                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                                                                <path fillRule="evenodd" d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L4.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                                                            </svg>
                                                            {idea.upvotes}
                                                        </span>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </motion.div>
                                    
                                    {/* Bouton "Voir plus" */}
                                    {displayCount < filteredAndSortedIdeas.length && (
                                        <div className="text-center mt-12">
                                            <Button 
                                                onClick={loadMore}
                                                className="px-8 py-3 rounded-full border border-gray-200 hover:border-gray-300 bg-white text-gray-700 hover:bg-gray-50 shadow-sm"
                                            >
                                                Voir plus d'idées
                                            </Button>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                    </svg>
                                    <h3 className="text-lg font-medium text-gray-800 mb-2">Aucune idée trouvée</h3>
                                    <p className="text-gray-600 mb-6">Essayez de modifier vos critères de recherche</p>
                                    <Button 
                                        onClick={() => {
                                            setSearchTerm('');
                                            setSelectedCategory(null);
                                        }}
                                        className="px-6 py-2 rounded-full bg-primary-500 text-white hover:bg-primary-600"
                                    >
                                        Réinitialiser les filtres
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </Layout>
    );
};

export default ExplorePage; 