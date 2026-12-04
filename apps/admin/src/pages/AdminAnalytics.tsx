import React, { useEffect, useMemo, useState } from 'react';
import {
  Users, Eye, Clock, LogOut as BounceIcon, TrendingUp, TrendingDown,
  Loader2, RefreshCw, Smartphone, Tablet, Monitor, Globe2,
} from 'lucide-react';
import { adminHeaders } from '../lib/adminAuth';
import { useData } from '../context/DataContext';
import { Product, Category } from '@sanso/shared/types';

type RangeKey = '7d' | '30d' | '90d';

interface AnalyticsSummary {
  uniqueVisitors: number;
  uniqueVisitorsDeltaPct: number | null;
  sessions: number;
  pageViews: number;
  pageViewsDeltaPct: number | null;
  avgDurationSeconds: number | null;
  bounceRatePct: number | null;
  newVisitors: number;
  returningVisitors: number;
}

interface AnalyticsResponse {
  range: RangeKey;
  summary: AnalyticsSummary;
  timeseries: { date: string; visitors: number; pageViews: number }[];
  topPages: { path: string; views: number; uniqueVisitors: number; avgDurationSeconds: number | null }[];
  devices: { deviceType: string; count: number }[];
  durationBuckets: { bucket: string; count: number }[];
  referrers: { source: string; sessions: number }[];
}

const RANGE_OPTIONS: { key: RangeKey; label: string }[] = [
  { key: '7d', label: '7 кун' },
  { key: '30d', label: '30 кун' },
  { key: '90d', label: '90 кун' },
];

const TABS = ['overview', 'visitors', 'duration', 'pages'] as const;
type TabKey = (typeof TABS)[number];

const TAB_LABELS: Record<TabKey, string> = {
  overview: 'Обзор',
  visitors: 'Посетители',
  duration: 'Время на сайте',
  pages: 'Популярные страницы',
};

function formatDuration(seconds: number | null): string {
  if (seconds == null) return '—';
  if (seconds < 60) return `${seconds} сек`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s > 0 ? `${m} мин ${s} сек` : `${m} мин`;
}

function formatDate(iso: string): string {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' });
}

const DeviceIcon: React.FC<{ type: string; className?: string }> = ({ type, className }) => {
  if (type === 'mobile') return <Smartphone className={className} />;
  if (type === 'tablet') return <Tablet className={className} />;
  return <Monitor className={className} />;
};

const DEVICE_LABELS: Record<string, string> = {
  mobile: 'Телефон',
  tablet: 'Планшет',
  desktop: 'Компьютер',
};

/** Delta badge used on the KPI cards — green up, red down, hidden when there's no prior period to compare to. */
const DeltaBadge: React.FC<{ pct: number | null }> = ({ pct }) => {
  if (pct == null) return null;
  const isUp = pct >= 0;
  const Icon = isUp ? TrendingUp : TrendingDown;
  return (
    <span className={`text-[11px] font-bold flex items-center gap-1 ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
      <Icon className="w-3 h-3" />
      {isUp ? '+' : ''}{pct}%
    </span>
  );
};

/** Lightweight inline-SVG area chart — avoids pulling in a charting library for one graph. */
const TimeseriesChart: React.FC<{ data: { date: string; visitors: number; pageViews: number }[] }> = ({ data }) => {
  const width = 100;
  const height = 36;
  const maxVisitors = Math.max(1, ...data.map((d) => d.visitors));

  const points = data.map((d, i) => {
    const x = data.length > 1 ? (i / (data.length - 1)) * width : 0;
    const y = height - (d.visitors / maxVisitors) * height;
    return { x, y };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;

  return (
    <div className="space-y-2">
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="w-full h-40 overflow-visible">
        <path d={areaPath} fill="#064E3B" fillOpacity="0.35" stroke="none" />
        <path d={linePath} fill="none" stroke="#10B981" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="0.8" fill="#F59E0B" vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      <div className="flex justify-between text-[10px] text-zinc-500">
        <span>{data[0] ? formatDate(data[0].date) : ''}</span>
        <span>{data[data.length - 1] ? formatDate(data[data.length - 1].date) : ''}</span>
      </div>
    </div>
  );
};

/** Simple horizontal-bar row used across several tabs (devices, referrers, duration buckets). */
const BarRow: React.FC<{ label: string; value: number; max: number; icon?: React.ReactNode; suffix?: string }> = ({ label, value, max, icon, suffix }) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between text-xs">
      <span className="flex items-center gap-1.5 text-zinc-300 font-semibold">
        {icon}
        {label}
      </span>
      <span className="text-zinc-400 font-mono">{value}{suffix || ''}</span>
    </div>
    <div className="h-1.5 bg-black/60 w-full">
      <div
        className="h-full bg-[#064E3B]"
        style={{ width: `${max > 0 ? Math.max(3, Math.round((value / max) * 100)) : 0}%` }}
      />
    </div>
  </div>
);

const KpiCard: React.FC<{ label: string; value: string; icon: React.ReactNode; accent: string; delta?: number | null; hint?: string }> = ({ label, value, icon, accent, delta, hint }) => (
  <div className="p-5 bg-black/40 border border-white/10 space-y-2">
    <div className="flex items-center justify-between text-zinc-400 text-xs font-semibold">
      <span>{label}</span>
      <span className={accent}>{icon}</span>
    </div>
    <div className="flex items-end justify-between gap-2">
      <p className="text-3xl font-bold text-white font-mono">{value}</p>
      {delta !== undefined && <DeltaBadge pct={delta ?? null} />}
    </div>
    {hint && <span className="text-[11px] text-zinc-500 block font-medium">{hint}</span>}
  </div>
);

export const AdminAnalytics: React.FC = () => {
  const { products, categories } = useData();
  const [range, setRange] = useState<RangeKey>('7d');
  const [tab, setTab] = useState<TabKey>('overview');
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async (r: RangeKey) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/analytics?range=${r}`, { headers: adminHeaders() });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.error || 'Статистикани олишда хатолик.');
      setData(json);
    } catch (e: any) {
      setError(e.message || 'Статистикани олишда хатолик.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(range);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range]);

  // Turns a raw tracked path ("/product/bosimsiz-400l") into a readable
  // label using the same product/category data already loaded for the rest
  // of the admin panel — so "top pages" reads as business info, not URLs.
  const describePath = useMemo(() => {
    const productBySlug = new Map<string, Product>(products.map((p) => [p.slug, p]));
    const categoryBySlug = new Map<string, Category>(categories.map((c) => [c.slug, c]));
    return (path: string): string => {
      if (path === '/') return 'Главная страница';
      if (path === '/catalog') return 'Каталог (все категории)';
      if (path === '/services') return 'Услуги';
      if (path === '/projects') return 'Реализованные проекты';
      if (path === '/about') return 'О компании';
      if (path === '/contact') return 'Контакты';
      if (path.startsWith('/product/')) {
        const slug = path.replace('/product/', '');
        const p = productBySlug.get(slug);
        return p ? `Товар: ${p.titleRu}` : path;
      }
      if (path.startsWith('/catalog/')) {
        const slug = path.replace('/catalog/', '');
        const c = categoryBySlug.get(slug);
        return c ? `Категория: ${c.nameRu}` : path;
      }
      return path;
    };
  }, [products, categories]);

  const maxDeviceCount = data ? Math.max(1, ...data.devices.map((d) => d.count)) : 1;
  const maxReferrerSessions = data ? Math.max(1, ...data.referrers.map((r) => r.sessions)) : 1;
  const maxDurationBucket = data ? Math.max(1, ...data.durationBuckets.map((b) => b.count)) : 1;
  const maxPageViews = data ? Math.max(1, ...data.topPages.map((p) => p.views)) : 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-editorial font-light text-white italic">Статистика сайта</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Посещаемость sanso-solar.uz: посетители, время на сайте и популярные страницы.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex bg-black/60 border border-white/10">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                onClick={() => setRange(opt.key)}
                className={`px-3 py-2 text-[11px] font-bold uppercase tracking-wider transition-colors ${
                  range === opt.key ? 'bg-[#064E3B] text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => load(range)}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-2 bg-black/60 border border-white/10 hover:border-[#064E3B] font-bold text-white uppercase tracking-wider text-[10px]"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-1 border-b border-white/10 pb-0">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors ${
              tab === t ? 'border-[#F59E0B] text-white' : 'border-transparent text-zinc-500 hover:text-zinc-300'
            }`}
          >
            {TAB_LABELS[t]}
          </button>
        ))}
      </div>

      {error && <div className="p-3 bg-rose-950/40 border border-rose-800 text-rose-300 text-xs">{error}</div>}

      {loading && !data ? (
        <div className="flex items-center gap-2 text-zinc-400 py-16 justify-center text-xs">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Загрузка статистики...</span>
        </div>
      ) : !data ? null : (
        <>
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <KpiCard
                  label="Уникальные посетители"
                  value={String(data.summary.uniqueVisitors)}
                  icon={<Users className="w-4 h-4" />}
                  accent="text-emerald-400"
                  delta={data.summary.uniqueVisitorsDeltaPct}
                  hint="По сравнению с прошлым периодом"
                />
                <KpiCard
                  label="Просмотры страниц"
                  value={String(data.summary.pageViews)}
                  icon={<Eye className="w-4 h-4" />}
                  accent="text-blue-400"
                  delta={data.summary.pageViewsDeltaPct}
                  hint={`${data.summary.sessions} сессий всего`}
                />
                <KpiCard
                  label="Среднее время на сайте"
                  value={formatDuration(data.summary.avgDurationSeconds)}
                  icon={<Clock className="w-4 h-4" />}
                  accent="text-amber-400"
                  hint="На одну страницу"
                />
                <KpiCard
                  label="Показатель отказов"
                  value={data.summary.bounceRatePct != null ? `${data.summary.bounceRatePct}%` : '—'}
                  icon={<BounceIcon className="w-4 h-4" />}
                  accent="text-rose-400"
                  hint="Ушли после 1 страницы"
                />
              </div>

              <div className="bg-black/40 border border-white/10 p-6 space-y-4">
                <h3 className="text-xs font-bold uppercase text-zinc-300 tracking-wider">
                  Уникальные посетители по дням
                </h3>
                <TimeseriesChart data={data.timeseries} />
              </div>
            </div>
          )}

          {tab === 'visitors' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-black/40 border border-white/10 p-6 space-y-4">
                <h3 className="text-xs font-bold uppercase text-zinc-300 tracking-wider">Новые и вернувшиеся</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-black/60 border border-white/10 text-center">
                    <span className="text-zinc-500 font-bold block uppercase text-[10px]">Новые</span>
                    <span className="text-lg font-bold text-emerald-400 block mt-1">{data.summary.newVisitors}</span>
                  </div>
                  <div className="p-3 bg-black/60 border border-white/10 text-center">
                    <span className="text-zinc-500 font-bold block uppercase text-[10px]">Вернувшиеся</span>
                    <span className="text-lg font-bold text-blue-400 block mt-1">{data.summary.returningVisitors}</span>
                  </div>
                </div>

                <h3 className="text-xs font-bold uppercase text-zinc-300 tracking-wider pt-2">Устройства</h3>
                <div className="space-y-3">
                  {data.devices.length === 0 ? (
                    <p className="text-zinc-500 text-xs">Нет данных за этот период.</p>
                  ) : (
                    data.devices.map((d) => (
                      <BarRow
                        key={d.deviceType}
                        label={DEVICE_LABELS[d.deviceType] || d.deviceType}
                        value={d.count}
                        max={maxDeviceCount}
                        icon={<DeviceIcon type={d.deviceType} className="w-3.5 h-3.5" />}
                      />
                    ))
                  )}
                </div>
              </div>

              <div className="bg-black/40 border border-white/10 p-6 space-y-4">
                <h3 className="text-xs font-bold uppercase text-zinc-300 tracking-wider">Источники трафика</h3>
                <div className="space-y-3">
                  {data.referrers.length === 0 ? (
                    <p className="text-zinc-500 text-xs">Нет данных за этот период.</p>
                  ) : (
                    data.referrers.map((r) => (
                      <BarRow
                        key={r.source}
                        label={r.source}
                        value={r.sessions}
                        max={maxReferrerSessions}
                        icon={<Globe2 className="w-3.5 h-3.5" />}
                      />
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {tab === 'duration' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <KpiCard
                  label="Среднее время на странице"
                  value={formatDuration(data.summary.avgDurationSeconds)}
                  icon={<Clock className="w-4 h-4" />}
                  accent="text-amber-400"
                />
                <KpiCard
                  label="Показатель отказов"
                  value={data.summary.bounceRatePct != null ? `${data.summary.bounceRatePct}%` : '—'}
                  icon={<BounceIcon className="w-4 h-4" />}
                  accent="text-rose-400"
                  hint="Посетители, ушедшие после 1 страницы"
                />
              </div>

              <div className="bg-black/40 border border-white/10 p-6 space-y-4">
                <h3 className="text-xs font-bold uppercase text-zinc-300 tracking-wider">
                  Распределение по времени на странице
                </h3>
                <div className="space-y-3">
                  {data.durationBuckets.every((b) => b.count === 0) ? (
                    <p className="text-zinc-500 text-xs">Пока недостаточно данных.</p>
                  ) : (
                    data.durationBuckets.map((b) => (
                      <BarRow key={b.bucket} label={b.bucket} value={b.count} max={maxDurationBucket} />
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {tab === 'pages' && (
            <div className="bg-black/40 border border-white/10 space-y-4 p-6">
              <h3 className="text-xs font-bold uppercase text-zinc-300 tracking-wider">
                Самые популярные страницы
              </h3>
              {data.topPages.length === 0 ? (
                <p className="text-zinc-500 text-xs py-6 text-center">Пока нет данных за этот период.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-zinc-300">
                    <thead className="bg-black/80 text-zinc-400 uppercase text-[10px] tracking-wider border-b border-white/10">
                      <tr>
                        <th className="p-3">Страница</th>
                        <th className="p-3 text-right">Просмотры</th>
                        <th className="p-3 text-right">Посетители</th>
                        <th className="p-3 text-right">Ср. время</th>
                        <th className="p-3 w-32"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {data.topPages.map((p) => (
                        <tr key={p.path} className="hover:bg-white/5 transition-colors">
                          <td className="p-3 font-bold text-white">
                            {describePath(p.path)}
                            <span className="block text-[10px] text-zinc-500 font-normal mt-0.5">{p.path}</span>
                          </td>
                          <td className="p-3 text-right font-mono">{p.views}</td>
                          <td className="p-3 text-right font-mono">{p.uniqueVisitors}</td>
                          <td className="p-3 text-right font-mono">{formatDuration(p.avgDurationSeconds)}</td>
                          <td className="p-3">
                            <div className="h-1.5 bg-black/60 w-full">
                              <div
                                className="h-full bg-[#064E3B]"
                                style={{ width: `${Math.max(3, Math.round((p.views / maxPageViews) * 100))}%` }}
                              />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};
