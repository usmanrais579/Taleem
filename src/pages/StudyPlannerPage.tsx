import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { WEEKLY_STUDY_SCHEDULE } from '../data/demoData';
import { StudyPlanDay } from '../types';
import { 
  Calendar, 
  Clock, 
  CheckCircle2, 
  Plus, 
  Sparkles, 
  Play, 
  Pause, 
  RotateCcw,
  BookOpen
} from 'lucide-react';

export const StudyPlannerPage: React.FC = () => {
  const { showToast } = useApp();
  const [schedule, setSchedule] = useState<StudyPlanDay[]>(WEEKLY_STUDY_SCHEDULE);

  // Pomodoro study timer state
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  React.useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0 && isTimerRunning) {
      setIsTimerRunning(false);
      showToast('Pomodoro session completed! Take a 5-minute break.', 'success');
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSeconds]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const toggleTaskStatus = (index: number) => {
    setSchedule((prev) =>
      prev.map((item, i) => {
        if (i === index) {
          const nextStatus = item.status === 'completed' ? 'scheduled' : 'completed';
          showToast(`Task marked as ${nextStatus}`, 'info');
          return { ...item, status: nextStatus };
        }
        return item;
      })
    );
  };

  return (
    <div className="py-12 bg-slate-50 dark:bg-[#070c14] min-h-screen transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 mb-8 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-cyan-400 mb-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>Smart Study Timetable</span>
            </div>
            <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
              Study Planner & Routine
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Balance school, self-study, and board exam revision without burnout.
            </p>
          </div>

          <button
            onClick={() => showToast('AI adjusted timetable to focus on Cell Biology', 'success')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Optimize Schedule</span>
          </button>
        </div>

        {/* Grid: Weekly Schedule + Focus Pomodoro Timer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column (8 cols): Schedule List */}
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-100 dark:border-slate-800">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Weekly Study Targets
              </h2>
              <span className="text-xs text-slate-400 font-mono">Tap checkmark to complete</span>
            </div>

            <div className="space-y-3">
              {schedule.map((item, idx) => {
                const isCompleted = item.status === 'completed';
                const isInProgress = item.status === 'in-progress';

                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                      isCompleted
                        ? 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-80'
                        : isInProgress
                        ? 'bg-blue-50/70 dark:bg-blue-950/30 border-blue-400 dark:border-blue-800 ring-1 ring-blue-500/20'
                        : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => toggleTaskStatus(idx)}
                        className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-colors ${
                          isCompleted
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-slate-300 dark:border-slate-600 hover:border-blue-500'
                        }`}
                      >
                        {isCompleted && <CheckCircle2 className="w-4 h-4" />}
                      </button>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">
                            {item.day}:
                          </span>
                          <span className="text-xs font-semibold text-blue-600 dark:text-cyan-400">
                            {item.subject}
                          </span>
                        </div>
                        <p className={`text-xs text-slate-600 dark:text-slate-300 mt-0.5 ${isCompleted ? 'line-through text-slate-400' : ''}`}>
                          {item.topic}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 text-xs text-slate-500 font-mono">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{item.duration}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column (4 cols): Focus Pomodoro Timer */}
          <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-sm text-center">
            <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 block mb-1">
              Active Focus Mode
            </span>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mb-4">
              25-Minute Study Timer
            </h3>

            {/* Timer Dial Display */}
            <div className="my-6 p-6 rounded-3xl bg-slate-900 text-white shadow-inner max-w-[220px] mx-auto">
              <span className="font-display text-4xl sm:text-5xl font-extrabold tracking-widest font-mono text-cyan-400">
                {formatTimer(timerSeconds)}
              </span>
              <span className="text-[10px] text-slate-400 block mt-2">
                {isTimerRunning ? 'Session in progress...' : 'Paused'}
              </span>
            </div>

            {/* Timer Controls */}
            <div className="flex items-center justify-center gap-3 mb-6">
              <button
                onClick={() => setIsTimerRunning(!isTimerRunning)}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors shadow-xs"
              >
                {isTimerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isTimerRunning ? 'Pause' : 'Start Focus'}</span>
              </button>

              <button
                onClick={() => {
                  setIsTimerRunning(false);
                  setTimerSeconds(25 * 60);
                  showToast('Timer reset to 25 minutes', 'info');
                }}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
                title="Reset timer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-4">
              25 minutes of high-intensity study followed by 5 minutes of rest increases long-term memory retention by up to 40%.
            </p>
          </div>

        </div>

      </div>
    </div>
  );
};
