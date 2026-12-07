import React from 'react';
import { motion } from 'motion/react';
import { PackageCheck, Droplets, Wrench, Headphones, Layers3, ClipboardCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';
import { CountUp, FadeUp, SectionHeading, SunMark } from './ui';

export const WhySanso: React.FC = () => {
  const { language, t } = useLanguage();
  const { products, categories, projects } = useData();

  const benefits = [
    { uz: 'Bosimli va bosimsiz', ru: 'Напорные и безнапорные', duz: 'Suv tizimingizga mos konfiguratsiya.', dru: 'Конфигурация под ваш водопровод.', icon: Droplets },
    { uz: 'SPLIT tizimlar', ru: 'SPLIT-системы', duz: 'Alohida kollektorli murakkab obyektlar uchun.', dru: 'Для объектов с раздельным коллектором.', icon: Layers3 },
    { uz: 'To‘g‘ri tanlov', ru: 'Точный подбор', duz: 'Hajm va ehtiyoj bo‘yicha model tanlaymiz.', dru: 'Подбор по объему и потребностям.', icon: ClipboardCheck },
    { uz: 'Montaj va servis', ru: 'Монтаж и сервис', duz: 'O‘rnatish va texnik xizmat.', dru: 'Установка и обслуживание.', icon: Wrench },
    { uz: 'Konsultatsiya', ru: 'Консультация', duz: 'Mutaxassis bilan bepul maslahat.', dru: 'Бесплатная консультация специалиста.', icon: Headphones },
  ];

  const stats = [
    { value: products.filter((p) => p.active !== false).length, uz: 'Model katalogda', ru: 'Моделей в каталоге' },
    { value: categories.filter((c) => c.active).length, uz: 'Kategoriya', ru: 'Категорий' },
    { value: projects.filter((p) => p.active).length, uz: 'Loyiha', ru: 'Проектов' },
  ].filter((s) => s.value > 0);

  return (
    <section className="bg-[var(--paper)] pb-24 text-[var(--ink)] sm:pb-32">
      <div className="sanso-container">
        <SectionHeading
          align="center"
          kicker={t('whySansoKicker')}
          title={language === 'ru' ? 'Почему выбирают SunSuv' : 'Nega aynan SunSuv'}
        />

        <div className="mt-12 grid gap-3 sm:mt-16 md:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
          {/* Lime hero tile */}
          <FadeUp className="md:col-span-2 lg:row-span-2">
            <div className="relative flex h-full min-h-[340px] flex-col overflow-hidden rounded-[28px] bg-[var(--lime)] p-7 sm:p-9">
              <SunMark className="absolute -right-16 -top-16 h-64 w-64 text-[var(--ink)]/[0.07] animate-spin-slow" />
              <span className="grid h-12 w-12 place-items-center rounded-full bg-[var(--ink)] text-[var(--lime)]">
                <PackageCheck className="h-5 w-5" />
              </span>
              <h3 className="display relative mt-auto max-w-md text-[2rem] sm:text-[2.8rem]">
                {language === 'ru' ? 'Горячая вода от солнца — бесплатно' : 'Quyoshdan issiq suv — bepul'}
              </h3>
              {stats.length > 0 && (
                <div className="relative mt-8 flex flex-wrap gap-8 border-t border-[var(--ink)]/15 pt-6">
                  {stats.map((s) => (
                    <div key={s.uz}>
                      <div className="text-[2.6rem] font-medium leading-none tracking-[-0.05em]"><CountUp value={s.value} /></div>
                      <div className="mt-1 text-xs text-[var(--ink)]/60">{language === 'ru' ? s.ru : s.uz}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </FadeUp>

          {benefits.slice(0, 4).map((b, i) => {
            const Icon = b.icon;
            return (
              <FadeUp key={b.uz} i={i + 1}>
                <motion.div whileHover={{ y: -6 }} transition={{ duration: .4 }} className="group flex h-full min-h-[190px] flex-col rounded-[28px] bg-white p-6">
                  <div className="flex items-center justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-[var(--paper)] transition-colors duration-500 group-hover:bg-[var(--ink)] group-hover:text-[var(--lime)]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono-num text-xs text-[var(--muted)]">0{i + 1}</span>
                  </div>
                  <h3 className="mt-auto pt-6 text-[1.1rem] font-medium tracking-[-0.02em]">{language === 'ru' ? b.ru : b.uz}</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[var(--muted)]">{language === 'ru' ? b.dru : b.duz}</p>
                </motion.div>
              </FadeUp>
            );
          })}
        </div>
      </div>
    </section>
  );
};
