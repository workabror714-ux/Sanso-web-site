import React, { useState, useRef } from 'react';
import {
  ChevronRight, ShieldCheck, ShoppingBag, Phone, CheckCircle2, ZoomIn,
  Award, Download, Loader2
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';
import { ProductCard } from '../components/ProductCard';
import { Product } from '../types';
import { useSeo } from '../hooks/useSeo';
import { generateProductPdf } from '../lib/productPdf';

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

    // All-caps heading  e.g. "ISHLASH PRINSIPИ" or "SANSO SOLAR AFZALLIKLARI"
    if (isAllCapsLine(line)) {
      blocks.push({ kind: 'heading', text: line });
      continue;
    }

    blocks.push({ kind: 'para', text: line });
  }
  flushNumbered();

  return (
    <div className="space-y-3 text-sm">
      {blocks.map((b, i) => {
        if (b.kind === 'heading')
          return (
            <h4 key={i} className="font-bold uppercase tracking-wide text-xs text-[var(--teal-dark)] pt-4 pb-1 border-b border-[var(--border)] first:pt-0">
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
                  <span className="shrink-0 w-5 h-5 rounded-full bg-[var(--teal)]/10 text-[var(--teal-dark)] text-[10px] font-bold grid place-items-center mt-0.5 border border-[var(--teal)]/20">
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
  const { products, categories } = useData();

  const product = products.find(p => p.slug === slug || p.id === slug);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [zoomActive, setZoomActive] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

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
        brand: { '@type': 'Brand', name: 'SANSO' },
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
      ? `${getLoc(product, 'title')} — narxi va xususiyatlari | Солнечный водонагреватель SANSO`
      : 'SANSO solar suv isitgichlari',
    description: product ? (getLoc(product, 'shortDesc') || getLoc(product, 'title')) : undefined,
    path: product ? `/product/${product.slug}` : undefined,
    jsonLd: productJsonLd,
  });

  if (!product) {
    return (
      <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] pt-32 pb-20 text-center">
        <div className="max-w-md mx-auto p-8 card">
          <h2 className="text-xl font-bold mb-2">
            {language === 'ru' ? 'Товар не найден' : 'Mahsulot topilmadi'}
          </h2>
          <p className="text-xs text-[var(--muted)] mb-6">
            {language === 'ru' ? 'Запрошенный товар не существует или был удален.' : 'Ushbu mahsulot o‘chirilgan yoki mavjud emas.'}
          </p>
          <button
            onClick={() => onNavigate('/catalog')}
            className="btn-primary"
          >
            {t('catalog')}
          </button>
        </div>
      </div>
    );
  }

  const category = categories.find(c => c.id === product.categoryId);
  const relatedProducts = products
    .filter(p => p.id !== product.id && p.categoryId === product.categoryId)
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
      await generateProductPdf({ product, category, language, getLoc, formatPrice });
    } catch (err) {
      console.error('PDF generation failed:', err);
    } finally {
      setPdfLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] pt-28 pb-20">
      <div className="sanso-container">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-[var(--muted)] mb-8">
          <button onClick={() => onNavigate('/')} className="hover:text-[var(--ink)] transition-colors">
            {t('home')}
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-[var(--border-strong)]" />
          <button onClick={() => onNavigate('/catalog')} className="hover:text-[var(--ink)] transition-colors">
            {t('catalog')}
          </button>
          {category && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-[var(--border-strong)]" />
              <button
                onClick={() => onNavigate(`/catalog/${category.slug}`)}
                className="hover:text-[var(--ink)] transition-colors"
              >
                {getLoc(category, 'name')}
              </button>
            </>
          )}
          <ChevronRight className="w-3.5 h-3.5 text-[var(--border-strong)]" />
          <span className="text-[var(--teal-dark)] font-bold truncate max-w-[200px] sm:max-w-none">
            {getLoc(product, 'title')}
          </span>
        </div>

        {/* Top Product Hero Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 mb-16">

          {/* Gallery */}
          <div className="space-y-4">
            <div
              className={`relative h-[380px] sm:h-[500px] bg-[var(--teal-tint)] border border-[var(--border)] rounded-[14px] overflow-hidden ${zoomActive ? 'cursor-zoom-out' : 'group cursor-zoom-in'}`}
              onClick={(e) => {
                if (zoomActive) {
                  setZoomActive(false);
                  if (imgRef.current) { imgRef.current.style.transform = ''; imgRef.current.style.transformOrigin = ''; }
                } else {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = ((e.clientX - rect.left) / rect.width) * 100;
                  const y = ((e.clientY - rect.top) / rect.height) * 100;
                  setZoomActive(true);
                  if (imgRef.current) { imgRef.current.style.transformOrigin = `${x}% ${y}%`; imgRef.current.style.transform = 'scale(2.5)'; }
                }
              }}
              onMouseMove={(e) => {
                if (!zoomActive || !imgRef.current) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
                const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
                imgRef.current.style.transformOrigin = `${x}% ${y}%`;
              }}
              onMouseLeave={() => {
                if (zoomActive) { setZoomActive(false); if (imgRef.current) { imgRef.current.style.transform = ''; imgRef.current.style.transformOrigin = ''; } }
              }}
            >
              <img
                ref={imgRef}
                src={product.images?.[selectedImageIndex] || product.images?.[0] || '/images/products/sanso-bosimsiz-main.png'}
                alt={getLoc(product, 'title')}
                className="w-full h-full object-contain object-center p-5 sm:p-8"
                style={{}}
              />
              {!zoomActive && (
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                  <div className="bg-black/40 backdrop-blur-sm rounded-full p-3 shadow-xl">
                    <ZoomIn className="w-7 h-7 text-white" />
                  </div>
                </div>
              )}

              <div className="absolute top-4 left-4 flex gap-2 z-10">
                {product.specs?.[0]?.valueUz && (
                  <span className="badge bg-[var(--surface)] font-mono-num">
                    {getLoc(product.specs[0], 'value')}
                  </span>
                )}
                <span className={`badge ${product.inStock ? 'badge-teal' : 'badge-amber'}`}>
                  {product.inStock ? (language === 'ru' ? 'В наличии' : 'Sotuvda mavjud') : (language === 'ru' ? 'Под заказ' : 'Buyurtma berish')}
                </span>
              </div>
            </div>

            {/* Thumbnails */}
            {(product.images?.length || 0) > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-2">
                {product.images?.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`w-20 h-20 rounded-md overflow-hidden border-2 transition-all flex-shrink-0 ${
                      selectedImageIndex === idx ? 'border-[var(--teal)]' : 'border-[var(--border)] opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Product Summary Info */}
          <div className="space-y-6">

            <div>
              <span className="badge badge-amber mb-3">
                {category ? getLoc(category, 'name') : 'SANSO SOLAR'}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--ink)] tracking-[-0.01em] leading-snug">
                {getLoc(product, 'title')}
              </h1>
              <p className="text-xs sm:text-sm text-[var(--muted)] mt-3 leading-relaxed">
                {getLoc(product, 'shortDesc')}
              </p>
            </div>

            {/* Pricing Box */}
            <div className="p-5 rounded-[14px] bg-[var(--surface)] border border-[var(--border)] flex items-center justify-between">
              <div>
                <span className="text-xs text-[var(--muted)] block font-semibold uppercase tracking-wider">
                  {language === 'ru' ? 'Официальная цена:' : 'Rasmiy narx:'}
                </span>
                <span className="text-2xl sm:text-3xl font-mono-num font-bold text-[var(--amber)] mt-1 block">
                  {formatPrice(product.priceUZS)}
                </span>
              </div>

              <div className="text-right">
                <span className="text-xs text-[var(--muted)] block font-semibold uppercase tracking-wider">
                  {language === 'ru' ? 'Статус:' : 'Holati:'}
                </span>
                <span className="text-xs text-[var(--teal-dark)] font-bold block mt-1 flex items-center justify-end gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{language === 'ru' ? 'В наличии' : 'Mavjud'}</span>
                </span>
              </div>
            </div>

            {/* Main CTA Buttons */}
            <div className="space-y-3 pt-2">
              <button
                onClick={() => onOpenConsultation(product)}
                className="btn-primary w-full !min-h-[52px]"
                id={`btn-detail-order-${product.id}`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{language === 'ru' ? 'Отправить запрос' : 'So‘rov yuborish'}</span>
              </button>

              <button
                onClick={handleDownloadPdf}
                disabled={pdfLoading}
                className="btn-secondary w-full !min-h-[52px] disabled:opacity-70 disabled:cursor-wait"
                id={`btn-detail-pdf-${product.id}`}
              >
                {pdfLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>
                  {pdfLoading
                    ? (language === 'ru' ? 'Формируется PDF...' : 'PDF tayyorlanmoqda...')
                    : (language === 'ru' ? 'Скачать PDF о товаре' : 'Mahsulot haqida PDF yuklab olish')}
                </span>
              </button>

              <a
                href="tel:+998903455505"
                className="w-full min-h-[52px] flex items-center justify-center gap-3 rounded-xl border-2 border-[var(--amber)] py-3 px-4 text-xl sm:text-2xl font-mono-num font-bold text-[var(--amber)] hover:bg-[var(--amber)]/10 transition-all duration-200"
              >
                <Phone className="w-5 h-5 shrink-0" />
                +998 90 345 55 05
              </a>
            </div>


          </div>

        </div>

        {/* Detailed Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 border-t border-[var(--border)] pt-12">

          {/* Main Column */}
          <div className="lg:col-span-2 space-y-12">

            {/* MAHSULOT HAQIDA */}
            <section>
              <h2 className="text-xl font-bold text-[var(--ink)] mb-4 border-l-4 border-[var(--teal)] pl-3">
                {language === 'ru' ? 'О продукте' : 'Mahsulot haqida'}
              </h2>
              <div className="card p-6">
                <RichDescription text={getLoc(product, 'fullDesc')} />
              </div>
            </section>

            {/* TEXNIK XUSUSIYATLAR */}
            <section>
              <h2 className="text-xl font-bold text-[var(--ink)] mb-4 border-l-4 border-[var(--teal)] pl-3">
                {language === 'ru' ? 'Технические характеристики' : 'Texnik xususiyatlar'}
              </h2>
              <div className="card p-6">
                {product.specs?.map((spec, idx) => (
                  <div key={idx} className="spec-row">
                    <span className="spec-row-label">{getLoc(spec, 'key')}</span>
                    <span className="spec-row-value">{getLoc(spec, 'value')}</span>
                  </div>
                ))}
              </div>
            </section>

          </div>

          {/* Right Sidebar: Warranty & Service */}
          <div className="space-y-6">

            {/* KAFOLAT VA SERVIS */}
            <div className="card p-6 space-y-4 border-[var(--teal)]/40">
              <div className="flex items-center gap-3 text-[var(--teal-dark)]">
                <ShieldCheck className="w-6 h-6" />
                <h3 className="font-bold text-sm text-[var(--ink)]">
                  {language === 'ru' ? 'Гарантия и сервис' : 'Kafolat va servis'}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                {language === 'ru'
                  ? 'Уточняйте условия гарантии и обслуживания у специалиста Sanso Solar.'
                  : 'Kafolat va servis shartlarini Sanso Solar mutaxassisidan aniqlashtiring.'
                }
              </p>
              <div className="pt-2">
                <button
                  onClick={() => onOpenConsultation(product)}
                  className="btn-primary w-full"
                >
                  {language === 'ru' ? 'Связаться со специалистом' : 'Mutaxassis bilan bog‘lanish'}
                </button>
              </div>
            </div>

            {/* Order info note */}
            <div className="card p-6 space-y-3">
              <h4 className="font-bold text-xs uppercase tracking-wider text-[var(--amber)] flex items-center gap-2">
                <Award className="w-4 h-4" />
                <span>{language === 'ru' ? 'Представительство в Узбекистане' : "O'zbekistonda vakolatxona"}</span>
              </h4>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                {language === 'ru'
                  ? 'SANSO Solar — единственный официальный представитель в Узбекистане. Прямые поставки с завода-производителя.'
                  : "SANSO Solar — O'zbekistondagi yagona rasmiy vakil. Mahsulotlar to'g'ridan-to'g'ri zavod-ishlab chiqaruvchidan keltiriladi."
                }
              </p>
            </div>

          </div>

        </div>

        {/* RELATED PRODUCTS */}
        {relatedProducts.length > 0 && (
          <div className="mt-20 border-t border-[var(--border)] pt-12">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl font-extrabold text-[var(--ink)]">
                {language === 'ru' ? 'Похожие товары в этой категории' : 'O‘xshash mahsulotlar'}
              </h3>
              <button
                onClick={() => onNavigate(`/catalog/${category?.slug || ''}`)}
                className="text-xs font-bold text-[var(--teal-dark)] hover:text-[var(--teal)] flex items-center gap-1 uppercase tracking-wider"
              >
                <span>{language === 'ru' ? 'Смотреть все' : 'Barchasini ko‘rish'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedProducts.map((relProd) => (
                <ProductCard
                  key={relProd.id}
                  product={relProd}
                  onNavigate={onNavigate}
                  onOpenLead={(p) => onOpenConsultation(p)}
                />
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
