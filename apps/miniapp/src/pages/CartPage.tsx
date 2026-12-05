import React, { useMemo, useState } from 'react';
import { Minus, Plus, Trash2, ShoppingCart, CheckCircle2, User, Phone as PhoneIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useCart } from '../context/CartContext';
import { useMiniData } from '../context/MiniDataContext';
import { useTelegram } from '../context/TelegramContext';
import { useLanguage } from '../context/LanguageContext';
import { saveStoredOrder } from '../utils/orders';

interface CartPageProps {
  onBrowse: () => void;
}

const formatPrice = (uzs?: number, usd?: number) => {
  if (uzs) return `${uzs.toLocaleString('ru-RU')} so'm`;
  if (usd) return `$${usd.toLocaleString('en-US')}`;
  return null;
};

export const CartPage: React.FC<CartPageProps> = ({ onBrowse }) => {
  const { items, updateQty, removeFromCart, clearCart } = useCart();
  const { products, createLead } = useMiniData();
  const { user } = useTelegram();
  const { t, getLoc } = useLanguage();

  const [fullName, setFullName] = useState(user ? `${user.first_name || ''} ${user.last_name || ''}`.trim() : '');
  const [phoneDigits, setPhoneDigits] = useState('');
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  const lines = useMemo(() => {
    return items
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        return product ? { item, product } : null;
      })
      .filter((x): x is { item: typeof items[0]; product: (typeof products)[0] } => !!x);
  }, [items, products]);

  const totalUZS = lines.reduce((sum, { item, product }) => sum + (product.priceUZS || 0) * item.qty, 0);

  if (isSuccess) {
    return (
      <div className="flex flex-col items-center px-6 pb-28 pt-24 text-center">
        <motion.div
          initial={{ scale: 0, rotate: -90 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          className="animate-pulse-ring grid h-20 w-20 place-items-center rounded-full bg-[#C8F169] text-[#0E100D]"
        >
          <CheckCircle2 className="h-9 w-9" />
        </motion.div>
        <h2 className="mt-6 text-[1.6rem] font-normal tracking-[-0.04em] text-white">{t('orderReceivedTitle')}</h2>
        <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/55">
          {t('orderReceivedMsg', { phone: `+998${phoneDigits}` })}
        </p>
        <button onClick={onBrowse} className="mt-8 h-12 rounded-full bg-white px-6 text-sm font-semibold text-[#0E100D]">{t('backToCatalog')}</button>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center px-6 pb-28 pt-24 text-center">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="animate-float grid h-20 w-20 place-items-center rounded-full border border-white/10 bg-white/5 text-[#C8F169]"
        >
          <ShoppingCart className="h-8 w-8" />
        </motion.div>
        <h2 className="mt-6 text-[1.5rem] font-normal tracking-[-0.04em] text-white">{t('cartEmptyTitle')}</h2>
        <p className="mt-2 text-sm text-white/50">{t('cartEmptyMsg')}</p>
        <button onClick={onBrowse} className="mt-8 h-12 rounded-full bg-[#C8F169] px-6 text-sm font-semibold text-[#0E100D]">{t('viewCatalog')}</button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim()) {
      setError(t('errFullName'));
      return;
    }
    if (phoneDigits.length !== 9) {
      setError(t('errPhone'));
      return;
    }

    setIsSubmitting(true);

    const itemsSummary = lines.map(({ item, product }) => `${getLoc(product, 'title')} x${item.qty}`).join(', ');
    const productNames = lines.map(({ product }) => getLoc(product, 'title')).join(', ');
    const totalQty = lines.reduce((sum, { item }) => sum + item.qty, 0);

    const result = await createLead({
      type: 'product_request',
      fullName: fullName.trim(),
      phone: `+998${phoneDigits}`,
      productName: productNames,
      quantity: totalQty,
      comment: [itemsSummary, comment.trim()].filter(Boolean).join(' — '),
      source: 'telegram-miniapp',
    });

    setIsSubmitting(false);

    if (!result.success) {
      setError(result.error || t('genericError'));
      return;
    }

    saveStoredOrder({
      id: `order-${Date.now()}`,
      createdAt: new Date().toISOString(),
      fullName: fullName.trim(),
      phone: `+998${phoneDigits}`,
      items: lines.map(({ item, product }) => ({ title: getLoc(product, 'title'), qty: item.qty })),
    });

    clearCart();
    setIsSuccess(true);
  };

  const inputCls = 'h-12 w-full rounded-2xl border border-white/10 bg-white/[0.06] pl-11 pr-4 text-sm text-white placeholder:text-white/35 focus:border-[#C8F169] focus:outline-none';

  return (
    <div className="px-4 pb-28 pt-6">
      <h1 className="text-[2.6rem] font-normal leading-none tracking-[-0.05em] text-white">{t('cart')}</h1>

      <div className="mt-6 flex flex-col gap-2">
        <AnimatePresence initial={false}>
          {lines.map(({ item, product }) => {
            const price = formatPrice(product.priceUZS, product.priceUSD);
            const title = getLoc(product, 'title');
            return (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -60 }}
                className="flex items-center gap-3 rounded-[22px] bg-[#181B16] p-2"
              >
                <div className="h-[72px] w-[72px] shrink-0 overflow-hidden rounded-[16px] bg-[#F2F3EE]">
                  {product.images?.[0] && <img src={product.images[0]} alt="" className="h-full w-full object-contain p-1.5" decoding="async" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-[13px] font-medium leading-snug text-white">{title}</p>
                  {price && <p className="mt-1 text-xs font-semibold text-[#C8F169]">{price}</p>}
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2 pr-1">
                  <button onClick={() => removeFromCart(product.id)} className="text-white/35" aria-label="Remove">
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <div className="flex items-center gap-1 rounded-full bg-white/[0.06] p-0.5">
                    <button onClick={() => updateQty(product.id, item.qty - 1)} className="grid h-7 w-7 place-items-center rounded-full bg-white/10 text-white">
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-5 text-center text-xs font-semibold text-white">{item.qty}</span>
                    <button onClick={() => updateQty(product.id, item.qty + 1)} className="grid h-7 w-7 place-items-center rounded-full bg-[#C8F169] text-[#0E100D]">
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {totalUZS > 0 && (
        <div className="mt-4 flex items-end justify-between rounded-[22px] border border-white/10 px-4 py-4">
          <span className="text-xs text-white/50">{t('estimatedTotal')}</span>
          <span className="text-[1.4rem] font-medium leading-none tracking-[-0.03em] text-[#C8F169]">{totalUZS.toLocaleString('ru-RU')} so'm</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2.5 rounded-[26px] bg-[#181B16] p-4">
        <p className="mb-1 text-[15px] font-medium text-white">{t('orderFormTitle')}</p>

        <div className="relative">
          <User className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
          <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder={t('fullNamePlaceholder')} className={inputCls} />
        </div>

        <div className="relative">
          <PhoneIcon className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
          <span className="pointer-events-none absolute left-10 top-1/2 -translate-y-1/2 select-none text-sm text-white/50">+998</span>
          <input
            type="tel"
            inputMode="numeric"
            value={phoneDigits}
            onChange={(e) => setPhoneDigits(e.target.value.replace(/\D/g, '').slice(0, 9))}
            placeholder="90 123 45 67"
            maxLength={9}
            className={`${inputCls} !pl-[5.2rem]`}
          />
        </div>

        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={t('commentPlaceholder')}
          rows={2}
          className="w-full resize-none rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#C8F169] focus:outline-none"
        />

        {error && <p className="text-xs font-semibold text-[#F3917B]">{error}</p>}

        <motion.button
          whileTap={{ scale: .97 }}
          type="submit"
          disabled={isSubmitting}
          className="mt-1 flex h-14 items-center justify-center gap-2 rounded-full bg-[#C8F169] text-[15px] font-semibold text-[#0E100D] disabled:opacity-60"
        >
          {isSubmitting ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#0E100D]/30 border-t-[#0E100D]" /> : t('placeOrder')}
        </motion.button>
      </form>
    </div>
  );
};
