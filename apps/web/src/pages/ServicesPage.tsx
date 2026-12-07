import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { ServicesSection } from '../components/ServicesSection';
import { ProcessSection } from '../components/ProcessSection';
import { ContactSection } from '../components/ContactSection';
import { PageHero } from '../components/PageHero';
import { ArrowButton } from '../components/ui';
import { useSeo } from '../hooks/useSeo';

interface ServicesPageProps {
  onNavigate: (path: string) => void;
  onOpenConsultation: () => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({ onNavigate, onOpenConsultation }) => {
  const { language, t } = useLanguage();

  useSeo({
    title: 'Xizmatlar — montaj va servis | Солнечный водонагреватель SunSuv',
    description:
      'Солнечный водонагреватель SunSuv монтажи, кафолат ва техник хизмат курсатиш. Профессиональная установка и обслуживание солнечных водонагревателей.',
    path: '/services',
  });

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <PageHero
        kicker={t('servicesKicker')}
        title={t('services')}
        crumbs={[{ label: t('home'), onClick: () => onNavigate('/') }, { label: t('services') }]}
        subtitle={language === 'ru'
          ? 'Подбор, доставка, монтаж и сервисное обслуживание солнечных водонагревателей.'
          : 'Quyosh suv isitgichlarini tanlash, yetkazish, montaj va servis xizmati.'}
      >
        <ArrowButton onClick={onOpenConsultation}>{t('consultation')}</ArrowButton>
      </PageHero>
      <div className="pt-3 sm:pt-4" />
      <ServicesSection onNavigate={onNavigate} onOpenConsultation={onOpenConsultation} asPageTitle={false} />
      <ProcessSection />
      <ContactSection />
    </div>
  );
};
