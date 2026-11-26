import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  User, 
  GraduationCap, 
  Mail, 
  ShieldCheck, 
  Save, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  Globe, 
  Target, 
  BookOpen, 
  Loader2,
  Zap
} from 'lucide-react';
import { EducationLevel, Language } from '../types';

export const ProfilePage: React.FC = () => {
  const { user, updateProfile, isAuthenticated, navigate, showToast } = useApp();

  const [name, setName] = useState(user.name);
  const [curriculum, setCurriculum] = useState(user.curriculum || 'FSc');
  const [classLevel, setClassLevel] = useState<EducationLevel>(user.level || 'Intermediate (FSc / FA / ICS)');
  const [examGoal, setExamGoal] = useState(user.examGoal || user.targetExam || 'Federal Board Exam 2026');
  const [preferredLanguage, setPreferredLanguage] = useState<Language>(user.preferredLanguage || 'en');
  const [avatar, setAvatar] = useState(user.avatar || '');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Sync state if user changes in context
  useEffect(() => {
    setName(user.name);
    setCurriculum(user.curriculum || 'FSc');
    setClassLevel(user.level || 'Intermediate (FSc / FA / ICS)');
    setExamGoal(user.examGoal || user.targetExam || 'Federal Board Exam 2026');
    setPreferredLanguage(user.preferredLanguage || 'en');
    setAvatar(user.avatar || '');
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (name.trim().length < 2) {
      setError('Student name must be at least 2 characters.');
      return;
    }

    setLoading(true);
    try {
      if (isAuthenticated) {
        await updateProfile({
          name: name.trim(),
          curriculum,
          classLevel,
          examGoal: examGoal.trim(),
          preferredLanguage,
          avatar,
        });
        setSuccess('Student profile updated and saved to database successfully!');
      } else {
        // Fallback for guest session
        showToast('Profile updated locally for current session. Sign in to save permanently.', 'info');
        setSuccess('Profile updated for this session.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to update student profile.');
    } finally {
      setLoading(false);
    }
  };

  const presetAvatars = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  ];

  return (
    <div className="py-12 bg-slate-50 dark:bg-[#070c14] min-h-screen transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="pb-6 mb-8 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-cyan-400 mb-1">
              <User className="w-3.5 h-3.5" />
              <span>Student Account & Records</span>
            </div>
            <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
              Student Profile & Syllabus Level
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Manage your academic grade, curriculum, and target exam so TaleemAI automatically customizes AI responses.
            </p>
          </div>

          {!isAuthenticated && (
            <button
              onClick={() => navigate('/login')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold shadow-sm hover:bg-blue-700 transition-colors self-start"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Sign In to Sync</span>
            </button>
          )}
        </div>

        {/* Guest Warning Notice if unauthenticated */}
        {!isAuthenticated && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-amber-900 dark:text-amber-200">
                  You are viewing TaleemAI in Guest Mode
                </h4>
                <p className="text-[11px] text-amber-700 dark:text-amber-400">
                  Create a free student account to securely save your profile, notes, and quiz history.
                </p>
              </div>
            </div>
            <button
              onClick={() => navigate('/signup')}
              className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold whitespace-nowrap"
            >
              Sign Up Free
            </button>
          </div>
        )}

        {/* Feedback Alerts */}
        {error && (
          <div className="mb-6 p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 flex items-center gap-2.5 text-xs text-rose-700 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-6 p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center gap-2.5 text-xs text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{success}</span>
          </div>
        )}

        {/* Profile Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
          <form onSubmit={handleSave} className="space-y-6">
            
            {/* User Identity & Plan Badge */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pb-6 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-4">
                <div className="relative">
                  {avatar ? (
                    <img
                      src={avatar}
                      alt={name}
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-cyan-500 shadow-md"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-700 via-blue-600 to-cyan-500 text-white flex items-center justify-center font-display text-2xl font-bold shadow-md shadow-blue-500/20">
                      {name ? name.charAt(0).toUpperCase() : 'S'}
                    </div>
                  )}
                  <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900 flex items-center justify-center text-[10px] text-white" title="Active">
                    ✓
                  </span>
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">{name}</h3>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-cyan-100 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 border border-cyan-300 dark:border-cyan-800">
                      {user.plan || 'Free'} Plan
                    </span>
                  </div>
                  <span className="text-xs text-slate-500">{user.email}</span>
                  <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1 text-cyan-600 dark:text-cyan-400 font-medium">
                      <GraduationCap className="w-3.5 h-3.5" />
                      {curriculum} • {classLevel}
                    </span>
                    <span>•</span>
                    <span>🔥 {user.streakDays || 1} Day Streak</span>
                  </div>
                </div>
              </div>

              {/* Secure Plan Notice */}
              <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-2xl p-3 sm:max-w-[220px]">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>Subscription Plan</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Plan is server-verified. {user.plan === 'premium' ? 'Unlimited AI tutor questions.' : '10 AI questions daily.'}
                </p>
              </div>
            </div>

            {/* Quick Avatar Chooser */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Choose Profile Avatar
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setAvatar('')}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold font-display border transition-all ${
                    !avatar
                      ? 'border-cyan-500 bg-cyan-50 dark:bg-cyan-950/40 text-cyan-700 ring-2 ring-cyan-500/20'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600'
                  }`}
                >
                  Initials
                </button>
                {presetAvatars.map((url, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setAvatar(url)}
                    className={`w-10 h-10 rounded-xl overflow-hidden border-2 transition-all ${
                      avatar === url
                        ? 'border-cyan-500 ring-2 ring-cyan-500/30 scale-105'
                        : 'border-slate-200 dark:border-slate-700 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={url} alt={`Avatar ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Form Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              
              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Full Student Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
              </div>

              {/* Email (Read-only account ID) */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Email Address (Account ID)
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    disabled
                    value={user.email}
                    className="w-full pl-9 pr-3.5 py-2.5 bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 rounded-xl text-xs sm:text-sm text-slate-500 dark:text-slate-400 cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Curriculum Selection */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Curriculum / Education Board
                </label>
                <select
                  value={curriculum}
                  onChange={(e) => setCurriculum(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                  <option value="Matric">Matric (Board of Intermediate and Secondary Education)</option>
                  <option value="FSc">FSc / Intermediate (Pre-Medical / Pre-Engineering / ICS)</option>
                  <option value="O/A Levels">O/A Levels (Cambridge Assessment International)</option>
                  <option value="MDCAT">MDCAT & ECAT Medical/Engineering Entrance</option>
                  <option value="Other">Other / General Syllabus</option>
                </select>
              </div>

              {/* Grade / Class Level */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Class / Grade Level
                </label>
                <select
                  value={classLevel}
                  onChange={(e) => setClassLevel(e.target.value as EducationLevel)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                  <option value="Matric (Class 9-10)">Matric (Class 9-10)</option>
                  <option value="Intermediate (FSc / FA / ICS)">Intermediate (Class 11-12 / FSc)</option>
                  <option value="O-Level (Cambridge)">O-Level (Cambridge)</option>
                  <option value="A-Level (Cambridge)">A-Level (Cambridge)</option>
                  <option value="Undergraduate">Undergraduate Degree</option>
                  <option value="General">General Self-Learner</option>
                </select>
              </div>

              {/* Target Exam Goal */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Target Exam Goal
                </label>
                <div className="relative">
                  <Target className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={examGoal}
                    onChange={(e) => setExamGoal(e.target.value)}
                    placeholder="e.g. Federal Board Exam 2026 / MDCAT"
                    className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
              </div>

              {/* Preferred AI Response Language */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Preferred AI Response Language
                </label>
                <select
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value as Language)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                  <option value="en">English (Standard international terms)</option>
                  <option value="roman_urdu">Roman Urdu (Asaan roman urdu me)</option>
                  <option value="ur">Urdu (اردو رسم الخط)</option>
                </select>
              </div>

            </div>

            {/* Action Bar */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-400">
                All changes are securely stored in the student database.
              </span>
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-md shadow-blue-500/20 active:scale-95 disabled:opacity-50 transition-all"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>{loading ? 'Saving to Database...' : 'Save Profile Changes'}</span>
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
};
