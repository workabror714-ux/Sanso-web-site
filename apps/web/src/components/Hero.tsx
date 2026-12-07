import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';
import type { Category, Product } from '../types';
import { ArrowButton } from './ui';

interface HeroProps {
  onNavigate: (path: string) => void;
  onOpenConsultation: () => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;
const AUTOPLAY_MS = 7000;

/**
 * Har bir kategoriya slaydining fon rangi (SunSuv logosi ranglari + "suv" rangi).
 * Kategoriya almashganda fon shu ranglar orasida silliq o'zgaradi.
 */
const THEMES = [
  { swatch: '#F47A20', bg: 'radial-gradient(120% 90% at 50% 45%, #FF9B45 0%, #F47A20 38%, #B94A08 78%, #6E2A04 100%)' },
  { swatch: '#1F5FBF', bg: 'radial-gradient(120% 90% at 50% 45%, #4F93F0 0%, #1F5FBF 40%, #0F3577 78%, #071A3D 100%)' },
  { swatch: '#12A0B0', bg: 'radial-gradient(120% 90% at 50% 45%, #3FD0DC 0%, #12A0B0 40%, #0A6470 78%, #04333A 100%)' },
];
const LOADING_BG = 'radial-gradient(120% 90% at 50% 45%, #16305E 0%, #0C1D3D 50%, #081325 100%)';

interface Slide {
  category: Category;
  products: Product[]; // narxi bo'yicha saralangan (kichik hajmdan kattaga)
}

/** "Bosimli quyosh suv isitgichi, 200 litr" -> 200 (litr); topilmasa null */
const capacityOf = (p: Product): number | null => {
  const spec = p.specs?.find((s) => /\d+\s*(l|л|litr)/i.test(s.valueUz || ''));
  const m = `${spec?.valueUz || ''} ${p.titleUz || ''}`.match(/(\d{2,4})\s*(l\b|л|litr)/i);
  return m ? Number(m[1]) : null;
};
const capacityLabel = (p: Product, idx: number) => {
  const c = capacityOf(p);
  return c ? `${c} L` : `#${idx + 1}`;
};

const formatPrice = (p: Product | undefined, ru: boolean) => {
  if (!p) return '';
  if (p.priceUZS) return `${p.priceUZS.toLocaleString('ru-RU')} ${ru ? 'сум' : "so'm"}`;
  if (p.priceUSD) return `$${p.priceUSD}`;
  return '';
};

export const Hero: React.FC<HeroProps> = ({ onNavigate, onOpenConsultation }) => {
  const { language, t, getLoc } = useLanguage();
  const { products, categories } = useData();
  const ru = language === 'ru';

  // ── Slaydlar: har bir faol kategoriya + undagi rasmli mahsulotlar (admin paneldan) ──
  const slides: Slide[] = useMemo(() => {
    const active = products.filter((p) => p.active !== false && p.images?.[0]);
    return [...categories]
      .filter((c) => c.active)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      .map((category) => ({
        category,
        products: active
          .filter((p) => p.categoryId === category.id)
          // Hajm bo'yicha (100 L -> 300 L); hajm yozilmagan bo'lsa narx bo'yicha
          .sort((a, b) => ((capacityOf(a) ?? 0) - (capacityOf(b) ?? 0)) || ((a.priceUZS || a.priceUSD || 0) - (b.priceUZS || b.priceUSD || 0))),
      }))
      .filter((s) => s.products.length > 0);
  }, [products, categories]);

  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [variantByCat, setVariantByCat] = useState<Record<string, number>>({});
  const [paused, setPaused] = useState(false);

  const count = slides.length;
  const current = count ? index % count : 0;
  const slide = count ? slides[current] : undefined;
  const theme = THEMES[current % THEMES.length];
  // Standart: kategoriyadagi eng katta (oxirgi) model ko'rsatiladi
  const variantIdx = slide
    ? Math.min(variantByCat[slide.category.id] ?? slide.products.length - 1, slide.products.length - 1)
    : 0;
  const product = slide?.products[variantIdx];

  const go = useCallback((next: number, dir?: number) => {
    if (!count) return;
    setDirection(dir ?? (next >= current ? 1 : -1));
    setIndex(((next % count) + count) % count);
  }, [count, current]);
  const nextSlide = useCallback(() => go(current + 1, 1), [go, current]);
  const prevSlide = useCallback(() => go(current - 1, -1), [go, current]);

  const pickVariant = (i: number) => {
    if (!slide) return;
    setDirection(i >= variantIdx ? 1 : -1);
    setVariantByCat((v) => ({ ...v, [slide.category.id]: i }));
  };

  // Avtomatik aylanish (sichqoncha ustida bo'lsa to'xtaydi)
  useEffect(() => {
    if (count < 2 || paused) return;
    const id = window.setTimeout(nextSlide, AUTOPLAY_MS);
    return () => window.clearTimeout(id);
  }, [count, paused, nextSlide, variantIdx]);

  // Scroll parallax
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const productY = useTransform(scrollYProgress, [0, 1], ['0%', '-14%']);
  const wordY = useTransform(scrollYProgress, [0, 1], ['0%', '-30%']);
  const contentOpacity = useTransform(scrollYProgress, [0, .65], [1, 0]);

  const slideVariants = {
    enter: (dir: number) => ({ x: dir > 0 ? '60%' : '-60%', opacity: 0, rotate: dir > 0 ? 8 : -8, scale: .8 }),
    center: { x: 0, opacity: 1, rotate: 0, scale: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? '-60%' : '60%', opacity: 0, rotate: dir > 0 ? -8 : 8, scale: .8 }),
  };

  const roundBtn = 'grid h-10 w-10 place-items-center rounded-full border border-white/30 bg-white/10 text-white backdrop-blur-md transition hover:bg-white hover:text-[var(--ink)]';

  return (
    <section
      ref={ref}
      id="home"
      className="relative p-2 sm:p-3"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative flex min-h-[calc(100svh-16px)] flex-col overflow-hidden rounded-[28px] bg-[#081325] sm:min-h-[calc(100svh-24px)] sm:rounded-[36px]">
        {/* ── Fon: kategoriya rangiga qarab silliq almashadi (hech qanday foto yo'q) ── */}
        <AnimatePresence initial={false}>
          <motion.div
            key={slide ? `bg-${current}` : 'bg-loading'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: 'easeInOut' }}
            className="absolute inset-0"
            style={{ background: slide ? theme.bg : LOADING_BG }}
          />
        </AnimatePresence>
        <div className="bg-noise pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.28)_0%,rgba(0,0,0,0)_25%,rgba(0,0,0,0)_60%,rgba(0,0,0,.38)_100%)]" />

        {/* ── Orqada katta "SunSuv" yozuvi ── */}
        <motion.div
          style={{ y: wordY }}
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-[16vh] z-[1] select-none text-center"
        >
          <motion.span
            initial={{ opacity: 0, scale: .92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.4, ease: EASE }}
            className="display-xl inline-block whitespace-nowrap text-[clamp(5rem,22vw,24rem)] text-white/[0.14]"
          >
            SunSuv
          </motion.span>
        </motion.div>

        {/* ── Markazda mahsulot rasmi (slayd bo'lib almashadi, telefonda surish mumkin) ── */}
        <motion.div
          style={{ y: productY }}
          className="pointer-events-none absolute inset-x-0 bottom-[24vh] top-[16vh] z-[5] flex items-center justify-center sm:bottom-[15vh] sm:top-[13vh]"
        >
          <div className="absolute bottom-[1%] left-1/2 h-10 w-[min(46vw,420px)] -translate-x-1/2 rounded-[100%] bg-black/35 blur-2xl" />
          <AnimatePresence custom={direction} mode="popLayout" initial={false}>
            {product && (
              <motion.img
                key={product.id}
                src={product.images[0]}
                alt={getLoc(product, 'title')}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: .9, ease: EASE }}
                drag={count > 1 ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.25}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -60) nextSlide();
                  else if (info.offset.x > 60) prevSlide();
                }}
                className="pointer-events-auto relative h-full max-h-[640px] w-auto max-w-[78vw] cursor-grab object-contain drop-shadow-[0_45px_50px_rgba(0,0,0,.45)] active:cursor-grabbing"
              />
            )}
          </AnimatePresence>
        </motion.div>

        {/* ── Kontent ── */}
        <motion.div style={{ opacity: contentOpacity }} className="relative z-10 flex flex-1 flex-col px-5 pb-6 pt-28 sm:px-8 sm:pb-8 sm:pt-32 lg:px-12 lg:pb-10">
          <div className="flex flex-1 items-start justify-between gap-6">
            {/* Chap: kategoriya nomi, tavsif, tugma */}
            <div className="max-w-[24rem] lg:mt-[7vh]">
              {count > 1 && (
                <div className="mb-6 flex gap-2">
                  <button onClick={prevSlide} aria-label={ru ? 'Назад' : 'Oldingi'} className={roundBtn}><ArrowLeft className="h-4 w-4" /></button>
                  <button onClick={nextSlide} aria-label={ru ? 'Вперёд' : 'Keyingi'} className={roundBtn}><ArrowRight className="h-4 w-4" /></button>
                </div>
              )}

              <AnimatePresence mode="wait">
                {slide ? (
                  <motion.div
                    key={slide.category.id}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: .55, ease: EASE }}
                  >
                    <div className="kicker-dark">{String(current + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</div>
                    <h1 className="display mt-5 text-[clamp(2.1rem,4.4vw,4rem)] text-white">{getLoc(slide.category, 'name')}</h1>
                    {getLoc(slide.category, 'description') && (
                      <p className="mt-4 hidden text-[15px] leading-relaxed text-white/85 sm:block">{getLoc(slide.category, 'description')}</p>
                    )}
                  </motion.div>
                ) : (
                  <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                    <div className="h-7 w-24 animate-pulse rounded-full bg-white/10" />
                    <div className="h-14 w-72 max-w-full animate-pulse rounded-2xl bg-white/10" />
                    <div className="h-4 w-60 max-w-full animate-pulse rounded-full bg-white/10" />
                  </motion.div>
                )}
              </AnimatePresence>

              {product && (
                <div className="mt-7 hidden sm:block">
                  <ArrowButton onClick={() => onNavigate(`/product/${product.slug}`)}>
                    {ru ? 'Подробнее' : "Batafsil ko'rish"}
                  </ArrowButton>
                </div>
              )}
            </div>

            {/* O'ng: narx va hajm tanlash (kurtkadagi o'lcham tanlash kabi) */}
            <div className="hidden min-w-[14rem] flex-col items-end text-right sm:flex lg:mt-[7vh]">
              <AnimatePresence mode="wait">
                {product && (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: .45, ease: EASE }}
                  >
                    <p className="text-[11px] uppercase tracking-[0.16em] text-white/65">{ru ? 'Цена' : 'Narxi'}</p>
                    <p className="mt-1 whitespace-nowrap text-[clamp(1.6rem,2.6vw,2.4rem)] font-medium leading-none tracking-[-0.03em] text-white">
                      {formatPrice(product, ru)}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
              {slide && slide.products.length > 1 && (
                <>
                  <p className="mt-7 text-[11px] text-white/75">{ru ? 'Выберите объём:' : 'Hajmni tanlang:'}</p>
                  <div className="mt-3 flex max-w-[16rem] flex-wrap justify-end gap-2">
                    {slide.products.map((p, i) => (
                      <button
                        key={p.id}
                        onClick={() => pickVariant(i)}
                        className={`h-11 min-w-11 rounded-full px-3 text-[12px] font-semibold transition-all ${
                          i === variantIdx ? 'bg-white text-[var(--ink)] shadow-lg' : 'border border-white/35 bg-black/15 text-white hover:bg-white/20'
                        }`}
                      >
                        {capacityLabel(p, i)}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Markaz past: mahsulot nomi */}
          <div className="pointer-events-none mx-auto mb-5 w-[min(90vw,30rem)] text-center sm:mb-0 sm:absolute sm:bottom-10 sm:left-1/2 sm:-translate-x-1/2">
            <AnimatePresence mode="wait">
              {product && (
                <motion.p
                  key={product.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: .45, ease: EASE }}
                  className="text-[clamp(1rem,1.5vw,1.25rem)] font-medium leading-snug text-white drop-shadow"
                >
                  {getLoc(product, 'title')}
                  <span className="mt-1 block text-[13px] font-normal text-white/75 sm:hidden">{formatPrice(product, ru)}</span>
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {/* Pastki qator */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <ArrowButton size="lg" onClick={onOpenConsultation}>
                {ru ? 'Получить консультацию' : 'Konsultatsiya olish'}
              </ArrowButton>
              <button
                onClick={() => onNavigate(slide ? `/catalog/${slide.category.slug}` : '/catalog')}
                className="btn-secondary-dark !hidden !min-h-14 !px-6 backdrop-blur-md md:!inline-flex"
              >
                {t('catalog')}
              </button>
            </div>

            {/* O'ng past: kategoriya tugmalari (kurtka ranglari kabi) */}
            {count > 1 && (
              <div className="flex items-center gap-2.5">
                {slides.map((s, i) => {
                  const active = i === current;
                  const thumb = s.products[s.products.length - 1].images[0];
                  return (
                    <button
                      key={s.category.id}
                      onClick={() => go(i)}
                      title={getLoc(s.category, 'name')}
                      aria-label={getLoc(s.category, 'name')}
                      className={`relative grid h-14 w-14 place-items-center overflow-hidden rounded-2xl border-2 transition-all duration-300 sm:h-16 sm:w-16 ${
                        active ? 'scale-110 border-white shadow-xl' : 'border-white/30 opacity-80 hover:opacity-100'
                      }`}
                      style={{ background: THEMES[i % THEMES.length].swatch }}
                    >
                      <img src={thumb} alt="" className="h-[80%] w-[80%] object-contain" />
                      {active && !paused && (
                        <motion.span
                          key={`progress-${current}-${variantIdx}`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: AUTOPLAY_MS / 1000, ease: 'linear' }}
                          className="absolute inset-x-0 bottom-0 h-1 origin-left bg-white"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
};
