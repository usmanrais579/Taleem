import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Trophy, 
  HelpCircle, 
  CheckCircle2, 
  XCircle, 
  ArrowRight, 
  ArrowLeft, 
  RotateCcw, 
  Sparkles,
  Clock, 
  Award, 
  Loader2, 
  Check, 
  AlertTriangle, 
  BarChart3, 
  BookOpen, 
  FileText,
  ChevronRight,
  Send
} from 'lucide-react';
import { QuizClient, Quiz, QuizAttempt, QuizAnswerSubmission } from '../services/quizClient';

export const QuizzesPage: React.FC = () => {
  const { showToast, navigate, language, user } = useApp();

  // Generator Configuration State
  const [subject, setSubject] = useState('Biology');
  const [chapter, setChapter] = useState('');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard' | 'mixed'>('medium');
  const [questionType, setQuestionType] = useState<'mcq' | 'true_false' | 'short' | 'mixed'>('mcq');
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [timerEnabled, setTimerEnabled] = useState<boolean>(true);
  const [durationMinutes, setDurationMinutes] = useState<number>(10);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [genError, setGenError] = useState<string | null>(null);

  // Active Quiz State
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, number | string>>({});
  const [secondsRemaining, setSecondsRemaining] = useState<number>(600);
  const [timeUsed, setTimeUsed] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);

  // Results & Review State
  const [attemptResult, setAttemptResult] = useState<QuizAttempt | null>(null);
  const [viewMode, setViewMode] = useState<'config' | 'taking' | 'results' | 'review'>('config');

  // Timer Ref
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Timer Countdown Effect
  useEffect(() => {
    if (viewMode === 'taking' && timerEnabled && secondsRemaining > 0) {
      timerRef.current = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            handleAutoSubmit();
            return 0;
          }
          return prev - 1;
        });
        setTimeUsed((prev) => prev + 1);
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [viewMode, timerEnabled, secondsRemaining]);

  const handleAutoSubmit = () => {
    showToast('Time is up! Submitting your answers automatically.', 'warning');
    handleSubmitQuiz(true);
  };

  // 1. Generate Quiz Action
  const handleGenerateQuiz = async () => {
    setIsGenerating(true);
    setGenError(null);

    const langMap: Record<string, 'English' | 'Urdu' | 'Roman Urdu'> = {
      en: 'English',
      ur: 'Urdu',
      roman_urdu: 'Roman Urdu',
    };

    try {
      const quiz = await QuizClient.generateQuiz({
        subject,
        chapter: chapter.trim() || undefined,
        topic: topic.trim() || undefined,
        difficulty,
        questionType,
        questionCount,
        language: langMap[language] || 'English',
        timerEnabled,
        durationMinutes,
      });

      setActiveQuiz(quiz);
      setCurrentIndex(0);
      setAnswers({});
      setSecondsRemaining(durationMinutes * 60);
      setTimeUsed(0);
      setAttemptResult(null);
      setViewMode('taking');
      showToast(`AI generated ${quiz.questions.length} practice questions!`, 'success');
    } catch (err: any) {
      setGenError(err.message || 'Failed to generate quiz with AI. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  // 2. Select Option
  const handleSelectAnswer = (qId: string, value: number | string) => {
    setAnswers((prev) => ({
      ...prev,
      [qId]: value,
    }));
  };

  // 3. Submit Quiz Action
  const handleSubmitQuiz = async (force: boolean = false) => {
    if (!activeQuiz) return;

    if (!force) {
      const unanswered = activeQuiz.questions.filter((q) => answers[q.id] === undefined || answers[q.id] === '');
      if (unanswered.length > 0 && !showConfirmModal) {
        setShowConfirmModal(true);
        return;
      }
    }

    setShowConfirmModal(false);
    setIsSubmitting(true);

    try {
      const submissions: QuizAnswerSubmission[] = activeQuiz.questions.map((q) => ({
        questionId: q.id,
        selectedAnswer: answers[q.id] !== undefined ? answers[q.id] : null,
      }));

      const attempt = await QuizClient.submitAttempt(activeQuiz.id, submissions, timeUsed);
      setAttemptResult(attempt);
      setViewMode('results');
      showToast(`Quiz completed! You scored ${attempt.score}/${attempt.totalQuestions} (${attempt.percentage}%)`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Error submitting quiz results', 'warning');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTimer = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="py-12 bg-slate-50 dark:bg-[#070c14] min-h-screen transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* ============================================================== */}
        {/* VIEW 1: QUIZ GENERATOR CONFIGURATION                           */}
        {/* ============================================================== */}
        {viewMode === 'config' && (
          <div>
            {/* Header */}
            <div className="text-center max-w-2xl mx-auto mb-10">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-cyan-400 mb-2">
                <Trophy className="w-3.5 h-3.5" />
                <span>Real AI Quiz Generator</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Practice With AI Quizzes
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
                Generate dynamic, syllabus-aligned multiple choice tests with automatic scoring, answer verification, and weak topic detection.
              </p>
            </div>

            {/* Error banner */}
            {genError && (
              <div className="mb-6 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 flex items-start gap-3 text-xs text-rose-700 dark:text-rose-300">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>{genError}</span>
              </div>
            )}

            {/* Config Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
              <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-100 dark:border-slate-800">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Customize Practice Quiz
                </h2>
                <span className="text-xs text-cyan-600 dark:text-cyan-400 font-semibold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Real-time AI Generation</span>
                </span>
              </div>

              <div className="space-y-6">
                
                {/* 1. Subject */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                    Select Subject
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {['Biology', 'Physics', 'Chemistry', 'Mathematics', 'Computer Science', 'English'].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSubject(s)}
                        className={`p-3 rounded-2xl border text-xs font-bold transition-all text-center ${
                          subject === s
                            ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20'
                            : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Specific Topic or Chapter */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                      Chapter (Optional)
                    </label>
                    <input
                      type="text"
                      value={chapter}
                      onChange={(e) => setChapter(e.target.value)}
                      placeholder="e.g. Bioenergetics, Vectors, Algebra"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                      Subtopic or Custom Focus (Optional)
                    </label>
                    <input
                      type="text"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      placeholder="e.g. Photosynthesis & Calvin cycle"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                  </div>
                </div>

                {/* 3. Difficulty & Question Type */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                      Difficulty Level
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {[
                        { id: 'easy', label: 'Easy' },
                        { id: 'medium', label: 'Medium' },
                        { id: 'hard', label: 'Hard' },
                        { id: 'mixed', label: 'Mixed' },
                      ].map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => setDifficulty(d.id as any)}
                          className={`py-2 rounded-xl border text-xs font-semibold transition-all ${
                            difficulty === d.id
                              ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {d.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                      Question Format
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'mcq', label: 'MCQs' },
                        { id: 'true_false', label: 'True/False' },
                        { id: 'mixed', label: 'Mixed' },
                      ].map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setQuestionType(t.id as any)}
                          className={`py-2 rounded-xl border text-xs font-semibold transition-all ${
                            questionType === t.id
                              ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 4. Number of Questions & Timer */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                      Number of Questions
                    </label>
                    <div className="flex gap-2">
                      {[5, 10, 15, 20].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setQuestionCount(num)}
                          className={`flex-1 py-2 rounded-xl border text-xs font-semibold transition-all ${
                            questionCount === num
                              ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {num} Qs
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                      Timed Assessment
                    </label>
                    <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800 p-2 rounded-xl border border-slate-200 dark:border-slate-700">
                      <input
                        type="checkbox"
                        id="timerToggle"
                        checked={timerEnabled}
                        onChange={(e) => setTimerEnabled(e.target.checked)}
                        className="w-4 h-4 accent-blue-600 cursor-pointer ml-1"
                      />
                      <label htmlFor="timerToggle" className="text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer flex-1">
                        Enable Countdown Timer
                      </label>
                      {timerEnabled && (
                        <select
                          value={durationMinutes}
                          onChange={(e) => setDurationMinutes(parseInt(e.target.value, 10))}
                          className="px-2 py-1 text-xs rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-200"
                        >
                          <option value="5">5 Minutes</option>
                          <option value="10">10 Minutes</option>
                          <option value="15">15 Minutes</option>
                          <option value="20">20 Minutes</option>
                        </select>
                      )}
                    </div>
                  </div>
                </div>

                {/* Submit / Generate Button */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={handleGenerateQuiz}
                    disabled={isGenerating}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 hover:from-blue-800 hover:to-cyan-700 text-white font-bold text-sm shadow-md shadow-blue-500/25 active:scale-98 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Generating Custom Quiz with AI...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-cyan-200" />
                        <span>Generate & Start Practice Quiz ({questionCount} Qs)</span>
                      </>
                    )}
                  </button>
                </div>

              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* VIEW 2: QUIZ TAKING INTERFACE                                  */}
        {/* ============================================================== */}
        {viewMode === 'taking' && activeQuiz && (
          <div className="space-y-6">
            
            {/* Top Bar: Progress, Timer, and Metadata */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-cyan-300">
                    {activeQuiz.subject}
                  </span>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 capitalize">
                    {activeQuiz.difficulty} Difficulty
                  </span>
                </div>
                <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  {activeQuiz.title}
                </h2>
              </div>

              {/* Timer & Question Progress */}
              <div className="flex items-center gap-4 self-end sm:self-center">
                {timerEnabled && (
                  <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-xs font-bold border transition-colors ${
                    secondsRemaining < 60
                      ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 border-rose-300 animate-pulse'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}>
                    <Clock className="w-3.5 h-3.5 text-cyan-500" />
                    <span>{formatTimer(secondsRemaining)}</span>
                  </div>
                )}
                <span className="text-xs font-bold text-slate-500">
                  Question {currentIndex + 1} of {activeQuiz.questions.length}
                </span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-600 to-cyan-500 h-full transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / activeQuiz.questions.length) * 100}%` }}
              />
            </div>

            {/* Question Card */}
            {(() => {
              const currentQ = activeQuiz.questions[currentIndex];
              const selectedVal = answers[currentQ.id];

              return (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
                  
                  {/* Topic badge */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>{currentQ.topic || activeQuiz.subject}</span>
                    </span>
                    <span className="text-xs text-slate-400 capitalize">
                      {currentQ.type === 'true_false' ? 'True / False' : 'Multiple Choice'}
                    </span>
                  </div>

                  {/* Question Text */}
                  <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-relaxed mb-6">
                    {currentQ.question}
                  </h3>

                  {/* Options List */}
                  {currentQ.type === 'mcq' && currentQ.options && (
                    <div className="space-y-3">
                      {currentQ.options.map((opt, idx) => {
                        const isSelected = selectedVal === idx;
                        const optionLabels = ['A', 'B', 'C', 'D'];
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSelectAnswer(currentQ.id, idx)}
                            className={`w-full p-4 rounded-2xl border text-left text-xs sm:text-sm font-medium transition-all flex items-center gap-3.5 ${
                              isSelected
                                ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-600 text-blue-900 dark:text-blue-100 ring-2 ring-blue-600/20'
                                : 'bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <span className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                              isSelected
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                            }`}>
                              {optionLabels[idx] || idx + 1}
                            </span>
                            <span className="flex-1">{opt}</span>
                            {isSelected && <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-cyan-400 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* True / False Layout */}
                  {currentQ.type === 'true_false' && (
                    <div className="grid grid-cols-2 gap-4">
                      {['True', 'False'].map((label, idx) => {
                        const isSelected = selectedVal === idx || selectedVal === label;
                        return (
                          <button
                            key={label}
                            type="button"
                            onClick={() => handleSelectAnswer(currentQ.id, idx)}
                            className={`p-5 rounded-2xl border text-center font-bold text-base transition-all ${
                              isSelected
                                ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20'
                                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-slate-300'
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Short Answer Input */}
                  {currentQ.type === 'short' && (
                    <div>
                      <textarea
                        value={String(selectedVal || '')}
                        onChange={(e) => handleSelectAnswer(currentQ.id, e.target.value)}
                        placeholder="Type your brief answer or mathematical solution here..."
                        rows={3}
                        className="w-full p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      />
                    </div>
                  )}

                  {/* Navigation controls */}
                  <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <button
                      type="button"
                      disabled={currentIndex === 0}
                      onClick={() => setCurrentIndex((prev) => prev - 1)}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Previous</span>
                    </button>

                    <div className="flex items-center gap-2">
                      {currentIndex < activeQuiz.questions.length - 1 ? (
                        <button
                          type="button"
                          onClick={() => setCurrentIndex((prev) => prev + 1)}
                          className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
                        >
                          <span>Next Question</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => handleSubmitQuiz(false)}
                          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-500/20 transition-all active:scale-95"
                        >
                          {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                          <span>Submit Quiz</span>
                        </button>
                      )}
                    </div>
                  </div>

                </div>
              );
            })()}

            {/* Question Quick Palette */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <span className="text-xs font-semibold text-slate-500 block mb-2">Question Navigation Palette</span>
              <div className="flex flex-wrap gap-2">
                {activeQuiz.questions.map((q, idx) => {
                  const isAnswered = answers[q.id] !== undefined && answers[q.id] !== '';
                  const isCurrent = currentIndex === idx;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                        isCurrent
                          ? 'ring-2 ring-cyan-500 bg-blue-600 text-white'
                          : isAnswered
                          ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Confirmation Modal if unanswered questions remain */}
            {showConfirmModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl">
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center mx-auto mb-3">
                    <AlertTriangle className="w-6 h-6" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Unanswered Questions
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 mb-5">
                    You still have unanswered questions in this quiz. Would you like to review them or submit now?
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setShowConfirmModal(false)}
                      className="flex-1 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Review Questions
                    </button>
                    <button
                      onClick={() => handleSubmitQuiz(true)}
                      className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                    >
                      Submit Anyway
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

        {/* ============================================================== */}
        {/* VIEW 3: QUIZ RESULTS SCREEN                                    */}
        {/* ============================================================== */}
        {viewMode === 'results' && attemptResult && (
          <div className="space-y-6 animate-in fade-in">
            
            {/* Main Score Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl text-center relative overflow-hidden">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-700 to-cyan-500 text-white flex items-center justify-center mx-auto mb-4 shadow-lg shadow-cyan-500/20">
                <Trophy className="w-8 h-8" />
              </div>

              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-cyan-100 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 inline-block mb-2">
                Quiz Completed
              </span>

              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                {attemptResult.quizTitle}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Completed on {new Date(attemptResult.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • Time spent: {Math.floor(attemptResult.timeUsedSeconds / 60)}m {attemptResult.timeUsedSeconds % 60}s
              </p>

              {/* Big Score Display */}
              <div className="my-6 flex items-center justify-center gap-6">
                <div>
                  <span className="font-display text-5xl font-black text-slate-900 dark:text-white font-mono">
                    {attemptResult.score} <span className="text-2xl text-slate-400">/ {attemptResult.totalQuestions}</span>
                  </span>
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-400 mt-1">
                    Score Achieved
                  </span>
                </div>
                <div className="h-12 w-px bg-slate-200 dark:bg-slate-800" />
                <div>
                  <span className={`font-display text-5xl font-black font-mono ${
                    attemptResult.percentage >= 80 ? 'text-emerald-500' : attemptResult.percentage >= 60 ? 'text-amber-500' : 'text-rose-500'
                  }`}>
                    {attemptResult.percentage}%
                  </span>
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-400 mt-1">
                    Overall Accuracy
                  </span>
                </div>
              </div>

              {/* 3 Metric Pills */}
              <div className="grid grid-cols-3 gap-3 max-w-md mx-auto pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300">
                  <span className="font-bold text-base block font-mono">{attemptResult.correct}</span>
                  <span>Correct</span>
                </div>
                <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300">
                  <span className="font-bold text-base block font-mono">{attemptResult.wrong}</span>
                  <span>Wrong</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                  <span className="font-bold text-base block font-mono">{attemptResult.unanswered}</span>
                  <span>Unanswered</span>
                </div>
              </div>
            </div>

            {/* Topic Performance Breakdown */}
            {attemptResult.topicPerformance && attemptResult.topicPerformance.length > 0 && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mb-4">
                  Topic-Wise Diagnostic Performance
                </h3>
                <div className="space-y-3">
                  {attemptResult.topicPerformance.map((tp) => (
                    <div key={tp.topic}>
                      <div className="flex justify-between text-xs font-semibold mb-1">
                        <span className="text-slate-700 dark:text-slate-300">{tp.topic}</span>
                        <span className={tp.accuracy >= 75 ? 'text-emerald-600' : 'text-rose-600'}>
                          {tp.accuracy}% ({tp.correct}/{tp.total})
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${tp.accuracy >= 75 ? 'bg-emerald-500' : 'bg-rose-500'}`}
                          style={{ width: `${tp.accuracy}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setViewMode('review')}
                className="py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all"
              >
                <FileText className="w-4 h-4" />
                <span>Review Explanations</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('config')}
                className="py-3 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Generate Another Quiz</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors"
              >
                <BarChart3 className="w-4 h-4" />
                <span>Back to Dashboard</span>
              </button>
            </div>

          </div>
        )}

        {/* ============================================================== */}
        {/* VIEW 4: DETAILED ANSWER REVIEW SCREEN                           */}
        {/* ============================================================== */}
        {viewMode === 'review' && attemptResult && (
          <div className="space-y-6 animate-in fade-in">
            
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <button
                  onClick={() => setViewMode('results')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 mb-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Results Summary</span>
                </button>
                <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                  Detailed Answer Review & AI Explanations
                </h2>
              </div>
              <span className="text-xs font-mono font-bold text-slate-400">
                Score: {attemptResult.score}/{attemptResult.totalQuestions}
              </span>
            </div>

            {/* Answer Cards */}
            <div className="space-y-4">
              {attemptResult.answers.map((ans, idx) => (
                <div
                  key={ans.questionId}
                  className={`bg-white dark:bg-slate-900 border rounded-2xl p-5 shadow-sm transition-all ${
                    ans.isCorrect
                      ? 'border-emerald-300 dark:border-emerald-800/60'
                      : 'border-rose-300 dark:border-rose-800/60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-400 uppercase">
                      Question {idx + 1} • {ans.topic}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${
                      ans.isCorrect
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                    }`}>
                      {ans.isCorrect ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Correct (+1)</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3 h-3" />
                          <span>Incorrect (0)</span>
                        </>
                      )}
                    </span>
                  </div>

                  <h4 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white mb-3">
                    {ans.question}
                  </h4>

                  {/* Answers Comparison */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs mb-3">
                    <div className={`p-2.5 rounded-xl border ${
                      ans.isCorrect
                        ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800'
                        : 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800'
                    }`}>
                      <span className="text-slate-500 block mb-0.5 font-semibold">Your Answer:</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {ans.selectedAnswer !== null ? String(ans.selectedAnswer) : 'Unanswered'}
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                      <span className="text-slate-500 block mb-0.5 font-semibold">Correct Answer:</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        {String(ans.correctAnswer)}
                      </span>
                    </div>
                  </div>

                  {/* AI Explanation Box */}
                  <div className="p-3.5 rounded-xl bg-cyan-50/50 dark:bg-cyan-950/20 border border-cyan-200/60 dark:border-cyan-800/40 text-xs text-slate-700 dark:text-slate-300">
                    <div className="flex items-center gap-1.5 font-bold text-cyan-800 dark:text-cyan-300 mb-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>TaleemAI Academic Explanation:</span>
                    </div>
                    <p className="leading-relaxed">{ans.explanation}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 flex justify-between">
              <button
                type="button"
                onClick={() => setViewMode('results')}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
              >
                Back to Summary
              </button>
              <button
                type="button"
                onClick={() => setViewMode('config')}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs"
              >
                Practice Another Topic
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
