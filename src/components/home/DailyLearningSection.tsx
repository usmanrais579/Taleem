import React, { useState } from 'react';
import { DAILY_LEARNING_CONTENT } from '../../data/demoData';
import { useApp } from '../../context/AppContext';
import { 
  Sparkles, 
  HelpCircle, 
  BookMarked, 
  Flame, 
  Award, 
  CheckCircle2, 
  ArrowRight,
  Zap,
  Globe
} from 'lucide-react';

export const DailyLearningSection: React.FC = () => {
  const { navigate, showToast } = useApp();
  const [dailyQuizSelected, setDailyQuizSelected] = useState<number | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);

  const handleDailyQuizAnswer = (idx: number) => {
    if (dailyQuizSelected !== null) return;
    setDailyQuizSelected(idx);
    if (idx === DAILY_LEARNING_CONTENT.dailyQuiz.correctIndex) {
      showToast('Daily Quiz completed! +25 Points', 'success');
    } else {
      showToast('Good try! Check the formula rationale.', 'info');
    }
  };

  return (
    <section className="py-16 md:py-24 bg-white dark:bg-[#090e17] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-2">
            <Zap className="w-3.5 h-3.5" />
            <span>Daily Brain Fuel</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            Your Daily Learning
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Build consistent study habits every day with micro-lessons, vocabulary builders, and scientific facts.
          </p>
        </div>

        {/* 5 Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Card 1: Question of the Day */}
          <div className="bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between hover:border-cyan-500/40 transition-all">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-cyan-400">
                  Question of the Day
                </span>
                <span className="text-[11px] text-slate-500">
                  {DAILY_LEARNING_CONTENT.questionOfTheDay.subject}
                </span>
              </div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mb-3">
                {DAILY_LEARNING_CONTENT.questionOfTheDay.question}
              </h3>
              {showAnswer ? (
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-200/80 dark:border-slate-700 animate-in fade-in">
                  {DAILY_LEARNING_CONTENT.questionOfTheDay.answer}
                </p>
              ) : (
                <button
                  onClick={() => setShowAnswer(true)}
                  className="w-full py-2.5 px-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-blue-600 dark:text-cyan-400 hover:bg-blue-50/50 dark:hover:bg-slate-700 transition-colors"
                >
                  Reveal AI Answer
                </button>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex justify-between items-center text-xs">
              <span className="text-slate-400">Updated every 24 hours</span>
              <button
                onClick={() => navigate('/ai-tutor', { initialQuestion: DAILY_LEARNING_CONTENT.questionOfTheDay.question })}
                className="text-blue-600 dark:text-cyan-400 font-semibold hover:underline"
              >
                Deep Dive →
              </button>
            </div>
          </div>

          {/* Card 2: Word of the Day */}
          <div className="bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between hover:border-cyan-500/40 transition-all">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                  Word of the Day
                </span>
                <span className="text-[11px] text-slate-500">
                  {DAILY_LEARNING_CONTENT.wordOfTheDay.partOfSpeech}
                </span>
              </div>
              <div className="flex items-baseline gap-2 mb-1">
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {DAILY_LEARNING_CONTENT.wordOfTheDay.word}
                </h3>
                <span className="text-xs text-slate-400 font-mono">
                  {DAILY_LEARNING_CONTENT.wordOfTheDay.pronunciation}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-2 leading-relaxed">
                {DAILY_LEARNING_CONTENT.wordOfTheDay.definition}
              </p>
              <div className="mt-3 p-2.5 rounded-xl bg-teal-50/60 dark:bg-teal-950/20 border border-teal-200/60 dark:border-teal-900/30">
                <span className="font-urdu text-xs text-teal-900 dark:text-teal-200 block text-right dir-rtl">
                  {DAILY_LEARNING_CONTENT.wordOfTheDay.urduMeaning}
                </span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800 text-xs text-slate-500">
              <span className="italic">"{DAILY_LEARNING_CONTENT.wordOfTheDay.sentence}"</span>
            </div>
          </div>

          {/* Card 3: Fact of the Day */}
          <div className="bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between hover:border-cyan-500/40 transition-all">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  Fact of the Day
                </span>
                <span className="text-[11px] text-slate-500">
                  {DAILY_LEARNING_CONTENT.factOfTheDay.tag}
                </span>
              </div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mb-2">
                {DAILY_LEARNING_CONTENT.factOfTheDay.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700">
                "{DAILY_LEARNING_CONTENT.factOfTheDay.fact}"
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex justify-between items-center text-xs">
              <span className="text-slate-400">Curated by TaleemAI Science</span>
              <button
                onClick={() => navigate('/ai-tutor', { initialQuestion: 'Tell me more about how DNA stores biological information' })}
                className="text-blue-600 dark:text-cyan-400 font-semibold hover:underline"
              >
                Learn More →
              </button>
            </div>
          </div>

          {/* Card 4: Daily Quiz (Spans 2 cols on lg) */}
          <div className="lg:col-span-2 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white rounded-3xl p-6 sm:p-7 shadow-lg flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                  <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                    Daily 60-Second Challenge
                  </span>
                </div>
                <span className="text-xs font-mono text-cyan-400">+25 Streak XP</span>
              </div>

              <h3 className="font-display text-base sm:text-lg font-bold text-white mb-4">
                {DAILY_LEARNING_CONTENT.dailyQuiz.question}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {DAILY_LEARNING_CONTENT.dailyQuiz.options.map((opt, i) => {
                  const isChosen = dailyQuizSelected === i;
                  const isCorrect = i === DAILY_LEARNING_CONTENT.dailyQuiz.correctIndex;
                  let btnStyle = "bg-white/10 hover:bg-white/20 border-white/10 text-white";

                  if (dailyQuizSelected !== null) {
                    if (isCorrect) {
                      btnStyle = "bg-emerald-500/80 border-emerald-400 text-white font-bold";
                    } else if (isChosen && !isCorrect) {
                      btnStyle = "bg-rose-500/80 border-rose-400 text-white";
                    }
                  }

                  return (
                    <button
                      key={i}
                      disabled={dailyQuizSelected !== null}
                      onClick={() => handleDailyQuizAnswer(i)}
                      className={`text-left p-3 rounded-xl border text-xs sm:text-sm font-medium transition-all ${btnStyle}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {dailyQuizSelected !== null && (
                <p className="mt-3 text-xs text-cyan-200/90 leading-relaxed bg-white/10 p-3 rounded-xl border border-white/10">
                  <strong>Rationale:</strong> {DAILY_LEARNING_CONTENT.dailyQuiz.explanation}
                </p>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 flex justify-between items-center text-xs text-slate-400">
              <span>{dailyQuizSelected !== null ? 'Challenge finished today!' : 'Tap an option to lock answer'}</span>
              <button
                onClick={() => navigate('/quizzes')}
                className="text-cyan-400 font-semibold hover:underline"
              >
                More Quizzes →
              </button>
            </div>
          </div>

          {/* Card 5: Learning Challenge */}
          <div className="bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between hover:border-cyan-500/40 transition-all">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                  Learning Challenge
                </span>
                <Flame className="w-4 h-4 text-orange-500" />
              </div>

              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mb-2">
                {DAILY_LEARNING_CONTENT.learningChallenge.title}
              </h3>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                {DAILY_LEARNING_CONTENT.learningChallenge.description}
              </p>

              <div className="p-3 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-600 dark:text-slate-400">Daily Target:</span>
                  <span className="text-blue-600 dark:text-cyan-400">{DAILY_LEARNING_CONTENT.learningChallenge.target}</span>
                </div>
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-600 dark:text-slate-400">Streak Reward:</span>
                  <span className="text-emerald-600 dark:text-emerald-400">{DAILY_LEARNING_CONTENT.learningChallenge.reward}</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800">
              <button
                onClick={() => navigate('/study-planner')}
                className="w-full py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold transition-colors text-center"
              >
                Accept Challenge
              </button>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
