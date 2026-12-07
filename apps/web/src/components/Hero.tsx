import React, { Fragment, useMemo, useRef } from 'react';
import { motion, useScroll, useTransform, useSpring, useMotionValue } from 'motion/react';
import { ArrowUpRight, Play } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';
import { ArrowButton, CountUp, SunMark } from './ui';

interface HeroProps {
  onNavigate: (path: string) => void;
  onOpenConsultation: () => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;
const DEFAULT_HERO_IMAGE = '/images/hero/hero-solar.jpg';

const BigWord: React.FC<{ word: string; delay: number; className?: string }> = ({ word, delay, className = '' }) => (
  <span className={`inline-flex overflow-hidden pb-[0.14em] ${className}`}>
    {word.split('').map((ch, i) => (
      <motion.span
        key={i}
        className="inline-block"
        initial={{ y: '105%', opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1.1, delay: delay + i * 0.055, ease: EASE }}
      >
        {ch}
      </motion.span>
    ))}
  </span>
);

export const Hero: React.FC<HeroProps> = ({ onNavigate, onOpenConsultation }) => {
  const { language, t, getLoc } = useLanguage();
  const { banners, products, categories } = useData();
  const banner = banners.find((b) => b.active) || banners[0];

  // Matn faqat admin paneldagi banner'dan keladi -- statik matn yo'q.
  const titleText = banner ? getLoc(banner, 'title') : '';
  const subtitle = banner ? getLoc(banner, 'subtitle') : '';
  const badge = banner ? getLoc(banner, 'badge') : '';
  const buttonText = banner ? getLoc(banner, 'buttonText') : '';
  const titleLines = titleText ? titleText.split('\n') : [];

  const activeProducts = useMemo(() => products.filter((p) => p.active !== false), [products]);
  const inStockPct = activeProducts.length
    ? Math.round((activeProducts.filter((p) => p.inStock !== false).length / activeProducts.length) * 100)
    : 0;
  const activeCats = categories.filter((c) => c.active).length;
  const spotlight = activeProducts.find((p) => p.featured) || activeProducts[0];
  const sceneImage = !banner?.bgImageUrl ? (spotlight?.images?.[0] || activeProducts.find((p) => p.images?.[0])?.images?.[0]) : undefined;
  const useProductScene = Boolean(sceneImage);

  // Scroll parallax
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.08, 1.25]);
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '12%']);
  const wordY = useTransform(scrollYProgress, [0, 1], ['0%', '-35%']);
  const contentOpacity = useTransform(scrollYProgress, [0, .7], [1, 0]);
  const productY = useTransform(scrollYProgress, [0, 1], ['0%', '-18%']);

  // Pointer parallax for the giant word
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });
  const onMove = (e: React.MouseEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width - .5) * 24);
    my.set(((e.clientY - r.top) / r.height - .5) * 14);
  };

  const handleCta = () => {
    if (banner?.buttonLink) {
      if (/^https?:\/\//.test(banner.buttonLink)) window.location.href = banner.buttonLink;
      else onNavigate(banner.buttonLink);
      return;
    }
    onOpenConsultation();
  };

  return (
    <section ref={ref} id="home" className="relative p-2 sm:p-3" onMouseMove={onMove}>
      <div className="relative flex min-h-[calc(100svh-16px)] flex-col overflow-hidden rounded-[28px] bg-[var(--ink)] sm:min-h-[calc(100svh-24px)] sm:rounded-[36px]">
        {/* ── Background ──
            1) Admin panelda banner rasmi bo'lsa -- o'sha foto.
            2) Bo'lmasa -- SunSuv ranglaridagi osmon + saytdagi haqiqiy kollektor rasmi (pastda).
            3) Mahsulot ham bo'lmasa -- standart foto. */}
        <motion.div style={{ scale: bgScale, y: bgY }} className="absolute inset-0">
          {useProductScene ? (
            <div className="relative h-full w-full overflow-hidden bg-[linear-gradient(180deg,#061633_0%,#0F3C86_34%,#2F6FCB_58%,#8DA6CF_76%,#F3A867_90%,#F47A20_100%)]">
              <motion.div
                animate={{ scale: [1, 1.08, 1], opacity: [.85, 1, .85] }}
                transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute bottom-[-18%] left-1/2 h-[70vh] w-[90vw] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,196,120,.95),rgba(244,122,32,.55)_45%,transparent_75%)] blur-2xl"
              />
              <div className="bg-line-grid-dark absolute inset-0 opacity-40 [mask-image:linear-gradient(180deg,#000_0%,transparent_70%)]" />
            </div>
          ) : (
            <motion.img
              src={banner?.bgImageUrl || DEFAULT_HERO_IMAGE}
              alt=""
              initial={{ opacity: 0, scale: 1.1 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.8, ease: EASE }}
              className="h-full w-full object-cover object-[center_60%]"
            />
          )}
        </motion.div>
        {/* Fonni biroz to'qlashtirish -- katta so'z va pastki matn o'qilsin */}
        <div className="pointer-events-none absolute inset-0 bg-[#081325]/25" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.45)_0%,rgba(0,0,0,.08)_30%,rgba(0,0,0,0)_50%,rgba(0,0,0,.78)_100%)]" />
        <div className="bg-noise pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-overlay" />

        {/* ── Haqiqiy kollektor rasmi (admin paneldagi mahsulotdan) ── */}
        {useProductScene && (
          <motion.div
            style={{ y: productY }}
            className="pointer-events-none absolute inset-x-0 top-[24vh] z-[15] flex justify-center sm:top-[20vh]"
            aria-hidden
          >
            <div className="animate-float">
            <motion.img
              src={sceneImage}
              alt=""
              initial={{ opacity: 0, y: 120, scale: .85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 1.6, delay: .55, ease: EASE }}
              className="h-[clamp(240px,52vh,640px)] w-auto max-w-[86vw] object-contain drop-shadow-[0_40px_60px_rgba(0,0,0,.55)]"
            />
            </div>
          </motion.div>
        )}

        {/* ── Giant display word ── */}
        <motion.div
          style={{ y: wordY }}
          className="pointer-events-none relative z-10 mt-[16vh] select-none px-4 sm:mt-[18vh] sm:px-8"
          aria-hidden
        >
          <motion.div
            style={{ x: sx, y: sy }}
            className="display-xl flex items-start justify-center whitespace-nowrap text-[clamp(4.2rem,17.5vw,19rem)] text-white"
          >
            {/* SunSuv logosidagi ranglar: "Sun" -- to'q sariq, "Suv" -- oq */}
            <BigWord word="Sun" delay={.2} className="text-[var(--lime)]" />
            <BigWord word="Suv" delay={.4} className="-mt-[0.12em]" />
          </motion.div>
        </motion.div>

        {/* ── Bottom content ── */}
        <motion.div style={{ opacity: contentOpacity }} className="relative z-20 mt-auto grid gap-8 px-5 pb-6 sm:px-8 sm:pb-8 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:px-12 lg:pb-12">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: .6, delay: .9, ease: EASE }}
              className="kicker-dark"
            >
              {badge || t('heroKicker')}
            </motion.div>

            {titleLines.length > 0 && (
              <h1 className="display mt-5 text-[clamp(2.1rem,4.6vw,4.4rem)] text-white">
                {titleLines.map((line, i) => (
                  <Fragment key={i}>
                    {i > 0 && <br />}
                    <span className="inline-block overflow-hidden align-bottom">
                      <motion.span
                        className={`inline-block ${i === titleLines.length - 1 && titleLines.length > 1 ? 'text-gradient-fade' : ''}`}
                        initial={{ y: '110%' }}
                        animate={{ y: 0 }}
                        transition={{ duration: .9, delay: 1 + i * .12, ease: EASE }}
                      >
                        {line}
                      </motion.span>
                    </span>
                  </Fragment>
                ))}
              </h1>
            )}

            {subtitle && (
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: .7, delay: 1.25, ease: EASE }}
                className="mt-4 max-w-lg text-[15px] leading-relaxed text-white/75"
              >
                {subtitle}
              </motion.p>
            )}

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: .7, delay: 1.35, ease: EASE }}
              className="mt-7 flex flex-wrap items-center gap-3"
            >
              <ArrowButton size="lg" onClick={handleCta}>
                {buttonText || (language === 'ru' ? 'Получить консультацию' : 'Konsultatsiya olish')}
              </ArrowButton>
              <button onClick={() => onNavigate('/catalog')} className="btn-secondary-dark !hidden !min-h-14 !px-6 backdrop-blur-md sm:!inline-flex">
                {t('catalog')}
              </button>
            </motion.div>
          </div>

          {/* Glass stat + spotlight cards */}
          {activeProducts.length > 0 && (
            <div className="hidden gap-3 sm:grid sm:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] lg:justify-self-end lg:w-full lg:max-w-[620px]">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-1">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: .8, delay: 1.3, ease: EASE }}
                  className="glass-dark rounded-[22px] p-4 sm:p-5"
                >
                  <div className="text-[2.1rem] font-medium leading-none tracking-[-0.04em] text-white sm:text-[2.5rem]">
                    <CountUp value={inStockPct} suffix="%" />
                  </div>
                  <p className="mt-2 text-[11px] text-white/60">{language === 'ru' ? 'Моделей в наличии' : 'Modellar sotuvda'}</p>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/15">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${inStockPct}%` }}
                      transition={{ duration: 1.6, delay: 1.6, ease: EASE }}
                      className="h-full rounded-full bg-white"
                    />
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: .8, delay: 1.42, ease: EASE }}
                  className="glass-dark relative rounded-[22px] p-4 sm:p-5"
                >
                  <svg viewBox="0 0 40 22" className="absolute right-4 top-4 h-6 w-11">
                    <path d="M3 20 A17 17 0 0 1 37 20" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="3.5" strokeLinecap="round" />
                    <motion.path
                      d="M3 20 A17 17 0 0 1 37 20"
                      fill="none"
                      stroke="var(--lime)"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: Math.min(1, activeCats / Math.max(activeCats, 4)) }}
                      transition={{ duration: 1.6, delay: 1.7, ease: EASE }}
                    />
                  </svg>
                  <div className="text-[2.1rem] font-medium leading-none tracking-[-0.04em] text-white sm:text-[2.5rem]">
                    <CountUp value={activeProducts.length} />
                  </div>
                  <p className="mt-2 text-[11px] text-white/60">
                    {language === 'ru' ? `Моделей · ${activeCats} категории` : `Model · ${activeCats} kategoriya`}
                  </p>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/15">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 1.6, delay: 1.75, ease: EASE }}
                      className="h-full rounded-full bg-[var(--lime)]"
                    />
                  </div>
                </motion.div>
              </div>

              {spotlight && (
                <motion.button
                  type="button"
                  onClick={() => onNavigate(`/product/${spotlight.slug}`)}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: .9, delay: 1.5, ease: EASE }}
                  className="glass-dark group grid grid-cols-[42%_1fr] gap-3 rounded-[24px] p-2.5 text-left"
                >
                  <div className="relative overflow-hidden rounded-[18px] bg-white/90">
                    {spotlight.images?.[0] && (
                      <img
                        src={spotlight.images[0]}
                        alt={getLoc(spotlight, 'title')}
                        className="h-full min-h-[150px] w-full object-contain p-2 transition-transform duration-700 group-hover:scale-110"
                      />
                    )}
                    <span className="absolute left-1/2 top-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[var(--ink)]/70 text-white opacity-0 backdrop-blur transition-opacity duration-300 group-hover:opacity-100">
                      <Play className="h-4 w-4 fill-current" />
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-col py-2 pr-2">
                    <p className="line-clamp-3 text-[15px] font-medium leading-snug tracking-[-0.01em] text-white">{getLoc(spotlight, 'title')}</p>
                    <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-white/55">{getLoc(spotlight, 'shortDesc')}</p>
                    <div className="mt-auto flex items-center gap-2 pt-3">
                      <span className="inline-flex h-8 items-center rounded-full bg-white px-3 text-[11px] font-semibold text-[var(--ink)]">{t('details')}</span>
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-[var(--ink)] transition-transform duration-500 group-hover:rotate-45">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </motion.button>
              )}
            </div>
          )}
        </motion.div>

        {/* Scroll cue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="pointer-events-none absolute bottom-5 left-1/2 z-20 hidden -translate-x-1/2 lg:block"
        >
          <div className="flex h-10 w-6 justify-center rounded-full border border-white/30 pt-2">
            <motion.span
              animate={{ y: [0, 12, 0], opacity: [1, .2, 1] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              className="h-2 w-1 rounded-full bg-white"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
};
