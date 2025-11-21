import React, { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import Link from 'next/link';
import { Idea } from '../types/Idea';

// Commented out unused interfaces, assuming IdeaCardProps is the one in use
// interface Comment {
//     id: number;
//     author: string;
//     text: string;
//     date: string;
// }

interface IdeaCardProps {
  idea: Idea;
  onToggleUpvote: (id: string) => void;
  isUpvoted: boolean;
}

const IdeaCard: React.FC<IdeaCardProps> = ({ idea, onToggleUpvote, isUpvoted }) => {
  const { id, title, description, author, submissionDate, upvotes, tags } = idea;
  
  const formattedDate = submissionDate 
    ? formatDistanceToNow(new Date(submissionDate), { addSuffix: true, locale: fr })
    : 'Date inconnue';

  const [currentUpvotes, setCurrentUpvotes] = useState(upvotes);
  const [hasUpvoted, setHasUpvoted] = useState(isUpvoted);

  useEffect(() => {
    setHasUpvoted(isUpvoted);
  }, [isUpvoted]);

  useEffect(() => {
    setCurrentUpvotes(upvotes);
  }, [upvotes]);

  const handleUpvoteClick = (e: React.MouseEvent) => {
    e.stopPropagation(); 
    e.preventDefault(); 
    onToggleUpvote(id);
  };

  const truncatedDescription = description.length > 90 
      ? `${description.substring(0, 90)}...` 
      : description;

  return (
    <Link 
      href={`/idea/${id}`}
      className="group flex flex-col bg-white border border-gray-200 rounded-lg hover:border-gray-300 transition-colors duration-200 h-full overflow-hidden"
    >
      <div className="p-4 flex-grow">
        <h3 className="text-base font-medium text-gray-800 group-hover:text-primary transition-colors mb-1.5 break-words">{title}</h3>
        <p className="text-gray-500 text-xs mb-2.5 break-words line-clamp-3">{truncatedDescription}</p>
        
        {tags && tags.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-1">
            {tags.slice(0, 2).map(tag => (
              <span 
                key={tag} 
                className="text-2xs font-normal text-gray-500 border border-gray-200 px-2 py-0.5 rounded-md"
                title={tag}
              >
                {tag}
              </span>
            ))}
            {tags.length > 2 && (
              <span className="text-2xs font-normal text-gray-500 border border-gray-200 px-2 py-0.5 rounded-md">
                + {tags.length - 2}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 flex justify-between items-center">
        <div>
            <p className="text-2xs text-gray-500">Par : <span className="font-medium text-gray-600">{author}</span></p>
            <p className="text-2xs text-gray-400">{formattedDate}</p>
        </div>
        <button 
          onClick={handleUpvoteClick}
          className={`flex items-center justify-center px-2.5 py-1 rounded-md transition-all duration-200 text-xs 
                      ${hasUpvoted 
                        ? 'bg-primary-lightest text-primary font-medium' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          aria-label={hasUpvoted ? 'Retirer l\'upvote' : 'Donner un upvote'}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className={`h-3.5 w-3.5 mr-1 ${hasUpvoted ? 'text-primary' : 'text-gray-500'}`} viewBox="0 0 20 20" fill="currentColor">
            <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
          </svg>
          <span className="font-normal">{currentUpvotes}</span>
        </button>
      </div>
    </Link>
  );
};

export default IdeaCard;