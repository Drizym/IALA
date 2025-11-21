import React, { useState, useEffect } from 'react';
import { NextPage } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import Layout from '../components/Layout';
import IdeaList from '../components/IdeaList';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { IdeaNetworkBackground } from '@/components/ui/idea-network-background';
import { AnimatedGradientText } from '@/components/ui/animated-gradient-border';
import ideaService, { SortOption } from '../services/IdeaService';
import { Idea } from '../types/Idea';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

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

// Remplaçons les données factices par notre service
const Home: NextPage = () => {
    const { scrollYProgress } = useScroll();
    const opacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);
    const translateY = useTransform(scrollYProgress, [0, 0.3], [0, -50]);
    const scale = useTransform(scrollYProgress, [0, 0.3], [1, 0.9]);
    
    const [mounted, setMounted] = useState(false);
    const [featuredIdeas, setFeaturedIdeas] = useState<Idea[]>([]);
    const [refreshCounter, setRefreshCounter] = useState(0);
    
    useEffect(() => {
        setMounted(true);
        // Récupérer les idées les plus populaires
        const ideas = ideaService.getAllIdeas();
        // Trier par upvotes et prendre les 6 premières
        const sortedIdeas = ideaService.getSortedIdeas('upvotes');
        setFeaturedIdeas(sortedIdeas.slice(0, 6));
    }, [refreshCounter]);
    
    const handleToggleUpvote = (id: string) => {
        const result = ideaService.toggleUpvote(id);
        if (result.idea) {
            // Forcer un rafraîchissement des idées
            setRefreshCounter(refreshCounter + 1);
        }
    };
    
    return (
        <Layout>
            <Head>
                <title>Idea Box | Partagez vos idées innovantes</title>
                <meta name="description" content="Partagez et découvrez des idées innovantes sur Idea Box" />
                <link rel="icon" href="/favicon.ico" />
            </Head>

            <section id="hero-section" className="relative overflow-hidden bg-gradient-to-b from-white to-brand-light min-h-[90vh] flex items-center">
                {/* Réseau d'idées spécifiquement limité à cette section */}
                {mounted && 
                    <IdeaNetworkBackground 
                        nodeCount={30} 
                        connectionMaxDistance={200} 
                        nodeMaxSpeed={0.2} 
                        interactive={true}
                        primaryColor="#000f9f"
                        secondaryColor="#4d5f80"
                        className="opacity-20"
                        container="hero-section"
                    />
                }
                
                <div className="max-w-7xl mx-auto px-6 md:px-12 py-20 relative z-10">
                    <motion.div 
                        className="text-center max-w-3xl mx-auto"
                        style={{ opacity, y: translateY, scale }}
                    >
                        <motion.h1 
                            className="text-4xl md:text-5xl lg:text-6xl font-light tracking-tight mb-6"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                        >
                            Chaque grande innovation commence par une{' '}
                            <AnimatedGradientText className="font-semibold">
                                idée
                            </AnimatedGradientText>
                        </motion.h1>
                        
                        <motion.p 
                            className="text-xl text-brand-secondary mb-10 font-light"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.8, delay: 0.5 }}
                        >
                            Partagez vos idées innovantes et découvrez celles des autres innovateurs.
                            Ensemble, transformons les idées en réalité.
                        </motion.p>
                        
                        <motion.div 
                            className="flex flex-col sm:flex-row justify-center gap-4 mb-12"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.7 }}
                        >
                            <Button 
                                className="bg-brand-primary hover:bg-blue-800 text-white font-medium rounded-full px-8 py-6"
                                asChild
                            >
                                <motion.div
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="shadow-brand"
                                >
                                    <Link href="/new">
                                        Partagez votre idée
                                    </Link>
                                </motion.div>
                            </Button>
                            <Button 
                                className="bg-white border-2 border-brand-primary text-brand-primary hover:bg-brand-primary hover:text-white font-medium rounded-full px-8 py-6"
                                asChild
                            >
                                <motion.div
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    <Link href="/explore">
                                        Explorer les idées
                                    </Link>
                                </motion.div>
                            </Button>
                        </motion.div>
                        
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 1.5, duration: 1 }}
                            className="absolute bottom-10 left-1/2 transform -translate-x-1/2"
                        >
                            <motion.div
                                animate={{ y: [0, 10, 0] }}
                                transition={{ duration: 2, repeat: Infinity, repeatType: "reverse" }}
                            >
                                <svg 
                                    xmlns="http://www.w3.org/2000/svg" 
                                    className="h-5 w-5" 
                                    viewBox="0 0 20 20" 
                                    fill="currentColor"
                                >
                                    <path 
                                        fillRule="evenodd" 
                                        d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L4.707 9.707a1 1 0 01-1.414 0z" 
                                        clipRule="evenodd" 
                                    />
                                </svg>
                            </motion.div>
                        </motion.div>
                    </motion.div>
                </div>
            </section>

            <section id="featured-ideas" className="py-20 bg-white">
                <div className="container mx-auto px-4 md:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-medium mb-4">Idées populaires</h2>
                        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                            Découvrez les idées qui suscitent le plus d'intérêt dans notre communauté
                        </p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {featuredIdeas.map((idea, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                viewport={{ once: true }}
                                className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow p-6 flex flex-col"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div>
                                        <h3 className="text-xl font-medium mb-2">{idea.title}</h3>
                                        <p className="text-gray-500 text-sm">Par {idea.author} · {formatDistanceToNow(parseFrenchDate(idea.date), { addSuffix: true, locale: fr })}</p>
                                    </div>
                                    <button 
                                        onClick={() => handleToggleUpvote(idea.id)}
                                        className={`flex items-center space-x-1 px-3 py-1 rounded-full transition-colors ${
                                            ideaService.isIdeaUpvoted(idea.id) 
                                            ? 'bg-green-100 text-green-600' 
                                            : 'bg-brand-light text-brand-primary hover:bg-green-50 hover:text-green-500'
                                        }`}
                                    >
                                        <svg 
                                            xmlns="http://www.w3.org/2000/svg" 
                                            className="h-5 w-5" 
                                            viewBox="0 0 20 20" 
                                            fill="currentColor"
                                        >
                                            <path 
                                                fillRule="evenodd" 
                                                d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L4.707 9.707a1 1 0 01-1.414 0z" 
                                                clipRule="evenodd" 
                                            />
                                        </svg>
                                        <span className="font-medium">{idea.upvotes}</span>
                                    </button>
                                </div>
                                
                                <p className="text-gray-700 mb-4 flex-grow">
                                    {idea.description.length > 150 
                                        ? `${idea.description.substring(0, 150)}...` 
                                        : idea.description}
                                </p>
                                
                                <div className="flex flex-wrap gap-2 mb-4">
                                    {idea.tags.map((tag, tagIndex) => (
                                        <span 
                                            key={tagIndex} 
                                            className="inline-block bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded-full"
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                                
                                <Link href={`/idea/${idea.id}`} className="text-brand-primary hover:text-brand-secondary font-medium transition-colors">
                                    Voir plus →
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                    
                    <div className="text-center mt-12">
                        <Button asChild className="px-8">
                            <Link href="/classement">
                                Voir toutes les idées
                            </Link>
                        </Button>
                    </div>
                </div>
            </section>
            
            <section className="bg-brand-primary text-white py-20">
                <div className="max-w-7xl mx-auto px-6 md:px-12">
                    <div className="grid md:grid-cols-2 gap-12 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                        >
                            <h2 className="text-3xl font-light mb-6">Comment ça marche?</h2>
                            <div className="space-y-6">
                                <div className="flex items-start">
                                    <div className="bg-white text-brand-primary rounded-full w-8 h-8 flex items-center justify-center font-bold mr-4 mt-1 flex-shrink-0">1</div>
                                    <div>
                                        <h3 className="text-xl mb-2 font-medium">Partagez votre idée</h3>
                                        <p className="text-blue-100">Soumettez votre idée innovante avec une description claire et détaillée.</p>
                                    </div>
                                </div>
                                <div className="flex items-start">
                                    <div className="bg-white text-brand-primary rounded-full w-8 h-8 flex items-center justify-center font-bold mr-4 mt-1 flex-shrink-0">2</div>
                                    <div>
                                        <h3 className="text-xl mb-2 font-medium">Recevez des retours</h3>
                                        <p className="text-blue-100">La communauté vote et commente votre proposition pour l'améliorer.</p>
                                    </div>
                                </div>
                                <div className="flex items-start">
                                    <div className="bg-white text-brand-primary rounded-full w-8 h-8 flex items-center justify-center font-bold mr-4 mt-1 flex-shrink-0">3</div>
                                    <div>
                                        <h3 className="text-xl mb-2 font-medium">Transformez en réalité</h3>
                                        <p className="text-blue-100">Développez votre idée et transformez-la en projet concret.</p>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="mt-10">
                                <Button 
                                    className="bg-white text-brand-primary hover:bg-brand-light rounded-full px-8"
                                    asChild
                                >
                                    <Link href="/new">
                                        Commencer maintenant
                                    </Link>
                                </Button>
                            </div>
                        </motion.div>
                        
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: 0.3 }}
                            className="relative hidden md:block"
                        >
                            <div className="absolute inset-0 bg-brand-secondary rounded-xl opacity-20 transform rotate-6"></div>
                            <div className="relative bg-white rounded-xl overflow-hidden shadow-xl">
                                <div className="p-8">
                                    <div className="w-12 h-12 rounded-full bg-brand-light mb-6 flex items-center justify-center">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-brand-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                        </svg>
                                    </div>
                                    
                                    <h3 className="text-xl font-semibold text-gray-800 mb-2">Application de réalité augmentée</h3>
                                    <p className="text-gray-600 mb-6">Une application qui utilise la RA pour visualiser des objets en 3D dans votre environnement réel.</p>
                                    
                                    <div className="flex items-center text-sm text-gray-500">
                                        <img src="https://i.pravatar.cc/40?img=12" alt="Avatar" className="w-8 h-8 rounded-full mr-3" />
                                        <div>
                                            <div className="font-medium text-gray-800">Alexandre Dubois</div>
                                            <div>Il y a 3 jours</div>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="bg-gray-50 px-8 py-4 flex items-center justify-between">
                                    <div className="flex items-center space-x-4">
                                        <div className="flex items-center">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-brand-primary mr-1" viewBox="0 0 20 20" fill="currentColor">
                                                <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
                                            </svg>
                                            <span className="text-gray-700 font-medium">24</span>
                                        </div>
                                        
                                        <div className="flex items-center">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500 mr-1" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M18 5v8a2 2 0 01-2 2h-5l-5 4v-4H4a2 2 0 01-2-2V5a2 2 0 012-2h12a2 2 0 012 2zM7 8H5v2h2V8zm2 0h2v2H9V8zm6 0h-2v2h2V8z" clipRule="evenodd" />
                                            </svg>
                                            <span className="text-gray-700 font-medium">8</span>
                                        </div>
                                    </div>
                                    
                                    <span className="text-brand-primary font-medium text-sm">Voir le détail →</span>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>
        </Layout>
    );
};

export default Home; 