import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Settings, 
  Globe, 
  Moon, 
  Sun, 
  Bell, 
  Volume2, 
  ShieldCheck, 
  CheckCircle2, 
  LogOut, 
  User, 
  Loader2 
} from 'lucide-react';
import { Language } from '../types';

export const SettingsPage: React.FC = () => {
  const { 
    isDarkMode, 
    toggleDarkMode, 
    language, 
    setLanguage, 
    showToast, 
    user, 
    isAuthenticated, 
    updateSettings, 
    logout, 
    navigate 
  } = useApp();

  const [streakAlerts, setStreakAlerts] = useState<boolean>(user.streakAlerts ?? true);
  const [speechRate, setSpeechRate] = useState<string>(user.speechRate || '1.0x');
  const [saving, setSaving] = useState(false);

  const handleLanguageChange = async (lang: Language) => {
    setLanguage(lang);
    if (isAuthenticated) {
      setSaving(true);
      try {
        await updateSettings({ preferredLanguage: lang });
      } catch (err: any) {
        showToast(err.message || 'Failed to update language setting', 'warning');
      } finally {
        setSaving(false);
      }
    } else {
      showToast(`Default response language set to ${lang === 'ur' ? 'Urdu' : lang === 'roman_urdu' ? 'Roman Urdu' : 'English'}`, 'success');
    }
  };

  const handleToggleTheme = async () => {
    toggleDarkMode();
    if (isAuthenticated) {
      setSaving(true);
      try {
        await updateSettings({ themePreference: !isDarkMode ? 'dark' : 'light' });
      } catch {
        // ignore
      } finally {
        setSaving(false);
      }
    }
  };

  const handleToggleStreakAlerts = async (checked: boolean) => {
    setStreakAlerts(checked);
    if (isAuthenticated) {
      setSaving(true);
      try {
        await updateSettings({ streakAlerts: checked });
      } catch (err: any) {
        showToast('Failed to save notification preference', 'warning');
      } finally {
        setSaving(false);
      }
    } else {
      showToast(`Streak alerts ${checked ? 'enabled' : 'disabled'} for this session`, 'info');
    }
  };

  const handleSpeechRateChange = async (rate: string) => {
    setSpeechRate(rate);
    if (isAuthenticated) {
      setSaving(true);
      try {
        await updateSettings({ speechRate: rate });
      } catch {
        // ignore
      } finally {
        setSaving(false);
      }
    } else {
      showToast(`Voice speed set to ${rate}`, 'info');
    }
  };

  return (
    <div className="py-12 bg-slate-50 dark:bg-[#070c14] min-h-screen transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="pb-6 mb-8 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-cyan-400 mb-1">
              <Settings className="w-3.5 h-3.5" />
              <span>Preferences & App Configuration</span>
            </div>
            <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
              Application Settings
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Adjust visual theme, AI response language, audio pacing, and study alerts.
            </p>
          </div>

          {saving && (
            <div className="inline-flex items-center gap-2 text-xs text-cyan-600 dark:text-cyan-400 font-semibold self-start sm:self-center">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Saving to database...</span>
            </div>
          )}
        </div>

        <div className="space-y-6">
          
          {/* Appearance Theme */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-cyan-400">
                {isDarkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Appearance Theme
                </h3>
                <p className="text-xs text-slate-500">
                  Currently using {isDarkMode ? 'Deep Navy Dark Mode' : 'Clean Light Mode'}.
                </p>
              </div>
            </div>

            <button
              onClick={handleToggleTheme}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              Switch to {isDarkMode ? 'Light Mode' : 'Dark Mode'}
            </button>
          </div>

          {/* AI Explanation Language */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-2xl bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Default AI Response Language
                </h3>
                <p className="text-xs text-slate-500">
                  Select your default language format for educational questions, solutions, and notes.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'en', label: 'English', desc: 'Standard international terminology & definitions' },
                { id: 'roman_urdu', label: 'Roman Urdu', desc: 'Aasan roman urdu me mukammal samajh' },
                { id: 'ur', label: 'اردو رسم الخط', desc: 'خالص اردو میں نصابی وضاحت اور سوالات' },
              ].map((l) => (
                <button
                  key={l.id}
                  onClick={() => handleLanguageChange(l.id as Language)}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    language === l.id
                      ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-600 dark:border-cyan-500 text-blue-900 dark:text-blue-100 ring-2 ring-blue-600/20'
                      : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm block">{l.label}</span>
                    {language === l.id && <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-cyan-400" />}
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 mt-1 block">{l.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Notifications & Audio Speech Settings */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-5">
            
            {/* Streak Reminder */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    Daily Streak Reminder Alert
                  </h4>
                  <p className="text-xs text-slate-500">
                    Notify me at 8:00 PM if I have not practiced or solved an educational problem today.
                  </p>
                </div>
              </div>
              <input 
                type="checkbox" 
                checked={streakAlerts} 
                onChange={(e) => handleToggleStreakAlerts(e.target.checked)}
                className="w-5 h-5 accent-blue-600 cursor-pointer rounded" 
              />
            </div>

            {/* Audio Voice Speed */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600">
                  <Volume2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    Audio Speech Output Speed
                  </h4>
                  <p className="text-xs text-slate-500">
                    Controls playback pacing when the AI Tutor reads explanations out loud.
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                {['0.8x', '1.0x', '1.2x'].map((rate) => (
                  <button
                    key={rate}
                    onClick={() => handleSpeechRateChange(rate)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                      speechRate === rate
                        ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-cyan-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                    }`}
                  >
                    {rate}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Account Security & Sign Out Section */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {isAuthenticated ? `Signed in as ${user.name}` : 'TaleemAI Guest Session'}
                </h3>
                <p className="text-xs text-slate-500">
                  {isAuthenticated ? `${user.email} • ${user.plan || 'Free'} Plan` : 'Sign in to sync preferences across all your devices.'}
                </p>
              </div>
            </div>

            {isAuthenticated ? (
              <button
                onClick={logout}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-colors self-start sm:self-auto"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors self-start sm:self-auto"
              >
                <span>Sign In / Create Account</span>
              </button>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
