import React, { useState } from 'react';
import { 
  X, 
  Upload, 
  Image as ImageIcon, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  ArrowRight, 
  RotateCcw, 
  Copy, 
  Check, 
  HelpCircle 
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { QuizClient } from '../../services/quizClient';

interface ImageUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImageSelected?: (imageUrl: string, promptText?: string) => void;
}

export const ImageUploadModal: React.FC<ImageUploadModalProps> = ({ 
  isOpen, 
  onClose, 
  onImageSelected 
}) => {
  const { showToast, navigate, language } = useApp();

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState<string>('image/jpeg');
  const [imageName, setImageName] = useState<string>('');
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [subject, setSubject] = useState<string>('Mathematics');

  const [isSolving, setIsSolving] = useState<boolean>(false);
  const [solution, setSolution] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const samples = [
    {
      id: 'photo-1',
      title: 'Biology Leaf Diagram',
      desc: 'Photosynthesis & stomata anatomy',
      url: '/src/assets/images/taleem_concept_photosynthesis_1790945914675.jpg',
      prompt: 'Explain the photosynthesis reaction and leaf anatomy shown in this diagram.',
      subject: 'Biology',
    },
    {
      id: 'math-1',
      title: 'Algebra Quadratic Problem',
      desc: 'Solve x² - 5x + 6 = 0 step by step',
      url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=600&auto=format&fit=crop&q=80',
      prompt: 'Find the roots of this quadratic equation using both factorization and the quadratic formula.',
      subject: 'Mathematics',
    },
  ];

  const handleSelectSample = async (sample: typeof samples[0]) => {
    setError(null);
    setSolution(null);
    setImageName(sample.title);
    setCustomPrompt(sample.prompt);
    setSubject(sample.subject);

    try {
      const res = await fetch(sample.url);
      const blob = await res.blob();
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64data = reader.result as string;
        setSelectedImage(base64data);
        setImageMime(blob.type || 'image/jpeg');
      };
      reader.readAsDataURL(blob);
    } catch {
      setSelectedImage(sample.url);
      setImageMime('image/jpeg');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setSolution(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!allowed.includes(file.type)) {
      setError('Unsupported file type. Please upload a JPG, PNG, or WEBP image.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('File exceeds maximum size of 10MB. Please upload a compressed or smaller image.');
      return;
    }

    setImageName(file.name);
    setImageMime(file.type);

    const reader = new FileReader();
    reader.onloadend = () => {
      setSelectedImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSolveWithAi = async () => {
    if (!selectedImage) {
      setError('Please select or upload a photo first.');
      return;
    }

    setIsSolving(true);
    setError(null);

    try {
      // Strip data:image/...;base64, prefix for raw base64 payload
      const base64Clean = selectedImage.includes(',')
        ? selectedImage.split(',')[1]
        : selectedImage;

      const langMap: Record<string, 'English' | 'Urdu' | 'Roman Urdu'> = {
        en: 'English',
        ur: 'Urdu',
        roman_urdu: 'Roman Urdu',
      };

      const result = await QuizClient.solveImage({
        image: {
          mimeType: imageMime,
          data: base64Clean,
        },
        message: customPrompt || 'Analyze this academic problem and provide the step-by-step solution.',
        subject,
        language: langMap[language] || 'English',
      });

      setSolution(result.solution);
      showToast('Solution generated successfully!', 'success');
    } catch (err: any) {
      setError(err.message || 'Failed to solve image. Please check your connection or image clarity.');
    } finally {
      setIsSolving(false);
    }
  };

  const handleOpenInTutor = () => {
    if (selectedImage && onImageSelected) {
      onImageSelected(selectedImage, customPrompt || 'Please explain this textbook problem in detail.');
    }
    onClose();
    navigate('/ai-tutor');
  };

  const handleCopySolution = () => {
    if (solution) {
      navigator.clipboard.writeText(solution);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      showToast('Solution copied to clipboard', 'info');
    }
  };

  const handleReset = () => {
    setSelectedImage(null);
    setSolution(null);
    setError(null);
    setCustomPrompt('');
    setImageName('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl relative max-h-[92vh] flex flex-col">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-5 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-600 text-white flex items-center justify-center shadow-sm shadow-cyan-500/20">
            <ImageIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Real Image Question Solver
            </h3>
            <p className="text-xs text-slate-500">
              Upload textbook pages, handwritten homework, diagrams, equations, or MCQs.
            </p>
          </div>
        </div>

        {/* Error notification */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300 shrink-0">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Content Body */}
        <div className="overflow-y-auto pr-1 space-y-4 flex-1">
          
          {/* If NO image selected yet: Show upload dropzone & sample cards */}
          {!selectedImage && !solution && (
            <>
              <label className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-cyan-500 dark:hover:border-cyan-400 rounded-2xl p-7 flex flex-col items-center justify-center text-center cursor-pointer transition-all bg-slate-50/50 dark:bg-slate-800/40 group">
                <div className="w-12 h-12 rounded-2xl bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <Upload className="w-6 h-6" />
                </div>
                <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  Click to select textbook photo or drag & drop here
                </span>
                <span className="text-xs text-slate-500 mt-1">
                  JPG, JPEG, PNG, or WEBP (Max 10MB)
                </span>
                <input type="file" accept="image/jpeg,image/png,image/webp,image/jpg" onChange={handleFileUpload} className="hidden" />
              </label>

              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-2">
                  Or Test Drive With Sample Academic Photos
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {samples.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => handleSelectSample(s)}
                      className="text-left p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-cyan-500 dark:hover:border-cyan-500/60 bg-slate-50 dark:bg-slate-800/60 transition-all flex items-start gap-3 group"
                    >
                      <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-700 overflow-hidden shrink-0">
                        <img src={s.url} alt={s.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate group-hover:text-cyan-600 dark:group-hover:text-cyan-400">
                            {s.title}
                          </span>
                          <Sparkles className="w-3.5 h-3.5 text-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">{s.desc}</p>
                        <span className="inline-block mt-1 text-[10px] font-semibold text-blue-600 dark:text-cyan-400">
                          {s.subject}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* When image IS selected & NO solution yet */}
          {selectedImage && !solution && (
            <div className="space-y-4">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900/50 max-h-56 flex items-center justify-center">
                <img 
                  src={selectedImage} 
                  alt="Selected Question" 
                  className="max-h-56 w-auto object-contain mx-auto" 
                />
                <button
                  type="button"
                  onClick={handleReset}
                  className="absolute top-2 right-2 px-2.5 py-1 rounded-lg bg-slate-900/80 hover:bg-slate-900 text-white text-xs font-medium flex items-center gap-1 backdrop-blur-sm"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Change Image</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Subject Domain
                  </label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="Mathematics">Mathematics</option>
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Biology">Biology</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="General Science">General Science</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Specific Instruction (Optional)
                  </label>
                  <input
                    type="text"
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    placeholder="e.g. Solve step 3, Find variable x, Explain diagram"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <button
                  onClick={handleReset}
                  className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSolveWithAi}
                  disabled={isSolving}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-600 hover:from-blue-800 hover:to-cyan-700 text-white text-xs sm:text-sm font-semibold shadow-md shadow-blue-500/20 active:scale-95 transition-all disabled:opacity-50"
                >
                  {isSolving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-cyan-200" />}
                  <span>{isSolving ? 'Analyzing Image with Vision AI...' : 'Solve with AI'}</span>
                </button>
              </div>
            </div>
          )}

          {/* When SOLUTION is ready */}
          {solution && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>AI Solution Generated</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopySolution}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs flex items-center gap-1"
                    title="Copy Solution"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    onClick={handleReset}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>New Photo</span>
                  </button>
                </div>
              </div>

              {/* Solution Text Content */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed max-h-72 overflow-y-auto font-sans">
                {solution}
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                <span className="text-[11px] text-slate-400">
                  Structured following TaleemAI academic formatting standards.
                </span>
                <button
                  type="button"
                  onClick={handleOpenInTutor}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all"
                >
                  <span>Continue in AI Tutor (Ask Follow-up)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
