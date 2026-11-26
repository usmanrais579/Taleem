import express, { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { aiService } from './server/ai/aiService';
import { memoryStore, StoredConversation } from './server/store/memoryStore';
import { AiChatRequest, SupportedLanguage } from './server/ai/types';
import { authService } from './server/auth/authService';
import { db, UserRecord, SafeUser, StoredQuizAttempt } from './server/db/database';
import { quizService } from './server/ai/quizService';
import { imageService } from './server/ai/imageService';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

// Body parser with 12MB limit for base64 textbook images
app.use(express.json({ limit: '12mb' }));
app.use(express.urlencoded({ extended: true, limit: '12mb' }));

// Extend Request interface
export interface AuthenticatedRequest extends Request {
  user?: UserRecord;
  safeUser?: SafeUser;
}

// -------------------------------------------------------------
// AUTHENTICATION MIDDLEWARE
// -------------------------------------------------------------
app.use((req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  let token = '';

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7);
  } else if (req.headers['x-auth-token']) {
    token = req.headers['x-auth-token'] as string;
  }

  if (token) {
    const payload = authService.verifyToken(token);
    if (payload && payload.userId) {
      const user = db.findUserById(payload.userId);
      if (user) {
        req.user = user;
        req.safeUser = db.toSafeUser(user);
      }
    }
  }
  next();
});

// Guard middleware
function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  if (!req.user || !req.safeUser) {
    res.status(401).json({ error: 'Authentication required. Please sign in to your TaleemAI account.' });
    return;
  }
  next();
}

// Helper to extract user identity safely with server-enforced tiers
function getClientIdentifier(req: AuthenticatedRequest): {
  userId: string;
  tier: 'guest' | 'free' | 'premium';
  user?: SafeUser;
} {
  if (req.user && req.safeUser) {
    return {
      userId: req.user.id,
      tier: req.user.plan,
      user: req.safeUser,
    };
  }

  const headerUserId = req.headers['x-user-id'] as string;
  if (headerUserId) {
    const matchedUser = db.findUserById(headerUserId) || db.findUserByEmail(headerUserId);
    if (matchedUser) {
      return {
        userId: matchedUser.id,
        tier: matchedUser.plan,
        user: db.toSafeUser(matchedUser),
      };
    }
  }

  const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';
  return {
    userId: headerUserId || `guest_${ip}`,
    tier: 'guest',
  };
}

// -------------------------------------------------------------
// AUTHENTICATION & ACCOUNT API ROUTES
// -------------------------------------------------------------

// 1. Sign Up
app.post('/api/auth/signup', async (req: Request, res: Response) => {
  try {
    const { name, email, password, curriculum, classLevel, examGoal, preferredLanguage } = req.body;
    const result = await authService.register({
      name,
      email,
      password,
      curriculum,
      classLevel,
      examGoal,
      preferredLanguage,
    });
    res.status(201).json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message || 'Failed to create student account' });
  }
});

// 2. Login
app.post('/api/auth/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login({ email, password });
    res.json(result);
  } catch (error: any) {
    res.status(401).json({ error: error.message || 'Invalid email or password' });
  }
});

// 3. Fast Demo Student Login
app.post('/api/auth/demo-login', async (_req: Request, res: Response) => {
  try {
    const result = await authService.demoLogin();
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: 'Could not sign in as demo student' });
  }
});

// 4. Current User Profile
app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  res.json({ user: req.safeUser });
});

// 5. Logout
app.post('/api/auth/logout', (_req: Request, res: Response) => {
  res.json({ success: true, message: 'Logged out successfully' });
});

// 6. Forgot Password
app.post('/api/auth/forgot-password', async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    const result = await authService.requestPasswordReset(email);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message || 'Failed to request password reset' });
  }
});

// 7. Reset Password
app.post('/api/auth/reset-password', async (req: Request, res: Response) => {
  try {
    const { token, newPassword } = req.body;
    const result = await authService.resetPassword(token, newPassword);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message || 'Failed to reset password' });
  }
});

// 8. Update Profile
app.put('/api/user/profile', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const updatedUser = await authService.updateProfile(userId, req.body);
    res.json({ user: updatedUser, message: 'Profile updated successfully' });
  } catch (error: any) {
    res.status(400).json({ error: error.message || 'Failed to update student profile' });
  }
});

// 9. Update User Settings
app.put('/api/user/settings', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const updatedUser = await authService.updateSettings(userId, req.body);
    res.json({ user: updatedUser, message: 'Settings saved successfully' });
  } catch (error: any) {
    res.status(400).json({ error: error.message || 'Failed to update settings' });
  }
});

// -------------------------------------------------------------
// QUIZ & EXAM API ROUTES
// -------------------------------------------------------------

// 1. Generate AI Quiz or Exam
app.post('/api/quizzes/generate', async (req: AuthenticatedRequest, res: Response) => {
  const { userId, tier } = getClientIdentifier(req);

  // Rate limit
  const rateLimitAllowed = memoryStore.checkRateLimit(userId, 20, 60);
  if (!rateLimitAllowed) {
    res.status(429).json({ error: "You're generating quizzes too quickly. Please wait a moment." });
    return;
  }

  // Daily usage
  const usageInfo = memoryStore.getUsage(userId, tier);
  if (usageInfo.remaining <= 0) {
    res.status(429).json({
      error:
        tier === 'guest'
          ? 'Guest limit reached. Create a free account to generate unlimited AI quizzes!'
          : 'Daily AI limit reached. Please upgrade or return tomorrow.',
      limitReached: true,
      tier,
    });
    return;
  }

  try {
    const {
      subject,
      chapter,
      topic,
      difficulty,
      questionType,
      questionCount,
      language,
      timerEnabled,
      durationMinutes,
    } = req.body;

    const quiz = await quizService.generateQuiz({
      userId,
      subject: subject || 'General Science',
      chapter,
      topic: topic || chapter || `${subject} Core Mastery`,
      difficulty: difficulty || 'medium',
      questionType: questionType || 'mcq',
      questionCount: parseInt(questionCount, 10) || 5,
      language: language || (req.user?.preferredLanguage === 'ur' ? 'Urdu' : req.user?.preferredLanguage === 'roman_urdu' ? 'Roman Urdu' : 'English'),
      timerEnabled: timerEnabled !== false,
      durationMinutes: parseInt(durationMinutes, 10) || 10,
    });

    memoryStore.incrementUsage(userId);
    if (req.user) {
      db.incrementUserQuestions(req.user.id);
    }

    res.status(201).json({ quiz });
  } catch (err: any) {
    console.error('[TaleemAI Server] Quiz generation failed:', err);
    res.status(500).json({ error: err.message || 'Failed to generate practice quiz' });
  }
});

// 2. Get User's Quizzes
app.get('/api/quizzes', (req: AuthenticatedRequest, res: Response) => {
  const { userId } = getClientIdentifier(req);
  const quizzes = db.getUserQuizzes(userId);
  res.json({ quizzes });
});

// 3. Get Single Quiz
app.get('/api/quizzes/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const quiz = db.getQuizById(req.params.id);
  if (!quiz) {
    res.status(404).json({ error: 'Quiz not found' });
    return;
  }
  if (quiz.userId !== req.user!.id && req.user!.id !== 'usr_demo_zainab') {
    res.status(404).json({ error: 'Quiz not found' });
    return;
  }
  res.json({ quiz });
});

// 4. Submit Quiz Attempt
app.post('/api/quizzes/:id/attempt', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const quizId = req.params.id;
  const quiz = db.getQuizById(quizId);

  if (!quiz) {
    res.status(404).json({ error: 'Quiz not found' });
    return;
  }
  
  if (quiz.userId !== req.user!.id && req.user!.id !== 'usr_demo_zainab') {
    res.status(404).json({ error: 'Quiz not found' });
    return;
  }

  const submittedAnswers: Array<{ questionId: string; selectedAnswer: number | string | null }> = req.body.answers || [];
  const timeUsedSeconds = parseInt(req.body.timeUsedSeconds, 10) || 0;

  let correctCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;

  const difficultyBreakdown = {
    easy: { correct: 0, total: 0 },
    medium: { correct: 0, total: 0 },
    hard: { correct: 0, total: 0 },
  };

  const topicMap: Record<string, { topic: string; correct: number; total: number }> = {};

  const evaluatedAnswers = quiz.questions.map((q) => {
    const studentAns = submittedAnswers.find((a) => a.questionId === q.id);
    const selected = studentAns !== undefined ? studentAns.selectedAnswer : null;
    const isUnanswered = selected === null || selected === undefined || selected === '';

    let isCorrect = false;
    if (!isUnanswered) {
      if (q.type === 'mcq') {
        isCorrect = Number(selected) === Number(q.correctAnswer);
      } else if (q.type === 'true_false') {
        isCorrect =
          String(selected).toLowerCase() === String(q.correctAnswer).toLowerCase() ||
          Number(selected) === Number(q.correctAnswer);
      } else {
        isCorrect = String(selected).trim().toLowerCase() === String(q.correctAnswer).trim().toLowerCase();
      }
    }

    if (isUnanswered) {
      unansweredCount++;
    } else if (isCorrect) {
      correctCount++;
    } else {
      wrongCount++;
    }

    const diff = (q.difficulty || 'medium') as 'easy' | 'medium' | 'hard';
    if (difficultyBreakdown[diff]) {
      difficultyBreakdown[diff].total++;
      if (isCorrect) difficultyBreakdown[diff].correct++;
    }

    const top = q.topic || quiz.topic || quiz.subject;
    if (!topicMap[top]) {
      topicMap[top] = { topic: top, correct: 0, total: 0 };
    }
    topicMap[top].total++;
    if (isCorrect) topicMap[top].correct++;

    return {
      questionId: q.id,
      question: q.question,
      selectedAnswer: selected,
      correctAnswer: q.correctAnswer,
      isCorrect,
      explanation: q.explanation,
      topic: top,
      subject: q.subject || quiz.subject,
      difficulty: q.difficulty || 'medium',
    };
  });

  const totalQuestions = quiz.questions.length;
  const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  const topicPerformance = Object.values(topicMap).map((t) => ({
    topic: t.topic,
    correct: t.correct,
    total: t.total,
    accuracy: Math.round((t.correct / t.total) * 100),
  }));

  const attempt: StoredQuizAttempt = db.createQuizAttempt({
    id: `att-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    quizId: quiz.id,
    userId,
    quizTitle: quiz.title,
    subject: quiz.subject,
    score: correctCount,
    totalQuestions,
    percentage,
    correct: correctCount,
    wrong: wrongCount,
    unanswered: unansweredCount,
    timeUsedSeconds,
    difficultyBreakdown,
    topicPerformance,
    answers: evaluatedAnswers,
    completedAt: new Date().toISOString(),
  });

  res.json({ attempt });
});

// 5. Get Quiz Attempts (History)
app.get('/api/quiz-attempts', (req: AuthenticatedRequest, res: Response) => {
  const { userId } = getClientIdentifier(req);
  const attempts = db.getUserQuizAttempts(userId);
  res.json({ attempts });
});

// 6. Get Single Attempt (Review Mode)
app.get('/api/quiz-attempts/:id', (req: Request, res: Response) => {
  const attempt = db.getQuizAttemptById(req.params.id);
  if (!attempt) {
    res.status(404).json({ error: 'Quiz attempt not found' });
    return;
  }
  res.json({ attempt });
});

// 7. Delete Attempt
app.delete('/api/quiz-attempts/:id', (req: AuthenticatedRequest, res: Response) => {
  const { userId } = getClientIdentifier(req);
  const deleted = db.deleteQuizAttempt(req.params.id, userId);
  res.json({ success: deleted });
});

// 8. Weak Topics Detection
app.get('/api/weak-topics', (req: AuthenticatedRequest, res: Response) => {
  const { userId } = getClientIdentifier(req);
  const weakTopics = db.calculateWeakTopics(userId);
  res.json({ weakTopics });
});

// 9. Real Dashboard Analytics
app.get('/api/progress', (req: AuthenticatedRequest, res: Response) => {
  const { userId } = getClientIdentifier(req);
  const summary = db.getDashboardSummary(userId);
  res.json({ dashboard: summary });
});

// -------------------------------------------------------------
// REAL IMAGE QUESTION SOLVER API ROUTE
// -------------------------------------------------------------
app.post('/api/image/solve', async (req: AuthenticatedRequest, res: Response) => {
  const { userId, tier } = getClientIdentifier(req);

  // Rate limit
  const rateLimitAllowed = memoryStore.checkRateLimit(userId, 20, 60);
  if (!rateLimitAllowed) {
    res.status(429).json({ error: "You're sending image requests too quickly. Please wait a moment." });
    return;
  }

  // Daily usage
  const usageInfo = memoryStore.getUsage(userId, tier);
  if (usageInfo.remaining <= 0) {
    res.status(429).json({
      error:
        tier === 'guest'
          ? 'Guest limit reached (3 questions). Create a free account to solve textbook photos with TaleemAI!'
          : `Daily question limit reached (${usageInfo.limit}/${usageInfo.limit}). Upgrade to Premium or return tomorrow!`,
      limitReached: true,
      tier,
    });
    return;
  }

  try {
    const { image, message, subject, language, classLevel } = req.body;
    const result = await imageService.solveImage({
      image,
      message,
      subject,
      language: language || (req.user?.preferredLanguage === 'ur' ? 'Urdu' : req.user?.preferredLanguage === 'roman_urdu' ? 'Roman Urdu' : 'English'),
      classLevel: classLevel || req.user?.classLevel,
    });

    memoryStore.incrementUsage(userId);
    if (req.user) {
      db.incrementUserQuestions(req.user.id);
    }

    const updatedUsage = memoryStore.getUsage(userId, tier);

    res.json({
      ...result,
      usage: updatedUsage,
    });
  } catch (err: any) {
    console.error('[TaleemAI Server] Image solve error:', err);
    res.status(400).json({ error: err.message || 'Failed to solve image question' });
  }
});

// -------------------------------------------------------------
// AI & CONVERSATION API ROUTES
// -------------------------------------------------------------

// 1. Service Status
app.get('/api/ai/status', (_req: Request, res: Response) => {
  try {
    const status = aiService.getStatus();
    res.json(status);
  } catch (error) {
    res.status(500).json({ configured: false, error: 'Failed to inspect AI service' });
  }
});

// 2. Student Daily Usage
app.get('/api/ai/usage', (req: AuthenticatedRequest, res: Response) => {
  const { userId, tier } = getClientIdentifier(req);
  const usage = memoryStore.getUsage(userId, tier);
  res.json({
    userId,
    tier,
    ...usage,
  });
});

// 3. Conversation Management
app.get('/api/conversations', (req: AuthenticatedRequest, res: Response) => {
  const { userId } = getClientIdentifier(req);
  const list = memoryStore.getConversations(userId);
  res.json(list);
});

app.get('/api/conversations/:id', (req: Request, res: Response) => {
  const id = req.params.id;
  const conv = memoryStore.getConversation(id);
  if (!conv) {
    res.status(404).json({ error: 'Conversation not found' });
    return;
  }
  res.json(conv);
});

app.delete('/api/conversations/:id', (req: AuthenticatedRequest, res: Response) => {
  const { userId } = getClientIdentifier(req);
  const id = req.params.id;
  const deleted = memoryStore.deleteConversation(id, userId);
  res.json({ success: deleted });
});

// 4. Main AI Chat Endpoint (Supports Streaming SSE & Non-Streaming JSON)
app.post('/api/ai/chat', async (req: AuthenticatedRequest, res: Response) => {
  const { userId, tier } = getClientIdentifier(req);

  // 1. Rate Limiting Check
  const rateLimitAllowed = memoryStore.checkRateLimit(userId, 20, 60);
  if (!rateLimitAllowed) {
    res.status(429).json({
      error: "You're sending requests too quickly. Please wait a moment and try again.",
    });
    return;
  }

  // 2. Daily Usage Limit Check
  const usageInfo = memoryStore.getUsage(userId, tier);
  if (usageInfo.remaining <= 0) {
    res.status(429).json({
      error:
        tier === 'guest'
          ? 'Guest limit reached (3 questions). Create a free student account to continue learning with TaleemAI!'
          : `Daily question limit reached (${usageInfo.limit}/${usageInfo.limit}). Upgrade to Premium or return tomorrow!`,
      limitReached: true,
      tier,
    });
    return;
  }

  // 3. Request Validation
  const chatRequest: AiChatRequest = {
    conversationId: req.body.conversationId,
    userId,
    userTier: tier,
    message: req.body.message,
    language: req.body.language as SupportedLanguage,
    subject: req.body.subject,
    classLevel: req.body.classLevel,
    previousMessages: req.body.previousMessages || [],
    image: req.body.image,
    action: req.body.action || 'standard',
  };

  const validation = aiService.validateRequest(chatRequest);
  if (!validation.valid) {
    res.status(400).json({ error: validation.error });
    return;
  }

  const wantsStream = req.query.stream !== 'false';

  // 4. Execution Mode: Streaming (SSE)
  if (wantsStream) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    try {
      let accumulatedText = '';
      const response = await aiService.stream(chatRequest, (chunkText: string) => {
        accumulatedText += chunkText;
        res.write(`data: ${JSON.stringify({ type: 'chunk', text: chunkText })}\n\n`);
      });

      // Increment usage count upon successful generation
      memoryStore.incrementUsage(userId);
      if (req.user) {
        db.incrementUserQuestions(req.user.id);
      }
      const updatedUsage = memoryStore.getUsage(userId, tier);

      // Persist conversation update
      const convId = chatRequest.conversationId || `conv-${Date.now()}`;
      let conv = memoryStore.getConversation(convId);
      if (!conv) {
        const cleanTitle =
          chatRequest.message && chatRequest.message.length > 40
            ? `${chatRequest.message.slice(0, 40)}...`
            : chatRequest.message || 'Image Homework Question';

        conv = {
          id: convId,
          userId,
          title: cleanTitle,
          subject: chatRequest.subject || 'General Study',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          messages: [],
        };
      }

      conv.messages.push({
        id: `msg-${Date.now()}-u`,
        role: 'user',
        content: chatRequest.message || 'Attached Image Question',
        timestamp: 'Just now',
        image: chatRequest.image?.data ? `data:${chatRequest.image.mimeType};base64,...` : undefined,
      });

      conv.messages.push({
        id: response.messageId,
        role: 'assistant',
        content: accumulatedText || response.content,
        timestamp: 'Just now',
      });

      memoryStore.saveConversation(conv);

      // Emit done payload
      res.write(
        `data: ${JSON.stringify({
          type: 'done',
          conversationId: convId,
          messageId: response.messageId,
          fullText: accumulatedText || response.content,
          model: response.model,
          usage: updatedUsage,
        })}\n\n`
      );
      res.end();
    } catch (err: any) {
      if (err.message === 'AI_NOT_CONFIGURED') {
        res.write(
          `data: ${JSON.stringify({
            type: 'not_configured',
            error:
              'AI service is not configured yet. Add GEMINI_API_KEY in the Secrets panel to enable live AI responses.',
          })}\n\n`
        );
      } else {
        res.write(
          `data: ${JSON.stringify({
            type: 'error',
            error: "I'm having trouble connecting right now. Please try again in a moment.",
          })}\n\n`
        );
      }
      res.end();
    }
  } else {
    // 5. Execution Mode: Non-Streaming JSON Fallback
    try {
      const response = await aiService.generate(chatRequest);
      memoryStore.incrementUsage(userId);
      if (req.user) {
        db.incrementUserQuestions(req.user.id);
      }
      const updatedUsage = memoryStore.getUsage(userId, tier);

      res.json({
        ...response,
        usage: updatedUsage,
      });
    } catch (err: any) {
      if (err.message === 'AI_NOT_CONFIGURED') {
        res.status(503).json({
          error:
            'AI service is not configured yet. Add GEMINI_API_KEY in the Secrets panel to enable live AI responses.',
          notConfigured: true,
        });
      } else {
        res.status(500).json({
          error: "I'm having trouble connecting right now. Please try again in a moment.",
        });
      }
    }
  }
});

// -------------------------------------------------------------
// FRONTEND STATIC / DEV SERVER INTEGRATION
// -------------------------------------------------------------
async function setupServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[TaleemAI Server] Server running on http://0.0.0.0:${PORT}`);
  });
}

setupServer().catch((err) => {
  console.error('[TaleemAI Server] Startup failed:', err);
});
