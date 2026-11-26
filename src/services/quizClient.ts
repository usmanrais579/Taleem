import { AuthClient } from './authClient';

export interface QuizQuestion {
  id: string;
  question: string;
  type: 'mcq' | 'true_false' | 'short';
  options?: string[];
  correctAnswer?: string | number;
  explanation?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  topic: string;
  subject: string;
}

export interface Quiz {
  id: string;
  userId: string;
  title: string;
  subject: string;
  chapter?: string;
  topic?: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'mixed';
  language: 'English' | 'Urdu' | 'Roman Urdu';
  questionCount: number;
  questionType: 'mcq' | 'true_false' | 'short' | 'mixed';
  timerEnabled: boolean;
  durationMinutes: number;
  createdAt: string;
  questions: QuizQuestion[];
}

export interface QuizAnswerSubmission {
  questionId: string;
  selectedAnswer: number | string | null;
}

export interface EvaluatedAnswer {
  questionId: string;
  question: string;
  selectedAnswer: string | number | null;
  correctAnswer: string | number;
  isCorrect: boolean;
  explanation: string;
  topic: string;
  subject: string;
  difficulty: string;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  userId: string;
  quizTitle: string;
  subject: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  correct: number;
  wrong: number;
  unanswered: number;
  timeUsedSeconds: number;
  difficultyBreakdown: {
    easy: { correct: number; total: number };
    medium: { correct: number; total: number };
    hard: { correct: number; total: number };
  };
  topicPerformance: {
    topic: string;
    correct: number;
    total: number;
    accuracy: number;
  }[];
  answers: EvaluatedAnswer[];
  completedAt: string;
}

export interface WeakTopic {
  topic: string;
  subject: string;
  accuracy: number;
  questionsAttempted: number;
  recommendedAction: string;
}

export interface SubjectProgress {
  subject: string;
  questionsAttempted: number;
  correctAnswers: number;
  accuracy: number;
  quizCount: number;
  lastStudiedDate: string;
}

export interface DashboardProgress {
  questionsAsked: number;
  quizzesCompleted: number;
  avgScore: number;
  streakDays: number;
  recentAttempts: QuizAttempt[];
  subjectProgress: SubjectProgress[];
  weakTopics: WeakTopic[];
  strongTopics: { topic: string; accuracy: number }[];
}

export interface GenerateQuizParams {
  subject: string;
  chapter?: string;
  topic?: string;
  difficulty?: 'easy' | 'medium' | 'hard' | 'mixed';
  questionType?: 'mcq' | 'true_false' | 'short' | 'mixed';
  questionCount?: number;
  language?: 'English' | 'Urdu' | 'Roman Urdu';
  timerEnabled?: boolean;
  durationMinutes?: number;
}

export interface SolveImageParams {
  image: {
    mimeType: string;
    data: string; // base64
  };
  message?: string;
  subject?: string;
  language?: 'English' | 'Urdu' | 'Roman Urdu';
  classLevel?: string;
}

export class QuizClient {
  public static async generateQuiz(params: GenerateQuizParams): Promise<Quiz> {
    const res = await fetch('/api/quizzes/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...AuthClient.getAuthHeaders(),
      },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to generate quiz');
    }
    return data.quiz;
  }

  public static async getQuizzes(): Promise<Quiz[]> {
    try {
      const res = await fetch('/api/quizzes', {
        headers: AuthClient.getAuthHeaders(),
      });
      if (!res.ok) return [];
      const data = await res.json();
      return data.quizzes || [];
    } catch {
      return [];
    }
  }

  public static async getQuiz(id: string): Promise<Quiz | null> {
    try {
      const res = await fetch(`/api/quizzes/${encodeURIComponent(id)}`, {
        headers: AuthClient.getAuthHeaders(),
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data.quiz || null;
    } catch {
      return null;
    }
  }

  public static async submitAttempt(
    quizId: string,
    answers: QuizAnswerSubmission[],
    timeUsedSeconds: number
  ): Promise<QuizAttempt> {
    const res = await fetch(`/api/quizzes/${encodeURIComponent(quizId)}/attempt`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...AuthClient.getAuthHeaders(),
      },
      body: JSON.stringify({ answers, timeUsedSeconds }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to submit quiz attempt');
    }
    return data.attempt;
  }

  public static async getAttempts(): Promise<QuizAttempt[]> {
    try {
      const res = await fetch('/api/quiz-attempts', {
        headers: AuthClient.getAuthHeaders(),
      });
      if (!res.ok) return [];
      const data = await res.json();
      return data.attempts || [];
    } catch {
      return [];
    }
  }

  public static async getAttempt(id: string): Promise<QuizAttempt | null> {
    try {
      const res = await fetch(`/api/quiz-attempts/${encodeURIComponent(id)}`, {
        headers: AuthClient.getAuthHeaders(),
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data.attempt || null;
    } catch {
      return null;
    }
  }

  public static async deleteAttempt(id: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/quiz-attempts/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: AuthClient.getAuthHeaders(),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public static async getWeakTopics(): Promise<WeakTopic[]> {
    try {
      const res = await fetch('/api/weak-topics', {
        headers: AuthClient.getAuthHeaders(),
      });
      if (!res.ok) return [];
      const data = await res.json();
      return data.weakTopics || [];
    } catch {
      return [];
    }
  }

  public static async getDashboardProgress(): Promise<DashboardProgress | null> {
    try {
      const res = await fetch('/api/progress', {
        headers: AuthClient.getAuthHeaders(),
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data.dashboard || null;
    } catch {
      return null;
    }
  }

  public static async solveImage(params: SolveImageParams): Promise<{ solution: string; model: string }> {
    const res = await fetch('/api/image/solve', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...AuthClient.getAuthHeaders(),
      },
      body: JSON.stringify(params),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to solve image question');
    }
    return data;
  }
}
