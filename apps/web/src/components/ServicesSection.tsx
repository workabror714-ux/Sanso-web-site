import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  MessageSquare, Search, Calculator, Truck, Wrench, ShieldCheck, ArrowUpRight, Plus
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';
import { ArrowButton, SectionHeading } from './ui';

interface ServicesSectionProps {
  onNavigate: (path: string) => void;
  onOpenConsultation: () => void;
  /** Render the heading as the page's <h1> (used on /services). */
  asPageTitle?: boolean;
}

const iconMap: Record<string, any> = { MessageSquare, Search, Calculator, Truck, Wrench, ShieldCheck };
const EASE = [0.22, 1, 0.36, 1] as const;

export const ServicesSection: React.FC<ServicesSectionProps> = ({ onNavigate, onOpenConsultation, asPageTitle = false }) => {
  const { language, t, getLoc } = useLanguage();
  const { services } = useData();
  const activeServices = services.filter((s) => s.active).sort((a, b) => a.sortOrder - b.sortOrder);
  const [open, setOpen] = useState(0);

  if (activeServices.length === 0) return null;

  return (
    <section id="services-home" className="scroll-mt-28 bg-[var(--paper)] px-2 pb-24 sm:px-3 sm:pb-32">
      <div className="relative overflow-hidden rounded-[36px] bg-[var(--ink)] py-20 text-white sm:py-28">
        <div className="bg-line-grid-dark pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_top_right,#000_10%,transparent_65%)]" />
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [.35, .55, .35] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-[var(--lime)]/25 blur-[120px]"
        />

        <div className="sanso-container relative">
          <SectionHeading
            dark
            as={asPageTitle ? 'h1' : 'h2'}
            kicker={t('services')}
            title={language === 'ru' ? 'От консультации до сервиса' : 'Konsultatsiyadan servisgacha'}
            subtitle={language === 'ru'
              ? 'Полный цикл: подбор, доставка, монтаж и обслуживание солнечных систем.'
              : 'To‘liq sikl: tanlash, yetkazish, montaj va quyosh tizimlariga xizmat ko‘rsatish.'}
            action={<ArrowButton onClick={onOpenConsultation}>{t('consultation')}</ArrowButton>}
          />

          <div className="mt-14 divide-y divide-white/10 border-y border-white/10 sm:mt-20">
            {activeServices.map((serv, idx) => {
              const Icon = iconMap[serv.iconName] || Wrench;
              const isOpen = open === idx;
              return (
                <motion.div
                  key={serv.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: .3 }}
                  transition={{ duration: .7, delay: idx * .06, ease: EASE }}
                >
                  <button
                    onClick={() => setOpen(isOpen ? -1 : idx)}
                    onMouseEnter={() => setOpen(idx)}
                    className="group grid w-full grid-cols-[auto_1fr_auto] items-center gap-4 py-6 text-left sm:gap-8 sm:py-8"
                  >
                    <span className="font-mono-num text-sm text-white/40">{String(idx + 1).padStart(2, '0')}</span>
                    <span className={`display text-[1.5rem] transition-colors duration-300 sm:text-[2.4rem] ${isOpen ? 'text-[var(--lime)]' : 'text-white group-hover:text-white/80'}`}>
                      {getLoc(serv, 'title')}
                    </span>
                    <span className={`grid h-12 w-12 place-items-center rounded-full border transition-all duration-500 ${isOpen ? 'rotate-45 border-[var(--lime)] bg-[var(--lime)] text-[var(--ink)]' : 'border-white/20 text-white'}`}>
                      <Plus className="h-5 w-5" />
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: .5, ease: EASE }}
                        className="overflow-hidden"
                      >
                        <div className="grid gap-5 pb-8 sm:grid-cols-[auto_1fr_auto] sm:gap-8 sm:pl-[calc(1.5rem+2rem)]">
                          <span className="glass hidden h-14 w-14 place-items-center rounded-2xl text-[var(--lime)] sm:grid">
                            <Icon className="h-6 w-6" />
                          </span>
                          <p className="max-w-2xl text-[15px] leading-relaxed text-white/65">{getLoc(serv, 'description')}</p>
                          <button onClick={onOpenConsultation} className="inline-flex items-center gap-2 self-start text-sm font-semibold text-[var(--lime)]">
                            {language === 'ru' ? 'Заказать' : 'Buyurtma'}
                            <ArrowUpRight className="h-4 w-4" />
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>

          {!asPageTitle && typeof window !== 'undefined' && window.location.pathname !== '/services' && (
            <div className="mt-10">
              <button onClick={() => onNavigate('/services')} className="btn-ghost-dark">
                {language === 'ru' ? 'Все услуги' : 'Barcha xizmatlar'}
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
