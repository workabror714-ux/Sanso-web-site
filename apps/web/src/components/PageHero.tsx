import React from 'react';
import { motion } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import { SunMark } from './ui';

interface Crumb { label: string; onClick?: () => void }

interface PageHeroProps {
  kicker?: string;
  title: string;
  subtitle?: React.ReactNode;
  crumbs?: Crumb[];
  image?: string;
  children?: React.ReactNode;
}

const EASE = [0.22, 1, 0.36, 1] as const;

/** Dark rounded banner used at the top of every inner page. */
export const PageHero: React.FC<PageHeroProps> = ({ kicker, title, subtitle, crumbs, image, children }) => {
  const words = title.split(' ');
  return (
    <section className="p-2 sm:p-3">
      <div className="relative overflow-hidden rounded-[28px] bg-[var(--ink)] px-5 pb-12 pt-32 text-white sm:rounded-[36px] sm:px-10 sm:pb-16 sm:pt-40 lg:px-14">
        {image && (
          <motion.img
            src={image}
            alt=""
            initial={{ scale: 1.15, opacity: 0 }}
            animate={{ scale: 1, opacity: .4 }}
            transition={{ duration: 1.6, ease: EASE }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,16,13,.5)_0%,rgba(14,16,13,.92)_100%)]" />
        <div className="bg-line-grid-dark pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_top_right,#000_10%,transparent_70%)]" />
        <motion.div
          animate={{ x: [0, 40, 0], y: [0, -20, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -right-20 -top-32 h-[420px] w-[420px] rounded-full bg-[var(--lime)]/20 blur-[100px]"
        />
        <SunMark className="pointer-events-none absolute -right-10 bottom-[-60px] h-56 w-56 text-white/[0.04] animate-spin-slow sm:h-80 sm:w-80" />

        <div className="relative mx-auto max-w-[84rem]">
          {crumbs && crumbs.length > 0 && (
            <motion.nav
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: .5, ease: EASE }}
              className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-white/50"
            >
              {crumbs.map((c, i) => (
                <React.Fragment key={i}>
                  {i > 0 && <ChevronRight className="h-3.5 w-3.5" />}
                  {c.onClick
                    ? <button onClick={c.onClick} className="transition-colors hover:text-white">{c.label}</button>
                    : <span className="text-[var(--lime)]">{c.label}</span>}
                </React.Fragment>
              ))}
            </motion.nav>
          )}
          {kicker && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .5, delay: .05, ease: EASE }} className="kicker-dark">
              {kicker}
            </motion.div>
          )}
          <h1 className="display-xl mt-6 text-[clamp(2.8rem,8vw,7.5rem)]">
            {words.map((w, i) => (
              <span key={i} className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-bottom">
                <motion.span
                  className="inline-block"
                  initial={{ y: '110%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 1, delay: .1 + i * .07, ease: EASE }}
                >
                  {w}{i < words.length - 1 ? ' ' : ''}
                </motion.span>
              </span>
            ))}
          </h1>
          {subtitle && (
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: .7, delay: .35, ease: EASE }}
              className="mt-6 max-w-2xl text-[15px] leading-relaxed text-white/65"
            >
              {subtitle}
            </motion.p>
          )}
          {children && (
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7, delay: .45, ease: EASE }} className="mt-8">
              {children}
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
};
