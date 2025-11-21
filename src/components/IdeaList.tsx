import React, { useEffect, useState } from 'react';
import IdeaCard from './IdeaCard';
import { motion, useAnimation } from 'framer-motion';
import { AnimatedGradientText } from './ui/animated-gradient-border';

interface Idea {
    id: number;
    title: string;
    description: string;
    author: string;
    date: string;
    upvotes: number;
    tags?: string[];
}

interface IdeaListProps {
    ideas: Idea[];
}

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

const IdeaList: React.FC<IdeaListProps> = ({ ideas }) => {
    const [isLoaded, setIsLoaded] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState<'date' | 'upvotes'>('upvotes');
    const [filteredIdeas, setFilteredIdeas] = useState<Idea[]>(ideas);
    
    const controls = useAnimation();
    
    useEffect(() => {
        setIsLoaded(true);
        controls.start('show');
    }, [controls]);
    
    useEffect(() => {
        const filtered = ideas.filter(idea => 
            idea.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
            idea.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            idea.author.toLowerCase().includes(searchTerm.toLowerCase())
        );
        
        const sorted = [...filtered].sort((a, b) => {
            if (sortBy === 'date') {
                // Utiliser parseFrenchDate pour convertir les dates
                const dateA = parseFrenchDate(a.date).getTime();
                const dateB = parseFrenchDate(b.date).getTime();
                return dateB - dateA;
            } else {
                // Trier par upvotes
                return (b.upvotes || 0) - (a.upvotes || 0);
            }
        });
        
        setFilteredIdeas(sorted);
    }, [ideas, searchTerm, sortBy]);
    
    const containerVariants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };
    
    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        show: { 
            opacity: 1,
            y: 0,
            transition: { 
                type: "spring",
                stiffness: 100
            }
        }
    };

    if (ideas.length === 0) {
        return (
            <div className="text-center py-16">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                <h3 className="text-xl font-medium text-gray-800 mb-2">Aucune idée pour le moment</h3>
                <p className="text-gray-600">Soyez le premier à partager votre idée innovante !</p>
            </div>
        );
    }
    
    return (
        <div>
            <div className="mb-8 flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
                <div className="relative flex-grow max-w-md">
                    <input
                        type="text"
                        placeholder="Rechercher une idée..."
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-brand-primary"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>
                
                <div className="flex items-center">
                    <span className="text-gray-600 mr-3">Trier par:</span>
                    <div className="flex space-x-2">
                        <button
                            onClick={() => setSortBy('upvotes')}
                            className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                                sortBy === 'upvotes' 
                                ? 'bg-brand-primary text-white' 
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                        >
                            <span className="mr-1">👍</span> Upvotes
                        </button>
                        <button
                            onClick={() => setSortBy('date')}
                            className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                                sortBy === 'date' 
                                ? 'bg-brand-primary text-white' 
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                        >
                            <span className="mr-1">📅</span> Date
                        </button>
                    </div>
                </div>
            </div>
            
            <div className="mb-4">
                <AnimatedGradientText className="text-xl font-semibold">
                    {searchTerm ? `Résultats pour "${searchTerm}"` : "Toutes les idées"}
                </AnimatedGradientText>
                <p className="text-gray-500 text-sm">{filteredIdeas.length} idée(s) trouvée(s)</p>
            </div>
            
            <motion.div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                variants={containerVariants}
                initial="hidden"
                animate={controls}
            >
                {filteredIdeas.map((idea, index) => (
                    <motion.div key={idea.id} variants={itemVariants}>
                        <IdeaCard 
                            idea={idea as any}
                            onToggleUpvote={() => {
                                console.log("onToggleUpvote called for idea ID:", idea.id);
                            }}
                            isUpvoted={false}
                        />
                    </motion.div>
                ))}
            </motion.div>
        </div>
    );
};

export default IdeaList;