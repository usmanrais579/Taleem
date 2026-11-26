import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Sparkles, 
  Image as ImageIcon, 
  Mic, 
  MicOff, 
  ArrowRight, 
  Globe, 
  X,
  FileQuestion,
  Lightbulb
} from 'lucide-react';
import { ImageUploadModal } from './ImageUploadModal';

interface AiQuestionBoxProps {
  initialValue?: string;
  onAsk?: (question: string, attachedImage?: string) => void;
  variant?: 'hero' | 'compact' | 'tutor';
  autoFocus?: boolean;
}

export const AiQuestionBox: React.FC<AiQuestionBoxProps> = ({
  initialValue = '',
  onAsk,
  variant = 'hero',
  autoFocus = false,
}) => {
  const { navigate, showToast } = useApp();
  const [question, setQuestion] = useState(initialValue);
  const [isRecording, setIsRecording] = useState(false);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [attachedImage, setAttachedImage] = useState<string | null>(null);

  const samplePrompts = [
    { text: 'Explain photosynthesis in simple words', tag: 'Biology' },
    { text: 'Solve this algebra question step by step', tag: 'Mathematics' },
    { text: "Explain Newton's laws", tag: 'Physics' },
    { text: 'Create 10 MCQs about biology', tag: 'Quiz Prep' },
    { text: 'Photosynthesis ko asan alfaz me samjhaen', tag: 'Roman Urdu' },
  ];

  const handleVoiceToggle = () => {
    if (isRecording) {
      setIsRecording(false);
      showToast('Voice input stopped', 'info');
      return;
    }

    // Try SpeechRecognition if available, else simulated voice prompt
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.lang = 'en-US';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
          setIsRecording(true);
          showToast('Listening... speak your study question', 'info');
        };

        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setQuestion(transcript);
          setIsRecording(false);
          showToast(`Voice captured: "${transcript}"`, 'success');
        };

        recognition.onerror = () => {
          setIsRecording(false);
          // Fallback simulation
          setQuestion('What are the main factors affecting the rate of photosynthesis?');
          showToast('Simulated voice input: Question transcribed', 'info');
        };

        recognition.onend = () => {
          setIsRecording(false);
        };

        recognition.start();
        return;
      } catch (err) {
        // Fallback below
      }
    }

    // Fallback simulation
    setIsRecording(true);
    showToast('Simulated microphone listening...', 'info');
    setTimeout(() => {
      setQuestion('Explain the three laws of motion with daily life examples.');
      setIsRecording(false);
      showToast('Voice captured: "Explain the three laws of motion..."', 'success');
    }, 1800);
  };

  const handleImageSelected = (url: string, promptText?: string) => {
    setAttachedImage(url);
    if (promptText && !question) {
      setQuestion(promptText);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanQuery = question.trim();
    if (!cleanQuery && !attachedImage) {
      showToast('Please type a question or attach an image', 'warning');
      return;
    }

    if (onAsk) {
      onAsk(cleanQuery || 'Explain this attached problem', attachedImage || undefined);
    } else {
      // Navigate to /ai-tutor with initial question
      navigate('/ai-tutor', { initialQuestion: cleanQuery || 'Explain this attached problem' });
    }
  };

  const handleSelectSample = (sampleText: string) => {
    setQuestion(sampleText);
    if (variant === 'hero') {
      // Automatically navigate or set
      navigate('/ai-tutor', { initialQuestion: sampleText });
    }
  };

  return (
    <div className="w-full">
      {/* Question Card Container */}
      <div className={`relative rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xl shadow-blue-900/5 dark:shadow-cyan-950/20 transition-all ${
        variant === 'hero' ? 'p-3 sm:p-4.5 ring-1 ring-blue-500/10 dark:ring-cyan-500/20' : 'p-3'
      }`}>
        
        {/* Attached image preview banner */}
        {attachedImage && (
          <div className="mb-3 px-3 py-2 bg-slate-100 dark:bg-slate-800/80 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <img
                src={attachedImage}
                alt="Question preview"
                className="w-10 h-10 object-cover rounded-lg border border-slate-300 dark:border-slate-700"
              />
              <div className="text-left">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 block truncate">
                  Question Photo Attached
                </span>
                <span className="text-[10px] text-cyan-600 dark:text-cyan-400">
                  Ready for AI image solver
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAttachedImage(null)}
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-md"
              title="Remove image"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
          <div className="flex items-start gap-2.5">
            <div className="pt-2 pl-1 text-cyan-600 dark:text-cyan-400 hidden sm:block">
              <Sparkles className="w-5 h-5" />
            </div>

            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              placeholder="Ask anything about your studies... (e.g. math steps, physics concepts, biology notes)"
              rows={variant === 'hero' ? 2 : 1}
              autoFocus={autoFocus}
              className="w-full resize-none bg-transparent text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none text-base sm:text-lg leading-relaxed py-1.5 px-1"
            />
          </div>

          {/* Bottom Toolbar & CTAs */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800/80">
            {/* Left Controls: Language indicator + Attachment buttons */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setIsImageModalOpen(true)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="Upload textbook photo or problem"
              >
                <ImageIcon className="w-4 h-4" />
                <span className="hidden sm:inline">Image Solver</span>
              </button>

              <button
                type="button"
                onClick={handleVoiceToggle}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  isRecording
                    ? 'bg-red-500/10 text-red-600 dark:text-red-400 animate-pulse'
                    : 'text-slate-600 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
                title={isRecording ? 'Listening...' : 'Ask with voice'}
              >
                {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span className="hidden sm:inline">{isRecording ? 'Listening...' : 'Voice'}</span>
              </button>

              {/* Language Notice Tag */}
              <div className="hidden md:flex items-center gap-1.5 pl-2 text-[11px] text-slate-400 dark:text-slate-500">
                <Globe className="w-3 h-3 text-cyan-500" />
                <span>Ask in English, Urdu, or Roman Urdu</span>
              </div>
            </div>

            {/* Right Control: Submit Button */}
            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 hover:from-blue-800 hover:to-cyan-700 rounded-xl shadow-md shadow-blue-600/20 active:scale-95 transition-all"
            >
              <span>Ask AI</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>

      {/* Mobile Language Notice */}
      <div className="md:hidden flex items-center justify-center gap-1.5 mt-2.5 text-xs text-slate-500 dark:text-slate-400">
        <Globe className="w-3.5 h-3.5 text-cyan-500" />
        <span>Ask in English, Urdu, or Roman Urdu</span>
      </div>

      {/* Suggested prompts underneath (only on hero/landing) */}
      {variant === 'hero' && (
        <div className="mt-4">
          <div className="flex items-center gap-1.5 mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
            <span>Try these student questions:</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {samplePrompts.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectSample(p.text)}
                className="group flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-slate-200/90 dark:border-slate-800 hover:border-cyan-500/50 dark:hover:border-cyan-500/50 hover:bg-cyan-50/30 dark:hover:bg-cyan-950/20 text-xs text-slate-700 dark:text-slate-300 transition-all text-left shadow-2xs"
              >
                <span className="truncate max-w-[260px] sm:max-w-md">{p.text}</span>
                <span className="text-[10px] text-slate-400 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 font-medium">
                  {p.tag}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Image Upload Modal */}
      <ImageUploadModal
        isOpen={isImageModalOpen}
        onClose={() => setIsImageModalOpen(false)}
        onImageSelected={handleImageSelected}
      />
    </div>
  );
};
