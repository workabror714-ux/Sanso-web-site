import React, { useMemo, useState } from 'react';
import { ShieldCheck, X, ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';

export const CertificatesSection: React.FC = () => {
  const { language } = useLanguage();
  const { certificates } = useData();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // Admin-managed list (Sertifikatlar bo'limi), inactive entries hidden, already
  // sorted by sortOrder from the API. Falls back to an empty marquee gracefully.
  const CERTIFICATES = useMemo(() => certificates.filter((c) => c.active !== false), [certificates]);

  // Duplicated once for a seamless infinite marquee loop (track scrolls exactly -50%).
  const LOOP_ITEMS = useMemo(() => [...CERTIFICATES, ...CERTIFICATES], [CERTIFICATES]);

  const openAt = (id: string) => {
    const idx = CERTIFICATES.findIndex((c) => c.id === id);
    setActiveIndex(idx >= 0 ? idx : 0);
  };
  const close = () => setActiveIndex(null);
  const prev = () => setActiveIndex((i) => (i === null ? null : (i - 1 + CERTIFICATES.length) % CERTIFICATES.length));
  const next = () => setActiveIndex((i) => (i === null ? null : (i + 1) % CERTIFICATES.length));

  const active = activeIndex !== null ? CERTIFICATES[activeIndex] : null;

  if (CERTIFICATES.length === 0) return null;

  return (
    <section className="bg-[var(--paper)] px-2 pb-24 sm:px-3 sm:pb-32">
      <div className="overflow-hidden rounded-[36px] bg-[var(--ink)] py-20 text-white sm:py-28">
      <div className="sanso-container">
        <div className="max-w-2xl">
          <div className="kicker-dark">
            {language === 'ru' ? 'СЕРТИФИКАТЫ' : 'SERTIFIKATLAR'}
          </div>
          <h2 className="display mt-6 text-[2.3rem] sm:text-5xl lg:text-[3.6rem] text-white">
            {language === 'ru'
              ? 'Международные сертификаты качества и безопасности'
              : 'Xalqaro sifat va xavfsizlik sertifikatlari'}
          </h2>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-[var(--muted-dark)]">
            {language === 'ru'
              ? 'Продукция SunSuv производится заводом, подтвердившим соответствие ISO 9001, ISO 14001, ISO 45001, а также национальным сертификатам качества и энергоэффективности Китая.'
              : 'SunSuv mahsulotlari ISO 9001, ISO 14001, ISO 45001 xalqaro standartlariga, shuningdek Xitoyning milliy sifat va energiya tejamkorligi sertifikatlariga mos ishlab chiqariladi.'}
          </p>
        </div>
      </div>

      {/* Auto-sliding certificate marquee — full-bleed, edges faded with a gradient mask */}
      {/*
        Scoped here (rather than in index.css's @layer utilities) because Tailwind v4's
        build pipeline was silently stripping this custom keyframe/utility pair from the
        compiled CSS bundle on this project. Keeping it local guarantees it always ships.
      */}
      <style>{`
        .sanso-cert-track { animation: sansoCertScroll 42s linear infinite; }
        .sanso-cert-track:hover,
        .sanso-cert-track.is-paused { animation-play-state: paused; }
        @keyframes sansoCertScroll {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        @media (prefers-reduced-motion: reduce) {
          .sanso-cert-track { animation-duration: .001ms; animation-iteration-count: 1; }
        }
      `}</style>
      <div className="relative mt-12 sm:mt-14 [mask-image:linear-gradient(90deg,transparent,black_6%,black_94%,transparent)]">
        <div className="flex w-max gap-5 sanso-cert-track">
          {LOOP_ITEMS.map((cert, i) => (
            <button
              key={`${cert.id}-${i}`}
              type="button"
              onClick={() => openAt(cert.id)}
              className="group relative w-[220px] sm:w-[250px] shrink-0 overflow-hidden rounded-[24px] border border-white/10 bg-white/[0.04] text-left transition-all duration-300 hover:border-[var(--lime)] hover:bg-white/[0.08]"
              aria-label={language === 'ru' ? cert.titleRu : cert.titleUz}
            >
              <div className="relative h-[280px] sm:h-[320px] overflow-hidden bg-white">
                <img
                  src={cert.image}
                  alt={language === 'ru' ? cert.titleRu : cert.titleUz}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-[var(--ink)]/0 opacity-0 transition-opacity duration-300 group-hover:bg-[var(--ink)]/35 group-hover:opacity-100">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-white/95 text-[var(--ink)]">
                    <ZoomIn className="h-4 w-4" />
                  </span>
                </div>
              </div>
              <div className="p-4 h-[84px] sm:h-[80px] flex flex-col">
                <p className="text-[14px] font-medium leading-tight text-white line-clamp-1">
                  {language === 'ru' ? cert.titleRu : cert.titleUz}
                </p>
                <p className="mt-1 text-[11px] leading-snug text-[var(--muted-dark)] line-clamp-2">
                  {language === 'ru' ? cert.subtitleRu : cert.subtitleUz}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="sanso-container">
        <div className="mt-10 flex items-center gap-2.5 text-xs text-[var(--muted-dark)]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--teal)]" />
          <span>
            {language === 'ru'
              ? 'Оригиналы сертификатов доступны по запросу.'
              : 'Sertifikatlarning asl nusxalari so‘rov bo‘yicha taqdim etiladi.'}
          </span>
        </div>
      </div>

      {/* Lightbox */}
      {active && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/85 p-4 py-10 backdrop-blur-sm animate-fade-in"
          onClick={close}
        >
          <div
            className="relative w-full max-w-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={close}
              className="absolute -top-11 right-0 grid h-9 w-9 place-items-center rounded-full border border-white/20 text-white hover:bg-white/10"
              aria-label="Yopish"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="overflow-hidden rounded-[24px] border border-white/10 bg-white">
              <img
                src={active.image}
                alt={language === 'ru' ? active.titleRu : active.titleUz}
                className="max-h-[75vh] w-full object-contain"
              />
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={prev}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/20 text-white hover:bg-white/10"
                aria-label="Oldingi"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div className="text-center">
                <p className="text-sm font-medium text-white">{language === 'ru' ? active.titleRu : active.titleUz}</p>
                <p className="mt-0.5 text-xs text-[var(--muted-dark)]">{language === 'ru' ? active.subtitleRu : active.subtitleUz}</p>
              </div>

              <button
                type="button"
                onClick={next}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/20 text-white hover:bg-white/10"
                aria-label="Keyingi"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </section>
  );
};
