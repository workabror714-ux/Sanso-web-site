import React from 'react';
import { motion } from 'motion/react';
import { Phone, MapPin, Clock, Send, Instagram, Youtube, Facebook, Mail, ArrowUpRight, Globe } from 'lucide-react';
import { useMiniData } from '../context/MiniDataContext';
import { useLanguage } from '../context/LanguageContext';
import { useTelegram } from '../context/TelegramContext';
import { telHref, yandexMapsUrl } from '@sanso/shared/utils/links';

const EASE = [0.22, 1, 0.36, 1] as const;

export const ContactPage: React.FC = () => {
  const { settings } = useMiniData();
  const { t, getLoc } = useLanguage();
  const { webApp, haptic } = useTelegram();

  const address = getLoc(settings, 'address');
  const hours = getLoc(settings, 'workingHours');

  const items = [
    settings.phone1 && { icon: Phone, label: t('phone'), value: settings.phone1, href: telHref(settings.phone1), lime: true },
    settings.phone2 && { icon: Phone, label: t('phone'), value: settings.phone2, href: telHref(settings.phone2) },
    settings.email && { icon: Mail, label: 'E-mail', value: settings.email, href: `mailto:${settings.email}` },
    address && { icon: MapPin, label: t('address'), value: address, href: yandexMapsUrl(settings.addressRu || address, settings.mapIframeUrl) },
    hours && { icon: Clock, label: t('workingHours'), value: hours },
    settings.telegram && { icon: Send, label: t('telegramChannel'), value: t('subscribeNews'), href: settings.telegram },
    settings.instagram && { icon: Instagram, label: 'Instagram', value: t('officialPage'), href: settings.instagram },
    settings.facebook && { icon: Facebook, label: 'Facebook', value: t('officialPage'), href: settings.facebook },
    settings.youtube && { icon: Youtube, label: 'YouTube', value: t('ourVideos'), href: settings.youtube },
  ].filter(Boolean) as { icon: any; label: string; value: string; href?: string; lime?: boolean }[];

  // Inside Telegram, links must go through the WebApp SDK: plain target=_blank
  // links can be swallowed, and the iOS client ignores tel: links entirely,
  // so calls there go through /call.html, which opens the phone dialer.
  const handleLinkClick = (e: React.MouseEvent, href?: string) => {
    if (!href) return;
    haptic('light');
    if (!webApp?.openLink) return; // normal browser: let the <a> work
    if (href.startsWith('http')) {
      e.preventDefault();
      webApp.openLink(href);
    } else if (href.startsWith('tel:') && webApp.platform === 'ios') {
      e.preventDefault();
      webApp.openLink(`${window.location.origin}/call.html?n=${encodeURIComponent(href.slice(4))}`);
    }
  };

  return (
    <div className="px-4 pb-28 pt-6">
      <h1 className="text-[2.6rem] font-normal leading-none tracking-[-0.05em] text-white">{t('contact')}</h1>

      {items.length === 0 ? (
        <p className="mt-10 text-center text-sm text-white/45">—</p>
      ) : (
        <div className="mt-6 flex flex-col gap-2">
          {items.map((it, i) => {
            const Icon = it.icon;
            const Tag: any = it.href ? 'a' : 'div';
            return (
              <motion.div
                key={`${it.label}-${i}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: .45, delay: i * .05, ease: EASE }}
              >
                <Tag
                  href={it.href}
                  onClick={(e: React.MouseEvent) => handleLinkClick(e, it.href)}
                  target={it.href?.startsWith('http') ? '_blank' : undefined}
                  rel={it.href?.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className={`flex items-center gap-3 rounded-[22px] p-3 active:scale-[.98] transition-transform ${it.lime ? 'bg-[#C8F169] text-[#0E100D]' : 'bg-[#181B16] text-white'}`}
                >
                  <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${it.lime ? 'bg-[#0E100D] text-[#C8F169]' : 'bg-white/[0.06] text-[#C8F169]'}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-[11px] ${it.lime ? 'text-[#0E100D]/60' : 'text-white/45'}`}>{it.label}</span>
                    <span className={`block break-words font-medium ${it.lime ? 'text-[1.15rem] tracking-[-0.02em]' : 'text-sm'}`}>{it.value}</span>
                  </span>
                  {it.href && <ArrowUpRight className={`h-4 w-4 shrink-0 ${it.lime ? '' : 'text-white/35'}`} />}
                </Tag>
              </motion.div>
            );
          })}
        </div>
      )}

      <a
        href={window.location.origin}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full border border-white/15 text-sm font-semibold text-white"
      >
        <Globe className="h-4 w-4" />
        {t('goToWebsite')}
      </a>
    </div>
  );
};
