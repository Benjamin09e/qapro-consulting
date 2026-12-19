'use client';

import * as React from 'react';
import { Card } from '@qapro/ui';

interface TimestampedItem {
  createdAt?: string | Date;
}

export interface AdminDashboardChartsProps {
  locale: string;
  applications: TimestampedItem[];
  leads: TimestampedItem[];
  audits: TimestampedItem[];
  messages: TimestampedItem[];
  profilesCount: number;
  jobsCount: number;
}

interface MonthBucket {
  key: string;
  label: string;
  applications: number;
  leads: number;
  audits: number;
  messages: number;
}

function buildMonthlySeries(
  locale: string,
  applications: TimestampedItem[],
  leads: TimestampedItem[],
  audits: TimestampedItem[],
  messages: TimestampedItem[]
): MonthBucket[] {
  const now = new Date();
  const buckets: MonthBucket[] = [];
  const formatter = new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'fr-FR', {
    month: 'short',
  });

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    buckets.push({
      key,
      label: formatter.format(d),
      applications: 0,
      leads: 0,
      audits: 0,
      messages: 0,
    });
  }

  const map = new Map(buckets.map((b) => [b.key, b]));
  const addItems = (
    items: TimestampedItem[],
    field: 'applications' | 'leads' | 'audits' | 'messages'
  ) => {
    for (const item of items) {
      if (!item.createdAt) continue;
      const d = new Date(item.createdAt);
      if (Number.isNaN(d.getTime())) continue;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const bucket = map.get(key);
      if (bucket) bucket[field] += 1;
    }
  };

  addItems(applications, 'applications');
  addItems(leads, 'leads');
  addItems(audits, 'audits');
  addItems(messages, 'messages');

  return buckets;
}

function buildSmoothPath(points: Array<{ x: number; y: number }>): string {
  const first = points[0];
  if (!first) return '';
  if (points.length === 1) return `M ${first.x} ${first.y}`;

  let path = `M ${first.x} ${first.y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    if (!p0 || !p1) continue;
    const midX = (p0.x + p1.x) / 2;
    path += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return path;
}

function buildAreaPath(
  points: Array<{ x: number; y: number }>,
  baselineY: number
): string {
  const first = points[0];
  const last = points[points.length - 1];
  if (!first || !last) return '';
  const line = buildSmoothPath(points);
  return `${line} L ${last.x} ${baselineY} L ${first.x} ${baselineY} Z`;
}

export function AdminDashboardCharts({
  locale,
  applications,
  leads,
  audits,
  messages,
  profilesCount,
  jobsCount,
}: AdminDashboardChartsProps) {
  const isEn = locale === 'en';
  const [hoveredIdx, setHoveredIdx] = React.useState<number | null>(null);

  const series = React.useMemo(
    () => buildMonthlySeries(locale, applications, leads, audits, messages),
    [locale, applications, leads, audits, messages]
  );

  const maxVal = React.useMemo(() => {
    let m = 4;
    for (const b of series) {
      m = Math.max(m, b.applications, b.leads, b.audits, b.messages);
    }
    return Math.ceil(m * 1.15);
  }, [series]);

  const width = 640;
  const height = 240;
  const padLeft = 36;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 32;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const baselineY = padTop + plotH;

  const getPoints = (key: 'applications' | 'leads' | 'audits' | 'messages') =>
    series.map((b, idx) => {
      const x = padLeft + (series.length > 1 ? (idx / (series.length - 1)) * plotW : plotW / 2);
      const y = baselineY - (b[key] / maxVal) * plotH;
      return { x, y, value: b[key] };
    });

  const appPts = getPoints('applications');
  const leadPts = getPoints('leads');
  const auditPts = getPoints('audits');
  const msgPts = getPoints('messages');

  const lines = [
    {
      key: 'applications',
      label: isEn ? 'Applications' : 'Candidatures',
      color: '#6366f1',
      pts: appPts,
    },
    {
      key: 'leads',
      label: isEn ? 'Leads' : 'Demandes entreprises',
      color: '#10b981',
      pts: leadPts,
    },
    {
      key: 'audits',
      label: isEn ? 'Site Audits' : 'Audits Flash',
      color: '#f59e0b',
      pts: auditPts,
    },
    {
      key: 'messages',
      label: isEn ? 'Messages' : 'Messages',
      color: '#ec4899',
      pts: msgPts,
    },
  ] as const;

  const distribution = [
    { label: isEn ? 'Applications' : 'Candidatures', count: applications.length, color: '#6366f1' },
    { label: isEn ? 'Leads' : 'Entreprises', count: leads.length, color: '#10b981' },
    { label: isEn ? 'Audits' : 'Audits', count: audits.length, color: '#f59e0b' },
    { label: isEn ? 'Profiles' : 'Profils', count: profilesCount, color: '#06b6d4' },
    { label: isEn ? 'Jobs' : 'Offres', count: jobsCount, color: '#8b5cf6' },
    { label: isEn ? 'Messages' : 'Messages', count: messages.length, color: '#ec4899' },
  ];

  const totalDist = distribution.reduce((acc, item) => acc + item.count, 0);
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="p-5 lg:col-span-2">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold">
              {isEn ? 'Activity Trends (6 months)' : 'Évolution de l’activité (6 mois)'}
            </h2>
            <p className="text-xs text-muted-foreground">
              {isEn
                ? 'Monthly volume of applications, leads, audits, and messages'
                : 'Volume mensuel des candidatures, leads, audits et messages'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            {lines.map((l) => (
              <span key={l.key} className="inline-flex items-center gap-1.5 text-muted-foreground">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: l.color }}
                />
                {l.label}
              </span>
            ))}
          </div>
        </div>

        <div className="relative w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="h-60 w-full min-w-[460px] select-none"
            role="img"
            aria-label={isEn ? 'Activity trends chart' : 'Graphique d’évolution de l’activité'}
          >
            <defs>
              {lines.map((l) => (
                <linearGradient
                  key={l.key}
                  id={`grad-${l.key}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor={l.color} stopOpacity="0.24" />
                  <stop offset="100%" stopColor={l.color} stopOpacity="0.01" />
                </linearGradient>
              ))}
            </defs>

            {/* Horizontal grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
              const y = baselineY - ratio * plotH;
              const tickVal = Math.round(ratio * maxVal);
              return (
                <g key={ratio}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={width - padRight}
                    y2={y}
                    stroke="currentColor"
                    strokeOpacity="0.08"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-muted-foreground text-[10px]"
                  >
                    {tickVal}
                  </text>
                </g>
              );
            })}

            {/* Area fills & smooth curves */}
            {lines.map((l) => (
              <g key={l.key}>
                <path
                  d={buildAreaPath(l.pts, baselineY)}
                  fill={`url(#grad-${l.key})`}
                />
                <path
                  d={buildSmoothPath(l.pts)}
                  fill="none"
                  stroke={l.color}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            ))}

            {/* Hover vertical guide & points */}
            {hoveredIdx !== null && appPts[hoveredIdx] && (
              <line
                x1={appPts[hoveredIdx].x}
                y1={padTop}
                x2={appPts[hoveredIdx].x}
                y2={baselineY}
                stroke="currentColor"
                strokeOpacity="0.2"
                strokeWidth="1"
              />
            )}

            {lines.map((l) =>
              l.pts.map((pt, idx) => (
                <circle
                  key={`${l.key}-${idx}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={hoveredIdx === idx ? 4.5 : 3}
                  fill={l.color}
                  stroke="var(--background, #ffffff)"
                  strokeWidth="1.5"
                  className="transition-all duration-150"
                />
              ))
            )}

            {/* X-axis labels & invisible hover columns */}
            {series.map((b, idx) => {
              const pt = appPts[idx];
              if (!pt) return null;
              const x = pt.x;
              const colW = plotW / Math.max(series.length - 1, 1);
              return (
                <g key={b.key}>
                  <text
                    x={x}
                    y={height - 8}
                    textAnchor="middle"
                    className="fill-muted-foreground text-[11px] font-medium capitalize"
                  >
                    {b.label}
                  </text>
                  <rect
                    x={x - colW / 2}
                    y={padTop}
                    width={colW}
                    height={plotH}
                    fill="transparent"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="cursor-pointer"
                  />
                </g>
              );
            })}
          </svg>

          {hoveredIdx !== null && series[hoveredIdx] && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2 text-xs">
              <span className="font-bold capitalize">{series[hoveredIdx].label}</span>
              <div className="flex flex-wrap gap-3">
                {lines.map((l) => (
                  <span key={l.key} className="inline-flex items-center gap-1.5">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: l.color }}
                    />
                    <span className="text-muted-foreground">{l.label}:</span>
                    <span className="font-semibold">{l.pts[hoveredIdx]?.value ?? 0}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </Card>

      <Card className="flex flex-col justify-between p-5">
        <div>
          <h2 className="text-sm font-bold">
            {isEn ? 'Platform Distribution' : 'Répartition globale'}
          </h2>
          <p className="text-xs text-muted-foreground">
            {isEn ? 'Total records by category' : 'Volume total par catégorie'}
          </p>
        </div>

        <div className="my-4 flex items-center justify-center">
          <div className="relative flex h-36 w-36 items-center justify-center">
            <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.08"
                strokeWidth="16"
              />
              {totalDist > 0 &&
                distribution.map((item) => {
                  const pct = item.count / totalDist;
                  const dash = pct * circumference;
                  const offset = cumulativeOffset;
                  cumulativeOffset += dash;
                  if (item.count === 0) return null;
                  return (
                    <circle
                      key={item.label}
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="none"
                      stroke={item.color}
                      strokeWidth="16"
                      strokeDasharray={`${dash} ${circumference - dash}`}
                      strokeDashoffset={-offset}
                      strokeLinecap="butt"
                    />
                  );
                })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-extrabold">{totalDist}</span>
              <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                {isEn ? 'Total' : 'Total'}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          {distribution.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/20 px-2.5 py-1.5"
            >
              <span className="flex items-center gap-1.5 truncate text-muted-foreground">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="truncate">{item.label}</span>
              </span>
              <span className="font-bold">{item.count}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
