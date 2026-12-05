import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { MessageSquareText, ClipboardList, PackageCheck, Truck, Wrench, Headphones } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { FadeUp, SectionHeading } from './ui';

export const ProcessSection: React.FC = () => {
  const { language, t } = useLanguage();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] });
  const lineH = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  const steps = [
    { uz: 'So‘rov qoldiring', ru: 'Оставьте заявку', duz: 'Ism va telefon raqamingizni qoldiring yoki qo‘ng‘iroq qiling.', dru: 'Оставьте имя и телефон или позвоните нам.', icon: MessageSquareText },
    { uz: 'Ehtiyojni aniqlaymiz', ru: 'Уточняем задачу', duz: 'Hajm, suv tizimi va sharoitlarga aniqlik kiritamiz.', dru: 'Уточняем объем, водоснабжение и условия.', icon: ClipboardList },
    { uz: 'Modelni tanlaymiz', ru: 'Подбираем модель', duz: 'Bosimli, bosimsiz yoki SPLIT — mos variantni tavsiya qilamiz.', dru: 'Напорная, безнапорная или SPLIT — подберём вариант.', icon: PackageCheck },
    { uz: 'Yetkazib berish', ru: 'Доставка', duz: 'Buyurtma kelishilgach, yetkazib berishni muvofiqlashtiramiz.', dru: 'После согласования координируем доставку.', icon: Truck },
    { uz: 'Montaj', ru: 'Монтаж', duz: 'Tizimni o‘rnatish va ishga tushirishda yordam beramiz.', dru: 'Помогаем с установкой и запуском системы.', icon: Wrench },
    { uz: 'Servis', ru: 'Сервис', duz: 'Foydalanish va texnik xizmat bo‘yicha doim aloqadamiz.', dru: 'Всегда на связи по эксплуатации и сервису.', icon: Headphones },
  ];

  return (
    <section className="bg-[var(--paper)] py-24 sm:py-32">
      <div className="sanso-container grid gap-12 lg:grid-cols-[.9fr_1.1fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHeading
            kicker={t('processKicker')}
            title={t('process')}
            subtitle={language === 'ru' ? 'От первой заявки до установки и сервиса.' : 'Birinchi so‘rovdan montaj va servisgacha.'}
          />
        </div>

        <div ref={ref} className="relative pl-10 sm:pl-14">
          <div className="absolute bottom-0 left-[19px] top-0 w-px bg-[var(--border-strong)] sm:left-[23px]" />
          <motion.div style={{ height: lineH }} className="absolute left-[19px] top-0 w-px bg-[var(--ink)] sm:left-[23px]" />
          <div className="space-y-4">
            {steps.map((s, i) => {
              const Icon = s.icon;
              return (
                <FadeUp key={s.uz} i={i}>
                  <div className="group relative rounded-[24px] bg-white p-6 transition-all duration-500 hover:bg-[var(--ink)] sm:p-7">
                    <span className="absolute -left-10 top-7 grid h-10 w-10 place-items-center rounded-full border border-[var(--border-strong)] bg-[var(--paper)] font-mono-num text-xs transition-colors duration-500 group-hover:border-[var(--lime)] group-hover:bg-[var(--lime)] sm:-left-14 sm:h-12 sm:w-12">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div className="flex items-start gap-4">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--paper)] transition-colors duration-500 group-hover:bg-white/10 group-hover:text-[var(--lime)]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="text-[1.15rem] font-medium tracking-[-0.02em] transition-colors duration-500 group-hover:text-white">{language === 'ru' ? s.ru : s.uz}</h3>
                        <p className="mt-1 text-[13px] leading-relaxed text-[var(--muted)] transition-colors duration-500 group-hover:text-white/60">{language === 'ru' ? s.dru : s.duz}</p>
                      </div>
                    </div>
                  </div>
                </FadeUp>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
