import React from 'react';

interface SansoLogoProps {
  variant?: 'light' | 'dark';
  className?: string;
  showSubtitle?: boolean;
}

export const SansoLogo: React.FC<SansoLogoProps> = ({
  className = 'h-10',
  showSubtitle = false
}) => {
  const src = showSubtitle
    ? '/images/brand/sanso-logo-full.png'
    : '/images/brand/sanso-logo-header.png';

  return (
    <img
      src={src}
      alt="SANSO"
      className={`block w-auto object-contain select-none ${className}`}
      draggable={false}
    />
  );
};
