import { Idea } from '../../types/Idea'; // Assuming Idea type is in this path
import { format, formatDistanceToNowStrict } from 'date-fns';
import { fr } from 'date-fns/locale';

interface IdeaStatsProps {
  idea: Idea;
}

const StatCard: React.FC<{ title: string; value: string | number; icon?: JSX.Element; className?: string }> = ({ title, value, icon, className }) => (
  // Minimalist card: no explicit background, relies on parent for bg. Subtle bottom border.
  <div className={`py-4 ${className || ''}`}>
    {icon && <div className="mb-1 text-gray-400">{icon}</div>} 
    <dt className="text-xs font-normal text-gray-500 truncate">{title}</dt>
    <dd className="mt-0.5 text-xl font-medium text-gray-700">{value}</dd>
  </div>
);

const IdeaStats: React.FC<IdeaStatsProps> = ({ idea }) => {
  const submissionDate = new Date(idea.submissionDate);
  // Using a simpler format for distance, e.g., "3 jours" instead of "il y a 3 jours"
  const daysSinceSubmission = formatDistanceToNowStrict(submissionDate, { locale: fr, addSuffix: false, unit: 'day' });
  const formattedSubmissionDate = format(submissionDate, 'd MMM yyyy', { locale: fr });

  return (
    // Grid with subtle vertical dividers between items on larger screens
    <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4 sm:gap-x-8">
      <StatCard 
        title="Upvotes"
        value={idea.upvotes} 
        // Smaller, monochrome icon
        icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" /></svg>}
        className="sm:border-r sm:border-gray-200 last:sm:border-r-0"
      />
      <StatCard 
        title="Proposé le"
        value={formattedSubmissionDate} 
        icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
        className="sm:border-r sm:border-gray-200 last:sm:border-r-0"
      />
      <StatCard 
        title="En ligne (jrs)" // More concise title
        value={daysSinceSubmission.replace(/[^0-9]/g, '')} // Extract just the number of days
        icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} 
        className="sm:border-r sm:border-gray-200 last:sm:border-r-0"
      />
      <StatCard 
        title="Étapes Projet"
        value={idea.progressSteps?.length || 0} 
        icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>} 
        className="last:sm:border-r-0"
      />
    </div>
  );
};

export default IdeaStats; 