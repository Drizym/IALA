import React, { useState } from 'react';
import { NextPage } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { AnimatedGradientText } from '@/components/ui/animated-gradient-border';
import ideaService, { NewIdea } from '../services/IdeaService';

// Utiliser les tags de notre service
const getCategories = () => {
    const existingTags = ideaService.getAllTags();
    // Ajouter "Autre" comme option si elle n'existe pas déjà
    if (!existingTags.includes('Autre')) {
        return [...existingTags, 'Autre'];
    }
    return existingTags;
};

const NewIdeaPage: NextPage = () => {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [formState, setFormState] = useState({
        title: '',
        description: '',
        author: '',
        tags: [] as string[],
        newCategory: '',
        isAnonymous: false,
        campus: 'Nice' as 'Nice' | 'Marseille' | 'Les deux'
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormState(prev => ({
            ...prev,
            [name]: value
        }));
        
        // Effacer les erreurs pour ce champ
        if (errors[name]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[name];
                return newErrors;
            });
        }
    };

    const handleCheckboxChange = (name: string, checked: boolean) => {
        setFormState(prev => ({
            ...prev,
            [name]: checked
        }));
    };

    const handleTagToggle = (tag: string) => {
        setFormState(prev => {
            if (prev.tags.includes(tag)) {
                return {
                    ...prev,
                    tags: prev.tags.filter(t => t !== tag)
                };
            } else {
                return {
                    ...prev,
                    tags: [...prev.tags, tag]
                };
            }
        });
    };

    const handleAddCustomTag = () => {
        if (formState.newCategory.trim() && !formState.tags.includes(formState.newCategory.trim())) {
            setFormState(prev => ({
                ...prev,
                tags: [...prev.tags, prev.newCategory.trim()],
                newCategory: ''
            }));
        }
    };

    const validateStep = (currentStep: number): boolean => {
        const newErrors: Record<string, string> = {};

        if (currentStep === 1) {
            if (!formState.title.trim()) {
                newErrors.title = "Le titre est requis";
            }
            
            if (!formState.description.trim()) {
                newErrors.description = "La description est requise";
            }
        }
        
        if (currentStep === 2) {
            if (formState.tags.length === 0) {
                newErrors.tags = "Sélectionnez au moins une catégorie";
            }
        }
        
        if (currentStep === 3) {
            if (!formState.author.trim() && !formState.isAnonymous) {
                newErrors.author = "Veuillez saisir votre nom ou cocher la case 'Poster anonymement'";
            }
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNext = () => {
        if (validateStep(step)) {
            setStep(prev => prev + 1);
        }
    };

    const handleBack = () => {
        setStep(prev => prev - 1);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (validateStep(step)) {
            setIsSubmitting(true);
            
            try {
                // Préparer l'objet idée
                const newIdea: NewIdea = {
                    title: formState.title,
                    description: formState.description,
                    author: formState.isAnonymous ? "Anonyme" : formState.author,
                    tags: formState.tags,
                    campus: formState.campus
                };
                
                // Soumettre l'idée via notre service
                ideaService.addIdea(newIdea);
                
                // Rediriger vers la page de classement après un court délai
                setTimeout(() => {
                    router.push('/classement');
                }, 1500);
            } catch (error) {
                console.error("Erreur lors de l'enregistrement de l'idée:", error);
                setErrors(prev => ({
                    ...prev,
                    submission: "Une erreur est survenue lors de la soumission de votre idée. Veuillez réessayer."
                }));
                setIsSubmitting(false);
            }
        }
    };

    const renderProgressBar = () => {
        return (
            <div className="w-full max-w-md mx-auto mb-10">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col items-center">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-500'}`}>1</div>
                        <span className="text-xs mt-1">Idée</span>
                    </div>
                    <div className={`flex-1 h-1 mx-2 ${step >= 2 ? 'bg-primary-600' : 'bg-gray-200'}`}></div>
                    <div className="flex flex-col items-center">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-500'}`}>2</div>
                        <span className="text-xs mt-1">Catégories</span>
                    </div>
                    <div className={`flex-1 h-1 mx-2 ${step >= 3 ? 'bg-primary-600' : 'bg-gray-200'}`}></div>
                    <div className="flex flex-col items-center">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step >= 3 ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-500'}`}>3</div>
                        <span className="text-xs mt-1">À propos</span>
                    </div>
                </div>
            </div>
        );
    };

    const renderStepOne = () => {
        return (
            <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
            >
                <div className="mb-8 text-center">
                    <h2 className="text-2xl font-bold mb-2">Partagez votre idée</h2>
                    <p className="text-gray-600">Décrivez votre idée pour que les autres puissent la comprendre.</p>
                </div>
                
                <div className="space-y-6">
                    <div>
                        <Label htmlFor="title" className="text-base">Titre de l'idée</Label>
                        <Input
                            id="title"
                            name="title"
                            value={formState.title}
                            onChange={handleChange}
                            placeholder="Un titre clair et concis pour votre idée"
                            className={`mt-1 ${errors.title ? 'border-red-500' : ''}`}
                        />
                        {errors.title && <p className="mt-1 text-sm text-red-500">{errors.title}</p>}
                    </div>
                    
                    <div>
                        <Label htmlFor="description" className="text-base">Description détaillée</Label>
                        <Textarea
                            id="description"
                            name="description"
                            value={formState.description}
                            onChange={handleChange}
                            placeholder="Expliquez votre idée. Quel problème résout-elle ? Comment fonctionne-t-elle ? Pourquoi est-elle innovante ?"
                            className={`mt-1 min-h-[200px] ${errors.description ? 'border-red-500' : ''}`}
                        />
                        {errors.description && <p className="mt-1 text-sm text-red-500">{errors.description}</p>}
                    </div>
                    
                    <div className="flex justify-end">
                        <Button 
                            onClick={handleNext}
                            className="px-8"
                        >
                            Suivant
                        </Button>
                    </div>
                </div>
            </motion.div>
        );
    };

    const renderStepTwo = () => {
        return (
            <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
            >
                <div className="mb-8 text-center">
                    <h2 className="text-2xl font-bold mb-2">Catégoriser votre idée</h2>
                    <p className="text-gray-600">Sélectionnez une ou plusieurs catégories qui correspondent à votre idée.</p>
                </div>
                
                <div className="space-y-6">
                    <div>
                        <Label className="text-base">Catégories</Label>
                        <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {getCategories().map(category => (
                                <button
                                    key={category}
                                    type="button"
                                    onClick={() => handleTagToggle(category)}
                                    className={`px-4 py-2 text-sm rounded-md transition-colors ${
                                        formState.tags.includes(category)
                                            ? 'bg-primary-100 text-primary-700 border-2 border-primary-500'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-transparent'
                                    }`}
                                >
                                    {category}
                                </button>
                            ))}
                        </div>
                        {errors.tags && <p className="mt-2 text-sm text-red-500">{errors.tags}</p>}
                    </div>
                    
                    <div>
                        <Label htmlFor="newCategory" className="text-base">Ajouter une nouvelle catégorie</Label>
                        <div className="flex mt-1">
                            <Input
                                id="newCategory"
                                name="newCategory"
                                value={formState.newCategory}
                                onChange={handleChange}
                                placeholder="Ex: Réalité Virtuelle"
                                className="rounded-r-none"
                            />
                            <Button 
                                onClick={handleAddCustomTag}
                                className="rounded-l-none"
                            >
                                Ajouter
                            </Button>
                        </div>
                    </div>
                    
                    <div className="flex justify-between">
                        <Button 
                            onClick={handleBack}
                            variant="outline"
                        >
                            Retour
                        </Button>
                        <Button 
                            onClick={handleNext}
                        >
                            Suivant
                        </Button>
                    </div>
                </div>
            </motion.div>
        );
    };

    const renderStepThree = () => {
        return (
            <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
            >
                <div className="mb-8 text-center">
                    <h2 className="text-2xl font-bold mb-2">À propos de vous</h2>
                    <p className="text-gray-600">Partagez-nous quelques informations vous concernant.</p>
                </div>
                
                <div className="space-y-6">
                    <div>
                        <Label htmlFor="campus" className="text-base">Campus concerné</Label>
                        <select
                            id="campus"
                            name="campus"
                            value={formState.campus}
                            onChange={handleChange}
                            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md"
                        >
                            <option value="Nice">Nice</option>
                            <option value="Marseille">Marseille</option>
                            <option value="Les deux">Les deux</option>
                        </select>
                    </div>

                    <div>
                        <div className="flex items-center space-x-2 mb-4">
                            <Checkbox 
                                id="isAnonymous" 
                                checked={formState.isAnonymous}
                                onCheckedChange={(checked) => handleCheckboxChange('isAnonymous', checked as boolean)}
                            />
                            <Label htmlFor="isAnonymous" className="cursor-pointer">Poster anonymement</Label>
                        </div>
                        
                        {!formState.isAnonymous && (
                            <>
                                <Label htmlFor="author" className="text-base">Votre nom</Label>
                                <Input
                                    id="author"
                                    name="author"
                                    value={formState.author}
                                    onChange={handleChange}
                                    placeholder="Ex: Marie Dupont"
                                    className={`mt-1 ${errors.author ? 'border-red-500' : ''}`}
                                />
                                {errors.author && <p className="mt-1 text-sm text-red-500">{errors.author}</p>}
                            </>
                        )}
                    </div>
                    
                    <div className="border p-4 rounded-lg bg-gray-50 mb-6">
                        <h3 className="font-medium mb-3">Récapitulatif de votre idée</h3>
                        <dl className="space-y-2">
                            <div>
                                <dt className="text-sm text-gray-500">Titre:</dt>
                                <dd className="font-medium">{formState.title}</dd>
                            </div>
                            <div>
                                <dt className="text-sm text-gray-500">Description:</dt>
                                <dd className="text-sm">{formState.description.substring(0, 100)}...</dd>
                            </div>
                            <div>
                                <dt className="text-sm text-gray-500">Catégories:</dt>
                                <dd>
                                    <div className="flex flex-wrap gap-1 mt-1">
                                        {formState.tags.map(tag => (
                                            <span 
                                                key={tag} 
                                                className="inline-block px-2 py-1 text-xs rounded-full bg-primary-100 text-primary-700"
                                            >
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                </dd>
                            </div>
                            <div>
                                <dt className="text-sm text-gray-500">Auteur:</dt>
                                <dd className="font-medium">{formState.isAnonymous ? "Anonyme" : formState.author || "Non spécifié"}</dd>
                            </div>
                            <div>
                                <dt className="text-sm text-gray-500">Campus:</dt>
                                <dd className="font-medium">{formState.campus}</dd>
                            </div>
                        </dl>
                    </div>
                    
                    {errors.submission && (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm mb-4">
                            {errors.submission}
                        </div>
                    )}
                    
                    <div className="flex justify-between">
                        <Button 
                            onClick={handleBack}
                            variant="outline"
                        >
                            Retour
                        </Button>
                        <Button 
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Soumission en cours...' : 'Soumettre mon idée'}
                        </Button>
                    </div>
                </div>
            </motion.div>
        );
    };

    return (
        <Layout>
            <Head>
                <title>Soumettre une idée | Centrale Méditerranée</title>
                <meta name="description" content="Soumettez votre idée innovante pour contribuer à la communauté Centrale Méditerranée" />
            </Head>
            
            <main className="container mx-auto px-4 py-12">
                <div className="max-w-2xl mx-auto">
                    <div className="text-center mb-12">
                        <h1 className="text-4xl font-bold mb-4">
                            <AnimatedGradientText>Soumettre une idée</AnimatedGradientText>
                        </h1>
                        <p className="text-lg text-gray-600">
                            Partagez votre idée innovante avec la communauté Centrale Méditerranée
                        </p>
                    </div>
                    
                    {renderProgressBar()}
                    
                    <div className="bg-white rounded-xl shadow-md p-6 md:p-8">
                        {step === 1 && renderStepOne()}
                        {step === 2 && renderStepTwo()}
                        {step === 3 && renderStepThree()}
                    </div>
                </div>
            </main>
        </Layout>
    );
};

export default NewIdeaPage; 