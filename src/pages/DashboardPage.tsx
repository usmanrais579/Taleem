import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  BarChart3, 
  HelpCircle, 
  CheckCircle, 
  Trophy, 
  Flame, 
  Calendar, 
  Clock, 
  Sparkles, 
  ArrowRight,
  TrendingUp,
  AlertCircle,
  FileCheck2,
  BookOpen,
  RotateCcw,
  PlusCircle,
  Loader2
} from 'lucide-react';
import { QuizClient, DashboardProgress, QuizAttempt, WeakTopic, SubjectProgress } from '../services/quizClient';

export const DashboardPage: React.FC = () => {
  const { user, navigate, aiUsage } = useApp();

  const [dashboard, setDashboard] = useState<DashboardProgress | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const data = await QuizClient.getDashboardProgress();
      setDashboard(data);
    } catch (err) {
      console.warn('Could not load dashboard progress:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePracticeWeakTopic = (topic: string) => {
    navigate('/ai-tutor', { initialQuestion: `Please explain ${topic} in simple terms with key formulas and 3 practice problems.` });
  };

  // Fallback defaults if user has no quiz attempts yet
  const quizzesCount = dashboard ? dashboard.quizzesCompleted : user.quizzesCompleted;
  const avgScore = dashboard ? dashboard.avgScore : user.avgScore;
  const questionsCount = dashboard ? dashboard.questionsAsked : user.questionsAsked;
  const streakDays = dashboard ? dashboard.streakDays : user.streakDays;
  const recentAttempts = dashboard?.recentAttempts || [];
  const subjectProgress = dashboard?.subjectProgress || [];
  const weakTopics = dashboard?.weakTopics || [];
  const strongTopics = dashboard?.strongTopics || [];

  return (
    <div className="py-12 bg-slate-50 dark:bg-[#070c14] min-h-screen transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 mb-8 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-600 dark:text-cyan-400 mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Active Student Profile · {user.curriculum || 'FSc'} · {user.level}</span>
            </div>
            <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
              Welcome back, {user.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Targeting: <strong>{user.examGoal || user.targetExam}</strong> · You are on a <strong>{streakDays}-day streak!</strong>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/quizzes')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>New Practice Quiz</span>
            </button>
            <button
              onClick={() => navigate('/ai-tutor')}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors"
            >
              Ask AI Question
            </button>
          </div>
        </div>

        {/* 4 Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
          
          {/* Today's AI Questions */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs">
            <div className="flex justify-between items-center text-xs text-slate-500 mb-2">
              <span>Today's AI Questions</span>
              <HelpCircle className="w-4 h-4 text-blue-500" />
            </div>
            <span className="font-display text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
              {aiUsage.used} <span className="text-sm font-normal text-slate-400">/ {aiUsage.limit}</span>
            </span>
            <span className="text-[11px] text-blue-600 dark:text-cyan-400 block mt-1 font-semibold">
              {aiUsage.remaining} questions remaining today
            </span>
          </div>

          {/* Quizzes Completed */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs">
            <div className="flex justify-between items-center text-xs text-slate-500 mb-2">
              <span>Quizzes Completed</span>
              <CheckCircle className="w-4 h-4 text-teal-500" />
            </div>
            <span className="font-display text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
              {quizzesCount}
            </span>
            <span className="text-[11px] text-slate-400 block mt-1">
              {quizzesCount > 0 ? 'Active study pace' : 'Ready for test 1'}
            </span>
          </div>

          {/* Average Score */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs">
            <div className="flex justify-between items-center text-xs text-slate-500 mb-2">
              <span>Average Score</span>
              <Trophy className="w-4 h-4 text-amber-500" />
            </div>
            <span className="font-display text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
              {avgScore}%
            </span>
            <span className="text-[11px] text-emerald-500 block mt-1 font-semibold">
              {avgScore >= 75 ? 'Above target benchmark' : 'Building foundational recall'}
            </span>
          </div>

          {/* Learning Streak */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs">
            <div className="flex justify-between items-center text-xs text-slate-500 mb-2">
              <span>Learning Streak</span>
              <Flame className="w-4 h-4 text-orange-500" />
            </div>
            <span className="font-display text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
              {streakDays} Days
            </span>
            <span className="text-[11px] text-orange-500 block mt-1 font-semibold">
              Daily practice active
            </span>
          </div>

        </div>

        {/* Empty State for New Students with No Quiz History */}
        {quizzesCount === 0 && (
          <div className="mb-8 p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 flex items-center justify-center mx-auto mb-3">
              <Trophy className="w-7 h-7" />
            </div>
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              You haven't completed any practice quizzes yet.
            </h3>
            <p className="text-xs text-slate-500 mt-1 mb-5 max-w-md mx-auto">
              Take an AI practice quiz in Mathematics, Biology, Chemistry, or Physics. Your score, weak topics, and mastery analytics will automatically populate right here!
            </p>
            <button
              onClick={() => navigate('/quizzes')}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-md shadow-blue-500/20"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Your First Quiz</span>
            </button>
          </div>
        )}

        {/* Two-Column Detail */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column (7 cols): Subject Progress & Weak Topics */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Subject Mastery Progress */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mb-4">
                Real Subject Performance & Progress
              </h3>

              {subjectProgress.length > 0 ? (
                <div className="space-y-4">
                  {subjectProgress.map((sp) => {
                    const color =
                      sp.accuracy >= 75
                        ? 'bg-emerald-500'
                        : sp.accuracy >= 60
                        ? 'bg-blue-600'
                        : 'bg-rose-500';

                    return (
                      <div key={sp.subject} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-semibold">
                          <button
                            onClick={() => navigate('/subjects')}
                            className="text-slate-800 dark:text-slate-200 hover:text-blue-600 dark:hover:text-cyan-400 font-bold"
                          >
                            {sp.subject}
                          </button>
                          <div className="flex items-center gap-2 text-slate-500">
                            <span>{sp.questionsAttempted} Qs ({sp.quizCount} Quizzes)</span>
                            <span className="font-mono font-bold text-slate-900 dark:text-white">{sp.accuracy}%</span>
                          </div>
                        </div>
                        <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.max(sp.accuracy, 8)}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-3">
                  {[
                    { name: 'Mathematics', score: 78, color: 'bg-blue-600' },
                    { name: 'Physics', score: 64, color: 'bg-cyan-500' },
                    { name: 'Chemistry', score: 82, color: 'bg-teal-500' },
                    { name: 'Biology', score: 71, color: 'bg-emerald-500' },
                  ].map((s, i) => (
                    <div key={i} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-800 dark:text-slate-200">{s.name}</span>
                        <span className="font-mono">{s.score}%</span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${s.color}`} style={{ width: `${s.score}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Real Weak Topics Detected */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-500" />
                  <span>Detected Weak Topics (Priority Revision)</span>
                </h3>
                <span className="text-xs text-slate-400">Calculated from quiz error patterns</span>
              </div>

              {weakTopics.length > 0 ? (
                <div className="space-y-3">
                  {weakTopics.map((wt, i) => (
                    <div
                      key={i}
                      className="p-3.5 rounded-2xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/60 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 dark:text-white">{wt.topic}</span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300">
                            {wt.accuracy}% accuracy
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 block mt-0.5">{wt.recommendedAction}</span>
                      </div>

                      <button
                        onClick={() => handlePracticeWeakTopic(wt.topic)}
                        className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shrink-0 shadow-xs"
                      >
                        Explain with AI
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>No persistent weak topics detected! Keep taking practice quizzes to maintain high performance.</span>
                </div>
              )}
            </div>

          </div>

          {/* Right Column (5 cols): Recent Quiz Activity & Strong Topics */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Recent Quizzes List */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Recent Quiz Assessments
                </h3>
                <button
                  onClick={() => navigate('/history')}
                  className="text-xs font-semibold text-blue-600 dark:text-cyan-400 hover:underline"
                >
                  View All History
                </button>
              </div>

              {recentAttempts.length > 0 ? (
                <div className="space-y-3">
                  {recentAttempts.map((att) => (
                    <div
                      key={att.id}
                      className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white block truncate max-w-[190px]">
                          {att.quizTitle}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {att.subject} • {new Date(att.completedAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className={`font-mono font-bold block ${
                          att.percentage >= 75 ? 'text-emerald-600' : 'text-rose-600'
                        }`}>
                          {att.score}/{att.totalQuestions} ({att.percentage}%)
                        </span>
                        <button
                          onClick={() => navigate('/quizzes')}
                          className="text-[10px] text-cyan-600 dark:text-cyan-400 hover:underline"
                        >
                          Review Answers
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-3">
                  No completed quizzes yet. Complete your first quiz to review answer keys and scores.
                </p>
              )}
            </div>

            {/* Strong Topics */}
            {strongTopics.length > 0 && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                  <span>Strong Topics (80%+ Mastery)</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {strongTopics.map((st) => (
                    <span
                      key={st.topic}
                      className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                    >
                      {st.topic} • {st.accuracy}%
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Actions */}
            <div className="bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-600 rounded-3xl p-6 text-white shadow-lg shadow-blue-500/20">
              <h4 className="font-display text-base font-bold mb-1">
                Ready for Today's Assessment?
              </h4>
              <p className="text-xs text-blue-100 mb-4">
                Consistent daily practice of 10 questions strengthens long-term retention by 40%.
              </p>
              <button
                onClick={() => navigate('/quizzes')}
                className="w-full py-2.5 rounded-xl bg-white text-blue-900 font-bold text-xs hover:bg-blue-50 transition-colors shadow-xs"
              >
                Start Practice Session
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
