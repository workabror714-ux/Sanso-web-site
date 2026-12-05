import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Phone, Menu, X, ArrowUpRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';
import { SansoLogo } from './SansoLogo';

interface HeaderProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onOpenConsultation: () => void;
}

interface NavItem {
  label: string;
  path: string;
  sectionId: string;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export const Header: React.FC<HeaderProps> = ({ currentPath, onNavigate, onOpenConsultation }) => {
  const { language, setLanguage, t } = useLanguage();
  const { settings } = useData();
  const [isScrolled, setIsScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeHomeSection, setActiveHomeSection] = useState('home');
  const rafRef = useRef<number | null>(null);
  const lastY = useRef(0);

  const navItems: NavItem[] = useMemo(() => [
    { label: t('home'), path: '/', sectionId: 'home' },
    { label: t('catalog'), path: '/catalog', sectionId: 'catalog-home' },
    { label: t('about'), path: '/about', sectionId: 'about-home' },
    { label: t('services'), path: '/services', sectionId: 'services-home' },
    { label: t('projects'), path: '/projects', sectionId: 'projects-home' },
    { label: t('contact'), path: '/contact', sectionId: 'contact-home' },
  ], [language]);

  // Glass bar after a little scroll; hide on fast downward scroll, show on upward.
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 24);
      setHidden(y > 400 && y > lastY.current + 4 && !mobileMenuOpen);
      if (y < lastY.current - 4 || y < 400) setHidden(false);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [mobileMenuOpen]);

  useEffect(() => { setMobileMenuOpen(false); }, [currentPath]);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (currentPath !== '/') return;

    const updateActiveSection = () => {
      if (rafRef.current) return;
      rafRef.current = window.requestAnimationFrame(() => {
        const activationLine = Math.min(220, window.innerHeight * 0.28);
        // Pick the section whose top is closest above the activation line
        // (independent of nav order, which differs from page order).
        let nextActive = 'home';
        let bestTop = -Infinity;
        for (const item of navItems) {
          const section = document.getElementById(item.sectionId);
          if (!section) continue;
          const top = section.getBoundingClientRect().top;
          if (top <= activationLine && top > bestTop) { bestTop = top; nextActive = item.sectionId; }
        }
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 28) {
          nextActive = 'contact-home';
        }
        setActiveHomeSection((prev) => (prev === nextActive ? prev : nextActive));
        rafRef.current = null;
      });
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection);
    return () => {
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [currentPath, navItems]);

  const scrollToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return false;
    const top = target.getBoundingClientRect().top + window.scrollY - 90;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    setActiveHomeSection(sectionId);
    return true;
  };

  const handleNavClick = (item: NavItem) => {
    setMobileMenuOpen(false);
    if (item.path === '/contact') {
      onNavigate('/contact');
      return;
    }
    if (currentPath === '/' && scrollToSection(item.sectionId)) return;
    onNavigate(item.path);
  };

  const isActiveItem = (item: NavItem) => {
    if (currentPath === '/') return activeHomeSection === item.sectionId;
    if (item.path === '/catalog' && currentPath.startsWith('/product/')) return true;
    return currentPath === item.path || (item.path !== '/' && currentPath.startsWith(item.path));
  };

  const phoneHref = settings.phone1 ? `tel:${settings.phone1.replace(/\s+/g, '')}` : undefined;
  const solid = isScrolled || currentPath !== '/';

  const LangToggle = ({ compact = false }: { compact?: boolean }) => (
    <div className={`glass flex items-center rounded-full p-1 text-[11px] font-semibold ${compact ? '' : ''}`}>
      {(['uz', 'ru'] as const).map((l) => (
        <button
          key={l}
          onClick={() => setLanguage(l)}
          className={`relative rounded-full px-3 py-1.5 uppercase transition-colors ${language === l ? 'text-[var(--ink)]' : 'text-white/70 hover:text-white'}`}
        >
          {language === l && (
            <motion.span layoutId={compact ? 'lang-m' : 'lang-d'} className="absolute inset-0 -z-0 rounded-full bg-white" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
          )}
          <span className="relative z-10">{l}</span>
        </button>
      ))}
    </div>
  );

  return (
    <>
      <motion.header
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: hidden ? -110 : 0, opacity: 1 }}
        transition={{ duration: .6, ease: EASE }}
        className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4"
      >
        <div
          className={`mx-auto flex max-w-[86rem] items-center justify-between gap-3 rounded-full py-2 pl-4 pr-2 transition-all duration-500 sm:pl-6 ${
            solid ? 'glass-dark shadow-[0_20px_50px_-20px_rgba(0,0,0,.5)]' : 'border border-transparent'
          }`}
        >
          <button onClick={() => handleNavClick(navItems[0])} className="shrink-0" aria-label="SANSO bosh sahifa">
            <SansoLogo />
          </button>

          <nav className="glass hidden items-center gap-0.5 rounded-full p-1 xl:flex">
            {navItems.map((item) => {
              const active = isActiveItem(item);
              return (
                <button
                  key={item.path}
                  onClick={() => handleNavClick(item)}
                  className={`relative rounded-full px-4 py-2 text-[13px] font-medium transition-colors whitespace-nowrap ${
                    active ? 'text-[var(--ink)]' : 'text-white/80 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="sanso-nav-active"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-[var(--lime)] shadow-[0_0_24px_rgba(200,241,105,.55)]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2 xl:flex">
            <LangToggle />
            {phoneHref && (
              <a href={phoneHref} className="glass grid h-11 w-11 place-items-center rounded-full text-white transition-colors hover:bg-white/20" aria-label={settings.phone1} title={settings.phone1}>
                <Phone className="h-4 w-4" />
              </a>
            )}
            <button onClick={onOpenConsultation} className="group inline-flex items-center gap-1">
              <span className="inline-flex h-11 items-center rounded-full bg-white px-5 text-[13px] font-semibold text-[var(--ink)]">
                {language === 'ru' ? 'Консультация' : 'Konsultatsiya'}
              </span>
              <span className="grid h-11 w-11 place-items-center rounded-full bg-white text-[var(--ink)] transition-transform duration-500 group-hover:rotate-45">
                <ArrowUpRight className="h-[18px] w-[18px]" />
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 xl:hidden">
            <LangToggle compact />
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="grid h-11 w-11 place-items-center rounded-full bg-[var(--lime)] text-[var(--ink)]"
              aria-label="Menyu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ clipPath: 'circle(0% at 92% 4%)' }}
            animate={{ clipPath: 'circle(150% at 92% 4%)' }}
            exit={{ clipPath: 'circle(0% at 92% 4%)' }}
            transition={{ duration: .7, ease: EASE }}
            className="fixed inset-0 z-40 flex flex-col bg-[var(--ink)] px-6 pb-8 pt-28 xl:hidden"
          >
            <div className="bg-line-grid-dark pointer-events-none absolute inset-0 opacity-40" />
            <div className="pointer-events-none absolute -right-24 top-20 h-72 w-72 rounded-full bg-[var(--lime)]/20 blur-3xl" />
            <nav className="relative flex flex-col">
              {navItems.map((item, i) => {
                const active = isActiveItem(item);
                return (
                  <motion.button
                    key={item.path}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: .15 + i * .06, duration: .5, ease: EASE }}
                    onClick={() => handleNavClick(item)}
                    className="group flex items-center justify-between border-b border-white/10 py-4 text-left"
                  >
                    <span className={`display text-4xl ${active ? 'text-[var(--lime)]' : 'text-white'}`}>{item.label}</span>
                    <ArrowUpRight className={`h-6 w-6 transition-transform group-hover:rotate-45 ${active ? 'text-[var(--lime)]' : 'text-white/40'}`} />
                  </motion.button>
                );
              })}
            </nav>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: .55, duration: .5 }}
              className="relative mt-auto grid gap-3"
            >
              {phoneHref && (
                <a href={phoneHref} className="btn-secondary-dark w-full">
                  <Phone className="h-4 w-4 text-[var(--lime)]" />
                  <span className="font-mono-num">{settings.phone1}</span>
                </a>
              )}
              <button onClick={() => { setMobileMenuOpen(false); onOpenConsultation(); }} className="btn-lime w-full">
                {language === 'ru' ? 'Получить консультацию' : 'Konsultatsiya olish'}
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
