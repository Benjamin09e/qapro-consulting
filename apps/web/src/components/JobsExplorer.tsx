'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  JOB_DURATIONS,
  JOB_DURATION_LABELS,
  JOB_MODES,
  JOB_MODE_LABELS,
  SKILLS,
  type JobDTO,
  type PaginatedResponse,
} from '@qapro/shared';
import { Badge, Card, Skeleton } from '@qapro/ui';
import { apiFetch } from '@/lib/api';

export function JobsExplorer({ initialData }: { initialData: PaginatedResponse<JobDTO> }) {
  const [data, setData] = React.useState<PaginatedResponse<JobDTO>>(initialData);
  const [loading, setLoading] = React.useState(false);
  const [q, setQ] = React.useState('');
  const [skill, setSkill] = React.useState('');
  const [duration, setDuration] = React.useState('');
  const [mode, setMode] = React.useState('');
  const [location, setLocation] = React.useState('');
  const [tjmMin, setTjmMin] = React.useState('');
  const [page, setPage] = React.useState(1);

  const isFirstRender = React.useRef(true);

  React.useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (q) params.set('q', q);
        if (skill) params.set('skill', skill);
        if (duration) params.set('duration', duration);
        if (mode) params.set('mode', mode);
        if (location) params.set('location', location);
        if (tjmMin) params.set('tjmMin', tjmMin);
        params.set('page', String(page));

        const result = await apiFetch<PaginatedResponse<JobDTO>>(`/jobs?${params.toString()}`);
        setData(result);
      } catch {
        // Keep current list on transient error
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [q, skill, duration, mode, location, tjmMin, page]);

  return (
    <div className="space-y-6">
      <Card className="p-4 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setPage(1);
              setQ(e.target.value);
            }}
            placeholder="Rechercher (titre, outil…)"
            aria-label="Rechercher une mission"
            className="rounded-xl border border-border bg-background px-3 py-2 text-sm lg:col-span-2"
          />
          <select
            value={skill}
            onChange={(e) => {
              setPage(1);
              setSkill(e.target.value);
            }}
            aria-label="Filtrer par compétence"
            className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="">Toutes compétences</option>
            {SKILLS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            value={duration}
            onChange={(e) => {
              setPage(1);
              setDuration(e.target.value);
            }}
            aria-label="Filtrer par durée"
            className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="">Toutes durées</option>
            {JOB_DURATIONS.map((d) => (
              <option key={d} value={d}>{JOB_DURATION_LABELS[d]}</option>
            ))}
          </select>
          <select
            value={mode}
            onChange={(e) => {
              setPage(1);
              setMode(e.target.value);
            }}
            aria-label="Filtrer par télétravail"
            className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="">Tous modes</option>
            {JOB_MODES.map((m) => (
              <option key={m} value={m}>{JOB_MODE_LABELS[m]}</option>
            ))}
          </select>
          <input
            type="number"
            value={tjmMin}
            onChange={(e) => {
              setPage(1);
              setTjmMin(e.target.value);
            }}
            placeholder="TJM min (€)"
            aria-label="TJM minimum"
            className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
          />
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <input
            type="text"
            value={location}
            onChange={(e) => {
              setPage(1);
              setLocation(e.target.value);
            }}
            placeholder="Localisation (Paris, Lyon, Remote…)"
            aria-label="Filtrer par localisation"
            className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs"
          />
          <span>{data.total} mission(s) trouvée(s)</span>
        </div>
      </Card>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="space-y-3 p-6">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-16 w-full" />
            </Card>
          ))}
        </div>
      ) : data.items.length === 0 ? (
        <Card className="p-8 text-center text-sm text-muted-foreground">
          Aucune mission ne correspond à ces critères. Essayez d’élargir vos filtres ou déposez un
          profil spontané ci-dessous.
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {data.items.map((job) => (
            <Card key={job._id} className="flex flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="secondary">{JOB_MODE_LABELS[job.mode]}</Badge>
                  <span className="text-xs font-semibold text-primary">
                    {job.tjmMin}–{job.tjmMax} €/j
                  </span>
                </div>
                <h2 className="mt-3 text-lg font-bold">{job.title}</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {job.location} • {JOB_DURATION_LABELS[job.duration]}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {job.skills.map((s) => (
                    <Badge key={s} variant="outline">{s}</Badge>
                  ))}
                </div>
              </div>
              <Link
                href={`/emplois/${job.slug}`}
                className="mt-6 inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
              >
                Voir le détail & postuler
              </Link>
            </Card>
          ))}
        </div>
      )}

      {data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-lg border border-border px-3 py-1.5 text-xs disabled:opacity-40"
          >
            Précédent
          </button>
          <span className="text-xs text-muted-foreground">
            Page {data.page} / {data.totalPages}
          </span>
          <button
            type="button"
            disabled={page >= data.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-lg border border-border px-3 py-1.5 text-xs disabled:opacity-40"
          >
            Suivant
          </button>
        </div>
      )}
    </div>
  );
}
