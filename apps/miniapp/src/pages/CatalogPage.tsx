import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Search } from 'lucide-react';
import { Product } from '@sanso/shared/types';
import { useMiniData } from '../context/MiniDataContext';
import { useLanguage } from '../context/LanguageContext';
import { CategoryChips } from '../components/CategoryChips';
import { ProductCard } from '../components/ProductCard';
import { SunMark } from '../../../web/src/components/ui';

interface CatalogPageProps {
  onOpenProduct: (product: Product) => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export const CatalogPage: React.FC<CatalogPageProps> = ({ onOpenProduct }) => {
  const { categories, products, isLoading } = useMiniData();
  const { t, getLoc, language, setLanguage } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    return products
      .filter((p) => p.active !== false)
      .filter((p) => (activeCategory ? p.categoryId === activeCategory : true))
      .filter((p) => (query.trim() ? getLoc(p, 'title').toLowerCase().includes(query.trim().toLowerCase()) : true));
  }, [products, activeCategory, query, getLoc]);

  return (
    // pb-28 clears the floating BottomNav.
    <div className="pb-28">
      <div className="relative overflow-hidden px-4 pb-4 pt-4">
        <motion.div
          animate={{ x: [0, 30, 0], y: [0, -15, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#C8F169]/20 blur-3xl"
        />

        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SunMark className="h-7 w-7 text-[#C8F169] animate-spin-slow" />
            <div className="leading-none">
              <p className="text-[1.2rem] font-medium tracking-[-0.04em] text-white">SunSuv</p>
              <p className="mt-0.5 text-[9px] uppercase tracking-[0.18em] text-white/50">Solar System</p>
            </div>
          </div>
          <div className="flex rounded-full border border-white/10 bg-white/5 p-1">
            {(['uz', 'ru'] as const).map((l) => (
              <button
                key={l}
                onClick={() => setLanguage(l)}
                className={`relative rounded-full px-3 py-1 text-[11px] font-semibold uppercase ${language === l ? 'text-[#0E100D]' : 'text-white/60'}`}
              >
                {language === l && <motion.span layoutId="bot-lang" className="absolute inset-0 rounded-full bg-white" />}
                <span className="relative">{l}</span>
              </button>
            ))}
          </div>
        </div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: .7, ease: EASE }}
          className="relative mt-7 text-[2.6rem] font-normal leading-[.95] tracking-[-0.05em] text-white"
        >
          {t('catalog')}
        </motion.h1>
        <p className="relative mt-2 text-[13px] text-white/50">{t('catalogSubtitle')}</p>

        <div className="relative mt-5">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="h-12 w-full rounded-full border border-white/10 bg-white/[0.06] pl-11 pr-4 text-sm text-white placeholder:text-white/35 focus:border-[#C8F169] focus:outline-none"
          />
        </div>
      </div>

      <div className="sticky top-0 z-30 bg-[#0E100D]/90 px-4 py-2 backdrop-blur-xl">
        <CategoryChips categories={categories} active={activeCategory} onChange={setActiveCategory} />
      </div>

      <div className="px-4 pt-3">
        {isLoading && products.length === 0 ? (
          <div className="grid grid-cols-2 gap-2.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-[4/5] animate-pulse rounded-[24px] bg-[#181B16]" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <SunMark className="mx-auto h-10 w-10 text-white/15" />
            <p className="mt-3 text-sm text-white/45">{t('noProducts')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {filtered.map((product, i) => (
              <ProductCard key={product.id} product={product} onOpen={onOpenProduct} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
