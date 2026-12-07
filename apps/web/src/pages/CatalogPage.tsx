import React, { useState, useMemo, useEffect } from 'react';
import { Search } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';
import { ProductCard } from '../components/ProductCard';
import { PageHero } from '../components/PageHero';
import { Product } from '../types';
import { useSeo } from '../hooks/useSeo';

interface CatalogPageProps {
  categorySlug?: string;
  onNavigate: (path: string) => void;
  onOpenConsultation: (product?: Product | null) => void;
}

export const CatalogPage: React.FC<CatalogPageProps> = ({ categorySlug, onNavigate, onOpenConsultation }) => {
  const { language, t, getLoc } = useLanguage();
  const { products, categories, isLoading } = useData();

  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>(categorySlug || 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'newest'>('featured');

  useEffect(() => {
    if (categorySlug) {
      setSelectedCategorySlug(categorySlug);
    }
  }, [categorySlug]);

  // Active category
  const activeCategory = categories.find(c => c.slug === selectedCategorySlug || c.id === selectedCategorySlug);

  useSeo(
    activeCategory
      ? {
          title: `${getLoc(activeCategory, 'name')} — солнечный водонагреватель SunSuv narxi`,
          description: `${getLoc(activeCategory, 'description') || ''} Солнечные водонагреватели SunSuv — нархлари ва хусусиятлари.`.trim(),
          path: `/catalog/${activeCategory.slug}`,
        }
      : {
          title: 'Katalog — Солнечный водонагреватель SunSuv narxlari',
          description:
            'SunSuv quyosh suv isitgichlari katalogi: bosimli, bosimsiz va SPLIT tizimlar. Цены на солнечные водонагреватели SunSuv в Узбекистане.',
          path: '/catalog',
        }
  );

  const filteredProducts = useMemo(() => {
    let list = products.filter(p => p.active !== false);

    if (selectedCategorySlug && selectedCategorySlug !== 'all') {
      const cat = categories.find(c => c.slug === selectedCategorySlug || c.id === selectedCategorySlug);
      if (cat) {
        list = list.filter(p => p.categoryId === cat.id);
      }
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(p => {
        const titleUz = (p.titleUz || (p as any).nameUz || '').toLowerCase();
        const titleRu = (p.titleRu || (p as any).nameRu || '').toLowerCase();
        const shortDescUz = (p.shortDescUz || (p as any).shortDescriptionUz || '').toLowerCase();
        const shortDescRu = (p.shortDescRu || (p as any).shortDescriptionRu || '').toLowerCase();
        const fullDescUz = (p.fullDescUz || (p as any).fullDescriptionUz || '').toLowerCase();
        const fullDescRu = (p.fullDescRu || (p as any).fullDescriptionRu || '').toLowerCase();
        const specsText = (p.specs || []).map(s => `${s.keyUz} ${s.keyRu} ${s.valueUz} ${s.valueRu}`).join(' ').toLowerCase();
        return (
          titleUz.includes(q) ||
          titleRu.includes(q) ||
          shortDescUz.includes(q) ||
          shortDescRu.includes(q) ||
          fullDescUz.includes(q) ||
          fullDescRu.includes(q) ||
          specsText.includes(q)
        );
      });
    }

    // Sort
    if (sortBy === 'price_asc') {
      list.sort((a, b) => (a.priceUZS || a.priceUSD || 0) - (b.priceUZS || b.priceUSD || 0));
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => (b.priceUZS || b.priceUSD || 0) - (a.priceUZS || a.priceUSD || 0));
    } else if (sortBy === 'newest') {
      list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    } else {
      list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    }

    return list;
  }, [products, categories, selectedCategorySlug, searchQuery, sortBy]);

  const heroImage = activeCategory?.imageUrl || undefined;

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] pb-24">
      <PageHero
        kicker={t('catalogKicker')}
        title={activeCategory ? getLoc(activeCategory, 'name') : t('catalog')}
        subtitle={activeCategory ? getLoc(activeCategory, 'description') : (language === 'ru' ? 'Напорные, безнапорные и SPLIT-системы SunSuv.' : 'SunSuv bosimli, bosimsiz va SPLIT tizimlari.')}
        image={heroImage}
        crumbs={[
          { label: t('home'), onClick: () => onNavigate('/') },
          ...(activeCategory
            ? [{ label: t('catalog'), onClick: () => { setSelectedCategorySlug('all'); onNavigate('/catalog'); } }, { label: getLoc(activeCategory, 'name') }]
            : [{ label: t('catalog') }]),
        ]}
      />

      <div className="sanso-container">
        {/* Sticky filter bar */}
        <div className="sticky top-24 z-30 -mt-8 mb-10 rounded-[28px] border border-[var(--border)] bg-white/85 p-3 shadow-[0_20px_50px_-30px_rgba(8,19,37,.4)] backdrop-blur-xl sm:p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={language === 'ru' ? 'Поиск по названию или характеристикам...' : 'Nomi yoki xususiyati bo‘yicha qidiruv...'}
                className="field-input !bg-[var(--paper)] !border-transparent focus:!border-[var(--ink)]"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="h-12 cursor-pointer rounded-full border border-[var(--border)] bg-white px-5 text-sm text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
            >
              <option value="featured">{language === 'ru' ? 'Популярные' : 'Ommabop'}</option>
              <option value="price_asc">{language === 'ru' ? 'Сначала дешевле' : 'Arzonroq'}</option>
              <option value="price_desc">{language === 'ru' ? 'Сначала дороже' : 'Qimmatroq'}</option>
              <option value="newest">{language === 'ru' ? 'Новинки' : 'Yangi kelganlar'}</option>
            </select>
          </div>

          {categories.length > 0 && (
            <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {[{ id: 'all', slug: 'all', label: `${language === 'ru' ? 'Все' : 'Barchasi'} · ${products.filter((p) => p.active !== false).length}` },
                ...categories.filter((c) => c.active).map((c) => ({ id: c.id, slug: c.slug, label: getLoc(c, 'name') }))].map((c) => {
                const isSelected = selectedCategorySlug === c.slug || (c.slug !== 'all' && selectedCategorySlug === c.id);
                return (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCategorySlug(c.slug)}
                    className={`relative whitespace-nowrap rounded-full px-4 py-2.5 text-[13px] font-medium transition-colors ${isSelected ? 'text-[var(--ink)]' : 'text-[var(--muted)] hover:text-[var(--ink)]'}`}
                  >
                    {isSelected && (
                      <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-[var(--lime)]" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
                    )}
                    <span className="relative z-10">{c.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => <div key={i} className="h-[460px] animate-pulse rounded-[28px] bg-white" />)}
            </div>
          ) : (
            <div className="rounded-[28px] bg-white px-6 py-20 text-center">
              <p className="text-[var(--muted)]">
                {language === 'ru' ? 'По вашему запросу ничего не найдено.' : 'So‘rovingiz bo‘yicha mahsulot topilmadi.'}
              </p>
            </div>
          )
        ) : (
          <motion.div layout className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((prod) => (
                <motion.div
                  key={prod.id}
                  layout
                  initial={{ opacity: 0, scale: .94, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: .94 }}
                  transition={{ duration: .45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <ProductCard product={prod} onNavigate={onNavigate} onOpenLead={(p) => onOpenConsultation(p)} showSpecs={false} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
};
