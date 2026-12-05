import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';
import { ArrowButton, ArrowCircle, FadeUp, SectionHeading } from './ui';

interface CategorySectionProps {
  onNavigate: (path: string) => void;
}

export const CategorySection: React.FC<CategorySectionProps> = ({ onNavigate }) => {
  const { language, t, getLoc } = useLanguage();
  const { categories, products } = useData();
  const activeCategories = categories.filter((c) => c.active).sort((a, b) => a.sortOrder - b.sortOrder);

  if (activeCategories.length === 0) return null;

  return (
    <section id="catalog-home" className="scroll-mt-28 bg-[var(--paper)] pb-24 pt-4 text-[var(--ink)] sm:pb-32">
      <div className="sanso-container">
        <SectionHeading
          kicker={t('catalog')}
          title={language === 'ru' ? 'Системы для любого объекта' : 'Har qanday obyekt uchun tizimlar'}
          subtitle={language === 'ru'
            ? 'Выберите категорию — все модели и цены обновляются из каталога в реальном времени.'
            : 'Kategoriyani tanlang — barcha model va narxlar katalogdan jonli yangilanadi.'}
          action={<ArrowButton variant="dark" onClick={() => onNavigate('/catalog')}>{t('allCategories')}</ArrowButton>}
        />

        <div className="mt-12 grid grid-cols-1 gap-4 sm:mt-16 md:grid-cols-2 lg:grid-cols-12">
          {activeCategories.map((cat, idx) => {
            const count = products.filter((p) => p.categoryId === cat.id && p.active !== false).length;
            // Bento rhythm: 7/5, 5/7 ...
            const span = activeCategories.length === 1
              ? 'lg:col-span-12'
              : (Math.floor(idx / 2) % 2 === 0) === (idx % 2 === 0) ? 'lg:col-span-7' : 'lg:col-span-5';
            const dark = idx % 3 === 0;

            return (
              <FadeUp key={cat.id} i={idx} className={span}>
                <button
                  onClick={() => onNavigate(`/catalog/${cat.slug}`)}
                  className={`group relative flex h-[380px] w-full flex-col overflow-hidden rounded-[28px] p-6 text-left transition-transform duration-700 sm:h-[440px] sm:p-8 ${
                    dark ? 'bg-[var(--ink)] text-white' : 'bg-white text-[var(--ink)]'
                  }`}
                >
                  {cat.imageUrl && (
                    <div className={`absolute bottom-3 right-3 top-20 w-[46%] overflow-hidden rounded-[22px] ${dark ? 'bg-white/[0.06]' : 'bg-[var(--paper)]'}`}>
                      <img
                        src={cat.imageUrl}
                        alt={getLoc(cat, 'name')}
                        className="h-full w-full object-contain p-3 transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.08]"
                      />
                    </div>
                  )}
                  <div className="relative z-10 flex items-start justify-between gap-4">
                    <span className={`pill ${dark ? 'bg-white/10 text-white' : 'bg-[var(--paper)] text-[var(--ink)]'}`}>
                      <span className="font-mono-num">{String(idx + 1).padStart(2, '0')}</span>
                      <span className="opacity-40">/</span>
                      <span>{count} {language === 'ru' ? 'моделей' : 'model'}</span>
                    </span>
                    <ArrowCircle dark={!dark} />
                  </div>
                  <div className="relative z-10 mt-auto max-w-[48%]">
                    <h3 className="display text-[1.8rem] sm:text-[2.3rem]">{getLoc(cat, 'name')}</h3>
                    <p className={`mt-3 line-clamp-3 text-[13px] leading-relaxed ${dark ? 'text-white/60' : 'text-[var(--muted)]'}`}>
                      {getLoc(cat, 'description')}
                    </p>
                  </div>
                  <span className="pointer-events-none absolute inset-0 rounded-[28px] ring-1 ring-inset ring-black/5" />
                </button>
              </FadeUp>
            );
          })}
        </div>
      </div>
    </section>
  );
};
