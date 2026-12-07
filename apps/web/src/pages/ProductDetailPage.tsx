import React, { useState, useRef } from 'react';
import {
  ChevronRight, ShieldCheck, ShoppingBag, Phone, CheckCircle2, ZoomIn,
  Award, Download, Loader2
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';
import { ProductCard } from '../components/ProductCard';
import { ArrowButton, FadeUp, SectionHeading } from '../components/ui';
import { motion, AnimatePresence } from 'motion/react';
import { Product } from '../types';
import { useSeo } from '../hooks/useSeo';
import { generateProductPdf } from '../lib/productPdf';
import { telHref } from '@sanso/shared/utils/links';

// ─── Smart description renderer ───────────────────────────────────────────────
// Parses fullDesc text that may contain:
//   • Emoji-led sections  →  icon + bold title + body text
//   • ALL-CAPS lines      →  subsection heading
//   • "1. text" entries   →  numbered step list
//   • Plain lines         →  paragraph
const RichDescription: React.FC<{ text: string }> = ({ text }) => {
  if (!text?.trim()) return null;

  // Numbered item with optional body paragraph on the next line
  type NumberedItem = { title: string; body?: string };
  type Block =
    | { kind: 'heading'; text: string }
    | { kind: 'para'; text: string }
    | { kind: 'emoji'; emoji: string; title: string; body: string }
    | { kind: 'numbered'; items: NumberedItem[] };

  // Insert a newline before every emoji so each emoji starts a new "line"
  const normalized = text
    .trim()
    .replace(/([\u{1F300}-\u{1F9FF}\u{2600}-\u{27BF}])/gu, '\n$1')
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean);

  const blocks: Block[] = [];
  let pending: NumberedItem[] = [];

  const flushNumbered = () => {
    if (pending.length) { blocks.push({ kind: 'numbered', items: [...pending] }); pending = []; }
  };

  const isEmojiLine  = (l: string) => /^[\u{1F300}-\u{1F9FF}\u{2600}-\u{27BF}]/u.test(l);
  const isAllCapsLine = (l: string) => /^[A-ZА-ЯЁ0-9\s'’-]{4,}$/.test(l) && l.length < 120;

  for (const line of normalized) {
    // Numbered list item  e.g. "1. Vakuumli..."
    const numM = line.match(/^(\d+)[.)]\s+(.+)/);
    if (numM) { pending.push({ title: numM[2] }); continue; }

    // Plain paragraph immediately after a numbered item → attach as its body
    // so that "1. Title\nBody text\n2. Title\nBody text" all stay in one <ol>
    if (pending.length > 0 && !pending[pending.length - 1].body
        && !isEmojiLine(line) && !isAllCapsLine(line)) {
      pending[pending.length - 1].body = line;
      continue;
    }

    flushNumbered();

    // Emoji-led section  e.g. "🌟 SAMARALI ISITISH Vakuumli..."
    const emojM = line.match(/^([\u{1F300}-\u{1F9FF}\u{2600}-\u{27BF}])\s*(.+)/u);
    if (emojM) {
      const rest = emojM[2];
      // Title = leading uppercase block (no lowercase a-z); body = the rest
      const splitM = rest.match(/^([^a-zа-яё]+?)\s+([a-zа-яё].*)$/s);
      blocks.push({
        kind: 'emoji',
        emoji: emojM[1],
        title: splitM ? splitM[1].trim() : rest.slice(0, 55).trim(),
        body: splitM ? splitM[2].trim() : rest.slice(55).trim(),
      });
      continue;
    }

    // All-caps heading  e.g. "ISHLASH PRINSIPИ" or "SUNSUV AFZALLIKLARI"
    if (isAllCapsLine(line)) {
      blocks.push({ kind: 'heading', text: line });
      continue;
    }

    blocks.push({ kind: 'para', text: line });
  }
  flushNumbered();

  return (
    <div className="space-y-3 text-[15px]">
      {blocks.map((b, i) => {
        if (b.kind === 'heading')
          return (
            <h4 key={i} className="text-base font-medium tracking-[-0.01em] text-[var(--ink)] pt-5 pb-2 border-b border-[var(--border)] first:pt-0">
              {b.text}
            </h4>
          );

        if (b.kind === 'para')
          return <p key={i} className="text-[var(--muted)] leading-relaxed">{b.text}</p>;

        if (b.kind === 'emoji')
          return (
            <div key={i} className="flex gap-3 items-start py-0.5">
              <span className="text-lg shrink-0 mt-0.5 leading-none">{b.emoji}</span>
              <div className="min-w-0">
                <span className="font-semibold text-[var(--ink)] block leading-snug text-sm">{b.title}</span>
                {b.body && <span className="text-[var(--muted)] block mt-0.5 leading-relaxed text-sm">{b.body}</span>}
              </div>
            </div>
          );

        if (b.kind === 'numbered')
          return (
            <ol key={i} className="space-y-3 mt-1">
              {b.items.map((item, j) => (
                <li key={j} className="flex gap-3 text-[var(--muted)]">
                  <span className="shrink-0 w-6 h-6 rounded-full bg-[var(--lime)] text-[var(--ink)] text-[11px] font-semibold grid place-items-center mt-0.5">
                    {j + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <span className="leading-relaxed font-medium text-[var(--ink)]">{item.title}</span>
                    {item.body && <p className="text-[var(--muted)] mt-0.5 leading-relaxed">{item.body}</p>}
                  </div>
                </li>
              ))}
            </ol>
          );

        return null;
      })}
    </div>
  );
};
// ──────────────────────────────────────────────────────────────────────────────

interface ProductDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
  onOpenConsultation: (product?: Product | null) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ slug, onNavigate, onOpenConsultation }) => {
  const { language, t, getLoc } = useLanguage();
  const { products, categories, settings, isLoading } = useData();

  const product = products.find(p => p.slug === slug || p.id === slug);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [zoomActive, setZoomActive] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const zoomRef = useRef<HTMLDivElement>(null);
  const lastPointerType = useRef('mouse');

  // useSeo must run on every render (Rules of Hooks) -- it cannot sit after
  // the "product not found" early return below, so it is called here first
  // with a safe fallback while `product` may still be undefined (data still
  // loading, or a genuinely bad slug).
  //
  // The Product JSON-LD below is what lets Google (including Google Business
  // Profile's automatic product detection) read the CURRENT name/price/stock
  // straight off this page, instead of whatever stale snapshot it picked up
  // before. Price is only included when one is actually set, so we never
  // publish a fake/zero price.
  const productJsonLd = product
    ? {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: getLoc(product, 'title'),
        description: getLoc(product, 'shortDesc') || getLoc(product, 'title'),
        ...(product.images?.length ? { image: product.images } : {}),
        brand: { '@type': 'Brand', name: 'SunSuv' },
        ...(product.priceUZS
          ? {
              offers: {
                '@type': 'Offer',
                url: `https://www.sanso-solar.uz/product/${product.slug}`,
                priceCurrency: 'UZS',
                price: String(product.priceUZS),
                availability:
                  product.inStock === false ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
                itemCondition: 'https://schema.org/NewCondition',
              },
            }
          : {}),
      }
    : undefined;

  useSeo({
    title: product
      ? `${getLoc(product, 'title')} — narxi va xususiyatlari | Солнечный водонагреватель SunSuv`
      : 'SunSuv solar suv isitgichlari',
    description: product ? (getLoc(product, 'shortDesc') || getLoc(product, 'title')) : undefined,
    path: product ? `/product/${product.slug}` : undefined,
    jsonLd: productJsonLd,
  });

  if (!product && isLoading) {
    return (
      <div className="min-h-screen bg-[var(--paper)] pt-32 pb-20 flex justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--teal)]" />
      </div>
    );
  }

  if (!product) {
    return (
      <section className="p-2 sm:p-3">
        <div className="flex min-h-[70vh] flex-col items-center justify-center rounded-[36px] bg-[var(--ink)] px-6 pt-24 text-center text-white">
          <h2 className="display text-4xl sm:text-5xl">
            {language === 'ru' ? 'Товар не найден' : 'Mahsulot topilmadi'}
          </h2>
          <p className="mt-3 text-sm text-white/55">
            {language === 'ru' ? 'Запрошенный товар не существует или был удален.' : 'Ushbu mahsulot o‘chirilgan yoki mavjud emas.'}
          </p>
          <div className="mt-8"><ArrowButton onClick={() => onNavigate('/catalog')}>{t('catalog')}</ArrowButton></div>
        </div>
      </section>
    );
  }

  const category = categories.find(c => c.id === product.categoryId);
  const relatedProducts = products
    .filter(p => p.id !== product.id && p.active !== false && p.categoryId === product.categoryId)
    .slice(0, 3);

  const formatPrice = (price: number | null | undefined) => {
    if (!price) return language === 'ru' ? 'Цена по запросу' : 'Narxi so‘rov bo‘yicha';
    return new Intl.NumberFormat(language === 'ru' ? 'ru-RU' : 'uz-UZ').format(price) + ' UZS';
  };

  // Generates a branded PDF "product sheet" (price, status, full description,
  // specs, contacts) entirely client-side so visitors can download it and
  // show it to someone else -- no server round-trip, no account needed.
  const handleDownloadPdf = async () => {
    if (pdfLoading) return;
    setPdfLoading(true);
    try {
      await generateProductPdf({ product, category, language, getLoc, formatPrice, phone: settings.phone1 });
    } catch (err) {
      console.error('PDF generation failed:', err);
    } finally {
      setPdfLoading(false);
    }
  };

  const images = product.images?.length ? product.images : [];
  const resetZoom = () => {
    setZoomActive(false);
    if (zoomRef.current) { zoomRef.current.style.transform = ''; zoomRef.current.style.transformOrigin = ''; }
  };
  const zoomAt = (e: React.PointerEvent<HTMLElement> | React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    if (!zoomActive) setZoomActive(true);
    if (zoomRef.current) {
      zoomRef.current.style.transformOrigin = `${x}% ${y}%`;
      zoomRef.current.style.transform = 'scale(2.2)';
    }
  };

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] pb-24">
      {/* ── Dark product hero ── */}
      <section className="p-2 sm:p-3">
        <div className="relative overflow-hidden rounded-[28px] bg-[var(--ink)] px-3 pb-3 pt-28 text-white sm:rounded-[36px] sm:px-4 sm:pb-4 sm:pt-32">
          <div className="pointer-events-none absolute -right-32 -top-32 h-[480px] w-[480px] rounded-full bg-[var(--lime)]/15 blur-[110px]" />
          <div className="relative mx-auto max-w-[84rem] px-2 sm:px-4">
            <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-white/50">
              <button onClick={() => onNavigate('/')} className="hover:text-white">{t('home')}</button>
              <ChevronRight className="h-3.5 w-3.5" />
              <button onClick={() => onNavigate('/catalog')} className="hover:text-white">{t('catalog')}</button>
              {category && (
                <>
                  <ChevronRight className="h-3.5 w-3.5" />
                  <button onClick={() => onNavigate(`/catalog/${category.slug}`)} className="hover:text-white">{getLoc(category, 'name')}</button>
                </>
              )}
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="max-w-[220px] truncate text-[var(--lime)] sm:max-w-none">{getLoc(product, 'title')}</span>
            </nav>
          </div>

          <div className="relative grid gap-3 lg:grid-cols-[1.1fr_.9fr]">
            {/* Gallery */}
            <div className="flex flex-col gap-3">
              <motion.div
                initial={{ opacity: 0, scale: .9, y: 40 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                className={`relative h-[380px] overflow-hidden rounded-[24px] bg-[var(--paper)] sm:h-[560px] ${zoomActive ? 'cursor-zoom-out' : 'group cursor-zoom-in'}`}
                // Kompyuterda: sichqoncha ustiga kelganda lupa kabi kattalashadi va kursorga ergashadi.
                onPointerEnter={(e) => { if (e.pointerType === 'mouse') zoomAt(e); }}
                onPointerMove={(e) => { if (e.pointerType === 'mouse' || zoomActive) zoomAt(e); }}
                onPointerLeave={(e) => { if (e.pointerType === 'mouse') resetZoom(); }}
                // Telefonda: bosish bilan yoqiladi / o'chiriladi.
                onPointerDown={(e) => { lastPointerType.current = e.pointerType; }}
                onClick={(e) => {
                  if (lastPointerType.current === 'mouse') return;
                  if (zoomActive) resetZoom(); else zoomAt(e);
                }}
              >
                <div className="absolute inset-x-[20%] bottom-10 h-12 rounded-full bg-black/10 blur-2xl" />
                <div
                  ref={zoomRef}
                  className="relative h-full w-full transition-transform duration-300 ease-out will-change-transform"
                >
                  <AnimatePresence mode="wait">
                    {images[selectedImageIndex] && (
                      <motion.img
                        key={selectedImageIndex}
                        ref={imgRef}
                        src={images[selectedImageIndex]}
                        alt={getLoc(product, 'title')}
                        // Sahifa ochilganda: rasm kattadan joyiga "zoom" bo'lib tushadi
                        initial={{ opacity: 0, scale: 1.35, filter: 'blur(14px)' }}
                        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, scale: .92, filter: 'blur(8px)' }}
                        transition={{ duration: 1.05, delay: .15, ease: [0.22, 1, 0.36, 1] }}
                        className="relative h-full w-full object-contain object-center p-6 sm:p-10"
                      />
                    )}
                  </AnimatePresence>
                </div>
                {!zoomActive && (
                  <div className="pointer-events-none absolute bottom-4 right-4 grid h-11 w-11 place-items-center rounded-full bg-[var(--ink)] text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <ZoomIn className="h-5 w-5" />
                  </div>
                )}
                <div className="absolute left-4 top-4 z-10 flex flex-wrap gap-2">
                  {product.specs?.[0]?.valueUz && <span className="badge !border-transparent">{getLoc(product.specs[0], 'value')}</span>}
                  <span className={`badge ${product.inStock ? 'badge-teal' : 'badge-amber'}`}>
                    {product.inStock ? (language === 'ru' ? 'В наличии' : 'Sotuvda mavjud') : (language === 'ru' ? 'Под заказ' : 'Buyurtma asosida')}
                  </span>
                </div>
              </motion.div>

              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => { resetZoom(); setSelectedImageIndex(idx); }}
                      className={`h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-[var(--paper)] p-1 ring-2 transition-all ${selectedImageIndex === idx ? 'ring-[var(--lime)]' : 'opacity-50 ring-transparent hover:opacity-100'}`}
                    >
                      <img src={img} alt="" className="h-full w-full rounded-xl object-contain" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Summary */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: .9, delay: .1, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col rounded-[24px] p-4 sm:p-8"
            >
              {category && <span className="kicker-dark self-start">{getLoc(category, 'name')}</span>}
              <h1 className="display mt-5 text-[2rem] sm:text-[2.8rem]">{getLoc(product, 'title')}</h1>
              {getLoc(product, 'shortDesc') && (
                <p className="mt-4 text-[15px] leading-relaxed text-white/60">{getLoc(product, 'shortDesc')}</p>
              )}

              <div className="glass mt-8 rounded-[22px] p-5">
                <span className="text-xs text-white/50">{language === 'ru' ? 'Цена' : 'Narxi'}</span>
                <div className="mt-1 flex flex-wrap items-end justify-between gap-3">
                  <span className="text-[2rem] font-medium leading-none tracking-[-0.04em] text-[var(--lime)] sm:text-[2.4rem]">{formatPrice(product.priceUZS)}</span>
                  <span className="inline-flex items-center gap-1.5 text-xs text-white/70">
                    <CheckCircle2 className="h-4 w-4 text-[var(--lime)]" />
                    {product.inStock ? (language === 'ru' ? 'В наличии' : 'Mavjud') : (language === 'ru' ? 'Под заказ' : 'Buyurtmaga')}
                  </span>
                </div>
              </div>

              <div className="mt-6 grid gap-3">
                <ArrowButton variant="lime" size="lg" onClick={() => onOpenConsultation(product)} id={`btn-detail-order-${product.id}`} className="w-full [&>span:first-child]:flex-1 [&>span:first-child]:justify-center">
                  <ShoppingBag className="mr-2 h-4 w-4" />
                  {language === 'ru' ? 'Отправить запрос' : 'So‘rov yuborish'}
                </ArrowButton>
                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    onClick={handleDownloadPdf}
                    disabled={pdfLoading}
                    className="btn-secondary-dark w-full disabled:cursor-wait disabled:opacity-70"
                    id={`btn-detail-pdf-${product.id}`}
                  >
                    {pdfLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                    <span>{pdfLoading ? (language === 'ru' ? 'Формируется...' : 'Tayyorlanmoqda...') : 'PDF'}</span>
                  </button>
                  {settings.phone1 && (
                    <a href={telHref(settings.phone1)} className="btn-secondary-dark w-full">
                      <Phone className="h-4 w-4 text-[var(--lime)]" />
                      <span className="font-mono-num">{settings.phone1}</span>
                    </a>
                  )}
                </div>
              </div>

              {(product.specs?.length || 0) > 0 && (
                <div className="mt-auto pt-8">
                  {product.specs!.slice(0, 4).map((spec, idx) => (
                    <div key={idx} className="spec-row spec-row-dark">
                      <span className="spec-row-label">{getLoc(spec, 'key')}</span>
                      <span className="spec-row-value">{getLoc(spec, 'value')}</span>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Details ── */}
      <div className="sanso-container mt-16 grid gap-4 sm:mt-24 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {getLoc(product, 'fullDesc') && (
            <FadeUp>
              <section className="rounded-[28px] bg-white p-6 sm:p-9">
                <h2 className="display mb-6 text-[1.8rem] sm:text-[2.2rem]">{language === 'ru' ? 'О продукте' : 'Mahsulot haqida'}</h2>
                <RichDescription text={getLoc(product, 'fullDesc')} />
              </section>
            </FadeUp>
          )}
          {(product.specs?.length || 0) > 0 && (
            <FadeUp i={1}>
              <section className="rounded-[28px] bg-white p-6 sm:p-9">
                <h2 className="display mb-4 text-[1.8rem] sm:text-[2.2rem]">{language === 'ru' ? 'Технические характеристики' : 'Texnik xususiyatlar'}</h2>
                {product.specs?.map((spec, idx) => (
                  <div key={idx} className="spec-row">
                    <span className="spec-row-label">{getLoc(spec, 'key')}</span>
                    <span className="spec-row-value">{getLoc(spec, 'value')}</span>
                  </div>
                ))}
              </section>
            </FadeUp>
          )}
        </div>

        <div className="space-y-4 lg:sticky lg:top-28 lg:self-start">
          <FadeUp i={2}>
            <div className="rounded-[28px] bg-[var(--lime)] p-6 sm:p-7">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-[var(--ink)] text-[var(--lime)]"><ShieldCheck className="h-5 w-5" /></span>
              <h3 className="mt-8 text-[1.4rem] font-medium tracking-[-0.02em]">{language === 'ru' ? 'Гарантия и сервис' : 'Kafolat va servis'}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink)]/70">
                {language === 'ru'
                  ? 'Уточняйте условия гарантии и обслуживания у специалиста SunSuv.'
                  : 'Kafolat va servis shartlarini SunSuv mutaxassisidan aniqlashtiring.'}
              </p>
              <div className="mt-6">
                <ArrowButton variant="dark" onClick={() => onOpenConsultation(product)}>
                  {language === 'ru' ? 'Связаться' : 'Bog‘lanish'}
                </ArrowButton>
              </div>
            </div>
          </FadeUp>
          <FadeUp i={3}>
            <div className="rounded-[28px] bg-white p-6 sm:p-7">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-[var(--paper)]"><Award className="h-5 w-5" /></span>
              <h4 className="mt-6 text-[1.1rem] font-medium tracking-[-0.02em]">{language === 'ru' ? 'Официальный представитель' : 'Rasmiy vakil'}</h4>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                {language === 'ru'
                  ? 'Прямые поставки с завода-производителя.'
                  : 'Mahsulotlar to‘g‘ridan-to‘g‘ri zavod-ishlab chiqaruvchidan keltiriladi.'}
              </p>
            </div>
          </FadeUp>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <div className="sanso-container mt-24">
          <SectionHeading
            kicker={t('relatedProducts')}
            title={language === 'ru' ? 'Похожие товары' : 'O‘xshash mahsulotlar'}
            action={<ArrowButton variant="dark" onClick={() => onNavigate(`/catalog/${category?.slug || ''}`)}>{language === 'ru' ? 'Смотреть все' : 'Barchasini ko‘rish'}</ArrowButton>}
          />
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.map((relProd, i) => (
              <FadeUp key={relProd.id} i={i}>
                <ProductCard product={relProd} onNavigate={onNavigate} onOpenLead={(p) => onOpenConsultation(p)} showSpecs={false} />
              </FadeUp>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
