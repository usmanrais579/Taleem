import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  FileCheck2, 
  ArrowRight, 
  CheckCircle2, 
  AlertTriangle, 
  GraduationCap, 
  TrendingUp,
  Settings2,
  Clock,
  Sparkles
} from 'lucide-react';

export const ExamPrepSection: React.FC = () => {
  const { navigate, showToast } = useApp();

  const [subject, setSubject] = useState('Biology');
  const [level, setLevel] = useState('Intermediate (FSc Part 1)');
  const [chapter, setChapter] = useState('Cell Structure & Genetics');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [questionsCount, setQuestionsCount] = useState(50);

  const handleCreateTest = () => {
    showToast(`Configuring ${questionsCount} practice questions for ${subject}...`, 'success');
    navigate('/exam-prep');
  };

  return (
    <section className="py-16 md:py-24 bg-slate-50 dark:bg-[#070c14] border-t border-slate-200/80 dark:border-slate-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-14">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-2">
            <GraduationCap className="w-4 h-4" />
            <span>Targeted Board & Entry Test Prep</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            Prepare Smarter for Your Exams
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Generate tailored practice tests aligned to your syllabus, identify hidden knowledge gaps before test day, and practice under real exam timing.
          </p>
        </div>

        {/* Two-Column Grid: Configurator on Left, Real Demo Diagnostic on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Interactive Test Configurator (7 cols) */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-900/5 dark:shadow-cyan-950/20">
            <div className="flex items-center justify-between pb-5 mb-6 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-cyan-400 flex items-center justify-center">
                  <Settings2 className="w-4 h-4" />
                </div>
                <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Practice Test Configurator
                </h3>
              </div>
              <span className="text-xs text-slate-400 font-medium">Custom Assessment</span>
            </div>

            <div className="space-y-5">
              {/* Subject Select */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Select Subject
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {['Biology', 'Physics', 'Chemistry', 'Mathematics'].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSubject(s)}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold transition-all border text-center ${
                        subject === s
                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Class / Curriculum Select */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Class / Curriculum
                </label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                  <option>Matric (Class 9-10 Federal / Punjab)</option>
                  <option>Intermediate (FSc Part 1 Pre-Medical)</option>
                  <option>Intermediate (FSc Part 2 Pre-Engineering)</option>
                  <option>O-Level (Cambridge CAIE)</option>
                  <option>A-Level (Cambridge CAIE)</option>
                  <option>MDCAT / ECAT Competitive Exam</option>
                </select>
              </div>

              {/* Chapter Select */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Target Chapter
                </label>
                <select
                  value={chapter}
                  onChange={(e) => setChapter(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                  <option>Cell Structure & Genetics (High Yield)</option>
                  <option>Bioenergetics & Respiration</option>
                  <option>Human Physiology & Coordination</option>
                  <option>Ecosystems & Biodiversity</option>
                  <option>Complete Syllabus Mock Test</option>
                </select>
              </div>

              {/* Difficulty & Number of Questions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                    Difficulty Level
                  </label>
                  <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700">
                    {(['Easy', 'Medium', 'Hard'] as const).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDifficulty(d)}
                        className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                          difficulty === d
                            ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs font-bold'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                    Number of Questions
                  </label>
                  <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700">
                    {[10, 25, 50].map((count) => (
                      <button
                        key={count}
                        type="button"
                        onClick={() => setQuestionsCount(count)}
                        className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-colors font-mono tabular-nums ${
                          questionsCount === count
                            ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs font-bold'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {count} Qs
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Submit CTA */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleCreateTest}
                  className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 hover:from-blue-800 hover:to-cyan-700 transition-all shadow-md shadow-blue-600/20 active:scale-95"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Create Practice Test</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Demo Diagnostic Result Report (5 cols) */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xl shadow-slate-900/5 dark:shadow-cyan-950/20">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                  Diagnostic Report Demo
                </span>
                <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Biology Practice Exam #04
                </h4>
              </div>
              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/40 px-2 py-1 rounded-md">
                Passed
              </span>
            </div>

            {/* Big Score Card */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-blue-950 text-white mb-5 shadow-inner">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 block font-medium">Overall Score</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="font-display text-4xl font-extrabold tracking-tight text-white font-mono tabular-nums">
                      82%
                    </span>
                    <span className="text-xs text-emerald-400 font-semibold flex items-center gap-0.5">
                      <TrendingUp className="w-3.5 h-3.5" /> +6% from last test
                    </span>
                  </div>
                </div>

                <div className="w-16 h-16 rounded-full border-4 border-cyan-400/80 border-t-cyan-200 flex items-center justify-center font-bold text-sm font-mono">
                  41/50
                </div>
              </div>

              {/* Correct vs Wrong Breakdown */}
              <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-white/10 text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0" />
                  <span className="text-slate-300">Correct:</span>
                  <span className="font-bold font-mono tabular-nums text-white">41</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400 shrink-0" />
                  <span className="text-slate-300">Wrong:</span>
                  <span className="font-bold font-mono tabular-nums text-white">9</span>
                </div>
              </div>
            </div>

            {/* Topics to Improve Box */}
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                <span>Topics to Improve Before Board Exam:</span>
              </div>

              <div className="space-y-2">
                <div className="p-3 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/30 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white block">
                      Cell Biology
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Mitochondria & ATP synthesis pathways
                    </span>
                  </div>
                  <button
                    onClick={() => navigate('/ai-tutor', { initialQuestion: 'Explain ATP synthesis in Mitochondria step by step' })}
                    className="text-[11px] font-semibold text-blue-600 dark:text-cyan-400 hover:underline"
                  >
                    Revise
                  </button>
                </div>

                <div className="p-3 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/30 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white block">
                      Genetics
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Mendel’s Law of Independent Assortment
                    </span>
                  </div>
                  <button
                    onClick={() => navigate('/ai-tutor', { initialQuestion: 'Explain Mendel’s Law of Independent Assortment with Punnett square' })}
                    className="text-[11px] font-semibold text-blue-600 dark:text-cyan-400 hover:underline"
                  >
                    Revise
                  </button>
                </div>
              </div>
            </div>

            {/* Test Action link */}
            <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
              <button
                onClick={() => navigate('/exam-prep')}
                className="text-xs font-semibold text-blue-600 dark:text-cyan-400 hover:text-blue-700 flex items-center justify-center gap-1 mx-auto"
              >
                <span>View Full Diagnostic Analytics</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
