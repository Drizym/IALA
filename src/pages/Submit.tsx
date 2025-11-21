import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import ideaService, { NewIdea } from '../services/IdeaService';
import { motion, AnimatePresence } from 'framer-motion';

const SubmitPage: React.FC = () => {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const formContainerRef = useRef<HTMLDivElement>(null);
  const [formData, setFormData] = useState<NewIdea>({
    title: '',
    description: '',
    author: '',
    tags: [],
    campus: 'Les deux'
  });
  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [animationStage, setAnimationStage] = useState<'idle' | 'freeze' | 'envelope' | 'closing' | 'flying'>('idle');
  const [formRect, setFormRect] = useState({ width: 0, height: 0, top: 0, left: 0 });
  
  // Gérer les changements dans les champs du formulaire
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Effacer l'erreur pour ce champ si l'utilisateur commence à le modifier
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  // Ajouter un tag
  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }));
      setTagInput('');
    }
  };

  // Gérer l'ajout de tag avec la touche Entrée
  const handleTagKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  // Supprimer un tag
  const handleRemoveTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  // Valider le formulaire
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Le titre est requis';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'La description est requise';
    } else if (formData.description.trim().length < 50) {
      newErrors.description = 'La description doit contenir au moins 50 caractères';
    }

    if (!formData.author.trim()) {
      newErrors.author = 'Le nom de l\'auteur est requis';
    }

    if (formData.tags.length === 0) {
      newErrors.tags = 'Au moins une catégorie est requise';
    }
    
    if (!formData.campus) {
      newErrors.campus = 'Veuillez sélectionner un campus';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Fonction pour forcer l'animation manuellement 
  const triggerAnimation = () => {
    console.log("Animation déclenchée manuellement");
    // Capturer les dimensions avant de commencer l'animation
    if (formContainerRef.current) {
      const rect = formContainerRef.current.getBoundingClientRect();
      setFormRect({
        width: rect.width,
        height: rect.height,
        top: rect.top,
        left: rect.left
      });
    }
    setSubmitSuccess(true);
    setAnimationStage('freeze');
    
    // Enchaîner les étapes manuellement avec des délais
    setTimeout(() => setAnimationStage('envelope'), 500);
    setTimeout(() => setAnimationStage('closing'), 1500);
    setTimeout(() => setAnimationStage('flying'), 2500);
    setTimeout(() => router.push('/explore'), 4000);
  };

  // Soumettre le formulaire
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Formulaire soumis, validation en cours...");
    
    if (validateForm()) {
      setIsSubmitting(true);
      
      try {
        // Ajouter l'idée via le service
        ideaService.addIdea(formData);
        console.log("Idée ajoutée avec succès, démarrage de l'animation...");
        
        // Déclencher l'animation directement sans attendre les useEffect
        triggerAnimation();
      } catch (error) {
        console.error('Erreur lors de la soumission de l\'idée:', error);
        setErrors(prev => ({ ...prev, submit: 'Une erreur est survenue lors de la soumission de l\'idée.' }));
        setIsSubmitting(false);
      }
    }
  };

  // Capturer les dimensions et la position du formulaire
  useEffect(() => {
    console.log("Animation stage changed to:", animationStage);
    
    if (animationStage === 'freeze' && formContainerRef.current) {
      console.log("Capturing form dimensions");
      const rect = formContainerRef.current.getBoundingClientRect();
      console.log("Form dimensions:", rect);
      
      setFormRect({
        width: rect.width,
        height: rect.height,
        top: rect.top,
        left: rect.left
      });
      
      // Passer à l'étape suivante
      console.log("Scheduling transition to 'envelope' stage");
      setTimeout(() => {
        console.log("Transitioning to 'envelope' stage");
        setAnimationStage('envelope');
      }, 200);
    }
  }, [animationStage]);

  // Assurer la progression de l'animation
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    
    if (animationStage === 'envelope') {
      console.log("In 'envelope' stage, scheduling transition to 'closing'");
      timeoutId = setTimeout(() => {
        console.log("Transitioning to 'closing' stage");
        setAnimationStage('closing');
      }, 1000);
    }
    else if (animationStage === 'closing') {
      console.log("In 'closing' stage, scheduling transition to 'flying'");
      timeoutId = setTimeout(() => {
        console.log("Transitioning to 'flying' stage");
        setAnimationStage('flying');
      }, 1000);
    }
    else if (animationStage === 'flying') {
      console.log("In 'flying' stage, scheduling navigation");
      timeoutId = setTimeout(() => {
        console.log("Navigating to /explore");
        router.push('/explore');
      }, 1500);
    }
    
    // Nettoyage du timeout si le composant est démonté ou l'état change
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [animationStage, router]);

  // Forcer le focus sur le formulaire pour s'assurer que les événements sont captés
  useEffect(() => {
    if (formRef.current) {
      const submitButton = formRef.current.querySelector('button[type="submit"]');
      if (submitButton) {
        (submitButton as HTMLElement).focus();
      }
    }
  }, []);

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-8 relative">
        {/* Debug info - à supprimer en production */}
        {process.env.NODE_ENV === 'development' && (
          <div className="fixed bottom-4 right-4 bg-white p-2 border border-gray-300 rounded shadow-md z-50 text-xs">
            <div>Animation: {animationStage}</div>
            <div>Success: {submitSuccess ? 'Yes' : 'No'}</div>
          </div>
        )}
        
        {/* Formulaire réel qui se transforme en enveloppe */}
        <div 
          ref={formContainerRef}
          className={`${animationStage !== 'idle' ? 'fixed z-50' : 'relative'}`}
          style={
            animationStage !== 'idle' 
              ? { 
                  width: formRect.width, 
                  height: formRect.height,
                  top: animationStage === 'flying' 
                    ? '-100vh' 
                    : animationStage === 'freeze' || animationStage === 'envelope' || animationStage === 'closing'
                      ? formRect.top 
                      : 'auto',
                  left: animationStage === 'flying' 
                    ? '150vw' 
                    : animationStage === 'freeze' || animationStage === 'envelope' || animationStage === 'closing'
                      ? formRect.left 
                      : 'auto',
                  transition: animationStage === 'flying' 
                    ? 'top 1.5s cubic-bezier(0.22, 1, 0.36, 1), left 1.5s cubic-bezier(0.22, 1, 0.36, 1), transform 1.5s cubic-bezier(0.22, 1, 0.36, 1)' 
                    : '',
                  transform: animationStage === 'flying' 
                    ? 'rotate(30deg) scale(0.5)' 
                    : 'rotate(0) scale(1)'
                } 
              : {}
          }
        >
          <div className={`bg-white rounded-xl shadow-md p-6 md:p-8 transition-all duration-500 overflow-hidden
                          ${animationStage === 'envelope' ? 'bg-brand-light border-4 border-brand-primary' : ''}
                          ${animationStage === 'closing' || animationStage === 'flying' ? 'bg-brand-light border-4 border-brand-primary' : ''}
                        `}
          >
            {/* Rabat supérieur de l'enveloppe */}
            {(animationStage === 'envelope' || animationStage === 'closing' || animationStage === 'flying') && (
              <div 
                className="absolute top-0 left-0 w-full h-16 bg-brand-primary origin-bottom transition-transform duration-1000"
                style={{ 
                  transformStyle: 'preserve-3d',
                  transform: animationStage === 'closing' || animationStage === 'flying' 
                    ? 'rotateX(-180deg)' 
                    : 'rotateX(0deg)',
                  zIndex: 10
                }}
              >
                {/* Timbre */}
                <div className="absolute top-2 right-4 w-12 h-16 bg-red-100 border border-red-300 flex items-center justify-center">
                  <div className="text-xs text-red-500 font-bold">IDÉE</div>
                </div>
                
                {/* Badge de campus */}
                <div className="absolute top-2 left-4 max-w-24 bg-blue-100 border border-blue-300 px-2 py-1 rounded-sm flex items-center justify-center">
                  <div className="text-xs text-blue-700 font-medium truncate">{formData.campus}</div>
                </div>
              </div>
            )}

            {/* Rabats latéraux qui apparaissent lors de la fermeture */}
            {(animationStage === 'closing' || animationStage === 'flying') && (
              <>
                {/* Rabat gauche */}
                <div className="absolute top-16 left-0 w-1/4 h-[calc(100%-16px)] bg-brand-primary z-10 origin-right"
                  style={{ 
                    transform: 'rotateY(-45deg)',
                    opacity: 0.9
                  }}
                />
                
                {/* Rabat droit */}
                <div className="absolute top-16 right-0 w-1/4 h-[calc(100%-16px)] bg-brand-primary z-10 origin-left"
                  style={{ 
                    transform: 'rotateY(45deg)',
                    opacity: 0.9
                  }}
                />
              </>
            )}

            <h1 className={`text-3xl font-bold mb-6 transition-all duration-500
                          ${animationStage === 'envelope' || animationStage === 'closing' || animationStage === 'flying' 
                            ? 'text-center text-brand-primary' 
                            : 'text-neutral-800'}`}>
              {submitSuccess ? "Idée soumise avec succès !" : "Soumettre une idée"}
            </h1>
            
            {submitSuccess ? (
              <div className="text-center">
                <div className="mb-4">
                  <div className="text-xl font-medium text-brand-primary mb-2">{formData.title}</div>
                  <div className="text-sm text-gray-600 line-clamp-3 mb-3">{formData.description}</div>
                  <div className="flex flex-wrap justify-center gap-1 mb-2">
                    {formData.tags.map((tag, index) => (
                      <span key={index} className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="text-right text-xs text-gray-500 mb-2">
                    Par {formData.author}
                  </div>
                  <div className="text-center text-xs font-medium text-primary-600 bg-primary-50 py-1 px-2 rounded inline-block">
                    Campus: {formData.campus}
                  </div>
                </div>
                
                <p className={`text-brand-primary font-medium mb-2 transition-all
                              ${animationStage === 'envelope' ? 'opacity-100' : 'opacity-0'}`}>
                  Préparation de l'envoi...
                </p>
                <p className={`text-brand-primary font-medium mb-2 transition-all
                              ${animationStage === 'closing' ? 'opacity-100' : 'opacity-0'}`}>
                  Fermeture de l'enveloppe...
                </p>
                <p className={`text-brand-primary font-medium mb-2 transition-all
                              ${animationStage === 'flying' ? 'opacity-100' : 'opacity-0'}`}>
                  Envoi en cours...
                </p>
              </div>
            ) : (
              <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
                {errors.submit && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
                    {errors.submit}
                  </div>
                )}
                
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-neutral-700 mb-1">
                    Titre de l'idée <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors ${
                      errors.title ? 'border-red-300 bg-red-50' : 'border-neutral-300'
                    }`}
                  />
                  {errors.title && (
                    <p className="mt-1 text-sm text-red-600">{errors.title}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-neutral-700 mb-1">
                    Description <span className="text-red-500">*</span>
                    <span className="text-neutral-500 font-normal ml-2">(min. 50 caractères)</span>
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={5}
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors ${
                      errors.description ? 'border-red-300 bg-red-50' : 'border-neutral-300'
                    }`}
                  />
                  {errors.description && (
                    <p className="mt-1 text-sm text-red-600">{errors.description}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="author" className="block text-sm font-medium text-neutral-700 mb-1">
                    Votre nom <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="author"
                    name="author"
                    value={formData.author}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors ${
                      errors.author ? 'border-red-300 bg-red-50' : 'border-neutral-300'
                    }`}
                  />
                  {errors.author && (
                    <p className="mt-1 text-sm text-red-600">{errors.author}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-3">
                    Campus concerné <span className="text-red-500">*</span>
                  </label>
                  
                  <h3 className="text-lg font-medium text-gray-800 mb-2">Sélectionnez le campus concerné par votre idée</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div 
                      className={`p-4 rounded-lg text-center cursor-pointer transition-all duration-200 ${
                        formData.campus === 'Nice' 
                          ? 'bg-blue-100 border-2 border-blue-500 shadow-md' 
                          : 'bg-gray-100 border border-gray-200 hover:bg-blue-50'
                      }`}
                      onClick={() => setFormData(prev => ({ ...prev, campus: 'Nice' }))}
                    >
                      <h4 className="font-medium">Nice</h4>
                    </div>
                    
                    <div 
                      className={`p-4 rounded-lg text-center cursor-pointer transition-all duration-200 ${
                        formData.campus === 'Marseille' 
                          ? 'bg-blue-100 border-2 border-blue-500 shadow-md' 
                          : 'bg-gray-100 border border-gray-200 hover:bg-blue-50'
                      }`}
                      onClick={() => setFormData(prev => ({ ...prev, campus: 'Marseille' }))}
                    >
                      <h4 className="font-medium">Marseille</h4>
                    </div>
                    
                    <div 
                      className={`p-4 rounded-lg text-center cursor-pointer transition-all duration-200 ${
                        formData.campus === 'Les deux' 
                          ? 'bg-blue-100 border-2 border-blue-500 shadow-md' 
                          : 'bg-gray-100 border border-gray-200 hover:bg-blue-50'
                      }`}
                      onClick={() => setFormData(prev => ({ ...prev, campus: 'Les deux' }))}
                    >
                      <h4 className="font-medium">Les deux campus</h4>
                    </div>
                  </div>
                  
                  {errors.campus && (
                    <p className="mt-1 text-sm text-red-600">{errors.campus}</p>
                  )}
                </div>
                
                {/* Nouvelle section pour les détails du campus */}
                <div className="border-t border-gray-200 pt-6">
                  <label className="block text-xl font-medium text-gray-800 mb-3">
                    Détails du Campus
                  </label>
                  
                  <h3 className="text-lg font-medium text-gray-800 mb-2">Précisez le lieu ou l'espace concerné par votre idée</h3>
                  
                  <div className="bg-blue-50 p-4 rounded-lg mb-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="campus-location" className="block text-sm font-medium text-gray-700 mb-1">
                          Emplacement spécifique
                        </label>
                        <input
                          type="text"
                          id="campus-location"
                          placeholder="Ex: Bibliothèque, Restaurant U, Salle TP, etc."
                          className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 border-blue-300 bg-white"
                          onChange={(e) => {
                            const value = e.target.value;
                            // Stocker comme un tag préfixé pour pouvoir le distinguer
                            if (value.trim()) {
                              const locationTag = `Lieu: ${value.trim()}`;
                              if (!formData.tags.includes(locationTag)) {
                                // Supprimer les anciens tags de lieu s'il y en a
                                const filteredTags = formData.tags.filter(tag => !tag.startsWith('Lieu:'));
                                setFormData(prev => ({
                                  ...prev,
                                  tags: [...filteredTags, locationTag]
                                }));
                              }
                            }
                          }}
                        />
                      </div>
                      
                      <div>
                        <label htmlFor="campus-audience" className="block text-sm font-medium text-gray-700 mb-1">
                          Public concerné
                        </label>
                        <select
                          id="campus-audience"
                          className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 border-blue-300 bg-white"
                          onChange={(e) => {
                            const value = e.target.value;
                            if (value) {
                              const audienceTag = `Public: ${value}`;
                              const filteredTags = formData.tags.filter(tag => !tag.startsWith('Public:'));
                              setFormData(prev => ({
                                ...prev,
                                tags: value !== "none" 
                                  ? [...filteredTags, audienceTag] 
                                  : filteredTags
                              }));
                            }
                          }}
                        >
                          <option value="none">Sélectionner un public</option>
                          <option value="Étudiants">Étudiants</option>
                          <option value="Enseignants">Enseignants</option>
                          <option value="Personnel administratif">Personnel administratif</option>
                          <option value="Visiteurs">Visiteurs</option>
                          <option value="Tous">Tous</option>
                        </select>
                      </div>
                    </div>
                    
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Type d'espace
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {['Bâtiment', 'Extérieur', 'Virtuel', 'Salle de cours', 'Espace commun', 'Zone technique'].map(spaceType => (
                          <div 
                            key={spaceType}
                            className={`p-2 rounded cursor-pointer text-center text-sm transition-all ${
                              formData.tags.includes(`Espace: ${spaceType}`) 
                                ? 'bg-blue-200 border border-blue-400' 
                                : 'bg-white border border-blue-200 hover:bg-blue-50'
                            }`}
                            onClick={() => {
                              const spaceTag = `Espace: ${spaceType}`;
                              if (formData.tags.includes(spaceTag)) {
                                handleRemoveTag(spaceTag);
                              } else {
                                setFormData(prev => ({
                                  ...prev,
                                  tags: [...prev.tags, spaceTag]
                                }));
                              }
                            }}
                          >
                            {spaceType}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-3">
                    Catégories <span className="text-red-500">*</span>
                  </label>
                  
                  <h3 className="text-lg font-medium text-gray-800 mb-2">Sélectionnez une ou plusieurs catégories qui correspondent à votre idée.</h3>
                  
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
                    <div 
                      className={`p-4 rounded-lg text-center cursor-pointer transition-all duration-200 ${
                        formData.tags.includes('Campus') 
                          ? 'bg-blue-100 border-2 border-blue-500 shadow-md' 
                          : 'bg-gray-100 border border-gray-200 hover:bg-blue-50'
                      }`}
                      onClick={() => {
                        if (formData.tags.includes('Campus')) {
                          handleRemoveTag('Campus');
                        } else {
                          setFormData(prev => ({ ...prev, tags: [...prev.tags, 'Campus'] }));
                        }
                      }}
                    >
                      <h4 className="font-medium">Campus</h4>
                    </div>
                    
                    <div 
                      className={`p-4 rounded-lg text-center cursor-pointer transition-all duration-200 ${
                        formData.tags.includes('Développement Durable') 
                          ? 'bg-blue-100 border-2 border-blue-500 shadow-md' 
                          : 'bg-gray-100 border border-gray-200 hover:bg-blue-50'
                      }`}
                      onClick={() => {
                        if (formData.tags.includes('Développement Durable')) {
                          handleRemoveTag('Développement Durable');
                        } else {
                          setFormData(prev => ({ ...prev, tags: [...prev.tags, 'Développement Durable'] }));
                        }
                      }}
                    >
                      <h4 className="font-medium">Développement Durable</h4>
                    </div>
                    
                    <div 
                      className={`p-4 rounded-lg text-center cursor-pointer transition-all duration-200 ${
                        formData.tags.includes('Innovation') 
                          ? 'bg-blue-100 border-2 border-blue-500 shadow-md' 
                          : 'bg-gray-100 border border-gray-200 hover:bg-blue-50'
                      }`}
                      onClick={() => {
                        if (formData.tags.includes('Innovation')) {
                          handleRemoveTag('Innovation');
                        } else {
                          setFormData(prev => ({ ...prev, tags: [...prev.tags, 'Innovation'] }));
                        }
                      }}
                    >
                      <h4 className="font-medium">Innovation</h4>
                    </div>
                    
                    <div 
                      className={`p-4 rounded-lg text-center cursor-pointer transition-all duration-200 ${
                        formData.tags.includes('Numérique') 
                          ? 'bg-blue-100 border-2 border-blue-500 shadow-md' 
                          : 'bg-gray-100 border border-gray-200 hover:bg-blue-50'
                      }`}
                      onClick={() => {
                        if (formData.tags.includes('Numérique')) {
                          handleRemoveTag('Numérique');
                        } else {
                          setFormData(prev => ({ ...prev, tags: [...prev.tags, 'Numérique'] }));
                        }
                      }}
                    >
                      <h4 className="font-medium">Numérique</h4>
                    </div>
                    
                    <div 
                      className={`p-4 rounded-lg text-center cursor-pointer transition-all duration-200 ${
                        formData.tags.includes('Vie Étudiante') 
                          ? 'bg-blue-100 border-2 border-blue-500 shadow-md' 
                          : 'bg-gray-100 border border-gray-200 hover:bg-blue-50'
                      }`}
                      onClick={() => {
                        if (formData.tags.includes('Vie Étudiante')) {
                          handleRemoveTag('Vie Étudiante');
                        } else {
                          setFormData(prev => ({ ...prev, tags: [...prev.tags, 'Vie Étudiante'] }));
                        }
                      }}
                    >
                      <h4 className="font-medium">Vie Étudiante</h4>
                    </div>
                    
                    <div 
                      className={`p-4 rounded-lg text-center cursor-pointer transition-all duration-200 ${
                        formData.tags.includes('Service') 
                          ? 'bg-blue-100 border-2 border-blue-500 shadow-md' 
                          : 'bg-gray-100 border border-gray-200 hover:bg-blue-50'
                      }`}
                      onClick={() => {
                        if (formData.tags.includes('Service')) {
                          handleRemoveTag('Service');
                        } else {
                          setFormData(prev => ({ ...prev, tags: [...prev.tags, 'Service'] }));
                        }
                      }}
                    >
                      <h4 className="font-medium">Service</h4>
                    </div>
                  </div>
                  
                  <div className="border-t border-gray-200 pt-4">
                    <h4 className="font-medium text-sm mb-2">Catégories sélectionnées:</h4>
                    <div className="flex flex-wrap gap-2">
                      {formData.tags.map(tag => (
                        <div key={tag} className="bg-primary-50 text-primary-700 px-3 py-1 rounded-full flex items-center text-sm">
                          {tag}
                          <button
                            type="button"
                            onClick={() => handleRemoveTag(tag)}
                            className="ml-2 text-primary-400 hover:text-primary-600 focus:outline-none"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex mt-4">
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={handleTagKeyDown}
                      placeholder="Ajouter une autre catégorie..."
                      className="flex-grow px-4 py-2 border rounded-l-lg focus:outline-none focus:ring-2 focus:ring-primary-500 border-neutral-300"
                    />
                    <button
                      type="button"
                      onClick={handleAddTag}
                      className="bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-r-lg transition-colors"
                    >
                      Ajouter
                    </button>
                  </div>
                  
                  {errors.tags && (
                    <p className="mt-1 text-sm text-red-600">{errors.tags}</p>
                  )}
                </div>
                
                <div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-6 rounded-lg transition-colors flex justify-center items-center disabled:opacity-70 disabled:cursor-not-allowed"
                    onClick={(e) => {
                      // Ce gestionnaire supplémentaire s'assure que le clic est capturé
                      console.log("Button clicked directly");
                      // Ne pas appeler triggerAnimation() ici car le handleSubmit le fera
                    }}
                    onDoubleClick={(e) => {
                      // Solution de secours en cas de double-clic si l'animation ne se déclenche pas
                      console.log("Double click détecté - déclenchement forcé de l'animation");
                      if (!submitSuccess) {
                        e.preventDefault();
                        ideaService.addIdea(formData);
                        triggerAnimation();
                      }
                    }}
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Soumission en cours...
                      </>
                    ) : (
                      "Soumettre mon idée"
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
        
        {/* Un espace vide de la même taille que le formulaire pour maintenir la mise en page */}
        {animationStage !== 'idle' && (
          <div style={{ height: formRect.height }} />
        )}
        
        {/* Overlay semi-transparent quand l'animation est en cours */}
        {animationStage !== 'idle' && (
          <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-40" />
        )}
      </div>
    </Layout>
  );
};

export default SubmitPage;