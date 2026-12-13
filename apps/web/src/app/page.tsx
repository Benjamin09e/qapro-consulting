import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  GraduationCap,
  ShieldAlert,
} from 'lucide-react';
import { JOB_MODE_LABELS, QUALIOPI_DISCLAIMER, type JobDTO, type PaginatedResponse } from '@qapro/shared';
import { Badge, Card } from '@qapro/ui';
import { API_URL } from '@/lib/api';
import { AnimatedCounter, FadeIn, QualiopiCountdown } from '@/components/MotionPrimitives';

export const revalidate = 60;

async function getLatestJobs(): Promise<JobDTO[]> {
  try {
    const res = await fetch(`${API_URL}/jobs?limit=3`, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    const data = (await res.json()) as PaginatedResponse<JobDTO>;
    return data.items ?? [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const t = await getTranslations('hero');
  const jobs = await getLatestJobs();

  return (
    <div className="space-y-20 pb-20">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-primary/5 via-background to-background py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn className="mx-auto max-w-3xl text-center">
            <Badge variant="secondary" className="mb-4 px-3 py-1 text-xs">
              {t('badge')}
            </Badge>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">{t('title')}</h1>
            <p className="mt-5 text-base text-muted-foreground sm:text-lg">{t('subtitle')}</p>
          </FadeIn>

          {/* 3 Pathways */}
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <FadeIn delay={0.05}>
              <Card className="flex h-full flex-col justify-between p-6 transition-shadow hover:shadow-md">
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 text-xl font-bold">Entreprises (projets IT)</h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Besoin d’un renfort en test fonctionnel, automatisation, performance ou sécurité ?
                    Exprimez votre besoin en 2 minutes.
                  </p>
                </div>
                <Link
                  href="/entreprises"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                >
                  Demander un consultant <ArrowRight className="h-4 w-4" />
                </Link>
              </Card>
            </FadeIn>

            <FadeIn delay={0.1}>
              <Card className="flex h-full flex-col justify-between p-6 transition-shadow hover:shadow-md">
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Briefcase className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 text-xl font-bold">Consultants QA / Test</h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Consultez nos missions qualifiées (TJM transparent, télétravail) et postulez en
                    un clic avec votre CV PDF.
                  </p>
                </div>
                <Link
                  href="/emplois"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                >
                  Voir les offres d’emploi <ArrowRight className="h-4 w-4" />
                </Link>
              </Card>
            </FadeIn>

            <FadeIn delay={0.15}>
              <Card className="flex h-full flex-col justify-between border-primary/30 p-6 transition-shadow hover:shadow-md">
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 text-xl font-bold">Organismes & CFA</h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Préparez l’audit Qualiopi V10 : 33 indicateurs décryptés, auto-évaluation et
                    relevé gratuit de votre site sous 48 h.
                  </p>
                </div>
                <Link
                  href="/qualiopi#releve"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                >
                  Relevé gratuit sous 48 h <ArrowRight className="h-4 w-4" />
                </Link>
              </Card>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Indicators & Countdown Banner */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <Card className="grid gap-6 p-6 sm:p-8 lg:grid-cols-4 lg:items-center">
            <div>
              <p className="text-3xl font-extrabold text-primary">
                <AnimatedCounter target={33} /> indicateurs V10
              </p>
              <p className="mt-1 text-xs text-muted-foreground">Référentiel national qualité</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-primary">
                Relevé sous <AnimatedCounter target={48} suffix=" h" />
              </p>
              <p className="mt-1 text-xs text-muted-foreground">Diagnostic gratuit de votre site</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-primary">
                <AnimatedCounter target={6} /> profils QA
              </p>
              <p className="mt-1 text-xs text-muted-foreground">Du testeur fonctionnel au QA Manager</p>
            </div>
            <div className="flex flex-col gap-1.5 border-t border-border pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <Clock className="h-3.5 w-3.5 text-primary" /> Audit obligatoire V10 (1er janv. 2027)
              </span>
              <QualiopiCountdown />
            </div>
          </Card>
        </FadeIn>
      </section>

      {/* Latest Jobs */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">Dernières offres d’emploi en direct</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Missions QA & Test sélectionnées pour nos consultants.
            </p>
          </div>
          <Link href="/emplois" className="text-sm font-semibold text-primary hover:underline">
            Toutes les offres →
          </Link>
        </div>

        {jobs.length === 0 ? (
          <Card className="mt-6 p-8 text-center text-sm text-muted-foreground">
            Aucune offre publiée pour le moment ou API hors ligne. Consultez la page{' '}
            <Link href="/emplois" className="font-semibold text-primary underline">
              Emplois
            </Link>{' '}
            ou déposez votre profil spontané.
          </Card>
        ) : (
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {jobs.map((job) => (
              <Card key={job._id} className="flex flex-col justify-between p-6">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="secondary">{JOB_MODE_LABELS[job.mode]}</Badge>
                    <span className="text-xs font-semibold text-primary">
                      {job.tjmMin}–{job.tjmMax} €/j
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold">{job.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{job.location}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {job.skills.slice(0, 4).map((skill) => (
                      <Badge key={skill} variant="outline">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
                <Link
                  href={`/emplois/${job.slug}`}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                >
                  Voir la mission <ArrowRight className="h-4 w-4" />
                </Link>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Qualiopi Disclaimer */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-900 dark:text-amber-200">
          <ShieldAlert className="h-5 w-5 shrink-0" />
          <span>{QUALIOPI_DISCLAIMER}</span>
          <CheckCircle2 className="ml-auto hidden h-5 w-5 shrink-0 sm:block" />
        </div>
      </section>
    </div>
  );
}
