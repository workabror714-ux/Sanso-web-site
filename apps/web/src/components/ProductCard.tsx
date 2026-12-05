import React from 'react';
import { ArrowUpRight, MessageCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onNavigate: (path: string) => void;
  onOpenLead: (product: Product) => void;
  /** Show two spec rows under the description. */
  showSpecs?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onNavigate, onOpenLead, showSpecs = true }) => {
  const { language, getLoc } = useLanguage();
  const { categories } = useData();

  const category = categories.find((c) => c.id === product.categoryId);

  const formatPrice = (price: number | null | undefined) => {
    if (!price) return language === 'ru' ? 'Цена по запросу' : 'Narxi so‘rov bo‘yicha';
    const formatted = new Intl.NumberFormat(language === 'ru' ? 'ru-RU' : 'uz-UZ').format(price);
    return `${formatted} ${language === 'ru' ? 'сум' : 'so‘m'}`;
  };

  const primarySpec = product.specs?.[0];
  const secondarySpecs = (product.specs || []).slice(0, 2);
  const open = () => onNavigate(`/product/${product.slug}`);

  return (
    <article
      id={`product-card-${product.id}`}
      className="group relative flex h-full flex-col rounded-[28px] bg-white p-2.5 transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_30px_60px_-28px_rgba(14,16,13,.35)]"
    >
      <button
        type="button"
        onClick={open}
        className="relative block h-[280px] w-full overflow-hidden rounded-[22px] bg-[var(--paper)] text-left"
        aria-label={getLoc(product, 'title')}
      >
        <div className="absolute inset-x-8 bottom-6 h-10 rounded-full bg-black/10 blur-xl transition-all duration-700 group-hover:inset-x-14 group-hover:bg-black/15" />
        {product.images?.[0] && (
          <img
            src={product.images[0]}
            alt={getLoc(product, 'title')}
            className="relative z-[1] h-full w-full object-contain object-center p-6 transition-transform duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-2 group-hover:scale-[1.08]"
          />
        )}

        <div className="absolute left-3 top-3 z-10 flex max-w-[75%] flex-wrap gap-1.5">
          {category && <span className="badge !border-transparent">{getLoc(category, 'name')}</span>}
        </div>
        <div className="absolute right-3 top-3 z-10">
          <span className={`badge ${product.inStock ? 'badge-teal' : 'badge-amber'}`}>
            {product.inStock ? (language === 'ru' ? 'В наличии' : 'Sotuvda') : (language === 'ru' ? 'Под заказ' : 'Buyurtmaga')}
          </span>
        </div>
        {primarySpec?.valueUz && (
          <div className="absolute bottom-3 left-3 z-10">
            <span className="inline-flex items-center rounded-full bg-[var(--ink)] px-3 py-1.5 text-[11px] font-semibold text-[var(--lime)]">
              {getLoc(primarySpec, 'value')}
            </span>
          </div>
        )}
        <span className="absolute bottom-3 right-3 z-10 grid h-10 w-10 translate-y-3 place-items-center rounded-full bg-[var(--lime)] text-[var(--ink)] opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:rotate-45 group-hover:opacity-100">
          <ArrowUpRight className="h-5 w-5" />
        </span>
      </button>

      <div className="flex flex-1 flex-col px-3 pb-2 pt-5">
        <h3
          onClick={open}
          className="cursor-pointer text-[1.15rem] font-medium leading-snug tracking-[-0.02em] text-[var(--ink)] line-clamp-2"
        >
          {getLoc(product, 'title')}
        </h3>
        <p className="mt-2 text-[13px] leading-relaxed text-[var(--muted)] line-clamp-2">{getLoc(product, 'shortDesc')}</p>

        {showSpecs && secondarySpecs.length > 0 && (
          <div className="mt-3">
            {secondarySpecs.map((sp) => (
              <div key={sp.id} className="spec-row !py-2">
                <span className="spec-row-label truncate">{getLoc(sp, 'key')}</span>
                <span className="spec-row-value truncate">{getLoc(sp, 'value')}</span>
              </div>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div className="min-w-0">
            <div className="text-[11px] text-[var(--muted)]">{language === 'ru' ? 'Стоимость' : 'Narxi'}</div>
            <div className="mt-0.5 truncate text-[1.2rem] font-semibold tracking-[-0.02em] text-[var(--ink)]">{formatPrice(product.priceUZS)}</div>
          </div>
          <button
            type="button"
            onClick={() => onOpenLead(product)}
            id={`btn-buy-${product.id}`}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-[var(--ink)] px-4 text-[12px] font-semibold text-white transition-colors duration-300 hover:bg-[var(--lime)] hover:text-[var(--ink)]"
          >
            <MessageCircle className="h-4 w-4" />
            {language === 'ru' ? 'Заявка' : 'So‘rov'}
          </button>
        </div>
      </div>
    </article>
  );
};
