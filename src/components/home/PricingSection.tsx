import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Check, Sparkles, Zap, ArrowRight, ShieldCheck } from 'lucide-react';

export const PricingSection: React.FC = () => {
  const { navigate, showToast } = useApp();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');

  const handleStartFree = () => {
    showToast('You are on the TaleemAI Free Plan!', 'info');
    navigate('/ai-tutor');
  };

  const handleUpgrade = () => {
    showToast('Redirecting to upgrade checkout demo...', 'success');
    navigate('/pricing');
  };

  return (
    <section className="py-16 md:py-24 bg-white dark:bg-[#090e17] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-cyan-400 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Fair Student Pricing</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            Choose Your Learning Plan
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Start for free to solve daily homework questions, or upgrade to unlock unlimited image question solving and board exam mock papers.
          </p>

          {/* Monthly / Annual Billing Toggle */}
          <div className="inline-flex items-center p-1 mt-6 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                billingCycle === 'monthly'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingCycle('annual')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                billingCycle === 'annual'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <span>Annual</span>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                Save 25%
              </span>
            </button>
          </div>
        </div>

        {/* 2 Plan Cards */}
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          
          {/* Plan 1: Free */}
          <div className="bg-slate-50 dark:bg-slate-900/80 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-7 sm:p-8 flex flex-col justify-between shadow-sm hover:border-slate-300 dark:hover:border-slate-700 transition-all">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Starter
                </span>
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Forever Free
                </span>
              </div>

              <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                Free
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-slate-500 leading-relaxed">
                Essential study assistant features for daily homework doubts.
              </p>

              <div className="mt-6 flex items-baseline gap-1">
                <span className="font-display text-4xl font-extrabold text-slate-900 dark:text-white font-mono">
                  Rs. 0
                </span>
                <span className="text-xs text-slate-500">/ forever</span>
              </div>

              <ul className="mt-8 space-y-3.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Limited AI questions (15 questions/day)</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Basic quizzes & chapter tests</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Basic notes generation</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Learning dashboard & streak counter</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Daily learning challenges & word of the day</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-4">
              <button
                type="button"
                onClick={handleStartFree}
                className="w-full py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Start Free
              </button>
            </div>
          </div>

          {/* Plan 2: Premium */}
          <div className="relative bg-gradient-to-b from-blue-900/10 via-slate-900 to-slate-950 dark:from-slate-900 dark:to-slate-950 border-2 border-cyan-500/80 rounded-3xl p-7 sm:p-8 flex flex-col justify-between shadow-2xl shadow-cyan-950/30">
            
            {/* Top Badge */}
            <div className="absolute -top-3.5 right-6 px-3 py-1 bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-[11px] font-bold rounded-full shadow-sm">
              Most Popular for Exam Students
            </div>

            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                  Full Access
                </span>
                <span className="text-xs font-semibold text-cyan-300">
                  Cancel anytime
                </span>
              </div>

              <h3 className="font-display text-2xl font-bold text-white">
                Premium
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-relaxed">
                Complete AI study toolkit for high board exam & entry test scores.
              </p>

              <div className="mt-6 flex items-baseline gap-1">
                <span className="font-display text-4xl font-extrabold text-white font-mono">
                  {billingCycle === 'monthly' ? 'Rs. 990' : 'Rs. 740'}
                </span>
                <span className="text-xs text-slate-400">/ month</span>
              </div>

              <ul className="mt-8 space-y-3.5 text-xs sm:text-sm text-slate-200">
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span><strong>Higher AI usage</strong> (Unlimited questions)</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span><strong>Image question solving</strong> (photo textbook solver)</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Advanced quizzes with timed mock modes</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Exam preparation with weak-topic diagnostics</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Advanced notes, summaries & revision flashcards</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Detailed step-by-step math derivations</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Advanced progress tracking & past paper simulator</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-4">
              <button
                type="button"
                onClick={handleUpgrade}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white text-xs sm:text-sm font-semibold transition-all shadow-md shadow-blue-500/25 active:scale-95"
              >
                <Zap className="w-4 h-4" />
                <span>Upgrade to Premium</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>

        {/* Security & Student discount banner */}
        <div className="max-w-2xl mx-auto mt-12 text-center flex items-center justify-center gap-2 text-xs text-slate-500">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>7-Day Money-Back Guarantee · No hidden commitments · Student friendly</span>
        </div>

      </div>
    </section>
  );
};
