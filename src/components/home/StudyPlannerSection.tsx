import React from 'react';
import { WEEKLY_STUDY_SCHEDULE } from '../../data/demoData';
import { useApp } from '../../context/AppContext';
import { Calendar, CheckCircle2, Clock, ArrowRight, Sparkles, PlusCircle } from 'lucide-react';

export const StudyPlannerSection: React.FC = () => {
  const { navigate } = useApp();

  return (
    <section className="py-16 md:py-24 bg-slate-50 dark:bg-[#070c14] border-t border-slate-200/80 dark:border-slate-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-cyan-400 mb-2">
            <Calendar className="w-3.5 h-3.5" />
            <span>Structured Timetable</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            Plan Your Study Time
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Never cram at midnight before exams. TaleemAI generates a balanced weekly schedule based on your target syllabus, weak chapters, and available study hours.
          </p>
        </div>

        {/* Schedule Display */}
        <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-900/5 dark:shadow-cyan-950/20">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 mb-6 border-b border-slate-100 dark:border-slate-800 gap-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                Recommended Routine
              </span>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                FSc / Matric Weekly Revision Block
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-mono">5 Days Active · 1 Review Day</span>
            </div>
          </div>

          {/* Schedule List */}
          <div className="space-y-3">
            {WEEKLY_STUDY_SCHEDULE.slice(0, 5).map((item, idx) => {
              const isCompleted = item.status === 'completed';
              const isInProgress = item.status === 'in-progress';

              return (
                <div
                  key={idx}
                  className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isInProgress
                      ? 'bg-blue-50/70 dark:bg-blue-950/30 border-blue-400/80 dark:border-blue-800 ring-1 ring-blue-500/20'
                      : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700/80'
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-3">
                    <div className="w-24 shrink-0">
                      <span className="font-display text-sm font-bold text-slate-900 dark:text-white block">
                        {item.day}:
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-blue-600 dark:text-cyan-400">
                          {item.subject}
                        </span>
                        <span className="text-slate-300 dark:text-slate-600">―</span>
                        <span className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200">
                          {item.topic}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <div className="flex items-center gap-1 text-xs text-slate-500 font-mono">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{item.duration}</span>
                    </div>

                    <div className="min-w-[90px] text-right">
                      {isCompleted && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                        </span>
                      )}
                      {isInProgress && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-cyan-400">
                          <span className="w-2 h-2 rounded-full bg-cyan-500 animate-ping" /> Today's Task
                        </span>
                      )}
                      {!isCompleted && !isInProgress && (
                        <span className="text-xs text-slate-400">
                          Scheduled
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Planner CTA */}
          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs text-slate-500">
              Customize based on school exams, tuition hours, or Ramadan timetable.
            </span>
            <button
              onClick={() => navigate('/study-planner')}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm shadow-blue-500/20 active:scale-95"
            >
              <Sparkles className="w-4 h-4" />
              <span>Create Study Plan</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>
    </section>
  );
};
