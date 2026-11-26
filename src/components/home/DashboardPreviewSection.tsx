import React from 'react';
import { useApp } from '../../context/AppContext';
import { 
  HelpCircle, 
  CheckCircle, 
  Trophy, 
  Flame, 
  ArrowRight, 
  BarChart3,
  Calendar,
  Sparkles
} from 'lucide-react';

export const DashboardPreviewSection: React.FC = () => {
  const { navigate, user } = useApp();

  const statCards = [
    {
      label: 'Questions Asked',
      value: user.questionsAsked.toString(),
      subtext: '+14 this week',
      icon: <HelpCircle className="w-5 h-5 text-blue-600 dark:text-cyan-400" />,
      bg: 'bg-blue-50 dark:bg-blue-950/40',
    },
    {
      label: 'Quizzes Completed',
      value: user.quizzesCompleted.toString(),
      subtext: '96% on-time pace',
      icon: <CheckCircle className="w-5 h-5 text-teal-600 dark:text-teal-400" />,
      bg: 'bg-teal-50 dark:bg-teal-950/40',
    },
    {
      label: 'Average Score',
      value: `${user.avgScore}%`,
      subtext: '+4% overall gain',
      icon: <Trophy className="w-5 h-5 text-amber-600 dark:text-amber-400" />,
      bg: 'bg-amber-50 dark:bg-amber-950/40',
    },
    {
      label: 'Learning Streak',
      value: `${user.streakDays} Days`,
      subtext: 'Personal best streak!',
      icon: <Flame className="w-5 h-5 text-orange-600 dark:text-orange-400" />,
      bg: 'bg-orange-50 dark:bg-orange-950/40',
    },
  ];

  const subjectProgress = [
    { subject: 'Mathematics', percent: 82, color: 'bg-blue-600' },
    { subject: 'Physics', percent: 74, color: 'bg-cyan-500' },
    { subject: 'Chemistry', percent: 91, color: 'bg-teal-500' },
    { subject: 'Biology', percent: 68, color: 'bg-emerald-500' },
  ];

  return (
    <section className="py-16 md:py-24 bg-slate-100/70 dark:bg-[#070b13] border-y border-slate-200/80 dark:border-slate-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-cyan-400 mb-2">
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Real-Time Analytics</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
              Student Progress Dashboard
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Track mastery metrics, practice streaks, and chapter readiness across all your subjects.
            </p>
          </div>

          <button
            onClick={() => navigate('/dashboard')}
            className="self-start md:self-auto flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm shadow-blue-500/20 whitespace-nowrap"
          >
            <span>Open Full Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* 4 Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
          {statCards.map((stat, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm shadow-slate-900/5 hover:border-cyan-500/40 transition-all"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {stat.label}
                </span>
                <div className={`p-2 rounded-xl ${stat.bg}`}>
                  {stat.icon}
                </div>
              </div>
              <div className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-mono tabular-nums">
                {stat.value}
              </div>
              <span className="text-[11px] text-slate-400 block mt-1">
                {stat.subtext}
              </span>
            </div>
          ))}
        </div>

        {/* Bottom Split: Subject Progress & Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Subject Mastery Progress (7 cols) */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Subject Progress
              </h3>
              <span className="text-xs text-slate-500">Board Exam Readiness</span>
            </div>

            <div className="space-y-4">
              {subjectProgress.map((item, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
                    <span className="text-slate-700 dark:text-slate-200">{item.subject}</span>
                    <span className="text-slate-900 dark:text-white font-mono tabular-nums">{item.percent}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.color} transition-all duration-500`}
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
              <span>Overall Curriculum Coverage: <strong>78.7%</strong></span>
              <button
                onClick={() => navigate('/subjects')}
                className="text-blue-600 dark:text-cyan-400 font-semibold hover:underline"
              >
                View Syllabus Breakdown →
              </button>
            </div>
          </div>

          {/* Target Milestone & Weak Areas (5 cols) */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Target Exam Goal
                </h3>
              </div>

              <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900 mb-4">
                <span className="text-[11px] text-blue-600 dark:text-cyan-400 font-semibold uppercase tracking-wider block">
                  Enrolled Goal
                </span>
                <span className="font-display text-lg font-bold text-slate-900 dark:text-white block mt-1">
                  {user.targetExam}
                </span>
                <span className="text-xs text-slate-600 dark:text-slate-400 mt-2 block">
                  Scheduled target score: <strong>92%+</strong>
                </span>
              </div>

              <div>
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-2">
                  Identified Weak Topics:
                </span>
                <div className="space-y-1.5">
                  {user.weakTopics.map((topic, i) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700 flex items-center justify-between text-xs"
                    >
                      <span className="text-slate-800 dark:text-slate-200 font-medium">{topic}</span>
                      <button
                        onClick={() => navigate('/ai-tutor', { initialQuestion: `Teach me ${topic} from scratch with clear examples` })}
                        className="text-cyan-600 dark:text-cyan-400 font-semibold hover:underline"
                      >
                        Ask AI
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 mt-4 text-center">
              <span className="text-[11px] text-slate-400">
                Personalized study recommendation generated today
              </span>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
