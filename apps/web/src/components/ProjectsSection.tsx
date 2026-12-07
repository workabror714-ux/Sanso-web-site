import React from 'react';
import { MapPin } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';
import { Project } from '../types';
import { ArrowButton, ArrowCircle, FadeUp, SectionHeading } from './ui';

interface ProjectsSectionProps {
  onNavigate: (path: string) => void;
}

export const ProjectCard: React.FC<{ project: Project; onClick?: () => void; tall?: boolean }> = ({ project, onClick, tall }) => {
  const { getLoc } = useLanguage();
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative block w-full overflow-hidden rounded-[28px] bg-[var(--ink)] text-left ${tall ? 'h-[460px] sm:h-[560px]' : 'h-[460px]'}`}
    >
      {project.imageUrl && (
        <img
          src={project.imageUrl}
          alt={getLoc(project, 'title')}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-110"
        />
      )}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.05)_30%,rgba(0,0,0,.82)_100%)]" />
      <div className="absolute left-4 right-4 top-4 flex items-start justify-between gap-3">
        {project.capacity && <span className="kicker-dark font-mono-num">{project.capacity}</span>}
        <ArrowCircle />
      </div>
      <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
        <div className="flex items-center gap-2 text-xs text-white/70">
          <MapPin className="h-3.5 w-3.5 text-[var(--lime)]" />
          <span>{getLoc(project, 'location')}</span>
          {project.year && <><span>·</span><span className="font-mono-num">{project.year}</span></>}
        </div>
        <h3 className="display mt-3 text-[1.6rem] text-white sm:text-[1.9rem] line-clamp-2">{getLoc(project, 'title')}</h3>
        {getLoc(project as any, 'description') && (
          <p className="mt-2 max-h-0 overflow-hidden text-[13px] leading-relaxed text-white/65 opacity-0 transition-all duration-500 group-hover:max-h-24 group-hover:opacity-100 line-clamp-3">
            {getLoc(project as any, 'description')}
          </p>
        )}
      </div>
    </button>
  );
};

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({ onNavigate }) => {
  const { language, t } = useLanguage();
  const { projects } = useData();
  const activeProjects = projects.filter((p) => p.active).slice(0, 3);

  if (activeProjects.length === 0) return null;

  return (
    <section id="projects-home" className="scroll-mt-28 bg-[var(--paper)] pb-24 text-[var(--ink)] sm:pb-32">
      <div className="sanso-container">
        <SectionHeading
          kicker={t('projects')}
          title={language === 'ru' ? 'Реализованные объекты' : 'Amalga oshirilgan loyihalar'}
          subtitle={language === 'ru' ? 'Реальные установки оборудования SunSuv.' : 'SunSuv uskunalari o‘rnatilgan real obyektlar.'}
          action={<ArrowButton variant="dark" onClick={() => onNavigate('/projects')}>{language === 'ru' ? 'Все объекты' : 'Barcha loyihalar'}</ArrowButton>}
        />
        <div className={`mt-12 grid gap-4 sm:mt-16 ${activeProjects.length === 1 ? '' : activeProjects.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'}`}>
          {activeProjects.map((project, i) => (
            <FadeUp key={project.id} i={i} className={activeProjects.length === 3 && i === 1 ? 'lg:mt-14' : ''}>
              <ProjectCard project={project} tall={activeProjects.length < 3} onClick={() => onNavigate('/projects')} />
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
};
