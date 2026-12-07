import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';
import { PageHero } from '../components/PageHero';
import { ProjectCard } from '../components/ProjectsSection';
import { ContactSection } from '../components/ContactSection';
import { ArrowButton, FadeUp } from '../components/ui';
import { useSeo } from '../hooks/useSeo';

interface ProjectsPageProps {
  onNavigate: (path: string) => void;
  onOpenConsultation: () => void;
}

export const ProjectsPage: React.FC<ProjectsPageProps> = ({ onNavigate, onOpenConsultation }) => {
  const { language, t } = useLanguage();
  const { projects, isLoading } = useData();

  useSeo({
    title: 'Loyihalar — SunSuv солнечный водонагреватель portfoliosi',
    description:
      'SunSuv quyosh suv isitgichlari bilan amalga oshirilgan loyihalar. Реализованные проекты солнечных водонагревателей SunSuv в Узбекистане.',
    path: '/projects',
  });

  const activeProjects = projects.filter((p) => p.active);

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <PageHero
        kicker={t('portfolioKicker')}
        title={t('projects')}
        image={activeProjects[0]?.imageUrl}
        crumbs={[{ label: t('home'), onClick: () => onNavigate('/') }, { label: t('projects') }]}
        subtitle={language === 'ru'
          ? 'Объекты, оснащённые солнечными водонагревателями SunSuv.'
          : 'SunSuv quyosh suv isitgichlari o‘rnatilgan obyektlar.'}
      >
        <ArrowButton onClick={onOpenConsultation}>{language === 'ru' ? 'Хочу такой же' : 'Menga ham shunday'}</ArrowButton>
      </PageHero>

      <div className="sanso-container py-16 sm:py-24">
        {activeProjects.length === 0 ? (
          isLoading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => <div key={i} className="h-[460px] animate-pulse rounded-[28px] bg-white" />)}
            </div>
          ) : (
            <div className="rounded-[28px] bg-white px-6 py-20 text-center text-[var(--muted)]">
              {language === 'ru' ? 'Проекты скоро появятся.' : 'Loyihalar tez orada qo‘shiladi.'}
            </div>
          )
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {activeProjects.map((project, i) => (
              <FadeUp key={project.id} i={i} className={i % 3 === 1 ? 'lg:mt-14' : ''}>
                <ProjectCard project={project} onClick={onOpenConsultation} />
              </FadeUp>
            ))}
          </div>
        )}
      </div>
      <ContactSection />
    </div>
  );
};
