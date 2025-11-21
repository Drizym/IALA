export interface Idea {
  id: string;
  title: string;
  description: string;
  author: string;
  tags: string[];
  upvotes: number;
  date?: string; // Maintained for now for existing data, but new dates should use submissionDate & progressSteps
  submissionDate: string; // ISO string format for the idea's submission date
  progressSteps: Array<{
    name: string; // Name of the progress step
    date: string;  // ISO string format for when this step was achieved/logged
  }>;
} 