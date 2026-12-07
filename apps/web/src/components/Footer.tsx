import React from 'react';
import { motion } from 'motion/react';
import { Phone, Send, MapPin, Clock, Instagram, Facebook, Youtube, Mail, ArrowUp } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';
import { SansoLogo } from './SansoLogo';
import { telHref, yandexMapsUrl } from '@sanso/shared/utils/links';

interface FooterProps {
  onNavigate: (path: string) => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { language, setLanguage, t, getLoc } = useLanguage();
  const { settings, categories } = useData();

  const socials = [
    { href: settings.telegram, icon: Send, label: 'Telegram' },
    { href: settings.instagram, icon: Instagram, label: 'Instagram' },
    { href: settings.facebook, icon: Facebook, label: 'Facebook' },
    { href: settings.youtube, icon: Youtube, label: 'YouTube' },
  ].filter((s) => s.href);

  const nav = [
    { label: t('home'), path: '/' },
    { label: t('catalog'), path: '/catalog' },
    { label: t('about'), path: '/about' },
    { label: t('services'), path: '/services' },
    { label: t('projects'), path: '/projects' },
    { label: t('contact'), path: '/contact' },
  ];

  const address = getLoc(settings, 'address');
  const hours = getLoc(settings, 'workingHours');

  return (
    <footer className="bg-[var(--paper)] px-2 pb-2 pt-2 sm:px-3 sm:pb-3">
      <div className="relative overflow-hidden rounded-[36px] bg-[var(--ink)] text-white/60">
        <div className="sanso-container relative pt-16 sm:pt-20">
          <div className="grid gap-12 border-b border-white/10 pb-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
            <div className="space-y-6">
              <button onClick={() => onNavigate('/')} aria-label="SunSuv"><SansoLogo /></button>
              <p className="max-w-xs text-sm leading-relaxed">
                {language === 'ru'
                  ? 'Солнечные водонагреватели для дома и бизнеса: подбор, монтаж и сервис.'
                  : 'Uy va biznes uchun quyosh suv isitgichlari: tanlash, montaj va servis.'}
              </p>
              {socials.length > 0 && (
                <div className="flex gap-2">
                  {socials.map(({ href, icon: Icon, label }) => (
                    <a key={label} href={href} target="_blank" rel="noopener noreferrer" title={label}
                      className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white transition-all duration-300 hover:-translate-y-1 hover:border-[var(--lime)] hover:bg-[var(--lime)] hover:text-[var(--ink)]">
                      <Icon className="h-4 w-4" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h4 className="mb-5 text-sm font-medium text-white">{language === 'ru' ? 'Навигация' : 'Navigatsiya'}</h4>
              <ul className="space-y-3 text-sm">
                {nav.map((n) => (
                  <li key={n.path}>
                    <button onClick={() => onNavigate(n.path)} className="group inline-flex items-center gap-2 transition-colors hover:text-white">
                      <span className="h-px w-0 bg-[var(--lime)] transition-all duration-300 group-hover:w-4" />
                      {n.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {categories.length > 0 && (
              <div>
                <h4 className="mb-5 text-sm font-medium text-white">{t('categories')}</h4>
                <ul className="space-y-3 text-sm">
                  {categories.filter((c) => c.active).map((cat) => (
                    <li key={cat.id}>
                      <button onClick={() => onNavigate(`/catalog/${cat.slug}`)} className="group inline-flex max-w-[220px] items-center gap-2 text-left transition-colors hover:text-white">
                        <span className="h-px w-0 shrink-0 bg-[var(--lime)] transition-all duration-300 group-hover:w-4" />
                        <span className="truncate">{getLoc(cat, 'name')}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h4 className="mb-5 text-sm font-medium text-white">{t('contact')}</h4>
              <div className="space-y-4 text-sm">
                {(settings.phone1 || settings.phone2) && (
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--lime)]" />
                    <span className="flex flex-col">
                      {settings.phone1 && (
                        <a href={telHref(settings.phone1)} className="font-mono-num text-white transition-colors hover:text-[var(--lime)]">{settings.phone1}</a>
                      )}
                      {settings.phone2 && (
                        <a href={telHref(settings.phone2)} className="font-mono-num text-xs transition-colors hover:text-white">{settings.phone2}</a>
                      )}
                    </span>
                  </div>
                )}
                {settings.email && (
                  <a href={`mailto:${settings.email}`} className="flex items-start gap-3 transition-colors hover:text-white">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[var(--lime)]" />
                    <span>{settings.email}</span>
                  </a>
                )}
                {address && (
                  <a href={yandexMapsUrl(settings.addressRu || address, settings.mapIframeUrl)} target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 transition-colors hover:text-white">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--lime)]" />
                    <span>{address}</span>
                  </a>
                )}
                {hours && (
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--lime)]" />
                    <span>{hours}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-4 py-6 text-xs md:flex-row">
            <p>© {new Date().getFullYear()} {settings.companyName || 'SunSuv'}. {t('copyright')}</p>
            <div className="flex items-center gap-3">
              <div className="flex rounded-full border border-white/15 p-1">
                {(['uz', 'ru'] as const).map((l) => (
                  <button key={l} onClick={() => setLanguage(l)}
                    className={`rounded-full px-3 py-1 uppercase transition-colors ${language === l ? 'bg-white text-[var(--ink)]' : 'hover:text-white'}`}>
                    {l === 'uz' ? 'O‘zbekcha' : 'Русский'}
                  </button>
                ))}
              </div>
              <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="grid h-9 w-9 place-items-center rounded-full bg-[var(--lime)] text-[var(--ink)] transition-transform hover:-translate-y-1" aria-label="Yuqoriga">
                <ArrowUp className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Giant wordmark */}
        <div className="pointer-events-none relative -mb-[0.2em] overflow-hidden px-4 select-none" aria-hidden>
          <motion.div
            initial={{ y: '60%', opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, amount: .3 }}
            transition={{ duration: 1.2, ease: EASE }}
            className="display-xl text-center text-[clamp(5rem,26vw,26rem)] leading-[.8] text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,.18)]"
          >
            SunSuv
          </motion.div>
        </div>
      </div>
    </footer>
  );
};
