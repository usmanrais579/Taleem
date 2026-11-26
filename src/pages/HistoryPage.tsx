import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  History, 
  Search, 
  Bot, 
  Trophy, 
  Calendar, 
  ArrowRight, 
  Trash2, 
  RotateCcw, 
  FileText, 
  CheckCircle2, 
  XCircle,
  Clock
} from 'lucide-react';
import { QuizClient, QuizAttempt } from '../services/quizClient';

export const HistoryPage: React.FC = () => {
  const { navigate, showToast, conversations, setActiveConversationId } = useApp();

  const [activeTab, setActiveTab] = useState<'quizzes' | 'conversations'>('quizzes');
  const [filter, setFilter] = useState('');
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>([]);
  const [loadingAttempts, setLoadingAttempts] = useState(false);
  const [selectedAttemptForReview, setSelectedAttemptForReview] = useState<QuizAttempt | null>(null);

  useEffect(() => {
    loadQuizHistory();
  }, []);

  const loadQuizHistory = async () => {
    setLoadingAttempts(true);
    try {
      const list = await QuizClient.getAttempts();
      setQuizAttempts(list);
    } catch {
      // ignore
    } finally {
      setLoadingAttempts(false);
    }
  };

  const handleDeleteAttempt = async (id: string) => {
    const success = await QuizClient.deleteAttempt(id);
    if (success) {
      setQuizAttempts((prev) => prev.filter((a) => a.id !== id));
      showToast('Quiz attempt deleted from history', 'info');
      if (selectedAttemptForReview?.id === id) {
        setSelectedAttemptForReview(null);
      }
    }
  };

  const filteredQuizzes = quizAttempts.filter((q) =>
    q.quizTitle.toLowerCase().includes(filter.toLowerCase()) ||
    q.subject.toLowerCase().includes(filter.toLowerCase())
  );

  const filteredConversations = conversations.filter((c) =>
    c.title.toLowerCase().includes(filter.toLowerCase()) ||
    (c.subject && c.subject.toLowerCase().includes(filter.toLowerCase()))
  );

  return (
    <div className="py-12 bg-slate-50 dark:bg-[#070c14] min-h-screen transition-colors">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-cyan-400 mb-1">
              <History className="w-3.5 h-3.5" />
              <span>Assessment & Study Archive</span>
            </div>
            <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
              Quiz & Learning History
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Complete chronological log of your AI quizzes, exam assessments, and study sessions.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Search history..."
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 mb-6 gap-6 text-sm font-semibold">
          <button
            onClick={() => {
              setActiveTab('quizzes');
              setSelectedAttemptForReview(null);
            }}
            className={`pb-3 border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'quizzes'
                ? 'border-blue-600 text-blue-600 dark:text-cyan-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>Quiz & Exam Attempts ({quizAttempts.length})</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('conversations');
              setSelectedAttemptForReview(null);
            }}
            className={`pb-3 border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'conversations'
                ? 'border-blue-600 text-blue-600 dark:text-cyan-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>AI Tutor Questions ({conversations.length})</span>
          </button>
        </div>

        {/* DETAIL REVIEW MODAL / INLINE VIEW */}
        {selectedAttemptForReview && (
          <div className="mb-8 p-6 sm:p-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-5 animate-in fade-in">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                  Attempt Review Key
                </span>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {selectedAttemptForReview.quizTitle}
                </h3>
                <span className="text-xs text-slate-500">
                  Score: {selectedAttemptForReview.score}/{selectedAttemptForReview.totalQuestions} ({selectedAttemptForReview.percentage}%) • Time Used: {selectedAttemptForReview.timeUsedSeconds}s
                </span>
              </div>
              <button
                onClick={() => setSelectedAttemptForReview(null)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              >
                Close Review
              </button>
            </div>

            <div className="space-y-3.5">
              {selectedAttemptForReview.answers.map((ans, idx) => (
                <div
                  key={ans.questionId}
                  className={`p-4 rounded-2xl border text-xs ${
                    ans.isCorrect
                      ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60'
                      : 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800/60'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-slate-500 uppercase">Question {idx + 1}</span>
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                      ans.isCorrect ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                    }`}>
                      {ans.isCorrect ? 'Correct' : 'Incorrect'}
                    </span>
                  </div>
                  <p className="font-bold text-slate-800 dark:text-slate-200 mb-2">{ans.question}</p>
                  <div className="grid grid-cols-2 gap-2 mb-2">
                    <div>
                      <span className="text-slate-400 block font-semibold text-[10px]">Your Answer:</span>
                      <span className="font-medium text-slate-700 dark:text-slate-300">{String(ans.selectedAnswer)}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-semibold text-[10px]">Correct Answer:</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">{String(ans.correctAnswer)}</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 bg-white/70 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-200/50 dark:border-slate-700/50">
                    💡 <strong>Explanation:</strong> {ans.explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 1: QUIZZES */}
        {activeTab === 'quizzes' && (
          <div className="space-y-3">
            {filteredQuizzes.map((att) => (
              <div
                key={att.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-cyan-500/40 transition-all"
              >
                <div className="flex items-start gap-3.5">
                  <div className="p-3 rounded-2xl bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 shrink-0">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400 mb-1">
                      <span className="font-bold text-blue-600 dark:text-cyan-400 uppercase tracking-wider">{att.subject}</span>
                      <span>·</span>
                      <span>{new Date(att.completedAt).toLocaleDateString()}</span>
                      <span>·</span>
                      <span>{Math.floor(att.timeUsedSeconds / 60)}m {att.timeUsedSeconds % 60}s</span>
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      {att.quizTitle}
                    </h3>
                    <div className="mt-1 flex items-center gap-2 text-xs">
                      <span className={`font-mono font-bold ${att.percentage >= 75 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        Score: {att.score}/{att.totalQuestions} ({att.percentage}%)
                      </span>
                      <span className="text-slate-400">•</span>
                      <span className="text-slate-500">{att.correct} Correct, {att.wrong} Wrong</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    onClick={() => setSelectedAttemptForReview(att)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-cyan-400 text-xs font-semibold hover:bg-blue-100 transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Review Answers</span>
                  </button>

                  <button
                    onClick={() => navigate('/quizzes')}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-200 transition-colors"
                    title="Retry this topic"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Retry</span>
                  </button>

                  <button
                    onClick={() => handleDeleteAttempt(att.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                    title="Delete Attempt"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            {filteredQuizzes.length === 0 && (
              <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
                <Trophy className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                <p className="text-sm text-slate-600 dark:text-slate-400 font-semibold">No quiz attempts found in history.</p>
                <p className="text-xs text-slate-500 mt-1 mb-4">Complete an AI practice quiz to build your history log.</p>
                <button
                  onClick={() => navigate('/quizzes')}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
                >
                  Start Practice Quiz
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: AI TUTOR CONVERSATIONS */}
        {activeTab === 'conversations' && (
          <div className="space-y-3">
            {filteredConversations.map((item) => (
              <div
                key={item.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex items-center justify-between gap-4 hover:border-cyan-500/40 transition-all"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-cyan-400 shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400 mb-1">
                      <span className="font-semibold text-blue-600 dark:text-cyan-400">{item.subject || 'General Study'}</span>
                      <span>·</span>
                      <span>{new Date(item.updatedAt).toLocaleDateString()}</span>
                    </div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setActiveConversationId(item.id);
                    navigate('/ai-tutor');
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-cyan-400 text-xs font-semibold hover:bg-blue-100 transition-colors whitespace-nowrap"
                >
                  <span>Revisit Chat</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}

            {filteredConversations.length === 0 && (
              <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
                <Bot className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                <p className="text-sm text-slate-500">No chat conversations recorded.</p>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
