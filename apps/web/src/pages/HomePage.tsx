import React from 'react';
import { Hero } from '../components/Hero';
import { CategorySection } from '../components/CategorySection';
import { FeaturedProducts } from '../components/FeaturedProducts';
import { AboutSection } from '../components/AboutSection';
import { ServicesSection } from '../components/ServicesSection';
import { ProjectsSection } from '../components/ProjectsSection';
import { WhySanso } from '../components/WhySanso';
import { PartnersSection } from '../components/PartnersSection';
import { ContactSection } from '../components/ContactSection';
import { Product } from '../types';
import { useSeo } from '../hooks/useSeo';

interface HomePageProps {
  onNavigate: (path: string) => void;
  onOpenConsultation: (product?: Product | null) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onOpenConsultation }) => {
  useSeo({
    title: 'Солнечный водонагреватель SunSuv — quyosh suv isitgichlari Узбекистан',
    description:
      'SunSuv — Ўзбекистондаги расмий солнечный водонагреватель провайдери. Bosimli, bosimsiz va SPLIT tizimlar. Напорные, безнапорные и SPLIT солнечные водонагреватели для дома и бизнеса в Узбекистане.',
    path: '/',
  });

  return (
    <div className="bg-[var(--paper)] text-[var(--ink)] overflow-x-clip">
      <Hero onNavigate={onNavigate} onOpenConsultation={() => onOpenConsultation(null)} />
      <AboutSection onNavigate={onNavigate} />
      <CategorySection onNavigate={onNavigate} />
      <FeaturedProducts onNavigate={onNavigate} onOpenLead={(prod) => onOpenConsultation(prod)} />
      <ServicesSection onNavigate={onNavigate} onOpenConsultation={() => onOpenConsultation(null)} />
      <ProjectsSection onNavigate={onNavigate} />
      <WhySanso />
      <PartnersSection />
      <ContactSection />
    </div>
  );
};
