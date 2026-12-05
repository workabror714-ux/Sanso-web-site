import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { motion, useInView, animate } from 'motion/react';

const EASE = [0.22, 1, 0.36, 1] as const;

/* ── Pill button with detached circular arrow (hero "Get Started" style) ── */
interface ArrowButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  variant?: 'light' | 'dark' | 'lime';
  size?: 'md' | 'lg';
  className?: string;
  type?: 'button' | 'submit';
  disabled?: boolean;
  id?: string;
}

export const ArrowButton: React.FC<ArrowButtonProps> = ({
  children, onClick, href, variant = 'light', size = 'md', className = '', type = 'button', disabled, id,
}) => {
  const pill =
    variant === 'light' ? 'bg-white text-[var(--ink)]'
    : variant === 'lime' ? 'bg-[var(--lime)] text-[var(--ink)]'
    : 'bg-[var(--ink)] text-white';
  const circle =
    variant === 'dark' ? 'bg-[var(--lime)] text-[var(--ink)]'
    : variant === 'lime' ? 'bg-[var(--lime)] text-[var(--ink)]'
    : 'bg-white text-[var(--ink)]';
  const h = size === 'lg' ? 'h-14 text-base px-7' : 'h-12 text-sm px-6';
  const c = size === 'lg' ? 'h-14 w-14' : 'h-12 w-12';

  const inner = (
    <>
      <span className={`inline-flex items-center rounded-full font-semibold whitespace-nowrap transition-transform duration-300 group-hover:-translate-x-0.5 ${pill} ${h}`}>
        {children}
      </span>
      <span className={`grid place-items-center rounded-full transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:rotate-45 group-hover:scale-105 ${circle} ${c}`}>
        <ArrowUpRight className="h-5 w-5" />
      </span>
    </>
  );

  const cls = `group inline-flex items-center gap-1.5 disabled:opacity-50 ${className}`;
  if (href) return <a id={id} href={href} className={cls}>{inner}</a>;
  return <button id={id} type={type} disabled={disabled} onClick={onClick} className={cls}>{inner}</button>;
};

/* ── Round arrow-only button ── */
export const ArrowCircle: React.FC<{ className?: string; dark?: boolean }> = ({ className = '', dark }) => (
  <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:rotate-45 ${dark ? 'bg-[var(--ink)] text-[var(--lime)]' : 'bg-[var(--lime)] text-[var(--ink)]'} ${className}`}>
    <ArrowUpRight className="h-5 w-5" />
  </span>
);

/* ── Section heading ── */
interface SectionHeadingProps {
  kicker?: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  dark?: boolean;
  align?: 'left' | 'center';
  as?: 'h1' | 'h2';
  action?: React.ReactNode;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({ kicker, title, subtitle, dark, align = 'left', as = 'h2', action }) => {
  const Tag = as as any;
  return (
    <div className={`flex flex-col gap-6 ${align === 'center' ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'}`}>
      <div className={align === 'center' ? 'max-w-3xl' : 'max-w-3xl'}>
        {kicker && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: .5, ease: EASE }}
            className={dark ? 'kicker-dark' : 'kicker'}
          >
            {kicker}
          </motion.div>
        )}
        <Tag className={`display mt-5 text-[2.3rem] sm:text-5xl lg:text-[3.6rem] ${dark ? 'text-white' : 'text-[var(--ink)]'}`}>
          <RevealWords text={title} />
        </Tag>
        {subtitle && (
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: .6, delay: .15, ease: EASE }}
            className={`mt-5 max-w-xl text-[15px] leading-relaxed ${dark ? 'text-[var(--muted-dark)]' : 'text-[var(--muted)]'} ${align === 'center' ? 'mx-auto' : ''}`}
          >
            {subtitle}
          </motion.p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};

/* ── Word-by-word rise reveal (strings only; other nodes rendered as-is) ── */
export const RevealWords: React.FC<{ text: React.ReactNode; delay?: number; className?: string }> = ({ text, delay = 0, className = '' }) => {
  if (typeof text !== 'string') return <>{text}</>;
  const words = text.split(' ');
  // The observer sits on the (unclipped) wrapper; each word is a child variant,
  // because a word translated below its overflow-hidden mask never "intersects".
  return (
    <motion.span
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: .3 }}
    >
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden align-bottom pb-[0.08em]">
          <motion.span
            className="inline-block"
            variants={{ hidden: { y: '110%' }, show: { y: 0 } }}
            transition={{ duration: .8, delay: delay + i * 0.05, ease: EASE }}
          >
            {w}{i < words.length - 1 ? ' ' : ''}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
};

/* ── Number that counts up when scrolled into view ── */
export const CountUp: React.FC<{ value: number; suffix?: string; className?: string; duration?: number }> = ({ value, suffix = '', className = '', duration = 1.6 }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: .5 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration,
      ease: EASE,
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value, duration]);

  return <span ref={ref} className={className}>{display}{suffix}</span>;
};

/* ── Infinite horizontal marquee ── */
export const Marquee: React.FC<{ children: React.ReactNode; duration?: number; reverse?: boolean; className?: string }> = ({ children, duration = 38, reverse, className = '' }) => (
  <div className={`marquee overflow-hidden mask-fade-x ${className}`}>
    <div
      className={`flex w-max ${reverse ? 'marquee-track-reverse' : 'marquee-track'}`}
      style={{ ['--marquee-duration' as any]: `${duration}s` }}
    >
      <div className="flex shrink-0 items-center">{children}</div>
      <div className="flex shrink-0 items-center" aria-hidden>{children}</div>
    </div>
  </div>
);

/* ── Sun / spark mark used as brand ornament ── */
export const SunMark: React.FC<{ className?: string }> = ({ className = 'h-6 w-6' }) => (
  <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden>
    <circle cx="16" cy="16" r="5" fill="currentColor" />
    {Array.from({ length: 12 }).map((_, i) => {
      const a = (i * Math.PI) / 6;
      return (
        <line
          key={i}
          x1={16 + Math.cos(a) * 8.5}
          y1={16 + Math.sin(a) * 8.5}
          x2={16 + Math.cos(a) * 14}
          y2={16 + Math.sin(a) * 14}
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      );
    })}
  </svg>
);

/* ── Simple fade-up wrapper with stagger index ── */
export const FadeUp: React.FC<{ children: React.ReactNode; i?: number; className?: string }> = ({ children, i = 0, className = '' }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: .15 }}
    transition={{ duration: .7, delay: Math.min(i, 8) * 0.07, ease: EASE }}
  >
    {children}
  </motion.div>
);
