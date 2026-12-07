import React from 'react';
import { motion } from 'motion/react';
import { LayoutGrid, ShoppingBag, Phone, User } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { useTelegram } from '../context/TelegramContext';

export type TabKey = 'catalog' | 'cart' | 'contact' | 'profile';

interface BottomNavProps {
  active: TabKey;
  onChange: (tab: TabKey) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ active, onChange }) => {
  const { totalQty } = useCart();
  const { t } = useLanguage();
  const { haptic } = useTelegram();

  const tabs: { key: TabKey; label: string; Icon: any }[] = [
    { key: 'catalog', label: t('catalog'), Icon: LayoutGrid },
    { key: 'cart', label: t('cart'), Icon: ShoppingBag },
    { key: 'contact', label: t('contact'), Icon: Phone },
    { key: 'profile', label: t('profile'), Icon: User },
  ];

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 px-3"
      style={{ paddingBottom: 'calc(10px + env(safe-area-inset-bottom, 0px))' }}
    >
      <div className="mx-auto flex max-w-md items-center gap-1 rounded-full border border-white/10 bg-[#181B16]/85 p-1.5 shadow-[0_20px_40px_-10px_rgba(0,0,0,.6)] backdrop-blur-xl">
        {tabs.map(({ key, label, Icon }) => {
          const isActive = active === key;
          return (
            <button
              key={key}
              onClick={() => { haptic('light'); onChange(key); }}
              aria-label={label}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex h-12 items-center justify-center gap-2 rounded-full transition-[flex] duration-300 ${isActive ? 'flex-[1.8]' : 'flex-1'}`}
            >
              {isActive && (
                <motion.span
                  layoutId="bot-nav"
                  className="absolute inset-0 rounded-full bg-[#C8F169]"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative">
                <Icon className={`h-5 w-5 ${isActive ? 'text-[#0E100D]' : 'text-white/55'}`} />
                {key === 'cart' && totalQty > 0 && (
                  <motion.span
                    key={totalQty}
                    initial={{ scale: .4 }}
                    animate={{ scale: 1 }}
                    className={`absolute -right-2.5 -top-2 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold ${isActive ? 'bg-[#0E100D] text-[#C8F169]' : 'bg-[#C8F169] text-[#0E100D]'}`}
                  >
                    {totalQty}
                  </motion.span>
                )}
              </span>
              {isActive && (
                <motion.span
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="relative text-[12px] font-semibold text-[#0E100D]"
                >
                  {label}
                </motion.span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
