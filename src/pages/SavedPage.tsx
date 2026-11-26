import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Bookmark, Search, Trash2, ArrowRight, BookOpen, Bot } from 'lucide-react';

export const SavedPage: React.FC = () => {
  const { savedItems, removeSavedItem, navigate } = useApp();
  const [filter, setFilter] = useState('');

  const filtered = savedItems.filter((item) =>
    item.title.toLowerCase().includes(filter.toLowerCase()) ||
    item.content.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="py-12 bg-slate-50 dark:bg-[#070c14] min-h-screen transition-colors">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-cyan-400 mb-1">
              <Bookmark className="w-3.5 h-3.5" />
              <span>Personal Study Archive</span>
            </div>
            <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
              Saved Questions & Notes
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Quick access to bookmarked formulas, definitions, and AI explanations.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Search saved items..."
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none"
            />
          </div>
        </div>

        {/* List of Saved Items */}
        <div className="space-y-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-cyan-500/40 transition-all"
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-cyan-400 shrink-0 mt-0.5">
                  <Bookmark className="w-4 h-4 fill-current" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[11px] font-semibold text-blue-600 dark:text-cyan-400 uppercase tracking-wider">
                      {item.type}
                    </span>
                    <span className="text-[11px] text-slate-400">· {item.date}</span>
                  </div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                    {item.content}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                <button
                  onClick={() => navigate('/ai-tutor', { initialQuestion: item.title })}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-cyan-400 text-xs font-semibold hover:bg-blue-100 transition-colors whitespace-nowrap"
                >
                  <span>Open in Tutor</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => removeSavedItem(item.id)}
                  className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                  title="Remove from saved"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
              <Bookmark className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                No saved questions found
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Click the bookmark icon on any AI Tutor explanation to save it here.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
