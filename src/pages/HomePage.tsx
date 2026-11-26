import React from 'react';
import { useApp } from '../context/AppContext';
import { SUBJECTS } from '../data/demoData';
import { AiQuestionBox } from '../components/common/AiQuestionBox';
import { SubjectCard } from '../components/common/SubjectCard';
import { AiAnswerPreviewSection } from '../components/home/AiAnswerPreviewSection';
import { QuizDemoSection } from '../components/home/QuizDemoSection';
import { ExamPrepSection } from '../components/home/ExamPrepSection';
import { NotesSummarizerSection } from '../components/home/NotesSummarizerSection';
import { DashboardPreviewSection } from '../components/home/DashboardPreviewSection';
import { DailyLearningSection } from '../components/home/DailyLearningSection';
import { StudyPlannerSection } from '../components/home/StudyPlannerSection';
import { PricingSection } from '../components/home/PricingSection';
import { FaqSection } from '../components/home/FaqSection';

import { 
  Sparkles, 
  ArrowRight, 
  Bot, 
  Image as ImageIcon, 
  HelpCircle, 
  GraduationCap, 
  FileText, 
  Layers, 
  Calendar, 
  CheckCircle2, 
  BookOpen,
  Check,
  TrendingUp,
  Brain,
  ShieldCheck,
  Cpu
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const { navigate } = useApp();

  const howItWorksSteps = [
    {
      step: '01',
      title: 'Ask',
      desc: 'Ask your study question by typing, uploading a textbook photo, or speaking.',
      icon: <HelpCircle className="w-5 h-5 text-blue-600 dark:text-cyan-400" />,
      bg: 'bg-blue-50 dark:bg-blue-950/40',
    },
    {
      step: '02',
      title: 'Understand',
      desc: 'Get a clear explanation from AI with step-by-step logic, examples, and formulas.',
      icon: <Brain className="w-5 h-5 text-teal-600 dark:text-teal-400" />,
      bg: 'bg-teal-50 dark:bg-teal-950/40',
    },
    {
      step: '03',
      title: 'Practice',
      desc: 'Generate quizzes and practice questions tailored to your chapter and difficulty.',
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
      bg: 'bg-emerald-50 dark:bg-emerald-950/40',
    },
    {
      step: '04',
      title: 'Improve',
      desc: 'Track your progress and improve weak topics to score higher on exam day.',
      icon: <TrendingUp className="w-5 h-5 text-orange-600 dark:text-orange-400" />,
      bg: 'bg-orange-50 dark:bg-orange-950/40',
    },
  ];

  const aiFeatures = [
    {
      title: 'AI Study Tutor',
      desc: 'Ask questions and get easy-to-understand explanations in English, Urdu, or Roman Urdu.',
      icon: <Bot className="w-5 h-5 text-blue-600 dark:text-cyan-400" />,
      action: () => navigate('/ai-tutor'),
    },
    {
      title: 'Image Question Solver',
      desc: 'Upload a photo of a homework or textbook question for instant step-by-step solutions.',
      icon: <ImageIcon className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />,
      action: () => navigate('/ai-tutor'),
    },
    {
      title: 'AI Quiz Generator',
      desc: 'Generate MCQs and practice quizzes tailored to your syllabus chapters.',
      icon: <CheckCircle2 className="w-5 h-5 text-teal-600 dark:text-teal-400" />,
      action: () => navigate('/quizzes'),
    },
    {
      title: 'Exam Preparation',
      desc: 'Create personalized practice tests with diagnostic scores and gap analysis.',
      icon: <GraduationCap className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />,
      action: () => navigate('/exam-prep'),
    },
    {
      title: 'Smart Notes',
      desc: 'Turn long study material into concise, high-yield revision notes and Cornell formats.',
      icon: <FileText className="w-5 h-5 text-sky-600 dark:text-sky-400" />,
      action: () => navigate('/notes'),
    },
    {
      title: 'AI Summarizer',
      desc: 'Summarize long educational content, articles, and chapters without losing key concepts.',
      icon: <Sparkles className="w-5 h-5 text-blue-700 dark:text-cyan-400" />,
      action: () => navigate('/notes'),
    },
    {
      title: 'Flashcards',
      desc: 'Generate revision flashcards from any topic for active recall and spaced repetition.',
      icon: <Layers className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
      action: () => navigate('/notes'),
    },
    {
      title: 'Study Planner',
      desc: 'Create a personalized study routine that balances school, revision, and exam targets.',
      icon: <Calendar className="w-5 h-5 text-purple-600 dark:text-purple-400" />,
      action: () => navigate('/study-planner'),
    },
  ];

  return (
    <div className="w-full">
      
      {/* 1. HERO SECTION */}
      <section className="relative pt-10 sm:pt-16 pb-16 sm:pb-24 overflow-hidden bg-gradient-to-b from-blue-50/50 via-white to-slate-50 dark:from-[#0a1224] dark:via-[#090e17] dark:to-[#090e17] transition-colors">
        
        {/* Subtle background ambient mesh */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-tr from-cyan-500/10 via-blue-600/10 to-transparent blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
            
            {/* Hero Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100/80 dark:bg-blue-950/70 border border-blue-200/80 dark:border-blue-900 text-blue-700 dark:text-cyan-400 text-xs font-semibold mb-5 shadow-2xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI-Powered Learning for Students</span>
            </div>

            {/* Main Hero Headline */}
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
              Learn Smarter.{' '}
              <span className="bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-500 bg-clip-text text-transparent">
                Understand Better.
              </span>
            </h1>

            {/* Subheading / Tagline */}
            <h2 className="mt-3 font-display text-lg sm:text-xl font-bold text-slate-800 dark:text-slate-200">
              Your Personal AI Study Assistant
            </h2>

            {/* Description */}
            <p className="mt-3 text-sm sm:text-base lg:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
              Ask questions, understand difficult topics, practice with AI-powered quizzes, and prepare for exams with your personal AI study assistant.
            </p>

            {/* CTAs */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => navigate('/ai-tutor')}
                className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 hover:from-blue-800 hover:to-cyan-700 shadow-md shadow-blue-500/20 active:scale-95 transition-all"
              >
                <span>Ask AI</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => navigate('/subjects')}
                className="px-6 py-3 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-xs"
              >
                Explore Subjects
              </button>
            </div>
          </div>

          {/* Centerpiece: The Large AI Question Box */}
          <div className="max-w-3xl mx-auto mb-14">
            <AiQuestionBox variant="hero" />
          </div>

          {/* Visual Anchor: Hero Photo with Educational Accents */}
          <div className="max-w-4xl mx-auto relative rounded-3xl overflow-hidden border border-slate-200/90 dark:border-slate-800 shadow-2xl shadow-blue-900/10 dark:shadow-cyan-950/30">
            <img
              src="/src/assets/images/taleem_hero_student_1790945899518.jpg"
              alt="Student using TaleemAI study assistant"
              className="w-full h-64 sm:h-80 md:h-96 object-cover"
              referrerPolicy="no-referrer"
            />
            {/* Overlay Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent flex items-end p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between w-full gap-4 text-white">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300 block mb-1">
                    24/7 Educational Guidance
                  </span>
                  <p className="font-display text-base sm:text-xl font-bold">
                    Master Matric, FSc, O/A Levels & Competitive Entry Tests
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0 text-xs">
                  <div className="px-3 py-1.5 rounded-lg bg-white/20 backdrop-blur-md font-mono">
                    100% Concept Clarity
                  </div>
                  <div className="px-3 py-1.5 rounded-lg bg-cyan-500/80 backdrop-blur-md font-semibold">
                    Step-by-Step
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 2. EXPLORE SUBJECTS */}
      <section className="py-16 md:py-24 bg-white dark:bg-[#090e17] transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-cyan-400 mb-2">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Complete Curriculum</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                Explore Subjects
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
                Tailored chapter notes, formula sheets, and practice questions for every major academic subject.
              </p>
            </div>

            <button
              onClick={() => navigate('/subjects')}
              className="self-start sm:self-auto flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-blue-600 dark:text-cyan-400 hover:text-blue-700"
            >
              <span>View All 11 Subjects</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {SUBJECTS.map((subject) => (
              <SubjectCard key={subject.id} subject={subject} />
            ))}
          </div>

        </div>
      </section>

      {/* 3. HOW TALEEMAI WORKS */}
      <section className="py-16 md:py-24 bg-slate-50 dark:bg-[#070c14] border-t border-slate-200/80 dark:border-slate-800/80 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-14">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-cyan-400 mb-2">
              <Cpu className="w-3.5 h-3.5" />
              <span>Proven 4-Step Learning Cycle</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
              How TaleemAI Works
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Transform passive reading into active mastery with our structured study methodology.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {howItWorksSteps.map((stepItem, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-6 shadow-sm hover:border-cyan-500/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-xs font-bold text-slate-400 dark:text-slate-500">
                      {stepItem.step}
                    </span>
                    <div className={`p-2.5 rounded-xl ${stepItem.bg}`}>
                      {stepItem.icon}
                    </div>
                  </div>

                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-2">
                    {stepItem.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {stepItem.desc}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-cyan-400">
                  <span>Step {stepItem.step} Workflow</span>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 4. AI FEATURES SECTION */}
      <section className="py-16 md:py-24 bg-white dark:bg-[#090e17] transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-14">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Full Study Suite</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
              Everything You Need to Study Smarter
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              One integrated platform replacing fragmented tuition notes, scattered guides, and expensive tutoring sessions.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {aiFeatures.map((feat, idx) => (
              <div
                key={idx}
                onClick={feat.action}
                className="group cursor-pointer bg-slate-50 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-6 shadow-sm hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-950/10 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform shadow-2xs">
                    {feat.icon}
                  </div>

                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-cyan-400 transition-colors">
                    {feat.title}
                  </h3>

                  <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>

                <div className="mt-6 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-cyan-400">
                  <span>Explore Feature</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 5. AI ANSWER PREVIEW DEMO */}
      <AiAnswerPreviewSection />

      {/* 6. QUIZ SECTION */}
      <QuizDemoSection />

      {/* 7. EXAM PREP SECTION */}
      <ExamPrepSection />

      {/* 8. NOTES & SUMMARIZER SECTION */}
      <NotesSummarizerSection />

      {/* 9. STUDENT DASHBOARD PREVIEW */}
      <DashboardPreviewSection />

      {/* 10. DAILY LEARNING */}
      <DailyLearningSection />

      {/* 11. STUDY PLANNER PREVIEW */}
      <StudyPlannerSection />

      {/* 12. PRICING SECTION */}
      <PricingSection />

      {/* 13. FAQ SECTION */}
      <FaqSection />

      {/* 14. FINAL CALL TO ACTION */}
      <section className="py-16 md:py-20 bg-gradient-to-tr from-slate-950 via-blue-950 to-slate-900 text-white relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-semibold mb-4 border border-cyan-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Join Ambitious Students Across Pakistan</span>
          </div>

          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
            Ready to Learn Smarter and Ace Your Exams?
          </h2>

          <p className="mt-4 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Get instant answers to difficult homework problems, generate unlimited practice quizzes, and achieve conceptual excellence with TaleemAI.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => navigate('/ai-tutor')}
              className="flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 transition-all shadow-lg shadow-blue-500/30 active:scale-95"
            >
              <span>Ask Your First Question Free</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate('/subjects')}
              className="px-6 py-3.5 rounded-xl text-sm font-semibold text-slate-200 bg-white/10 hover:bg-white/20 border border-white/20 transition-all"
            >
              Browse Syllabus
            </button>
          </div>
        </div>
      </section>

    </div>
  );
};
