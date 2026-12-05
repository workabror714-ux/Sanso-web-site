import React from 'react';
import { motion } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';
import { ArrowButton, SunMark } from '../components/ui';
import { useSeo } from '../hooks/useSeo';

interface NotFoundPageProps {
  onNavigate: (path: string) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onNavigate }) => {
  const { language, t } = useLanguage();

  useSeo({
    title: language === 'ru' ? 'Страница не найдена | SANSO Solar' : 'Sahifa topilmadi | SANSO Solar',
    description: language === 'ru' ? 'Запрошенная страница не существует.' : "So'ralgan sahifa mavjud emas.",
  });

  return (
    <section className="p-2 sm:p-3">
      <div className="relative flex min-h-[calc(100svh-24px)] flex-col items-center justify-center overflow-hidden rounded-[36px] bg-[var(--ink)] px-6 text-center text-white">
        <SunMark className="pointer-events-none absolute h-[70vmin] w-[70vmin] text-white/[0.04] animate-spin-slow" />
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="display-xl relative text-[clamp(7rem,28vw,20rem)]"
        >
          4<span className="text-[var(--lime)]">0</span>4
        </motion.div>
        <h1 className="relative mt-4 text-2xl font-medium">{language === 'ru' ? 'Страница не найдена' : 'Sahifa topilmadi'}</h1>
        <p className="relative mt-2 max-w-sm text-sm text-white/55">
          {language === 'ru'
            ? 'Возможно, страница была удалена или адрес введён неверно.'
            : "Sahifa o'chirilgan yoki manzil noto'g'ri kiritilgan bo'lishi mumkin."}
        </p>
        <div className="relative mt-8 flex flex-wrap justify-center gap-3">
          <ArrowButton onClick={() => onNavigate('/')}>{t('home')}</ArrowButton>
          <button onClick={() => onNavigate('/catalog')} className="btn-secondary-dark">{t('catalog')}</button>
        </div>
      </div>
    </section>
  );
};
