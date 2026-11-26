export type Language = 'en' | 'roman_urdu' | 'ur';

export type EducationLevel = 
  | 'Matric (Class 9-10)'
  | 'Intermediate (FSc / FA / ICS)'
  | 'O-Level (Cambridge)'
  | 'A-Level (Cambridge)'
  | 'Undergraduate'
  | 'General';

export interface SubjectItem {
  id: string;
  name: string;
  urduName?: string;
  category: 'Science' | 'STEM' | 'Humanities' | 'Languages';
  description: string;
  iconName: string;
  accentColor: string;
  chaptersCount: number;
  sampleTopics: string[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  timestamp: string;
  subject?: string;
  language?: Language;
  structuredAnswer?: {
    simpleExplanation: string;
    example: string;
    importantPoints: string[];
    quickRevision: string;
    urduSummary?: string;
  };
  attachments?: {
    type: 'image';
    url: string;
    caption?: string;
  }[];
}

export interface QuizQuestion {
  id: string;
  subject: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ExamConfig {
  subject: string;
  level: string;
  chapter: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  questionCount: number;
}

export interface ExamResult {
  score: number;
  totalQuestions: number;
  correct: number;
  wrong: number;
  timeSpent: string;
  topicsToImprove: string[];
  performanceSummary: string;
}

export interface NoteItem {
  id: string;
  title: string;
  subject: string;
  originalText: string;
  summary: string;
  keyPoints: string[];
  flashcards: { front: string; back: string }[];
  date: string;
}

export interface StudyPlanDay {
  day: string;
  dateStr?: string;
  subject: string;
  topic: string;
  duration: string;
  status: 'completed' | 'in-progress' | 'scheduled';
}

export interface SavedItem {
  id: string;
  title: string;
  content: string;
  subject?: string;
  date: string;
  type: 'question' | 'explanation' | 'note';
}

export interface ConversationSummary {
  id: string;
  title: string;
  subject?: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
}

export type UserPlan = 'guest' | 'free' | 'premium';

export interface UserProfile {
  id?: string;
  name: string;
  email: string;
  avatar: string;
  plan: UserPlan;
  preferredLanguage?: Language;
  curriculum?: string;
  classLevel?: string;
  level: EducationLevel;
  streakDays: number;
  questionsAsked: number;
  quizzesCompleted: number;
  avgScore: number;
  targetExam: string;
  targetYear?: string;
  examGoal?: string;
  weakTopics: string[];
  themePreference?: 'light' | 'dark';
  streakAlerts?: boolean;
  speechRate?: string;
  created_at?: string;
  updated_at?: string;
}
