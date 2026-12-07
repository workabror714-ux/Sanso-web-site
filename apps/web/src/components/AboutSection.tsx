import React from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ShieldCheck, Leaf, Wrench, Headphones } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';
import { ArrowButton, FadeUp, Marquee, SunMark } from './ui';

interface AboutSectionProps {
  onNavigate: (path: string) => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;

/** Statement paragraph whose words light up as it scrolls through the viewport. */
const ScrollLitText: React.FC<{ text: string }> = ({ text }) => {
  const ref = React.useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 45%'] });
  const words = text.split(' ');
  return (
    <p ref={ref} className="display text-[1.9rem] leading-[1.12] sm:text-[2.6rem] lg:text-[3.3rem]">
      {words.map((w, i) => {
        const start = i / words.length;
        const end = start + 1 / words.length;
        return <Word key={i} progress={scrollYProgress} range={[start, end]}>{w}</Word>;
      })}
    </p>
  );
};

const Word: React.FC<{ children: string; progress: any; range: [number, number] }> = ({ children, progress, range }) => {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return <motion.span style={{ opacity }} className="inline-block mr-[0.25em]">{children}</motion.span>;
};

export const AboutSection: React.FC<AboutSectionProps> = ({ onNavigate }) => {
  const { language, getLoc } = useLanguage();
  const { projects, categories, products } = useData();

  const statement = language === 'ru'
    ? 'Мы делаем солнечную энергию доступной: горячая вода для дома и бизнеса — бесплатно от солнца, каждый день.'
    : 'Quyosh energiyasini hammabop qilamiz: uy va biznes uchun issiq suv — har kuni, quyoshdan bepul.';

  const features = [
    { icon: ShieldCheck, uz: 'Sertifikatlangan sifat', ru: 'Сертифицированное качество', duz: 'Xalqaro standartlarga mos mahsulotlar.', dru: 'Продукция по международным стандартам.' },
    { icon: Leaf, uz: 'Ekologik toza', ru: 'Экологично', duz: 'Gaz va elektrni tejaydigan yechimlar.', dru: 'Экономия газа и электричества.' },
    { icon: Wrench, uz: 'Montaj', ru: 'Монтаж', duz: 'O‘rnatish va ishga tushirishda yordam.', dru: 'Помощь с установкой и запуском.' },
    { icon: Headphones, uz: 'Servis', ru: 'Сервис', duz: 'Uzoq muddatli texnik qo‘llab-quvvatlash.', dru: 'Долгосрочная техническая поддержка.' },
  ];

  const images = [
    ...projects.filter((p) => p.active && p.imageUrl).map((p) => p.imageUrl),
    ...categories.filter((c) => c.active && c.imageUrl).map((c) => c.imageUrl as string),
    ...products.filter((p) => p.active !== false && p.images?.[0]).map((p) => p.images[0]),
  ].slice(0, 2);

  const activeCategories = categories.filter((c) => c.active);

  return (
    <section id="about-home" className="scroll-mt-28 overflow-hidden bg-[var(--paper)] py-24 text-[var(--ink)] sm:py-32">
      <div className="sanso-container">
        <div className="grid gap-12 lg:grid-cols-[1.35fr_1fr] lg:gap-20">
          <div>
            <FadeUp><div className="kicker">{language === 'ru' ? 'О SunSuv' : 'SunSuv haqida'}</div></FadeUp>
            <div className="mt-8"><ScrollLitText text={statement} /></div>
            <FadeUp i={2} className="mt-10 flex flex-wrap items-center gap-5">
              <ArrowButton variant="lime" onClick={() => onNavigate('/about')}>
                {language === 'ru' ? 'Подробнее' : 'Batafsil'}
              </ArrowButton>
              <div className="flex items-center gap-3 text-sm text-[var(--muted)]">
                <span className="flex -space-x-2">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="grid h-9 w-9 place-items-center rounded-full border-2 border-[var(--paper)] bg-[var(--ink)] text-[var(--lime)]">
                      <SunMark className="h-4 w-4" />
                    </span>
                  ))}
                </span>
                {language === 'ru' ? 'Напорные · Безнапорные · SPLIT' : 'Bosimli · Bosimsiz · SPLIT'}
              </div>
            </FadeUp>
          </div>

          {images.length > 0 && (
            <div className="relative grid grid-cols-2 items-start gap-3 self-end">
              {images.map((src, i) => (
                <motion.div
                  key={src}
                  initial={{ opacity: 0, y: 60, rotate: i ? 3 : -3 }}
                  whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                  viewport={{ once: true, amount: .3 }}
                  transition={{ duration: 1, delay: i * .15, ease: EASE }}
                  className={`overflow-hidden rounded-[24px] bg-white ${i === 1 ? 'mt-12' : ''} ${images.length === 1 ? 'col-span-2' : ''}`}
                >
                  <img src={src} alt="" className="h-[260px] w-full object-cover transition-transform duration-[1.2s] hover:scale-110 sm:h-[340px]" />
                </motion.div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-16 grid grid-cols-2 gap-3 sm:mt-20 lg:grid-cols-4">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <FadeUp key={f.uz} i={i}>
                <div className="group h-full rounded-[22px] border border-[var(--border)] bg-white p-5 transition-all duration-500 hover:-translate-y-1 hover:border-[var(--ink)] hover:bg-[var(--ink)] sm:p-6">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-[var(--paper)] text-[var(--ink)] transition-colors duration-500 group-hover:bg-[var(--lime)]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-6 text-[15px] font-semibold tracking-[-0.01em] transition-colors duration-500 group-hover:text-white">{language === 'ru' ? f.ru : f.uz}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--muted)] transition-colors duration-500 group-hover:text-white/60">{language === 'ru' ? f.dru : f.duz}</p>
                </div>
              </FadeUp>
            );
          })}
        </div>
      </div>

      {activeCategories.length > 0 && (
        <Marquee className="mt-20 sm:mt-24" duration={30}>
          {activeCategories.concat(activeCategories).map((c, i) => (
            <span key={`${c.id}-${i}`} className="flex items-center gap-8 px-4">
              <span className="display whitespace-nowrap text-[3rem] text-[var(--ink)] sm:text-[4.5rem]">{getLoc(c, 'name')}</span>
              <SunMark className="h-10 w-10 text-[var(--lime-strong)] animate-spin-slow" />
            </span>
          ))}
        </Marquee>
      )}
    </section>
  );
};
