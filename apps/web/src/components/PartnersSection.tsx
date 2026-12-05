import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';
import { Marquee } from './ui';

export const PartnersSection: React.FC = () => {
  const { t } = useLanguage();
  const { partners } = useData();
  const activePartners = partners.filter((p) => p.active).sort((a, b) => a.sortOrder - b.sortOrder);

  if (activePartners.length === 0) return null;

  // Repeat so the marquee track is always wider than the viewport.
  const loop = Array.from({ length: Math.max(1, Math.ceil(8 / activePartners.length)) }, () => activePartners).flat();

  return (
    <section className="bg-[var(--paper)] pb-24 sm:pb-32">
      <div className="sanso-container mb-8 flex items-center gap-4">
        <span className="text-sm text-[var(--muted)]">{t('partners')}</span>
        <span className="h-px flex-1 bg-[var(--border)]" />
      </div>
      <Marquee duration={40}>
        {loop.map((partner, i) => (
          <a
            key={`${partner.id}-${i}`}
            href={partner.websiteUrl || undefined}
            target={partner.websiteUrl ? '_blank' : undefined}
            rel={partner.websiteUrl ? 'noopener noreferrer' : undefined}
            className="mx-2 flex h-24 min-w-[220px] items-center justify-center rounded-full border border-[var(--border)] bg-white px-10 grayscale transition-all duration-500 hover:border-[var(--ink)] hover:grayscale-0"
          >
            {partner.logoUrl
              ? <img src={partner.logoUrl} alt={partner.name} className="max-h-10 max-w-[150px] object-contain" />
              : <span className="text-lg font-medium tracking-[-0.02em] text-[var(--ink)]">{partner.name}</span>}
          </a>
        ))}
      </Marquee>
    </section>
  );
};
