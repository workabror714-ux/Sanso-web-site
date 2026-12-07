import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';
import { ProductCard } from './ProductCard';
import { ArrowButton, FadeUp, SectionHeading } from './ui';
import { Product } from '../types';

interface FeaturedProductsProps {
  onNavigate: (path: string) => void;
  onOpenLead: (product: Product) => void;
}

export const FeaturedProducts: React.FC<FeaturedProductsProps> = ({ onNavigate, onOpenLead }) => {
  const { language, t } = useLanguage();
  const { products } = useData();
  const active = products.filter((p) => p.active !== false);
  const featured = (active.some((p) => p.featured) ? active.filter((p) => p.featured) : active).slice(0, 6);

  if (featured.length === 0) return null;

  return (
    <section className="bg-[var(--paper)] pb-24 sm:pb-32">
      <div className="sanso-container">
        <div className="rounded-[36px] bg-[#E3E9F2] p-5 sm:p-8 lg:p-12">
          <SectionHeading
            kicker={t('featuredProducts')}
            title={language === 'ru' ? 'Популярные модели' : 'Eng ko‘p tanlanadigan modellar'}
            subtitle={language === 'ru' ? 'Актуальные модели и цены из каталога SunSuv.' : 'SunSuv katalogidagi dolzarb model va narxlar.'}
            action={<ArrowButton variant="dark" onClick={() => onNavigate('/catalog')}>{t('viewProducts')}</ArrowButton>}
          />
          <div className="mt-10 grid grid-cols-1 gap-4 sm:mt-14 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((product, i) => (
              <FadeUp key={product.id} i={i}>
                <ProductCard product={product} onNavigate={onNavigate} onOpenLead={onOpenLead} showSpecs={false} />
              </FadeUp>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
