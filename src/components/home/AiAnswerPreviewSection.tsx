import React, { useState } from 'react';
import { DEMO_PHOTOSYNTHESIS_ANSWER } from '../../data/demoData';
import { useApp } from '../../context/AppContext';
import { 
  Sparkles, 
  Lightbulb, 
  CheckCircle2, 
  ArrowRight, 
  HelpCircle, 
  FileText, 
  ListChecks, 
  RotateCcw,
  Copy,
  Bookmark,
  Volume2,
  Globe
} from 'lucide-react';

export const AiAnswerPreviewSection: React.FC = () => {
  const { navigate, showToast, toggleSaveQuestion, isSavedQuestion } = useApp();
  
  // Interactive modes: 'standard' | 'simpler' | 'example' | 'summary' | 'points' | 'urdu'
  const [activeTab, setActiveTab] = useState<'standard' | 'simpler' | 'example' | 'summary' | 'points' | 'urdu'>('standard');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const isSaved = isSavedQuestion(DEMO_PHOTOSYNTHESIS_ANSWER.question);

  const handleCopy = () => {
    navigator.clipboard.writeText(
      `${DEMO_PHOTOSYNTHESIS_ANSWER.simpleExplanation}\n\nEquation: ${DEMO_PHOTOSYNTHESIS_ANSWER.quickRevision}`
    );
    showToast('Explanation copied to clipboard', 'success');
  };

  const handlePlayVoice = () => {
    if (isPlayingAudio) {
      window.speechSynthesis?.cancel();
      setIsPlayingAudio(false);
      return;
    }

    if ('speechSynthesis' in window) {
      const textToRead = activeTab === 'urdu' 
        ? DEMO_PHOTOSYNTHESIS_ANSWER.simpleExplanationUrdu 
        : DEMO_PHOTOSYNTHESIS_ANSWER.simpleExplanation;
      const utterance = new SpeechSynthesisUtterance(textToRead);
      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);
      setIsPlayingAudio(true);
      window.speechSynthesis.speak(utterance);
    } else {
      showToast('Text-to-speech audio simulation activated', 'info');
    }
  };

  return (
    <section className="py-16 md:py-24 bg-slate-100/70 dark:bg-[#070b13] border-y border-slate-200/80 dark:border-slate-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Interactive Demo Experience</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            See How TaleemAI Explains Any Topic
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            No robotic walls of text. Get clean, bite-sized clarity with step-by-step conceptual breakdowns, real-world examples, and visual summaries.
          </p>
        </div>

        {/* The AI Answer Card */}
        <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl shadow-xl shadow-blue-900/5 dark:shadow-cyan-950/20 overflow-hidden">
          
          {/* Card Topbar: Question Header & Affordances */}
          <div className="p-5 sm:p-6 bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                Q
              </div>
              <div>
                <span className="text-[11px] font-semibold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider">
                  Biology · Plant Physiology
                </span>
                <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  {DEMO_PHOTOSYNTHESIS_ANSWER.question}
                </h3>
              </div>
            </div>

            {/* Quick Action Utilities */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                onClick={handlePlayVoice}
                className={`p-2 rounded-lg text-xs font-medium transition-colors ${
                  isPlayingAudio
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
                title="Read aloud"
              >
                <Volume2 className="w-4 h-4" />
              </button>
              <button
                onClick={handleCopy}
                className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                title="Copy answer"
              >
                <Copy className="w-4 h-4" />
              </button>
              <button
                onClick={() => toggleSaveQuestion(DEMO_PHOTOSYNTHESIS_ANSWER.question)}
                className={`p-2 rounded-lg transition-colors ${
                  isSaved
                    ? 'text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/40'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
                title="Save question"
              >
                <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>

          {/* Interactive Mode Control Buttons */}
          <div className="px-5 sm:px-6 py-3 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800/80 flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
            <span className="text-[11px] font-semibold text-slate-400 whitespace-nowrap mr-1">
              Modes:
            </span>
            <button
              onClick={() => setActiveTab('standard')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                activeTab === 'standard'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Standard
            </button>
            <button
              onClick={() => setActiveTab('simpler')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                activeTab === 'simpler'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Explain Simpler
            </button>
            <button
              onClick={() => setActiveTab('example')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                activeTab === 'example'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Give Example
            </button>
            <button
              onClick={() => setActiveTab('summary')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                activeTab === 'summary'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Summarize
            </button>
            <button
              onClick={() => setActiveTab('points')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                activeTab === 'points'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              Important Points
            </button>
            <button
              onClick={() => setActiveTab('urdu')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1 ${
                activeTab === 'urdu'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Globe className="w-3 h-3" />
              <span>اردو / Roman Urdu</span>
            </button>
          </div>

          {/* Answer Body Content */}
          <div className="p-5 sm:p-7 space-y-6">
            
            {/* Simple Explanation */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-2 h-2 rounded-full bg-blue-600" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {activeTab === 'urdu' ? 'آسان وضاحت (Explanation)' : 'Simple Explanation'}
                </h4>
              </div>
              {activeTab === 'urdu' ? (
                <div className="space-y-3">
                  <p className="font-urdu text-base sm:text-lg leading-loose text-slate-800 dark:text-slate-100 text-right dir-rtl">
                    {DEMO_PHOTOSYNTHESIS_ANSWER.simpleExplanationUrdu}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 italic bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-200/60 dark:border-slate-800">
                    <strong>Roman Urdu:</strong> "{DEMO_PHOTOSYNTHESIS_ANSWER.simpleExplanationRoman}"
                  </p>
                </div>
              ) : activeTab === 'simpler' ? (
                <p className="text-base sm:text-lg text-slate-800 dark:text-slate-100 leading-relaxed font-medium bg-cyan-50/50 dark:bg-cyan-950/20 p-4 rounded-xl border border-cyan-500/20">
                  Think of a plant leaf as a tiny solar kitchen. The leaf catches sunshine, mixes it with water from the ground and carbon dioxide gas from the air, and bakes sweet food (glucose) while giving off fresh oxygen for us to breathe!
                </p>
              ) : (
                <p className="text-base sm:text-lg text-slate-800 dark:text-slate-100 leading-relaxed font-medium">
                  {DEMO_PHOTOSYNTHESIS_ANSWER.simpleExplanation}
                </p>
              )}
            </div>

            {/* Example Box */}
            <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-4 sm:p-5 border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-2 mb-2">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Real-World Example
                </h4>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeTab === 'urdu' 
                  ? DEMO_PHOTOSYNTHESIS_ANSWER.exampleUrdu 
                  : DEMO_PHOTOSYNTHESIS_ANSWER.example}
              </p>
            </div>

            {/* Important Points List */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Important Points
                </h4>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(activeTab === 'urdu' ? DEMO_PHOTOSYNTHESIS_ANSWER.importantPointsUrdu : DEMO_PHOTOSYNTHESIS_ANSWER.importantPoints).map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800/80 p-3 rounded-xl border border-slate-200/70 dark:border-slate-800"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 mt-1.5 shrink-0" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Quick Revision Highlight Equation */}
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-blue-900 via-slate-900 to-indigo-950 text-white shadow-inner">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
                  Quick Revision Formula
                </span>
                <span className="text-[11px] text-slate-400 font-mono">Exam High-Yield</span>
              </div>
              <p className="font-display text-sm sm:text-base font-bold text-white tracking-wide">
                {DEMO_PHOTOSYNTHESIS_ANSWER.quickRevision}
              </p>
              <p className="mt-1 text-xs text-cyan-200/80 font-mono">
                {DEMO_PHOTOSYNTHESIS_ANSWER.chemicalEquation}
              </p>
            </div>
          </div>

          {/* Action Footer: Create Quiz or Ask Follow-up */}
          <div className="p-4 sm:p-5 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Need more practice on Photosynthesis?
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate('/quizzes')}
                className="px-4 py-2 text-xs font-semibold text-blue-600 dark:text-cyan-400 bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition-colors"
              >
                Create Quiz on this Topic
              </button>
              <button
                onClick={() => navigate('/ai-tutor', { initialQuestion: 'Explain the light and dark reactions of photosynthesis in detail' })}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors"
              >
                <span>Ask Follow-up</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
