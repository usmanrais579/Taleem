import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  GraduationCap, 
  Settings2, 
  Sparkles, 
  ArrowRight, 
  FileCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  TrendingUp, 
  Download, 
  Loader2, 
  RotateCcw, 
  BookOpen, 
  HelpCircle, 
  XCircle,
  FileText
} from 'lucide-react';
import { QuizClient, Quiz, QuizAttempt, WeakTopic } from '../services/quizClient';

export const ExamPrepPage: React.FC = () => {
  const { navigate, showToast, user } = useApp();

  const [activeTab, setActiveTab] = useState<'config' | 'taking' | 'results' | 'past-papers'>('config');
  const [subject, setSubject] = useState('Biology');
  const [curriculum, setCurriculum] = useState(user.curriculum || 'FSc');
  const [chapter, setChapter] = useState('Bioenergetics & Respiration');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard' | 'mixed'>('medium');
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [questionType, setQuestionType] = useState<'mcq' | 'mixed'>('mcq');

  // Generator & Taking State
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeExam, setActiveExam] = useState<Quiz | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [latestAttempt, setLatestAttempt] = useState<QuizAttempt | null>(null);

  // Diagnostic Data
  const [weakTopics, setWeakTopics] = useState<WeakTopic[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    loadDiagnosticData();
  }, []);

  const loadDiagnosticData = async () => {
    setLoadingHistory(true);
    try {
      const [wList, attList] = await Promise.all([
        QuizClient.getWeakTopics(),
        QuizClient.getAttempts(),
      ]);
      setWeakTopics(wList);
      setAttempts(attList);
      if (attList.length > 0 && !latestAttempt) {
        setLatestAttempt(attList[0]);
      }
    } catch {
      // ignore
    } finally {
      setLoadingHistory(false);
    }
  };

  const pastPapers = [
    { title: 'Federal Board (FBISE) Biology Part 1', year: '2024 Past Paper', questions: 45, solved: true, subject: 'Biology' },
    { title: 'Lahore Board (BISE) Physics Part 2', year: '2023 Past Paper', questions: 50, solved: true, subject: 'Physics' },
    { title: 'Cambridge O-Level Chemistry Paper 1 (5070)', year: 'June 2024 Variant 12', questions: 40, solved: true, subject: 'Chemistry' },
    { title: 'MDCAT Biology Mock Assessment Paper', year: '2025 High-Yield Model', questions: 68, solved: true, subject: 'Biology' },
  ];

  const handleGenerateExam = async () => {
    setIsGenerating(true);
    showToast(`Assembling ${curriculum} ${subject} examination paper...`, 'info');

    try {
      const quiz = await QuizClient.generateQuiz({
        subject,
        chapter: `${curriculum} - ${chapter}`,
        topic: chapter,
        difficulty,
        questionCount,
        questionType,
        timerEnabled: true,
        durationMinutes: questionCount <= 10 ? 15 : 30,
      });

      setActiveExam(quiz);
      setCurrentIndex(0);
      setAnswers({});
      setActiveTab('taking');
      showToast('Exam paper generated with full answer key! You can begin.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to assemble exam paper', 'warning');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectAnswer = (qId: string, value: number | string) => {
    setAnswers((prev) => ({ ...prev, [qId]: value }));
  };

  const handleSubmitExam = async () => {
    if (!activeExam) return;
    setIsSubmitting(true);

    try {
      const submissions = activeExam.questions.map((q) => ({
        questionId: q.id,
        selectedAnswer: answers[q.id] !== undefined ? answers[q.id] : null,
      }));

      const attempt = await QuizClient.submitAttempt(activeExam.id, submissions, 360);
      setLatestAttempt(attempt);
      setActiveTab('results');
      showToast(`Exam assessment completed! Score: ${attempt.score}/${attempt.totalQuestions}`, 'success');
      loadDiagnosticData();
    } catch (err: any) {
      showToast(err.message || 'Error grading exam', 'warning');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePracticeTopicInTutor = (topicName: string) => {
    navigate('/ai-tutor', { initialQuestion: `Please explain ${topicName} in simple terms with key formulas and 3 practice problems.` });
  };

  return (
    <div className="py-12 bg-slate-50 dark:bg-[#070c14] min-h-screen transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="max-w-3xl mb-10">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-cyan-400 mb-2">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Targeted Exam Mastery</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Prepare Smarter for Your Exams
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Generate custom board-standard tests, identify weak topics, and track diagnostic scores for Matric, FSc, O/A Levels, and Entry Tests.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 mb-8 gap-6 text-sm font-semibold">
          <button
            onClick={() => setActiveTab('config')}
            className={`pb-3 border-b-2 transition-colors ${
              activeTab === 'config'
                ? 'border-blue-600 text-blue-600 dark:text-cyan-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Create Practice Exam
          </button>
          
          {activeTab === 'taking' && (
            <button
              onClick={() => setActiveTab('taking')}
              className="pb-3 border-b-2 border-blue-600 text-blue-600 dark:text-cyan-400"
            >
              Active Exam Session
            </button>
          )}

          <button
            onClick={() => setActiveTab('results')}
            className={`pb-3 border-b-2 transition-colors ${
              activeTab === 'results'
                ? 'border-blue-600 text-blue-600 dark:text-cyan-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Diagnostic Test Results
          </button>
          <button
            onClick={() => setActiveTab('past-papers')}
            className={`pb-3 border-b-2 transition-colors ${
              activeTab === 'past-papers'
                ? 'border-blue-600 text-blue-600 dark:text-cyan-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Solved Past Papers
          </button>
        </div>

        {/* TAB 1: CONFIGURATOR */}
        {activeTab === 'config' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-6">
                Configure Examination Parameters
              </h3>

              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                      Curriculum / Board
                    </label>
                    <select
                      value={curriculum}
                      onChange={(e) => setCurriculum(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white"
                    >
                      <option value="Matric">Matric (BISE Federal / Punjab / Sindh)</option>
                      <option value="FSc">Intermediate (FSc Pre-Medical / Pre-Engineering)</option>
                      <option value="O/A Levels">O/A Levels (Cambridge CAIE)</option>
                      <option value="MDCAT">MDCAT & ECAT Medical/Engineering Entry Test</option>
                      <option value="Other">Other / General Board</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                      Subject
                    </label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white"
                    >
                      <option>Biology</option>
                      <option>Physics</option>
                      <option>Chemistry</option>
                      <option>Mathematics</option>
                      <option>Computer Science</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                    Target Chapter / High-Yield Area
                  </label>
                  <input
                    type="text"
                    value={chapter}
                    onChange={(e) => setChapter(e.target.value)}
                    placeholder="e.g. Bioenergetics, Chemical Bonding, Quadratic Equations"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                      Difficulty Level
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['easy', 'medium', 'hard'] as const).map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setDifficulty(d)}
                          className={`py-2 rounded-xl border text-xs font-bold capitalize transition-all ${
                            difficulty === d
                              ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                      Number of Exam Questions
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[5, 10, 15].map((cnt) => (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() => setQuestionCount(cnt)}
                          className={`py-2 rounded-xl border text-xs font-bold transition-all ${
                            questionCount === cnt
                              ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {cnt} Questions
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={handleGenerateExam}
                    disabled={isGenerating}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 hover:from-blue-800 hover:to-cyan-700 text-white font-bold text-sm shadow-md shadow-blue-500/25 active:scale-98 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Generating AI Exam Questions...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-cyan-200" />
                        <span>Generate Exam Paper & Begin Assessment</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Sidebar Summary */}
            <div className="lg:col-span-4 space-y-5">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
                <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white mb-2">
                  Exam Simulation Mode
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Questions are generated according to your selected board criteria. After completion, TaleemAI analyzes your answers to identify weak topics and recommend revision areas.
                </p>
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-cyan-600 dark:text-cyan-400 font-semibold">
                  ✓ Includes step-by-step scoring breakdown
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: ACTIVE EXAM SESSION */}
        {activeTab === 'taking' && activeExam && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl max-w-3xl mx-auto space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                  {activeExam.subject} • {curriculum}
                </span>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {activeExam.title}
                </h2>
              </div>
              <span className="text-xs font-mono font-bold text-slate-500">
                Question {currentIndex + 1} of {activeExam.questions.length}
              </span>
            </div>

            {/* Question Display */}
            {(() => {
              const currentQ = activeExam.questions[currentIndex];
              const selectedVal = answers[currentQ.id];

              return (
                <div className="space-y-4">
                  <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    {currentQ.question}
                  </h3>

                  {currentQ.options && (
                    <div className="space-y-2.5">
                      {currentQ.options.map((opt, idx) => {
                        const isSelected = selectedVal === idx;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSelectAnswer(currentQ.id, idx)}
                            className={`w-full p-3.5 rounded-xl border text-left text-xs sm:text-sm font-medium transition-all flex items-center justify-between ${
                              isSelected
                                ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-600 text-blue-900 dark:text-blue-100 ring-2 ring-blue-600/20'
                                : 'bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            <span>{opt}</span>
                            {isSelected && <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-cyan-400" />}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="pt-6 flex justify-between">
                    <button
                      type="button"
                      disabled={currentIndex === 0}
                      onClick={() => setCurrentIndex((prev) => prev - 1)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 disabled:opacity-40"
                    >
                      Previous
                    </button>

                    {currentIndex < activeExam.questions.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => setCurrentIndex((prev) => prev + 1)}
                        className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs"
                      >
                        Next Question
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={handleSubmitExam}
                        className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-500/20"
                      >
                        {isSubmitting ? 'Grading Exam...' : 'Finish & Grade Exam'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* TAB 2: DIAGNOSTIC TEST RESULTS */}
        {activeTab === 'results' && (
          <div className="space-y-8 animate-in fade-in">
            {latestAttempt ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                      Latest Exam Diagnostic Report
                    </span>
                    <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                      {latestAttempt.quizTitle}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Target Exam: {curriculum} • Assessed on {new Date(latestAttempt.completedAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-3xl font-black font-mono text-slate-900 dark:text-white">
                        {latestAttempt.score} / {latestAttempt.totalQuestions}
                      </span>
                      <span className={`block text-xs font-bold ${
                        latestAttempt.percentage >= 75 ? 'text-emerald-500' : 'text-rose-500'
                      }`}>
                        {latestAttempt.percentage}% Overall Score
                      </span>
                    </div>
                  </div>
                </div>

                {/* Study Recommendations Engine (Feature 10) */}
                <div className="my-6 p-5 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900">
                  <div className="flex items-center gap-2 text-sm font-bold text-blue-900 dark:text-blue-100 mb-2">
                    <Sparkles className="w-4 h-4 text-cyan-500" />
                    <span>Personalized Study Recommendations for this Exam:</span>
                  </div>
                  <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                    <p>1. Review the foundational mechanisms for your lower-scoring questions.</p>
                    <p>2. Solve 5 medium-difficulty practice MCQs in your weaker topics.</p>
                    <p>3. Generate a quick 5-question targeted quiz before moving to the next chapter.</p>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => handlePracticeTopicInTutor(latestAttempt.subject)}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors"
                    >
                      Ask AI Tutor to Explain Mistakes
                    </button>
                    <button
                      onClick={() => navigate('/notes')}
                      className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-slate-700"
                    >
                      Review Study Notes
                    </button>
                  </div>
                </div>

                {/* Weak Topics Detected from Exam */}
                {weakTopics.length > 0 && (
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mb-3">
                      Detected Weak Topics (Priority Revision)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {weakTopics.slice(0, 4).map((wt) => (
                        <div key={wt.topic} className="p-4 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 flex items-start justify-between gap-3">
                          <div>
                            <span className="font-bold text-xs text-slate-800 dark:text-slate-200 block">
                              {wt.topic}
                            </span>
                            <span className="text-[11px] text-rose-600 font-semibold block mt-0.5">
                              {wt.accuracy}% accuracy ({wt.questionsAttempted} questions)
                            </span>
                            <span className="text-[10px] text-slate-500 block mt-1">
                              {wt.recommendedAction}
                            </span>
                          </div>
                          <button
                            onClick={() => handlePracticeTopicInTutor(wt.topic)}
                            className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[10px] font-bold shrink-0"
                          >
                            Practice
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
                <HelpCircle className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  No Diagnostic Exam Completed Yet
                </h3>
                <p className="text-xs text-slate-500 mt-1 mb-5">
                  Generate and complete your first custom practice exam to view in-depth performance analytics.
                </p>
                <button
                  onClick={() => setActiveTab('config')}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold"
                >
                  Create Practice Exam Now
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: PAST PAPERS */}
        {activeTab === 'past-papers' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {pastPapers.map((paper, idx) => (
              <div key={idx} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 block mb-1">
                    {paper.subject} • {paper.year}
                  </span>
                  <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    {paper.title}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    {paper.questions} High-yield questions with complete official model answers.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Solved with AI Explanations</span>
                  </span>
                  <button
                    onClick={() => {
                      setSubject(paper.subject);
                      setChapter(paper.title);
                      handleGenerateExam();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs"
                  >
                    Take Test
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};
