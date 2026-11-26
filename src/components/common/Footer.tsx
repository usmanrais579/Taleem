import React from 'react';
import { useApp } from '../../context/AppContext';
import { GraduationCap, Heart, Sparkles, Send } from 'lucide-react';

export const Footer: React.FC = () => {
  const { navigate } = useApp();

  return (
    <footer className="w-full bg-slate-900 text-slate-300 border-t border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-700 via-blue-600 to-cyan-500 flex items-center justify-center text-white shadow-sm shadow-blue-500/20">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="font-display text-2xl font-bold tracking-tight text-white">
                Taleem<span className="text-cyan-400">AI</span>
              </span>
            </div>
            
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Your Personal AI Study Assistant. Helping students ask educational questions, master difficult topics, generate practice quizzes, and prepare for exams.
            </p>

            <div className="pt-2 text-xs text-slate-400 space-y-1">
              <p>Supports English, Urdu (اردو), and Roman Urdu.</p>
              <p className="text-cyan-400 font-medium">Curriculums: Matric, Intermediate (FSc), O/A Levels & University.</p>
            </div>
          </div>

          {/* Column 1: Product */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">Product</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <button onClick={() => navigate('/ai-tutor')} className="hover:text-cyan-400 transition-colors">
                  AI Study Tutor
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/quizzes')} className="hover:text-cyan-400 transition-colors">
                  Quiz Generator
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/exam-prep')} className="hover:text-cyan-400 transition-colors">
                  Exam Preparation
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/notes')} className="hover:text-cyan-400 transition-colors">
                  Smart Notes & Summarizer
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/subjects')} className="hover:text-cyan-400 transition-colors">
                  All Subjects
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/study-planner')} className="hover:text-cyan-400 transition-colors">
                  Study Planner
                </button>
              </li>
            </ul>
          </div>

          {/* Column 2: Resources */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">Resources</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <button onClick={() => navigate('/faq')} className="hover:text-cyan-400 transition-colors">
                  Student FAQs
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/pricing')} className="hover:text-cyan-400 transition-colors">
                  Pricing Plans
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/dashboard')} className="hover:text-cyan-400 transition-colors">
                  Student Dashboard
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/saved')} className="hover:text-cyan-400 transition-colors">
                  Saved Library
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/history')} className="hover:text-cyan-400 transition-colors">
                  Question History
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Account & Legal */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">Account & Legal</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <button onClick={() => navigate('/login')} className="hover:text-cyan-400 transition-colors">
                  Student Login
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/signup')} className="hover:text-cyan-400 transition-colors">
                  Sign Up Free
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/profile')} className="hover:text-cyan-400 transition-colors">
                  Profile & Grade
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/settings')} className="hover:text-cyan-400 transition-colors">
                  Language & Settings
                </button>
              </li>
              <li>
                <a href="#privacy" onClick={(e) => { e.preventDefault(); alert('TaleemAI adheres strictly to student privacy and data security.'); }} className="hover:text-cyan-400 transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#terms" onClick={(e) => { e.preventDefault(); alert('Terms of Service: TaleemAI educational platform terms.'); }} className="hover:text-cyan-400 transition-colors">
                  Terms of Service
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 TaleemAI. All rights reserved. Designed for student excellence.</p>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Learn Smarter · Understand Better</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
