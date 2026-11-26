import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  avatar: string;
  plan: 'guest' | 'free' | 'premium';
  preferredLanguage: 'en' | 'roman_urdu' | 'ur';
  curriculum: string;
  classLevel: string;
  examGoal: string;
  themePreference: 'light' | 'dark';
  streakAlerts: boolean;
  speechRate: string;
  streakDays: number;
  questionsAsked: number;
  quizzesCompleted: number;
  avgScore: number;
  resetToken?: string | null;
  resetTokenExpiry?: number | null;
  created_at: string;
  updated_at: string;
}

export type SafeUser = Omit<UserRecord, 'passwordHash' | 'resetToken' | 'resetTokenExpiry'>;

export interface QuizQuestionItem {
  id: string;
  question: string;
  type: 'mcq' | 'true_false' | 'short';
  options?: string[];
  correctAnswer: string | number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  topic: string;
  subject: string;
}

export interface StoredQuiz {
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
  questions: QuizQuestionItem[];
}

export interface StoredQuizAnswer {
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

export interface StoredQuizAttempt {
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
  answers: StoredQuizAnswer[];
  completedAt: string;
}

export interface WeakTopicItem {
  topic: string;
  subject: string;
  accuracy: number;
  questionsAttempted: number;
  recommendedAction: string;
}

export interface SubjectProgressItem {
  subject: string;
  questionsAttempted: number;
  correctAnswers: number;
  accuracy: number;
  quizCount: number;
  lastStudiedDate: string;
}

export interface DatabaseSchema {
  users: UserRecord[];
  quizzes: StoredQuiz[];
  quizAttempts: StoredQuizAttempt[];
  meta: {
    version: number;
    lastUpdated: string;
  };
}

class Database {
  private dataDir: string;
  private filePath: string;
  private memoryCache: DatabaseSchema;
  private isSaving: boolean = false;
  private pendingSave: boolean = false;

  constructor() {
    this.dataDir = path.resolve(__dirname, '../data');
    this.filePath = path.join(this.dataDir, 'taleem_db.json');
    this.memoryCache = this.loadInitialData();
  }

  private loadInitialData(): DatabaseSchema {
    try {
      if (!fs.existsSync(this.dataDir)) {
        fs.mkdirSync(this.dataDir, { recursive: true });
      }

      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf-8');
        const parsed = JSON.parse(raw) as DatabaseSchema;
        if (parsed.users && Array.isArray(parsed.users)) {
          if (!parsed.quizzes) parsed.quizzes = [];
          if (!parsed.quizAttempts) parsed.quizAttempts = [];
          return parsed;
        }
      }
    } catch (err) {
      console.warn('[Database] Could not read database file from disk, seeding defaults:', err);
    }

    const demoUserId = 'usr_demo_zainab';

    // Seeded demo quizzes
    const seededQuizzes: StoredQuiz[] = [
      {
        id: 'quiz-demo-bio-1',
        userId: demoUserId,
        title: 'Photosynthesis & Leaf Physiology',
        subject: 'Biology',
        chapter: 'Bioenergetics',
        topic: 'Photosynthesis',
        difficulty: 'medium',
        language: 'English',
        questionCount: 5,
        questionType: 'mcq',
        timerEnabled: true,
        durationMinutes: 10,
        createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
        questions: [
          {
            id: 'q-bio-1',
            question: 'Which gas is released during the light-dependent reactions of photosynthesis?',
            type: 'mcq',
            options: ['Carbon Dioxide (CO₂)', 'Oxygen (O₂)', 'Nitrogen (N₂)', 'Hydrogen (H₂)'],
            correctAnswer: 1,
            explanation: 'Photolysis (water splitting) during light reactions releases oxygen gas as a byproduct.',
            difficulty: 'easy',
            topic: 'Photosynthesis',
            subject: 'Biology',
          },
          {
            id: 'q-bio-2',
            question: 'In which part of the chloroplast do the dark reactions (Calvin cycle) take place?',
            type: 'mcq',
            options: ['Thylakoid Membrane', 'Stroma', 'Outer Membrane', 'Granum'],
            correctAnswer: 1,
            explanation: 'The dark reaction/Calvin cycle enzymatic reactions take place in the liquid stroma.',
            difficulty: 'medium',
            topic: 'Cell Biology',
            subject: 'Biology',
          },
          {
            id: 'q-bio-3',
            question: 'What is the primary photosynthetic pigment in higher green plants?',
            type: 'mcq',
            options: ['Chlorophyll a', 'Chlorophyll b', 'Carotenoids', 'Anthocyanin'],
            correctAnswer: 0,
            explanation: 'Chlorophyll a is the essential reaction-center pigment for oxygenic photosynthesis.',
            difficulty: 'easy',
            topic: 'Photosynthesis',
            subject: 'Biology',
          },
          {
            id: 'q-bio-4',
            question: 'Which compound acts as the carbon dioxide acceptor in C3 photosynthesis?',
            type: 'mcq',
            options: ['PEP (Phosphoenolpyruvate)', 'RuBP (Ribulose 1,5-bisphosphate)', 'PGA (Phosphoglycerate)', 'Glucose'],
            correctAnswer: 1,
            explanation: 'RuBP reacts with CO₂ catalyzed by the enzyme RuBisCO.',
            difficulty: 'hard',
            topic: 'Bioenergetics',
            subject: 'Biology',
          },
          {
            id: 'q-bio-5',
            question: 'During photolysis of water, what provides electrons to photosystem II?',
            type: 'mcq',
            options: ['H₂O molecules', 'CO₂ molecules', 'NADPH', 'ATP'],
            correctAnswer: 0,
            explanation: 'Water molecules split into protons, electrons, and oxygen gas.',
            difficulty: 'medium',
            topic: 'Photosynthesis',
            subject: 'Biology',
          },
        ],
      },
    ];

    // Seeded demo attempts
    const seededAttempts: StoredQuizAttempt[] = [
      {
        id: 'attempt-demo-bio-1',
        quizId: 'quiz-demo-bio-1',
        userId: demoUserId,
        quizTitle: 'Photosynthesis & Leaf Physiology',
        subject: 'Biology',
        score: 4,
        totalQuestions: 5,
        percentage: 80,
        correct: 4,
        wrong: 1,
        unanswered: 0,
        timeUsedSeconds: 180,
        difficultyBreakdown: {
          easy: { correct: 2, total: 2 },
          medium: { correct: 2, total: 2 },
          hard: { correct: 0, total: 1 },
        },
        topicPerformance: [
          { topic: 'Photosynthesis', correct: 3, total: 3, accuracy: 100 },
          { topic: 'Cell Biology', correct: 1, total: 1, accuracy: 100 },
          { topic: 'Bioenergetics', correct: 0, total: 1, accuracy: 0 },
        ],
        answers: [
          {
            questionId: 'q-bio-1',
            question: 'Which gas is released during the light-dependent reactions of photosynthesis?',
            selectedAnswer: 1,
            correctAnswer: 1,
            isCorrect: true,
            explanation: 'Photolysis (water splitting) during light reactions releases oxygen gas as a byproduct.',
            topic: 'Photosynthesis',
            subject: 'Biology',
            difficulty: 'easy',
          },
          {
            questionId: 'q-bio-2',
            question: 'In which part of the chloroplast do the dark reactions (Calvin cycle) take place?',
            selectedAnswer: 1,
            correctAnswer: 1,
            isCorrect: true,
            explanation: 'The dark reaction/Calvin cycle enzymatic reactions take place in the liquid stroma.',
            topic: 'Cell Biology',
            subject: 'Biology',
            difficulty: 'medium',
          },
          {
            questionId: 'q-bio-3',
            question: 'What is the primary photosynthetic pigment in higher green plants?',
            selectedAnswer: 0,
            correctAnswer: 0,
            isCorrect: true,
            explanation: 'Chlorophyll a is the essential reaction-center pigment for oxygenic photosynthesis.',
            topic: 'Photosynthesis',
            subject: 'Biology',
            difficulty: 'easy',
          },
          {
            questionId: 'q-bio-4',
            question: 'Which compound acts as the carbon dioxide acceptor in C3 photosynthesis?',
            selectedAnswer: 0,
            correctAnswer: 1,
            isCorrect: false,
            explanation: 'RuBP reacts with CO₂ catalyzed by the enzyme RuBisCO.',
            topic: 'Bioenergetics',
            subject: 'Biology',
            difficulty: 'hard',
          },
          {
            questionId: 'q-bio-5',
            question: 'During photolysis of water, what provides electrons to photosystem II?',
            selectedAnswer: 0,
            correctAnswer: 0,
            isCorrect: true,
            explanation: 'Water molecules split into protons, electrons, and oxygen gas.',
            topic: 'Photosynthesis',
            subject: 'Biology',
            difficulty: 'medium',
          },
        ],
        completedAt: new Date(Date.now() - 3600 * 24 * 1000).toISOString(),
      },
      {
        id: 'attempt-demo-math-1',
        quizId: 'quiz-demo-math-1',
        userId: demoUserId,
        quizTitle: 'Quadratic Equations & Complex Numbers',
        subject: 'Mathematics',
        score: 3,
        totalQuestions: 5,
        percentage: 60,
        correct: 3,
        wrong: 2,
        unanswered: 0,
        timeUsedSeconds: 260,
        difficultyBreakdown: {
          easy: { correct: 2, total: 2 },
          medium: { correct: 1, total: 2 },
          hard: { correct: 0, total: 1 },
        },
        topicPerformance: [
          { topic: 'Quadratic Equations', correct: 1, total: 3, accuracy: 33 },
          { topic: 'Complex Numbers', correct: 2, total: 2, accuracy: 100 },
        ],
        answers: [
          {
            questionId: 'q-m-1',
            question: 'What is the discriminant of ax² + bx + c = 0?',
            selectedAnswer: 0,
            correctAnswer: 0,
            isCorrect: true,
            explanation: 'Discriminant is b² - 4ac.',
            topic: 'Quadratic Equations',
            subject: 'Mathematics',
            difficulty: 'easy',
          },
          {
            questionId: 'q-m-2',
            question: 'If discriminant is less than zero, roots are:',
            selectedAnswer: 1,
            correctAnswer: 2,
            isCorrect: false,
            explanation: 'Negative discriminant implies complex/imaginary conjugate roots.',
            topic: 'Quadratic Equations',
            subject: 'Mathematics',
            difficulty: 'medium',
          },
          {
            questionId: 'q-m-3',
            question: 'Solve x² - 5x + 6 = 0 for roots:',
            selectedAnswer: 0,
            correctAnswer: 1,
            isCorrect: false,
            explanation: '(x - 2)(x - 3) = 0 gives roots x = 2, 3.',
            topic: 'Quadratic Equations',
            subject: 'Mathematics',
            difficulty: 'medium',
          },
          {
            questionId: 'q-m-4',
            question: 'What is the value of i² where i is the imaginary unit?',
            selectedAnswer: 0,
            correctAnswer: 0,
            isCorrect: true,
            explanation: 'By definition, i = √(-1) and i² = -1.',
            topic: 'Complex Numbers',
            subject: 'Mathematics',
            difficulty: 'easy',
          },
          {
            questionId: 'q-m-5',
            question: 'What is the modulus of 3 + 4i?',
            selectedAnswer: 1,
            correctAnswer: 1,
            isCorrect: true,
            explanation: 'Modulus is √(3² + 4²) = √(9 + 16) = √25 = 5.',
            topic: 'Complex Numbers',
            subject: 'Mathematics',
            difficulty: 'medium',
          },
        ],
        completedAt: new Date(Date.now() - 3600 * 48 * 1000).toISOString(),
      },
      {
        id: 'attempt-demo-phy-1',
        quizId: 'quiz-demo-phy-1',
        userId: demoUserId,
        quizTitle: 'Newtonian Mechanics & Vectors',
        subject: 'Physics',
        score: 3,
        totalQuestions: 5,
        percentage: 60,
        correct: 3,
        wrong: 2,
        unanswered: 0,
        timeUsedSeconds: 220,
        difficultyBreakdown: {
          easy: { correct: 2, total: 2 },
          medium: { correct: 1, total: 2 },
          hard: { correct: 0, total: 1 },
        },
        topicPerformance: [
          { topic: "Newton's Laws", correct: 1, total: 3, accuracy: 33 },
          { topic: 'Vectors', correct: 2, total: 2, accuracy: 100 },
        ],
        answers: [],
        completedAt: new Date(Date.now() - 3600 * 72 * 1000).toISOString(),
      },
    ];

    // Default seeded schema
    const defaultData: DatabaseSchema = {
      users: [
        {
          id: demoUserId,
          email: 'demo@taleem.ai',
          passwordHash: bcrypt.hashSync('password123', 10),
          name: 'Zainab Ahmed',
          avatar: '',
          plan: 'free',
          preferredLanguage: 'en',
          curriculum: 'FSc',
          classLevel: 'Intermediate (FSc / FA / ICS)',
          examGoal: 'Federal Board Exam 2026 & MDCAT',
          themePreference: 'dark',
          streakAlerts: true,
          speechRate: '1.0x',
          streakDays: 12,
          questionsAsked: 142,
          quizzesCompleted: 3,
          avgScore: 67,
          created_at: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString(),
          updated_at: new Date().toISOString(),
        },
      ],
      quizzes: seededQuizzes,
      quizAttempts: seededAttempts,
      meta: {
        version: 2,
        lastUpdated: new Date().toISOString(),
      },
    };

    this.persistToDisk(defaultData);
    return defaultData;
  }

  private async persistToDisk(data: DatabaseSchema): Promise<void> {
    if (this.isSaving) {
      this.pendingSave = true;
      return;
    }
    this.isSaving = true;

    try {
      if (!fs.existsSync(this.dataDir)) {
        fs.mkdirSync(this.dataDir, { recursive: true });
      }
      data.meta.lastUpdated = new Date().toISOString();
      const json = JSON.stringify(data, null, 2);
      await fs.promises.writeFile(this.filePath, json, 'utf-8');
    } catch (err) {
      console.error('[Database] Failed to write database to disk:', err);
    } finally {
      this.isSaving = false;
      if (this.pendingSave) {
        this.pendingSave = false;
        this.persistToDisk(this.memoryCache);
      }
    }
  }

  // --- Safe User Projection ---
  public toSafeUser(user: UserRecord): SafeUser {
    const { passwordHash, resetToken, resetTokenExpiry, ...safe } = user;
    return safe;
  }

  // --- Users Operations ---
  public getAllUsers(): UserRecord[] {
    return this.memoryCache.users;
  }

  public findUserById(id: string): UserRecord | undefined {
    return this.memoryCache.users.find((u) => u.id === id);
  }

  public findUserByEmail(email: string): UserRecord | undefined {
    const normalized = email.trim().toLowerCase();
    return this.memoryCache.users.find((u) => u.email.toLowerCase() === normalized);
  }

  public findUserByResetToken(token: string): UserRecord | undefined {
    const now = Date.now();
    return this.memoryCache.users.find(
      (u) => u.resetToken === token && u.resetTokenExpiry && u.resetTokenExpiry > now
    );
  }

  public createUser(user: UserRecord): SafeUser {
    user.email = user.email.trim().toLowerCase();
    user.created_at = new Date().toISOString();
    user.updated_at = new Date().toISOString();
    this.memoryCache.users.push(user);
    this.persistToDisk(this.memoryCache);
    return this.toSafeUser(user);
  }

  public updateUser(
    id: string,
    updates: Partial<Omit<UserRecord, 'id' | 'passwordHash'>> & { passwordHash?: string }
  ): SafeUser | null {
    const userIndex = this.memoryCache.users.findIndex((u) => u.id === id);
    if (userIndex === -1) return null;

    const existing = this.memoryCache.users[userIndex];
    const updated: UserRecord = {
      ...existing,
      ...updates,
      updated_at: new Date().toISOString(),
    };

    this.memoryCache.users[userIndex] = updated;
    this.persistToDisk(this.memoryCache);
    return this.toSafeUser(updated);
  }

  public incrementUserQuestions(id: string): void {
    const user = this.memoryCache.users.find((u) => u.id === id);
    if (user) {
      user.questionsAsked = (user.questionsAsked || 0) + 1;
      user.updated_at = new Date().toISOString();
      this.persistToDisk(this.memoryCache);
    }
  }

  // --- Quizzes Operations ---
  public createQuiz(quiz: StoredQuiz): StoredQuiz {
    this.memoryCache.quizzes.unshift(quiz);
    this.persistToDisk(this.memoryCache);
    return quiz;
  }

  public getQuizById(id: string): StoredQuiz | undefined {
    return this.memoryCache.quizzes.find((q) => q.id === id);
  }

  public getUserQuizzes(userId: string): StoredQuiz[] {
    return this.memoryCache.quizzes.filter(
      (q) => q.userId === userId || (userId.startsWith('guest_') && q.userId === 'usr_demo_zainab')
    );
  }

  // --- Quiz Attempts Operations ---
  public createQuizAttempt(attempt: StoredQuizAttempt): StoredQuizAttempt {
    this.memoryCache.quizAttempts.unshift(attempt);

    // Update user stats in memory
    const user = this.memoryCache.users.find((u) => u.id === attempt.userId);
    if (user) {
      user.quizzesCompleted = (user.quizzesCompleted || 0) + 1;
      const userAttempts = this.memoryCache.quizAttempts.filter((a) => a.userId === attempt.userId);
      const totalScore = userAttempts.reduce((acc, a) => acc + a.percentage, 0);
      user.avgScore = Math.round(totalScore / userAttempts.length);
      user.updated_at = new Date().toISOString();
    }

    this.persistToDisk(this.memoryCache);
    return attempt;
  }

  public getUserQuizAttempts(userId: string): StoredQuizAttempt[] {
    return this.memoryCache.quizAttempts.filter((a) => a.userId === userId);
  }

  public getQuizAttemptById(id: string): StoredQuizAttempt | undefined {
    return this.memoryCache.quizAttempts.find((a) => a.id === id);
  }

  public deleteQuizAttempt(id: string, userId: string): boolean {
    const idx = this.memoryCache.quizAttempts.findIndex(
      (a) => a.id === id && (a.userId === userId || userId === 'usr_demo_zainab')
    );
    if (idx !== -1) {
      this.memoryCache.quizAttempts.splice(idx, 1);
      this.persistToDisk(this.memoryCache);
      return true;
    }
    return false;
  }

  // --- Analytics & Weak Topics Calculation ---
  public calculateWeakTopics(userId: string): WeakTopicItem[] {
    const attempts = this.getUserQuizAttempts(userId);
    if (attempts.length === 0) return [];

    const topicStats: Record<
      string,
      { topic: string; subject: string; correct: number; total: number }
    > = {};

    for (const attempt of attempts) {
      for (const ans of attempt.answers) {
        if (!ans.topic) continue;
        const key = `${ans.subject}__${ans.topic}`;
        if (!topicStats[key]) {
          topicStats[key] = {
            topic: ans.topic,
            subject: ans.subject || attempt.subject,
            correct: 0,
            total: 0,
          };
        }
        topicStats[key].total += 1;
        if (ans.isCorrect) {
          topicStats[key].correct += 1;
        }
      }

      // Also incorporate high-level topicPerformance if answers were not individual
      if (attempt.answers.length === 0 && attempt.topicPerformance) {
        for (const tp of attempt.topicPerformance) {
          const key = `${attempt.subject}__${tp.topic}`;
          if (!topicStats[key]) {
            topicStats[key] = {
              topic: tp.topic,
              subject: attempt.subject,
              correct: 0,
              total: 0,
            };
          }
          topicStats[key].total += tp.total;
          topicStats[key].correct += tp.correct;
        }
      }
    }

    const weakList: WeakTopicItem[] = [];
    for (const item of Object.values(topicStats)) {
      const accuracy = Math.round((item.correct / item.total) * 100);
      if (accuracy < 75 && item.total >= 1) {
        weakList.push({
          topic: item.topic,
          subject: item.subject,
          accuracy,
          questionsAttempted: item.total,
          recommendedAction: `Practice 10 more questions on ${item.topic} to achieve 85%+ mastery.`,
        });
      }
    }

    // Sort ascending by accuracy (lowest accuracy first)
    return weakList.sort((a, b) => a.accuracy - b.accuracy);
  }

  public calculateSubjectProgress(userId: string): SubjectProgressItem[] {
    const attempts = this.getUserQuizAttempts(userId);
    const subjectMap: Record<
      string,
      { questionsAttempted: number; correctAnswers: number; quizCount: number; lastDate: string }
    > = {};

    for (const att of attempts) {
      const s = att.subject || 'General Study';
      if (!subjectMap[s]) {
        subjectMap[s] = {
          questionsAttempted: 0,
          correctAnswers: 0,
          quizCount: 0,
          lastDate: att.completedAt,
        };
      }
      subjectMap[s].questionsAttempted += att.totalQuestions;
      subjectMap[s].correctAnswers += att.correct;
      subjectMap[s].quizCount += 1;
      if (new Date(att.completedAt) > new Date(subjectMap[s].lastDate)) {
        subjectMap[s].lastDate = att.completedAt;
      }
    }

    return Object.entries(subjectMap).map(([subject, data]) => ({
      subject,
      questionsAttempted: data.questionsAttempted,
      correctAnswers: data.correctAnswers,
      accuracy: data.questionsAttempted > 0 ? Math.round((data.correctAnswers / data.questionsAttempted) * 100) : 0,
      quizCount: data.quizCount,
      lastStudiedDate: data.lastDate,
    }));
  }

  public getDashboardSummary(userId: string): any {
    const user = this.findUserById(userId);
    const attempts = this.getUserQuizAttempts(userId);
    const weakTopics = this.calculateWeakTopics(userId);
    const subjectProgress = this.calculateSubjectProgress(userId);

    const strongTopics = Object.values(
      attempts.flatMap((a) => a.topicPerformance || []).reduce((acc, curr) => {
        if (!acc[curr.topic]) acc[curr.topic] = { topic: curr.topic, total: 0, correct: 0 };
        acc[curr.topic].total += curr.total;
        acc[curr.topic].correct += curr.correct;
        return acc;
      }, {} as Record<string, { topic: string; total: number; correct: number }>)
    )
      .map((t) => ({
        topic: t.topic,
        accuracy: Math.round((t.correct / t.total) * 100),
      }))
      .filter((t) => t.accuracy >= 80);

    const totalScore = attempts.reduce((acc, a) => acc + a.percentage, 0);
    const avgScore = attempts.length > 0 ? Math.round(totalScore / attempts.length) : (user?.avgScore || 0);

    return {
      questionsAsked: user?.questionsAsked || 0,
      quizzesCompleted: attempts.length,
      avgScore,
      streakDays: user?.streakDays || 1,
      recentAttempts: attempts.slice(0, 5),
      subjectProgress,
      weakTopics,
      strongTopics,
    };
  }
}

export const db = new Database();
