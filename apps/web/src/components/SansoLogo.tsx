import React from 'react';
import { SunMark } from './ui';

interface SansoLogoProps {
  variant?: 'light' | 'dark';
  className?: string;
  showSubtitle?: boolean;
}

/**
 * Vector wordmark: lime sun + "Sanso" + small "Solar System" line.
 * `variant="light"` is for dark backgrounds (white text), `dark` for light ones.
 */
export const SansoLogo: React.FC<SansoLogoProps> = ({ variant = 'light', className = '', showSubtitle = true }) => {
  const text = variant === 'light' ? 'text-white' : 'text-[var(--ink)]';
  const sub = variant === 'light' ? 'text-white/60' : 'text-[var(--muted)]';
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <SunMark className="h-8 w-8 shrink-0 text-[var(--lime)] animate-spin-slow" />
      <span className="flex flex-col leading-none text-left">
        <span className={`text-[1.55rem] font-medium tracking-[-0.04em] ${text}`}>Sanso</span>
        {showSubtitle && (
          <span className={`mt-1 text-[10px] font-medium tracking-[0.18em] uppercase ${sub}`}>Solar System</span>
        )}
      </span>
    </span>
  );
};
