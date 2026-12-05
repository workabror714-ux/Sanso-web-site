import React from 'react';
import { motion } from 'motion/react';
import { Category } from '@sanso/shared/types';
import { useLanguage } from '../context/LanguageContext';

interface CategoryChipsProps {
  categories: Category[];
  active: string | null;
  onChange: (categoryId: string | null) => void;
}

export const CategoryChips: React.FC<CategoryChipsProps> = ({ categories, active, onChange }) => {
  const { t, getLoc } = useLanguage();
  const list = [
    { id: null as string | null, label: t('all') },
    ...categories.filter((c) => c.active).sort((a, b) => a.sortOrder - b.sortOrder).map((c) => ({ id: c.id as string | null, label: getLoc(c, 'name') })),
  ];

  if (list.length <= 1) return null;

  return (
    <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1" style={{ scrollbarWidth: 'none' }}>
      {list.map((c) => {
        const isActive = active === c.id;
        return (
          <button
            key={c.id ?? 'all'}
            onClick={() => onChange(c.id)}
            className={`relative shrink-0 whitespace-nowrap rounded-full px-4 py-2.5 text-[13px] font-medium transition-colors ${
              isActive ? 'text-[#0E100D]' : 'border border-white/10 text-white/70'
            }`}
          >
            {isActive && (
              <motion.span layoutId="bot-chip" className="absolute inset-0 rounded-full bg-[#C8F169]" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
            )}
            <span className="relative">{c.label}</span>
          </button>
        );
      })}
    </div>
  );
};
