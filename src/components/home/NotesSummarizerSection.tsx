import React, { useState } from 'react';
import { SAMPLE_NOTE_TEXT } from '../../data/demoData';
import { useApp } from '../../context/AppContext';
import { 
  FileText, 
  Sparkles, 
  ListOrdered, 
  HelpCircle, 
  Layers, 
  Check, 
  Copy, 
  ArrowRight,
  Upload,
  RefreshCw,
  Bookmark
} from 'lucide-react';

export const NotesSummarizerSection: React.FC = () => {
  const { navigate, showToast } = useApp();
  const [inputText, setInputText] = useState(SAMPLE_NOTE_TEXT);
  const [mode, setMode] = useState<'summary' | 'notes' | 'mcqs' | 'points' | 'flashcards'>('summary');
  const [activeFlashcard, setActiveFlashcard] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const handleCopyResult = () => {
    showToast('Saved notes content copied to clipboard', 'success');
  };

  const flashcards = [
    { front: 'Where does Glycolysis occur in eukaryotic cells?', back: 'Cytoplasm (Cytosol) of the cell.' },
    { front: 'What is the final electron acceptor in cellular respiration?', back: 'Oxygen (O₂), which combines with protons to form H₂O.' },
    { front: 'How many ATP molecules are produced per glucose molecule?', back: 'Approximately 30 to 32 ATP molecules.' },
  ];

  return (
    <section className="py-16 md:py-24 bg-white dark:bg-[#090e17] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-cyan-400 mb-2">
            <FileText className="w-3.5 h-3.5" />
            <span>AI Knowledge Compressor</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            Turn Study Material Into Smart Notes
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Paste long textbook paragraphs, lecture transcripts, or notes to instantly generate executive summaries, revision bullet points, and flashcards.
          </p>
        </div>

        {/* Studio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Left: Input Textarea & Action Triggers (6 cols) */}
          <div className="lg:col-span-6 bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 flex flex-col justify-between shadow-lg shadow-slate-900/5">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Paste your notes or upload study material
                </span>
                <button
                  onClick={() => setInputText(SAMPLE_NOTE_TEXT)}
                  className="text-[11px] text-blue-600 dark:text-cyan-400 hover:underline flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Reset Sample</span>
                </button>
              </div>

              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                rows={7}
                placeholder="Paste any educational text here..."
                className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 leading-relaxed resize-none"
              />
            </div>

            {/* 5 Transformation Action Buttons */}
            <div className="mt-5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-2.5">
                Select AI Output Format:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setMode('summary')}
                  className={`p-2.5 rounded-xl text-xs font-semibold text-left transition-all border ${
                    mode === 'summary'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                  }`}
                >
                  Summarize
                </button>
                <button
                  type="button"
                  onClick={() => setMode('notes')}
                  className={`p-2.5 rounded-xl text-xs font-semibold text-left transition-all border ${
                    mode === 'notes'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                  }`}
                >
                  Create Notes
                </button>
                <button
                  type="button"
                  onClick={() => setMode('mcqs')}
                  className={`p-2.5 rounded-xl text-xs font-semibold text-left transition-all border ${
                    mode === 'mcqs'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                  }`}
                >
                  Generate MCQs
                </button>
                <button
                  type="button"
                  onClick={() => setMode('points')}
                  className={`p-2.5 rounded-xl text-xs font-semibold text-left transition-all border ${
                    mode === 'points'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                  }`}
                >
                  Extract Key Points
                </button>
                <button
                  type="button"
                  onClick={() => { setMode('flashcards'); setIsFlipped(false); }}
                  className={`p-2.5 rounded-xl text-xs font-semibold text-left transition-all border col-span-2 sm:col-span-1 ${
                    mode === 'flashcards'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                  }`}
                >
                  Flashcards
                </button>
              </div>
            </div>
          </div>

          {/* Right: AI Output Display (6 cols) */}
          <div className="lg:col-span-6 bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 flex flex-col justify-between shadow-lg shadow-slate-900/5">
            <div>
              {/* Header */}
              <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-500" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                    {mode === 'summary' && 'AI Executive Summary'}
                    {mode === 'notes' && 'Structured Smart Notes'}
                    {mode === 'mcqs' && 'Extracted Practice MCQs'}
                    {mode === 'points' && 'High-Yield Key Points'}
                    {mode === 'flashcards' && 'Revision Flashcards (Active Recall)'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyResult}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                    title="Copy result"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => showToast('Saved to your Notes library', 'success')}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-cyan-600 dark:hover:text-cyan-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                    title="Bookmark note"
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Dynamic Mode Results */}
              <div className="min-h-[220px]">
                {/* 1. Summary Mode */}
                {mode === 'summary' && (
                  <div className="space-y-3 bg-white dark:bg-slate-800/80 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700">
                    <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                      Cellular respiration converts glucose into usable ATP energy across four distinct stages: Glycolysis (cytoplasm), followed by Pyruvate Oxidation, the Krebs Cycle, and Oxidative Phosphorylation (mitochondria).
                    </p>
                    <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-relaxed font-semibold text-blue-600 dark:text-cyan-400">
                      Key Takeaway: Total yield is 30–32 ATP per glucose molecule, with oxygen acting as the final electron acceptor to form water.
                    </p>
                  </div>
                )}

                {/* 2. Structured Notes */}
                {mode === 'notes' && (
                  <div className="space-y-3 text-xs sm:text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800/80 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700">
                    <div>
                      <span className="font-bold text-blue-600 dark:text-cyan-400">1. Definition & Purpose:</span>
                      <p className="mt-0.5 text-slate-600 dark:text-slate-300">Catabolic pathway breaking down glucose to generate cellular ATP currency.</p>
                    </div>
                    <div>
                      <span className="font-bold text-blue-600 dark:text-cyan-400">2. Cellular Compartments:</span>
                      <ul className="list-disc pl-4 mt-1 space-y-0.5 text-slate-600 dark:text-slate-300">
                        <li>Cytoplasm: Glycolysis (anaerobic origin)</li>
                        <li>Mitochondrial Matrix & Inner Membrane: Krebs Cycle & Electron Transport</li>
                      </ul>
                    </div>
                    <div>
                      <span className="font-bold text-blue-600 dark:text-cyan-400">3. Net Stoichiometry:</span>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-500">1 Glucose → ~30-32 ATP + 6 CO₂ + 6 H₂O</p>
                    </div>
                  </div>
                )}

                {/* 3. Extracted MCQs */}
                {mode === 'mcqs' && (
                  <div className="space-y-3">
                    <div className="p-3 bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">Q1. Where does glycolysis occur?</span>
                      <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold block mt-1">Answer: Cytoplasm</span>
                    </div>
                    <div className="p-3 bg-white dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">Q2. What is the final electron acceptor?</span>
                      <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold block mt-1">Answer: Oxygen (forming water)</span>
                    </div>
                  </div>
                )}

                {/* 4. Key Points */}
                {mode === 'points' && (
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    <li className="flex items-start gap-2 bg-white dark:bg-slate-800/80 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>Four key stages: Glycolysis, Pyruvate Oxidation, Krebs Cycle, Oxidative Phosphorylation.</span>
                    </li>
                    <li className="flex items-start gap-2 bg-white dark:bg-slate-800/80 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>Net energy balance yields 30-32 ATP molecules per oxidized glucose.</span>
                    </li>
                    <li className="flex items-start gap-2 bg-white dark:bg-slate-800/80 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>Mitochondria are strictly required for the aerobic phases of respiration.</span>
                    </li>
                  </ul>
                )}

                {/* 5. Flashcards */}
                {mode === 'flashcards' && (
                  <div className="flex flex-col items-center">
                    <div
                      onClick={() => setIsFlipped(!isFlipped)}
                      className="w-full min-h-[160px] cursor-pointer bg-white dark:bg-slate-800 p-6 rounded-2xl border-2 border-dashed border-cyan-500/40 flex flex-col justify-center items-center text-center hover:bg-cyan-50/20 dark:hover:bg-slate-800/90 transition-all select-none group"
                    >
                      <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-2">
                        {isFlipped ? 'Answer (Click to flip)' : 'Prompt (Click to reveal)'}
                      </span>
                      <p className="font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                        {isFlipped ? flashcards[activeFlashcard].back : flashcards[activeFlashcard].front}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 mt-4 text-xs">
                      <button
                        onClick={() => {
                          setActiveFlashcard((prev) => (prev > 0 ? prev - 1 : flashcards.length - 1));
                          setIsFlipped(false);
                        }}
                        className="px-3 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200"
                      >
                        Prev
                      </button>
                      <span className="text-slate-500 font-mono">
                        {activeFlashcard + 1} of {flashcards.length}
                      </span>
                      <button
                        onClick={() => {
                          setActiveFlashcard((prev) => (prev < flashcards.length - 1 ? prev + 1 : 0));
                          setIsFlipped(false);
                        }}
                        className="px-3 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom link */}
            <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-xs">
              <span className="text-slate-500">Supports PDF, DOCX, and camera text</span>
              <button
                onClick={() => navigate('/notes')}
                className="text-blue-600 dark:text-cyan-400 font-semibold hover:underline flex items-center gap-1"
              >
                <span>Open Full Notes Studio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
