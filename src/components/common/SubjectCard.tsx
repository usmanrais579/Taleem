import React from 'react';
import { SubjectItem } from '../../types';
import { useApp } from '../../context/AppContext';
import { 
  Calculator, 
  Atom, 
  FlaskConical, 
  Dna, 
  Code, 
  BookOpen, 
  Feather, 
  Compass, 
  Globe, 
  Sparkles, 
  Layers, 
  ArrowRight 
} from 'lucide-react';

interface SubjectCardProps {
  subject: SubjectItem;
  variant?: 'grid' | 'compact';
}

export const SubjectCard: React.FC<SubjectCardProps> = ({ subject, variant = 'grid' }) => {
  const { navigate } = useApp();

  const getIcon = (name: string) => {
    const props = { className: 'w-5 h-5' };
    switch (name) {
      case 'Calculator': return <Calculator {...props} />;
      case 'Atom': return <Atom {...props} />;
      case 'FlaskConical': return <FlaskConical {...props} />;
      case 'Dna': return <Dna {...props} />;
      case 'Code': return <Code {...props} />;
      case 'BookOpen': return <BookOpen {...props} />;
      case 'Feather': return <Feather {...props} />;
      case 'Compass': return <Compass {...props} />;
      case 'Globe': return <Globe {...props} />;
      case 'Sparkles': return <Sparkles {...props} />;
      default: return <Layers {...props} />;
    }
  };

  const handleCardClick = () => {
    navigate('/subjects');
  };

  return (
    <div
      onClick={handleCardClick}
      className="group relative cursor-pointer text-left bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 hover:border-cyan-500/50 dark:hover:border-cyan-500/50 hover:shadow-lg hover:shadow-blue-500/5 dark:hover:shadow-cyan-950/20 transition-all duration-200 flex flex-col justify-between"
    >
      <div>
        {/* Top Header: Icon & Category */}
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${subject.accentColor} flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform`}>
            {getIcon(subject.iconName)}
          </div>
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <span>{subject.chaptersCount} Chapters</span>
          </div>
        </div>

        {/* Title and Urdu script */}
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
            {subject.name}
          </h3>
          {subject.urduName && (
            <span className="font-urdu text-xs text-slate-400 dark:text-slate-500">
              {subject.urduName}
            </span>
          )}
        </div>

        {/* Description */}
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">
          {subject.description}
        </p>

        {/* Sample Topics preview */}
        {variant === 'grid' && (
          <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap gap-1.5">
            {subject.sampleTopics.slice(0, 2).map((topic, i) => (
              <span
                key={i}
                className="text-[11px] text-slate-600 dark:text-slate-400"
              >
                {topic} {i < 1 && '·'}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="mt-4 pt-2 flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-cyan-400 group-hover:translate-x-0.5 transition-transform">
        <span>Explore Topics</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </div>
    </div>
  );
};
