import React from 'react';
import { motion } from 'motion/react';
import { Plus, Check } from 'lucide-react';
import { Product } from '@sanso/shared/types';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { useTelegram } from '../context/TelegramContext';

interface ProductCardProps {
  product: Product;
  onOpen: (product: Product) => void;
  index?: number;
}

export const formatBotPrice = (product: Product) => {
  if (product.priceUZS) return `${product.priceUZS.toLocaleString('ru-RU')} so'm`;
  if (product.priceUSD) return `$${product.priceUSD.toLocaleString('en-US')}`;
  return null;
};

export const ProductCard: React.FC<ProductCardProps> = ({ product, onOpen, index = 0 }) => {
  const { addToCart, getQty } = useCart();
  const { t, getLoc } = useLanguage();
  const { haptic } = useTelegram();
  const qty = getQty(product.id);
  const price = formatBotPrice(product);
  const title = getLoc(product, 'title');

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: .5, delay: Math.min(index, 8) * .05, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col rounded-[24px] bg-[#181B16] p-1.5"
    >
      <button onClick={() => onOpen(product)} className="relative block w-full overflow-hidden rounded-[19px] bg-[#F2F3EE] text-left active:scale-[.98] transition-transform">
        <div className="aspect-square">
          {product.images?.[0] && (
            <img
              src={product.images[0]}
              alt={title}
              className="h-full w-full object-contain p-3"
              decoding="async"
              onError={(e) => { (e.target as HTMLImageElement).style.visibility = 'hidden'; }}
            />
          )}
        </div>
        {!product.inStock && (
          <span className="absolute left-2 top-2 rounded-full bg-[#0E100D] px-2.5 py-1 text-[10px] font-semibold text-white">{t('outOfStock')}</span>
        )}
      </button>

      <div className="flex flex-1 flex-col gap-2 px-2 pb-1.5 pt-3">
        <button onClick={() => onOpen(product)} className="text-left">
          <p className="line-clamp-2 text-[13px] font-medium leading-snug text-white">{title}</p>
        </button>
        <div className="mt-auto flex items-center justify-between gap-2">
          {price
            ? <span className="text-[13px] font-semibold tracking-[-0.01em] text-[#C8F169]">{price}</span>
            : <span className="text-[11px] text-white/45">{t('priceOnRequest')}</span>}
          {product.inStock && (
            <motion.button
              whileTap={{ scale: .85 }}
              onClick={() => { haptic('medium'); addToCart(product.id, 1); }}
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition-colors ${qty > 0 ? 'bg-white text-[#0E100D]' : 'bg-[#C8F169] text-[#0E100D]'}`}
              aria-label={t('addToCart')}
            >
              {qty > 0 ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
};
