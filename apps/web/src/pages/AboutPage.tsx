import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';
import { AboutSection } from '../components/AboutSection';
import { CertificatesSection } from '../components/CertificatesSection';
import { WhySanso } from '../components/WhySanso';
import { ContactSection } from '../components/ContactSection';
import { PageHero } from '../components/PageHero';
import { ArrowButton } from '../components/ui';
import { useSeo } from '../hooks/useSeo';

interface AboutPageProps {
  onNavigate: (path: string) => void;
  onOpenConsultation: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate, onOpenConsultation }) => {
  const { language, t } = useLanguage();
  const { projects, banners } = useData();

  useSeo({
    title: 'SunSuv haqida — Солнечный водонагреватель ishlab chiqaruvchisi',
    description:
      'SunSuv — Ўзбекистондаги расмий солнечный водонагреватель дистрибьютори. Kompaniya tarixi, sertifikatlar va afzalliklar.',
    path: '/about',
  });

  const image = (banners.find((b) => b.active) || banners[0])?.bgImageUrl || projects.find((p) => p.active && p.imageUrl)?.imageUrl;

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <PageHero
        kicker={t('aboutKicker')}
        title={t('about')}
        image={image}
        crumbs={[{ label: t('home'), onClick: () => onNavigate('/') }, { label: t('about') }]}
        subtitle={language === 'ru'
          ? 'SunSuv предлагает солнечные водонагреватели и коллекторные системы для частных и коммерческих объектов.'
          : 'SunSuv xususiy va tijorat obyektlari uchun quyosh suv isitgichlari va kollektor tizimlarini taklif qiladi.'}
      >
        <ArrowButton onClick={onOpenConsultation}>{t('consultation')}</ArrowButton>
      </PageHero>
      <AboutSection onNavigate={onNavigate} />
      <CertificatesSection />
      <WhySanso />
      <ContactSection />
    </div>
  );
};
