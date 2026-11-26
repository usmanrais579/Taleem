import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, XCircle, ArrowRight, HelpCircle, Trophy, RotateCcw } from 'lucide-react';

export const QuizDemoSection: React.FC = () => {
  const { navigate, showToast } = useApp();
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  const questionData = {
    subject: 'Biology',
    topic: 'Photosynthesis',
    questionNumber: 1,
    totalQuestions: 10,
    question: 'Which gas is released during photosynthesis?',
    options: [
      { key: 'A', text: 'Carbon dioxide' },
      { key: 'B', text: 'Oxygen' },
      { key: 'C', text: 'Nitrogen' },
      { key: 'D', text: 'Hydrogen' },
    ],
    correctIndex: 1, // B: Oxygen
    explanation: 'Oxygen (O₂) is produced during the photolysis of water molecules inside the thylakoid membrane and released through leaf stomata as a vital byproduct for life on Earth.',
  };

  const handleSelect = (index: number) => {
    if (selectedOption !== null) return; // already answered
    setSelectedOption(index);
    setShowExplanation(true);
    if (index === questionData.correctIndex) {
      showToast('Correct answer! +10 Points', 'success');
    } else {
      showToast('Not quite. Review the explanation below.', 'info');
    }
  };

  const handleReset = () => {
    setSelectedOption(null);
    setShowExplanation(false);
  };

  return (
    <section className="py-16 md:py-20 bg-white dark:bg-[#090e17] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-cyan-400 mb-2">
            <Trophy className="w-3.5 h-3.5" />
            <span>Interactive Learning</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            Practice With AI Quizzes
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Reinforce key formulas and definitions with instant, AI-generated questions adapted to your syllabus and target exam.
          </p>
        </div>

        {/* Demo Quiz Card */}
        <div className="max-w-2xl mx-auto bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-900/5 dark:shadow-cyan-950/20">
          
          {/* Quiz Top bar: Subject, Question Counter, Progress */}
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
              <span className="text-blue-600 dark:text-cyan-400 font-semibold">{questionData.subject}</span>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span>{questionData.topic}</span>
            </div>
            <div className="text-xs font-semibold text-slate-500 font-mono">
              Question {questionData.questionNumber} of {questionData.totalQuestions}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden mb-6">
            <div 
              className="bg-gradient-to-r from-blue-600 to-cyan-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${(questionData.questionNumber / questionData.totalQuestions) * 100}%` }}
            />
          </div>

          {/* Question Text */}
          <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-6">
            {questionData.question}
          </h3>

          {/* Options List */}
          <div className="space-y-3">
            {questionData.options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrect = idx === questionData.correctIndex;
              
              let cardStyle = "bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-blue-400 hover:bg-blue-50/20";
              let badgeStyle = "bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200";

              if (selectedOption !== null) {
                if (isCorrect) {
                  cardStyle = "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-100 ring-1 ring-emerald-500";
                  badgeStyle = "bg-emerald-600 text-white";
                } else if (isSelected && !isCorrect) {
                  cardStyle = "bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-900 dark:text-rose-100 ring-1 ring-rose-500";
                  badgeStyle = "bg-rose-600 text-white";
                }
              }

              return (
                <button
                  key={opt.key}
                  disabled={selectedOption !== null}
                  onClick={() => handleSelect(idx)}
                  className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between group ${cardStyle}`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${badgeStyle}`}>
                      {opt.key}
                    </span>
                    <span className="text-sm sm:text-base font-medium">{opt.text}</span>
                  </div>

                  {selectedOption !== null && (
                    <div>
                      {isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />}
                      {isSelected && !isCorrect && <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Explanation Callout */}
          {showExplanation && (
            <div className="mt-5 p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/40 text-xs sm:text-sm text-slate-700 dark:text-slate-300 animate-in fade-in duration-200">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-blue-700 dark:text-cyan-400">
                  {selectedOption === questionData.correctIndex ? 'Well done!' : 'Explanation:'}
                </span>
                <button
                  onClick={handleReset}
                  className="flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Try Again</span>
                </button>
              </div>
              <p className="leading-relaxed">{questionData.explanation}</p>
            </div>
          )}

          {/* CTA Footer */}
          <div className="mt-8 pt-5 border-t border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs text-slate-500">
              Thousands of chapter-wise questions ready.
            </span>
            <button
              onClick={() => navigate('/quizzes')}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm shadow-blue-500/20 active:scale-95"
            >
              <span>Start a Quiz</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </section>
  );
};
