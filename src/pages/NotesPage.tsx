import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { SAMPLE_NOTE_TEXT } from '../data/demoData';
import { 
  FileText, 
  Sparkles, 
  Copy, 
  Bookmark, 
  Upload, 
  Layers, 
  Check, 
  Download,
  Share2
} from 'lucide-react';

export const NotesPage: React.FC = () => {
  const { showToast } = useApp();
  const [inputText, setInputText] = useState(SAMPLE_NOTE_TEXT);
  const [mode, setMode] = useState<'summary' | 'notes' | 'mcqs' | 'points' | 'flashcards'>('notes');
  const [activePreset, setActivePreset] = useState('biology');

  const presets = [
    { id: 'biology', label: 'Biology (Cellular Respiration)', text: SAMPLE_NOTE_TEXT },
    { 
      id: 'physics', 
      label: "Physics (Newton's Laws)", 
      text: "Newton's laws of motion are three basic laws of classical mechanics that describe the relationship between the motion of an object and the forces acting on it. The first law (law of inertia) states that an object at rest remains at rest, and an object in motion remains in motion at constant velocity unless acted upon by a net external force. The second law states that the acceleration of an object is directly proportional to the net force acting upon it and inversely proportional to its mass, expressed as F = ma. The third law states that when one body exerts a force on a second body, the second body simultaneously exerts a force equal in magnitude and opposite in direction on the first body." 
    },
    { 
      id: 'chemistry', 
      label: 'Chemistry (Chemical Equilibrium)', 
      text: "Chemical equilibrium is the state in which both the reactants and products are present in concentrations which have no further tendency to change with time, so that there is no observable change in the properties of the system. This state results when the forward reaction proceeds at the same rate as the reverse reaction. Le Chatelier's principle states that if a dynamic equilibrium is disturbed by changing the conditions, the position of equilibrium shifts to counteract the change to reestablish an equilibrium." 
    }
  ];

  const handleSelectPreset = (preset: typeof presets[0]) => {
    setActivePreset(preset.id);
    setInputText(preset.text);
    showToast(`Loaded ${preset.label} sample`, 'info');
  };

  const handleCopy = () => {
    showToast('Copied to clipboard', 'success');
  };

  return (
    <div className="py-12 bg-slate-50 dark:bg-[#070c14] min-h-screen transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="max-w-3xl mb-10">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-cyan-400 mb-2">
            <FileText className="w-3.5 h-3.5" />
            <span>AI Knowledge Studio</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Turn Study Material Into Smart Notes
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Paste messy textbook paragraphs or lecture notes to automatically generate concise revision outlines, Cornell notes, flashcards, and exam revision bullets.
          </p>
        </div>

        {/* Sample Presets */}
        <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
          <span className="text-xs font-semibold text-slate-400 whitespace-nowrap">Load Preset:</span>
          {presets.map((p) => (
            <button
              key={p.id}
              onClick={() => handleSelectPreset(p)}
              className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap border transition-colors ${
                activePreset === p.id
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Studio Dual Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left: Input (6 cols) */}
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Input Study Text
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {inputText.split(' ').filter(Boolean).length} words
              </span>
            </div>

            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              rows={10}
              placeholder="Paste your notes or educational text..."
              className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 text-xs sm:text-sm text-slate-900 dark:text-white leading-relaxed focus:outline-none focus:ring-2 focus:ring-cyan-500 resize-none mb-4"
            />

            {/* Action Buttons */}
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-2">
                Generate Smart Output:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <button
                  onClick={() => setMode('summary')}
                  className={`p-2.5 rounded-xl text-xs font-semibold border text-center transition-colors ${
                    mode === 'summary'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                  }`}
                >
                  Summarize
                </button>
                <button
                  onClick={() => setMode('notes')}
                  className={`p-2.5 rounded-xl text-xs font-semibold border text-center transition-colors ${
                    mode === 'notes'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                  }`}
                >
                  Create Notes
                </button>
                <button
                  onClick={() => setMode('mcqs')}
                  className={`p-2.5 rounded-xl text-xs font-semibold border text-center transition-colors ${
                    mode === 'mcqs'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                  }`}
                >
                  Generate MCQs
                </button>
                <button
                  onClick={() => setMode('points')}
                  className={`p-2.5 rounded-xl text-xs font-semibold border text-center transition-colors ${
                    mode === 'points'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                  }`}
                >
                  Key Points
                </button>
                <button
                  onClick={() => setMode('flashcards')}
                  className={`p-2.5 rounded-xl text-xs font-semibold border text-center transition-colors col-span-2 sm:col-span-1 ${
                    mode === 'flashcards'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                  }`}
                >
                  Flashcards
                </button>
              </div>
            </div>
          </div>

          {/* Right: Output (6 cols) */}
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-500" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                    {mode === 'summary' && 'Executive Summary'}
                    {mode === 'notes' && 'Structured Smart Notes'}
                    {mode === 'mcqs' && 'Extracted Practice MCQs'}
                    {mode === 'points' && 'High-Yield Key Points'}
                    {mode === 'flashcards' && 'Revision Flashcards'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopy}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                    title="Copy"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => showToast('Note saved to your library', 'success')}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-cyan-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                    title="Save"
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Dynamic Content */}
              <div className="min-h-[280px] text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed space-y-3">
                {mode === 'summary' && (
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700">
                    <p>
                      This text explains the fundamental biological mechanism of cellular energy release. Glucose is broken down systematically to yield 30-32 ATP molecules, using oxygen to capture electrons at the end of the electron transport chain.
                    </p>
                  </div>
                )}

                {mode === 'notes' && (
                  <div className="space-y-3">
                    <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700">
                      <strong className="text-blue-600 dark:text-cyan-400 block mb-1">Core Principle:</strong>
                      <p>Catabolism of glucose converts chemical potential energy into ATP currency.</p>
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700">
                      <strong className="text-blue-600 dark:text-cyan-400 block mb-1">Four Stages:</strong>
                      <ol className="list-decimal pl-4 space-y-1">
                        <li>Glycolysis (Cytoplasm - Anaerobic)</li>
                        <li>Pyruvate Oxidation (Mitochondrial Matrix)</li>
                        <li>Krebs / Citric Acid Cycle (Matrix)</li>
                        <li>Oxidative Phosphorylation & ETC (Inner Mitochondrial Membrane)</li>
                      </ol>
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700">
                      <strong className="text-blue-600 dark:text-cyan-400 block mb-1">Total Yield:</strong>
                      <p className="font-mono text-xs">~30 to 32 ATP per glucose oxidized</p>
                    </div>
                  </div>
                )}

                {mode === 'mcqs' && (
                  <div className="space-y-3">
                    <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700">
                      <span className="font-bold block mb-1">Q1. What is the location of Glycolysis?</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-xs">Correct: Cytoplasm</span>
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700">
                      <span className="font-bold block mb-1">Q2. Which molecule serves as final electron acceptor?</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-xs">Correct: Oxygen (O₂)</span>
                    </div>
                  </div>
                )}

                {mode === 'points' && (
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2 p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>Glycolysis occurs in cytoplasm, whereas subsequent aerobic phases occur in mitochondria.</span>
                    </li>
                    <li className="flex items-start gap-2 p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>Aerobic respiration requires oxygen as the terminal acceptor forming H₂O.</span>
                    </li>
                    <li className="flex items-start gap-2 p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>Net energy output ranges from 30 to 32 ATP molecules.</span>
                    </li>
                  </ul>
                )}

                {mode === 'flashcards' && (
                  <div className="p-6 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border-2 border-dashed border-cyan-500/40 text-center">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 block mb-2">
                      Flashcard 1 of 3
                    </span>
                    <p className="font-display text-base font-bold mb-4">
                      Where does Glycolysis occur in the cell?
                    </p>
                    <div className="pt-3 border-t border-slate-200 dark:border-slate-700 text-xs text-slate-500">
                      Answer: In the cytoplasm (cytosol).
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs">
              <span className="text-slate-400">Export ready</span>
              <button
                onClick={() => showToast('Exported as printable study note', 'success')}
                className="flex items-center gap-1.5 text-blue-600 dark:text-cyan-400 font-semibold hover:underline"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export PDF / Markdown</span>
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
