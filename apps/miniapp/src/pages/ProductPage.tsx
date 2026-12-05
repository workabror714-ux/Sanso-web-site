import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Minus, Plus, ShoppingBag, ArrowUpRight } from 'lucide-react';
import { Product } from '@sanso/shared/types';
import { useMiniData } from '../context/MiniDataContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { useTelegram } from '../context/TelegramContext';
import { formatBotPrice } from '../components/ProductCard';

interface ProductPageProps {
  product: Product;
  onBack: () => void;
  onGoToCart: () => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export const ProductPage: React.FC<ProductPageProps> = ({ product, onBack, onGoToCart }) => {
  const { categories } = useMiniData();
  const { addToCart, getQty, updateQty } = useCart();
  const { t, getLoc } = useLanguage();
  const { haptic } = useTelegram();
  const [activeImg, setActiveImg] = useState(0);
  const qty = getQty(product.id);
  const price = formatBotPrice(product);
  const category = categories.find((c) => c.id === product.categoryId);
  const title = getLoc(product, 'title');
  const shortDesc = getLoc(product, 'shortDesc');

  return (
    <div style={{ paddingBottom: 'calc(2rem + env(safe-area-inset-bottom, 0px))' }}>
      <div className="p-2">
        <motion.div
          initial={{ opacity: 0, scale: .96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: .6, ease: EASE }}
          className="relative overflow-hidden rounded-[28px] bg-[#F2F3EE]"
        >
          <button onClick={onBack} className="absolute left-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-[#0E100D] text-white" aria-label="Back">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <span className={`absolute right-3 top-3 z-10 rounded-full px-3 py-1.5 text-[11px] font-semibold ${product.inStock ? 'bg-[#C8F169] text-[#0E100D]' : 'bg-[#0E100D] text-white'}`}>
            {product.inStock ? t('inStock') : t('outOfStock')}
          </span>
          <div className="aspect-square">
            <AnimatePresence mode="wait">
              {product.images?.[activeImg] && (
                <motion.img
                  key={activeImg}
                  src={product.images[activeImg]}
                  alt={title}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  transition={{ duration: .35 }}
                  className="h-full w-full object-contain p-8"
                  decoding="async"
                />
              )}
            </AnimatePresence>
          </div>
          {product.images && product.images.length > 1 && (
            <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
              {product.images.map((_, i) => (
                <button key={i} onClick={() => setActiveImg(i)} className={`h-1.5 rounded-full transition-all ${i === activeImg ? 'w-6 bg-[#0E100D]' : 'w-1.5 bg-[#0E100D]/25'}`} />
              ))}
            </div>
          )}
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: .6, delay: .1, ease: EASE }}
        className="px-4 pt-4"
      >
        {category && (
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-[11px] text-white/80">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C8F169]" />
            {getLoc(category, 'name')}
          </span>
        )}
        <h1 className="mt-3 text-[1.75rem] font-normal leading-[1.05] tracking-[-0.04em] text-white">{title}</h1>

        <div className="mt-5 rounded-[22px] border border-white/10 bg-white/[0.04] p-4">
          <p className="text-[11px] text-white/45">{t('price')}</p>
          {price
            ? <p className="mt-1 text-[1.7rem] font-medium leading-none tracking-[-0.04em] text-[#C8F169]">{price}</p>
            : <p className="mt-1 text-sm text-white/60">{t('priceOnRequest')}</p>}
        </div>

        {shortDesc && <p className="mt-5 text-[14px] leading-relaxed text-white/60">{shortDesc}</p>}

        {product.specs?.length > 0 && (
          <div className="mt-6">
            <p className="mb-2 text-xs text-white/45">{t('specifications')}</p>
            <div className="overflow-hidden rounded-[22px] bg-[#181B16]">
              {product.specs.map((spec, i) => (
                <div key={spec.id} className={`flex items-center justify-between px-4 py-3 text-[13px] ${i ? 'border-t border-white/5' : ''}`}>
                  <span className="text-white/50">{getLoc(spec, 'key')}</span>
                  <span className="ml-3 text-right font-medium text-white">{getLoc(spec, 'value')}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {product.inStock && (
          <div className="mt-6 flex items-center gap-2">
            {qty === 0 ? (
              <motion.button
                whileTap={{ scale: .97 }}
                onClick={() => { haptic('medium'); addToCart(product.id, 1); }}
                className="group flex flex-1 items-center gap-1"
              >
                <span className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-[#C8F169] text-[15px] font-semibold text-[#0E100D]">
                  <ShoppingBag className="h-4 w-4" />
                  {t('addToCart')}
                </span>
                <span className="grid h-14 w-14 place-items-center rounded-full bg-[#C8F169] text-[#0E100D]">
                  <ArrowUpRight className="h-5 w-5" />
                </span>
              </motion.button>
            ) : (
              <>
                <div className="flex h-14 items-center gap-1 rounded-full bg-[#181B16] p-1.5">
                  <button onClick={() => { haptic('light'); updateQty(product.id, qty - 1); }} className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white">
                    <Minus className="h-4 w-4" />
                  </button>
                  <motion.span key={qty} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-8 text-center text-[15px] font-semibold text-white">{qty}</motion.span>
                  <button onClick={() => { haptic('light'); updateQty(product.id, qty + 1); }} className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white">
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <button onClick={onGoToCart} className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-white text-[15px] font-semibold text-[#0E100D]">
                  {t('goToCart')}
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
};
