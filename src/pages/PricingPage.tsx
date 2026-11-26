import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PricingSection } from '../components/home/PricingSection';
import { Check, Sparkles, ShieldCheck, HelpCircle, X, Zap } from 'lucide-react';

export const PricingPage: React.FC = () => {
  const { showToast, navigate } = useApp();
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);

  const handleCheckoutDemo = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Payment processing simulated! Welcome to TaleemAI Premium.', 'success');
    setIsUpgradeModalOpen(false);
    navigate('/dashboard');
  };

  return (
    <div className="py-12 bg-slate-50 dark:bg-[#070c14] min-h-screen transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Reusing the Pricing Section with full feature checklist */}
        <PricingSection />

        {/* Feature Comparison Matrix */}
        <div className="mt-16 max-w-4xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm">
          <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-6 text-center">
            Comprehensive Feature Matrix
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400">
                  <th className="pb-3 font-semibold">Features</th>
                  <th className="pb-3 font-semibold text-center">Free Plan</th>
                  <th className="pb-3 font-semibold text-center text-cyan-600 dark:text-cyan-400">Premium Plan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                <tr>
                  <td className="py-3 font-medium">Daily Question Limit</td>
                  <td className="py-3 text-center text-slate-500">15 questions / day</td>
                  <td className="py-3 text-center font-bold text-emerald-600">Unlimited</td>
                </tr>
                <tr>
                  <td className="py-3 font-medium">Image Question Solver (Textbook Photo)</td>
                  <td className="py-3 text-center text-slate-400">3 sample photos</td>
                  <td className="py-3 text-center font-bold text-emerald-600">Unlimited uploads</td>
                </tr>
                <tr>
                  <td className="py-3 font-medium">Urdu & Roman Urdu Explanations</td>
                  <td className="py-3 text-center"><Check className="w-4 h-4 text-emerald-500 mx-auto" /></td>
                  <td className="py-3 text-center"><Check className="w-4 h-4 text-emerald-500 mx-auto" /></td>
                </tr>
                <tr>
                  <td className="py-3 font-medium">Custom Practice Tests & Past Papers</td>
                  <td className="py-3 text-center text-slate-400">Basic 10-Q only</td>
                  <td className="py-3 text-center font-bold text-emerald-600">Full 50-Q timed mocks</td>
                </tr>
                <tr>
                  <td className="py-3 font-medium">Weak Topic Diagnostic Reports</td>
                  <td className="py-3 text-center text-slate-400">―</td>
                  <td className="py-3 text-center"><Check className="w-4 h-4 text-emerald-500 mx-auto" /></td>
                </tr>
                <tr>
                  <td className="py-3 font-medium">Smart Notes & Flashcard Export</td>
                  <td className="py-3 text-center text-slate-400">Plain text</td>
                  <td className="py-3 text-center font-bold text-emerald-600">PDF, Anki & Markdown</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-8 text-center">
            <button
              onClick={() => setIsUpgradeModalOpen(true)}
              className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm shadow-md"
            >
              Test Premium Upgrade Flow
            </button>
          </div>
        </div>

      </div>

      {/* Upgrade Modal Simulation */}
      {isUpgradeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl relative">
            <button
              onClick={() => setIsUpgradeModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-700 to-cyan-500 text-white flex items-center justify-center">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Upgrade to TaleemAI Premium</h3>
                <span className="text-xs text-slate-500">Rs. 990 / month · 7-day trial</span>
              </div>
            </div>

            <form onSubmit={handleCheckoutDemo} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Student Name</label>
                <input
                  type="text"
                  defaultValue="Zainab Ahmed"
                  required
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Payment Method (Demo Integration)</label>
                <div className="grid grid-cols-3 gap-2 text-center text-xs font-semibold">
                  <div className="p-2 border border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-600 rounded-xl">
                    JazzCash / EasyPaisa
                  </div>
                  <div className="p-2 border border-slate-200 dark:border-slate-700 text-slate-600 rounded-xl">
                    Debit / Credit
                  </div>
                  <div className="p-2 border border-slate-200 dark:border-slate-700 text-slate-600 rounded-xl">
                    Bank Transfer
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white text-xs font-semibold shadow-md"
                >
                  Activate Demo Subscription
                </button>
              </div>

              <p className="text-[11px] text-slate-400 text-center">
                This is a frontend demonstration. No actual charges will be incurred.
              </p>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
