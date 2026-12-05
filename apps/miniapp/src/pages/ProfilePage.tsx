import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Globe, ClipboardList, CheckCircle2, Phone, ArrowUpRight } from 'lucide-react';
import { useTelegram } from '../context/TelegramContext';
import { useLanguage } from '../context/LanguageContext';
import { getStoredOrders, StoredOrder } from '../utils/orders';

export const ProfilePage: React.FC = () => {
  const { user } = useTelegram();
  const { language, setLanguage, t } = useLanguage();
  const [orders, setOrders] = useState<StoredOrder[]>([]);

  useEffect(() => {
    setOrders(getStoredOrders());
  }, []);

  const displayName = user ? `${user.first_name || ''} ${user.last_name || ''}`.trim() : t('profileGuestName');
  const initial = (user?.first_name || t('profileGuestName')).charAt(0).toUpperCase();

  return (
    <div className="px-4 pb-28 pt-6">
      <h1 className="text-[2.6rem] font-normal leading-none tracking-[-0.05em] text-white">{t('profile')}</h1>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative mt-6 overflow-hidden rounded-[26px] bg-[#C8F169] p-5 text-[#0E100D]"
      >
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/30 blur-2xl" />
        <div className="relative flex items-center gap-3">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[#0E100D] text-xl font-medium text-[#C8F169]">{initial}</div>
          <div className="min-w-0">
            <p className="truncate text-[1.2rem] font-medium tracking-[-0.02em]">{displayName || t('profileGuestName')}</p>
            {user?.username && <p className="truncate text-xs text-[#0E100D]/60">@{user.username}</p>}
          </div>
        </div>
        <div className="relative mt-5 flex items-end justify-between">
          <span className="text-xs text-[#0E100D]/60">{t('myOrders')}</span>
          <span className="text-[2rem] font-medium leading-none tracking-[-0.05em]">{orders.length}</span>
        </div>
      </motion.div>

      <p className="mb-2 mt-6 flex items-center gap-1.5 text-xs text-white/45">
        <Globe className="h-3.5 w-3.5" />
        {t('language')}
      </p>
      <div className="flex rounded-full bg-[#181B16] p-1">
        {([['uz', "O'zbekcha"], ['ru', 'Русский']] as const).map(([code, label]) => (
          <button key={code} onClick={() => setLanguage(code)} className={`relative h-11 flex-1 rounded-full text-sm font-medium ${language === code ? 'text-[#0E100D]' : 'text-white/60'}`}>
            {language === code && <motion.span layoutId="bot-profile-lang" className="absolute inset-0 rounded-full bg-white" />}
            <span className="relative">{label}</span>
          </button>
        ))}
      </div>

      <a href={window.location.origin} target="_blank" rel="noopener noreferrer" className="mt-3 flex items-center justify-between rounded-[22px] bg-[#181B16] p-4 text-sm font-medium text-white">
        {t('goToWebsite')}
        <ArrowUpRight className="h-4 w-4 text-[#C8F169]" />
      </a>

      <p className="mb-2 mt-6 flex items-center gap-1.5 text-xs text-white/45">
        <ClipboardList className="h-3.5 w-3.5" />
        {t('myOrders')}
      </p>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center rounded-[22px] border border-dashed border-white/10 p-6 text-center">
          <ClipboardList className="h-7 w-7 text-white/25" />
          <p className="mt-3 text-sm font-medium text-white">{t('noOrdersTitle')}</p>
          <p className="mt-1 text-xs text-white/45">{t('noOrdersMsg')}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {orders.map((order, i) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * .05 }}
              className="rounded-[22px] bg-[#181B16] p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#C8F169] px-2.5 py-1 text-[11px] font-semibold text-[#0E100D]">
                  <CheckCircle2 className="h-3 w-3" />
                  {t('sent')}
                </span>
                <span className="text-[11px] text-white/40">
                  {new Date(order.createdAt).toLocaleDateString(language === 'ru' ? 'ru-RU' : 'uz-UZ', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                {order.items.map((it, j) => (
                  <div key={j} className="flex items-center justify-between gap-3 text-[13px]">
                    <span className="text-white/85">{it.title}</span>
                    <span className="shrink-0 text-white/45">×{it.qty}</span>
                  </div>
                ))}
              </div>
              <p className="mt-3 flex items-center gap-1.5 border-t border-white/5 pt-3 text-xs text-white/45">
                <Phone className="h-3 w-3 shrink-0" />
                {t('managerWillCall', { phone: order.phone })}
              </p>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};
