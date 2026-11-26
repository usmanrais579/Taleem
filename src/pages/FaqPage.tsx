import React from 'react';
import { FaqSection } from '../components/home/FaqSection';

export const FaqPage: React.FC = () => {
  return (
    <div className="py-12 bg-slate-50 dark:bg-[#070c14] min-h-screen transition-colors">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <FaqSection />
      </div>
    </div>
  );
};
