import ideasData from '../data/ideas.json';
import { v4 as uuidv4 } from 'uuid';
import { Idea } from '../types/Idea';

export interface NewIdea {
  title: string;
  description: string;
  author: string;
  tags: string[];
  campus: 'Nice' | 'Marseille' | 'Les deux';
}

export type SortOption = 'upvotes' | 'date' | 'title';

class IdeaService {
  private ideas: Idea[] = this.initializeIdeas();
  // Garder une trace des idées upvotées par l'utilisateur
  private upvotedIdeas: Set<string> = new Set();

  // Initialiser les idées en convertissant les likes et votes en upvotes
  private initializeIdeas(): Idea[] {
    // Ensure ideasData is treated as an array of the new Idea type
    const rawIdeas: any[] = (ideasData as any).ideas;

    return rawIdeas.map(idea => {
      // Convertir les votes et likes en upvotes if they exist
      const totalUpvotes = (idea.likes || 0) + (idea.votes || 0) + (idea.upvotes || 0);
      
      // Ensure id is a string
      const idStr = String(idea.id);

      // Ensure submissionDate and progressSteps exist, providing defaults if not
      const submissionDateStr = idea.submissionDate || new Date().toISOString();
      const progressStepsArr = idea.progressSteps || [];

      // Create a new idea without the properties votes and likes, and with correct types
      const { votes, likes, date, campus, ...ideaCore } = idea;
      return {
        ...ideaCore,
        id: idStr,
        upvotes: totalUpvotes,
        submissionDate: submissionDateStr,
        progressSteps: progressStepsArr,
        // Keep author, description, tags, title which are already part of ideaCore
      } as Idea;
    });
  }

  // Récupérer toutes les idées
  getAllIdeas(): Idea[] {
    return this.ideas;
  }

  // Récupérer une idée par son ID
  getIdeaById(id: string): Idea | undefined {
    return this.getAllIdeas().find(idea => idea.id === id);
  }

  // Récupérer les idées triées selon l'option choisie
  getSortedIdeas(sortBy: SortOption = 'upvotes'): Idea[] {
    const ideasToSort = [...this.getAllIdeas()]; // Use a mutable copy
    
    switch(sortBy) {
      case 'upvotes':
        return ideasToSort.sort((a, b) => b.upvotes - a.upvotes);
      case 'date':
        // Sort by submissionDate (ISO string), most recent first
        return ideasToSort.sort((a, b) => new Date(b.submissionDate).getTime() - new Date(a.submissionDate).getTime());
      case 'title':
        return ideasToSort.sort((a, b) => a.title.localeCompare(b.title));
      default:
        return ideasToSort;
    }
  }

  // Filtrer les idées par tag
  getIdeasByTag(tag: string): Idea[] {
    return this.getAllIdeas().filter(idea => 
      idea.tags.some(t => t.toLowerCase() === tag.toLowerCase())
    );
  }

  // Rechercher des idées par mot-clé
  searchIdeas(searchTerm: string): Idea[] {
    const term = searchTerm.toLowerCase();
    return this.getAllIdeas().filter(idea => 
      idea.title.toLowerCase().includes(term) || 
      idea.description.toLowerCase().includes(term) ||
      idea.author.toLowerCase().includes(term) ||
      idea.tags.some(tag => tag.toLowerCase().includes(term))
    );
  }

  // Obtenir tous les tags uniques
  getAllTags(): string[] {
    const allTags = this.getAllIdeas().flatMap(idea => idea.tags);
    return Array.from(new Set(allTags));
  }

  // Obtenir les idées filtrées et triées
  getFilteredAndSortedIdeas(
    searchTerm: string = '',
    filterTag: string | null = null,
    sortBy: SortOption = 'upvotes'
  ): Idea[] {
    let filtered = [...this.getAllIdeas()]; // Use a mutable copy
    
    // Filtrer par terme de recherche
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(idea => 
        idea.title.toLowerCase().includes(term) || 
        idea.description.toLowerCase().includes(term) ||
        idea.author.toLowerCase().includes(term) ||
        idea.tags.some(tag => tag.toLowerCase().includes(term))
      );
    }
    
    // Filtrer par tag
    if (filterTag) {
      filtered = filtered.filter(idea => 
        idea.tags.some(tag => tag === filterTag)
      );
    }
    
    // Trier les idées
    switch(sortBy) {
      case 'upvotes':
        return filtered.sort((a, b) => b.upvotes - a.upvotes);
      case 'date':
        // Sort by submissionDate (ISO string), most recent first
        return filtered.sort((a, b) => new Date(b.submissionDate).getTime() - new Date(a.submissionDate).getTime());
      case 'title':
        return filtered.sort((a, b) => a.title.localeCompare(b.title));
      default:
        return filtered;
    }
  }

  // Ajouter une nouvelle idée
  addIdea(newIdea: NewIdea): Idea {
    const newId = uuidv4(); // Generate a string UUID
    
    const idea: Idea = {
      id: newId,
      title: newIdea.title,
      description: newIdea.description,
      author: newIdea.author,
      submissionDate: new Date().toISOString(), // Current date in ISO format
      upvotes: 0,
      tags: newIdea.tags,
      progressSteps: [], // Initialize with empty progress steps
      // 'date' and 'campus' fields are no longer part of the core Idea interface from types/Idea.ts
      // If 'campus' is still needed, it should be added to the global Idea interface and NewIdea interface
    };
    
    this.ideas.push(idea);
    // console.log('Nouvelle idée ajoutée:', idea); // Uncomment for debugging if needed
    
    return idea;
  }

  // Upvoter une idée
  upvoteIdea(id: string): Idea | undefined {
    const idea = this.getIdeaById(id);
    if (idea) {
      idea.upvotes += 1;
      this.upvotedIdeas.add(id);
      return idea;
    }
    return undefined;
  }

  // Retirer un upvote d'une idée
  removeUpvote(id: string): Idea | undefined {
    const idea = this.getIdeaById(id);
    if (idea && idea.upvotes > 0) {
      idea.upvotes -= 1;
      this.upvotedIdeas.delete(id);
      return idea;
    }
    return undefined;
  }

  // Basculer l'upvote d'une idée (ajouter si pas d'upvote, retirer si déjà upvoté)
  toggleUpvote(id: string): { idea: Idea | undefined, upvoted: boolean } {
    const isUpvoted = this.isIdeaUpvoted(id);
    const ideaToUpdate = this.getIdeaById(id);
    let updatedIdea: Idea | undefined;

    if (ideaToUpdate) {
      if (isUpvoted) {
        ideaToUpdate.upvotes = Math.max(0, ideaToUpdate.upvotes - 1);
        this.upvotedIdeas.delete(id);
        updatedIdea = ideaToUpdate;
      } else {
        ideaToUpdate.upvotes += 1;
        this.upvotedIdeas.add(id);
        updatedIdea = ideaToUpdate;
      }
    }
    return { idea: updatedIdea, upvoted: updatedIdea ? !isUpvoted : false };
  }

  // Vérifier si une idée est upvotée par l'utilisateur actuel
  isIdeaUpvoted(id: string): boolean {
    return this.upvotedIdeas.has(id);
  }
}

// Créer une instance unique du service
const ideaService = new IdeaService();

export default ideaService; 