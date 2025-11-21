import React, { useState } from 'react';
import { NextPage } from 'next';
import Head from 'next/head';
import Layout from '../components/Layout';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { AnimatedGradientText } from '@/components/ui/animated-gradient-border';
import Link from 'next/link';
import { TiltCard } from '@/components/ui/tilt-card';

const AboutPage: NextPage = () => {
    // Animation des sections
    const fadeInUp = {
        hidden: { opacity: 0, y: 20 },
        visible: { 
            opacity: 1, 
            y: 0,
            transition: { duration: 0.6 }
        }
    };

    // Filtre pour les idées
    const [filter, setFilter] = useState<'all' | 'in-progress' | 'completed'>('all');
    
    // Données des idées abouties
    const completedIdeas = [
        {
            id: 'c1',
            title: 'Application mobile de covoiturage campus',
            description: "Une application qui facilite le covoiturage entre étudiants du campus, lancée en 2022 et aujourd'hui utilisée par plus de 1500 étudiants.",
            image: 'https://images.unsplash.com/photo-1532667449560-72a95c8d381b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            category: 'Mobilité',
            author: 'Marie Dufour',
            completionDate: 'Septembre 2022',
            impact: 'Réduction de 25% des émissions de CO2 liées aux déplacements des étudiants.'
        },
        {
            id: 'c2',
            title: 'Distributeurs de produits locaux',
            description: "Installation de distributeurs automatiques de produits frais et locaux sur le campus, approvisionnés par des agriculteurs de la région.",
            image: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            category: 'Alimentation',
            author: 'Thomas Laurent',
            completionDate: 'Mars 2023',
            impact: 'Accès facilité à une alimentation saine et locale pour 800 utilisateurs réguliers.'
        },
        {
            id: 'c3',
            title: 'Plateforme de tutorat par les pairs',
            description: "Plateforme en ligne permettant aux étudiants d'organiser des sessions de tutorat entre eux, avec un système de valorisation de l'engagement.",
            image: 'https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            category: 'Éducation',
            author: 'Sarah Benali',
            completionDate: 'Décembre 2022',
            impact: 'Plus de 350 sessions de tutorat organisées, améliorant le taux de réussite de 15%.'
        }
    ];
    
    // Données des idées en cours de réalisation
    const inProgressIdeas = [
        {
            id: 'p1',
            title: 'Laboratoire d\'innovation durable',
            description: "Création d'un espace dédié à l'innovation et à l'expérimentation en matière de développement durable, ouvert aux étudiants et aux entreprises partenaires.",
            image: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            category: 'Environnement',
            author: 'Lucas Mercier',
            startDate: 'Avril 2023',
            expectedCompletion: 'Juin 2024',
            progress: 65
        },
        {
            id: 'p2',
            title: 'Potager communautaire connecté',
            description: "Un potager intelligent sur le campus, équipé de capteurs IoT pour optimiser l'irrigation et la croissance des plantes, géré collectivement par les étudiants.",
            image: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            category: 'Agriculture',
            author: 'Julie Chen',
            startDate: 'Septembre 2023',
            expectedCompletion: 'Mai 2024',
            progress: 40
        },
        {
            id: 'p3',
            title: 'Réseau d\'échange de compétences',
            description: "Plateforme numérique pour mettre en relation les étudiants et les professionnels locaux afin d'échanger des compétences et des services sans transaction financière.",
            image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            category: 'Service',
            author: 'Antoine Dubois',
            startDate: 'Janvier 2024',
            expectedCompletion: 'Décembre 2024',
            progress: 25
        },
        {
            id: 'p4',
            title: 'Système de gestion des déchets intelligent',
            description: "Équipement des poubelles du campus avec des capteurs IoT pour optimiser la collecte des déchets et encourager le tri sélectif par un système de gamification.",
            image: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            category: 'Environnement',
            author: 'Emma Petit',
            startDate: 'Février 2024',
            expectedCompletion: 'Octobre 2024',
            progress: 20
        }
    ];
    
    // Filtrer les idées en fonction du filtre sélectionné
    const filteredIdeas = filter === 'all' 
        ? [...completedIdeas, ...inProgressIdeas]
        : filter === 'completed' 
            ? completedIdeas 
            : inProgressIdeas;
    
    return (
        <Layout>
            <Head>
                <title>Réalisations et Projets en Cours | Idea Box</title>
                <meta name="description" content="Découvrez les idées qui sont en cours de réalisation et celles qui ont déjà abouti grâce à la plateforme Idea Box" />
            </Head>
            
            {/* Hero Section */}
            <section className="pt-32 pb-20 bg-brand-light">
                <div className="max-w-7xl mx-auto px-6 md:px-12">
                    <motion.div 
                        className="max-w-3xl mx-auto text-center"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <h1 className="text-3xl md:text-4xl lg:text-5xl font-light text-gray-900 mb-6">
                            Des <AnimatedGradientText className="font-medium">idées</AnimatedGradientText> aux réalisations
                        </h1>
                        <p className="text-xl text-brand-secondary mb-8 leading-relaxed">
                            Découvrez les projets qui sont passés du stade d'idée à celui de réalité concrète, 
                            ainsi que ceux actuellement en développement.
                        </p>
                        <div className="h-1 w-24 bg-brand-primary mx-auto rounded-full"></div>
                    </motion.div>
                </div>
            </section>
            
            {/* Section de filtrage */}
            <section className="py-12 bg-white">
                <div className="max-w-7xl mx-auto px-6 md:px-12">
                    <div className="flex flex-wrap justify-center gap-4 mb-12">
                        <Button
                            variant={filter === 'all' ? 'default' : 'outline'}
                            className={filter === 'all' ? 'bg-brand-primary text-white' : 'text-gray-700'}
                            onClick={() => setFilter('all')}
                        >
                            Tous les projets
                        </Button>
                        <Button
                            variant={filter === 'in-progress' ? 'default' : 'outline'}
                            className={filter === 'in-progress' ? 'bg-brand-primary text-white' : 'text-gray-700'}
                            onClick={() => setFilter('in-progress')}
                        >
                            En cours de réalisation
                        </Button>
                        <Button
                            variant={filter === 'completed' ? 'default' : 'outline'}
                            className={filter === 'completed' ? 'bg-brand-primary text-white' : 'text-gray-700'}
                            onClick={() => setFilter('completed')}
                        >
                            Projets aboutis
                        </Button>
                    </div>
                    
                    {/* Liste des projets */}
                    <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                        {filteredIdeas.map((idea, index) => (
                            <motion.div
                                key={idea.id}
                                variants={fadeInUp}
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <TiltCard>
                                    <div className="bg-white rounded-xl overflow-hidden shadow-md h-full border border-gray-100">
                                        <div className="h-48 overflow-hidden">
                                            <img 
                                                src={idea.image} 
                                                alt={idea.title} 
                                                className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
                                            />
                                        </div>
                                        <div className="p-6">
                                            <div className="flex justify-between items-start mb-2">
                                                <span className="inline-block px-3 py-1 text-xs font-medium bg-brand-light text-brand-primary rounded-full">
                                                    {idea.category}
                                                </span>
                                                {'progress' in idea ? (
                                                    <div className="flex items-center">
                                                        <div className="w-16 h-2 bg-gray-200 rounded-full mr-2">
                                                            <div
                                                                className="h-full bg-brand-primary rounded-full"
                                                                style={{ width: `${idea.progress}%` }}
                                                            ></div>
                                                        </div>
                                                        <span className="text-xs font-medium text-gray-600">{idea.progress}%</span>
                                                    </div>
                                                ) : (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                        Terminé
                                                    </span>
                                                )}
                                            </div>
                                            <h3 className="text-lg font-medium text-gray-900 mb-2">{idea.title}</h3>
                                            <p className="text-gray-600 text-sm mb-4 line-clamp-3">{idea.description}</p>
                                            
                                            {'completionDate' in idea ? (
                                                <div className="mt-4 pt-4 border-t border-gray-100">
                                                    <div className="flex justify-between items-center text-sm">
                                                        <span className="text-gray-500">Réalisé en {idea.completionDate}</span>
                                                        <span className="font-medium text-brand-primary">{idea.author}</span>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="mt-4 pt-4 border-t border-gray-100">
                                                    <div className="flex justify-between items-center text-sm">
                                                        <span className="text-gray-500">Début: {idea.startDate}</span>
                                                        <span className="font-medium text-brand-primary">{idea.author}</span>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </TiltCard>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>
            
            {/* Statistiques */}
            <section className="py-16 bg-brand-primary text-white">
                <div className="max-w-7xl mx-auto px-6 md:px-12">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-light mb-4">L'impact de nos projets</h2>
                        <p className="text-blue-100 max-w-2xl mx-auto">
                            Notre communauté transforme continuellement des idées innovantes en solutions concrètes 
                            qui ont un impact positif sur le campus et au-delà.
                        </p>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                        >
                            <div className="text-4xl font-bold mb-2">{completedIdeas.length}</div>
                            <div className="text-blue-100">Projets réalisés</div>
                        </motion.div>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                        >
                            <div className="text-4xl font-bold mb-2">{inProgressIdeas.length}</div>
                            <div className="text-blue-100">Projets en cours</div>
                        </motion.div>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: 0.3 }}
                        >
                            <div className="text-4xl font-bold mb-2">2500+</div>
                            <div className="text-blue-100">Utilisateurs impactés</div>
                        </motion.div>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: 0.4 }}
                        >
                            <div className="text-4xl font-bold mb-2">85%</div>
                            <div className="text-blue-100">Taux de satisfaction</div>
                        </motion.div>
                    </div>
                </div>
            </section>
            
            {/* Appel à l'action */}
            <section className="py-20 bg-white">
                <div className="max-w-5xl mx-auto px-6 md:px-12 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                    >
                        <h2 className="text-3xl font-light mb-6">Envie de voir votre idée devenir réalité ?</h2>
                        <p className="text-xl text-brand-secondary mb-8 max-w-3xl mx-auto">
                            Rejoignez notre communauté et partagez votre idée. Elle pourrait être la prochaine 
                            à rejoindre notre galerie de réalisations.
                        </p>
                        <Button 
                            className="bg-brand-primary hover:bg-blue-800 text-white rounded-full px-8 py-6"
                            asChild
                        >
                            <Link href="/new">
                                Proposer une nouvelle idée
                            </Link>
                        </Button>
                    </motion.div>
                </div>
            </section>
        </Layout>
    );
};

export default AboutPage; 