import React from 'react';
import { Phone, MapPin, Clock, Mail, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';
import { ContactSection } from '../components/ContactSection';
import { PageHero } from '../components/PageHero';
import { FadeUp } from '../components/ui';
import { useSeo } from '../hooks/useSeo';
import { telHref, yandexMapsUrl } from '@sanso/shared/utils/links';

export const ContactPage: React.FC<{ onNavigate?: (path: string) => void }> = ({ onNavigate }) => {
  const { language, t, getLoc } = useLanguage();
  const { settings } = useData();

  useSeo({
    title: 'Aloqa — SunSuv солнечный водонагреватель',
    description:
      'SunSuv ofisi va markaziy ombori bilan boglanish. Контакты центрального офиса и склада солнечных водонагревателей SunSuv в Ташкенте.',
    path: '/contact',
  });

  const address = getLoc(settings, 'address');
  const hours = getLoc(settings, 'workingHours');

  const cards = [
    settings.phone1 && {
      icon: Phone, label: language === 'ru' ? 'Телефон' : 'Telefon',
      value: settings.phone1, href: telHref(settings.phone1),
      extra: settings.phone2, extraHref: settings.phone2 ? telHref(settings.phone2) : undefined,
    },
    settings.email && { icon: Mail, label: 'E-mail', value: settings.email, href: `mailto:${settings.email}` },
    address && { icon: MapPin, label: t('address'), value: address, href: yandexMapsUrl(settings.addressRu || address, settings.mapIframeUrl) },
    hours && { icon: Clock, label: t('workingHours'), value: hours },
  ].filter(Boolean) as { icon: any; label: string; value: string; extra?: string; extraHref?: string; href?: string }[];

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <PageHero
        kicker={t('contactKicker')}
        title={t('contact')}
        crumbs={onNavigate ? [{ label: t('home'), onClick: () => onNavigate('/') }, { label: t('contact') }] : undefined}
        subtitle={language === 'ru'
          ? 'Свяжитесь с нами для консультации и заказа оборудования.'
          : 'Konsultatsiya va buyurtma uchun biz bilan bog‘laning.'}
      />

      {cards.length > 0 && (
        <div className="sanso-container py-16 sm:py-24">
          <div className={`grid gap-3 sm:grid-cols-2 ${cards.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
            {cards.map((c, i) => {
              const Icon = c.icon;
              const external = c.href?.startsWith('http');
              return (
                <FadeUp key={c.label} i={i}>
                  <div
                    className="group relative flex h-full min-h-[220px] flex-col rounded-[28px] bg-white p-6 transition-all duration-500 hover:-translate-y-1 hover:bg-[var(--ink)] sm:p-7"
                  >
                    {c.href && (
                      <a
                        href={c.href}
                        target={external ? '_blank' : undefined}
                        rel={external ? 'noopener noreferrer' : undefined}
                        aria-label={`${c.label}: ${c.value}`}
                        className="absolute inset-0 z-[1] rounded-[28px]"
                      />
                    )}
                    <div className="flex items-center justify-between">
                      <span className="grid h-12 w-12 place-items-center rounded-full bg-[var(--paper)] transition-colors duration-500 group-hover:bg-[var(--lime)]">
                        <Icon className="h-5 w-5" />
                      </span>
                      {c.href && <ArrowUpRight className="h-5 w-5 text-[var(--muted)] transition-all duration-500 group-hover:rotate-45 group-hover:text-[var(--lime)]" />}
                    </div>
                    <p className="mt-auto pt-8 text-xs text-[var(--muted)] transition-colors group-hover:text-white/50">{c.label}</p>
                    <p className="mt-1 break-words text-[1.25rem] font-medium leading-snug tracking-[-0.02em] transition-colors group-hover:text-white">{c.value}</p>
                    {c.extra && (c.extraHref ? (
                      <a href={c.extraHref} className="relative z-[2] mt-1 self-start text-sm text-[var(--muted)] underline-offset-4 transition-colors hover:underline group-hover:text-white/60">{c.extra}</a>
                    ) : (
                      <p className="mt-1 text-sm text-[var(--muted)] transition-colors group-hover:text-white/60">{c.extra}</p>
                    ))}
                  </div>
                </FadeUp>
              );
            })}
          </div>
        </div>
      )}

      <ContactSection />
    </div>
  );
};
