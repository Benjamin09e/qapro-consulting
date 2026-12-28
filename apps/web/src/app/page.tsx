import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  GraduationCap,
  MapPin,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type { JobDTO, PaginatedResponse } from '@qapro/shared';
import { Badge, Card } from '@qapro/ui';
import { API_URL } from '@/lib/api';
import { HeroParticles } from '@/components/HeroParticles';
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
  const [tHero, tHome, tCommon, jobs] = await Promise.all([
    getTranslations('hero'),
    getTranslations('home'),
    getTranslations('common'),
    getLatestJobs(),
  ]);

  return (
    <div className="space-y-24 pb-24">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border/60 bg-grid-pattern py-20 sm:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-40 -z-10 flex justify-center overflow-hidden blur-3xl"
        >
          <div className="h-[360px] w-[720px] rounded-full bg-gradient-to-tr from-primary/25 via-sky-400/15 to-indigo-500/20 opacity-70" />
        </div>
        <HeroParticles />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn className="mx-auto max-w-3xl text-center">
            <Badge variant="default" className="mb-5 px-3.5 py-1 text-xs shadow-sm">
              <ShieldCheck className="h-3.5 w-3.5" />
              {tHero('badge')}
            </Badge>
            <h1 className="bg-gradient-to-b from-foreground to-foreground/80 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-6xl sm:leading-[1.08]">
              {tHero('title')}
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {tHero('subtitle')}
            </p>
          </FadeIn>

          {/* 3 Pathways */}
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            <FadeIn delay={0.05}>
              <Card className="group flex h-full flex-col justify-between p-7 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/15 to-primary/5 text-primary ring-1 ring-primary/20">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <h2 className="mt-5 text-xl font-bold tracking-tight">
                    {tHome('pathways.companiesTitle')}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {tHome('pathways.companiesDesc')}
                  </p>
                </div>
                <Link
                  href="/entreprises"
                  className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-primary"
                >
                  {tHome('pathways.companiesCta')}
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </Card>
            </FadeIn>

            <FadeIn delay={0.1}>
              <Card className="group flex h-full flex-col justify-between p-7 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/15 to-primary/5 text-primary ring-1 ring-primary/20">
                    <Briefcase className="h-5 w-5" />
                  </div>
                  <h2 className="mt-5 text-xl font-bold tracking-tight">
                    {tHome('pathways.consultantsTitle')}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {tHome('pathways.consultantsDesc')}
                  </p>
                </div>
                <Link
                  href="/emplois"
                  className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-primary"
                >
                  {tHome('pathways.consultantsCta')}
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </Card>
            </FadeIn>

            <FadeIn delay={0.15}>
              <Card className="group relative flex h-full flex-col justify-between overflow-hidden border-primary/30 bg-gradient-to-b from-primary/[0.04] to-card p-7 hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg">
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 text-primary ring-1 ring-primary/25">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <h2 className="mt-5 text-xl font-bold tracking-tight">
                    {tHome('pathways.qualiopiTitle')}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {tHome('pathways.qualiopiDesc')}
                  </p>
                </div>
                <Link
                  href="/qualiopi#releve"
                  className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-primary"
                >
                  {tHome('pathways.qualiopiCta')}
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </Card>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Indicators & Countdown Banner */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <Card className="grid gap-6 bg-gradient-to-br from-card via-card to-primary/[0.03] p-6 sm:p-8 lg:grid-cols-4 lg:items-center">
            <div>
              <p className="whitespace-nowrap text-xl font-extrabold tracking-tight text-primary sm:text-2xl">
                <AnimatedCounter target={33} />
                {tHome('stats.indicatorsSuffix')}
              </p>
              <p className="mt-1.5 text-xs font-medium text-muted-foreground">
                {tHome('stats.indicatorsSub')}
              </p>
            </div>
            <div>
              <p className="whitespace-nowrap text-xl font-extrabold tracking-tight text-primary sm:text-2xl">
                {tHome('stats.reviewPrefix')}
                <AnimatedCounter target={48} suffix={tHome('stats.reviewSuffix')} />
              </p>
              <p className="mt-1.5 text-xs font-medium text-muted-foreground">
                {tHome('stats.reviewSub')}
              </p>
            </div>
            <div>
              <p className="whitespace-nowrap text-xl font-extrabold tracking-tight text-primary sm:text-2xl">
                <AnimatedCounter target={6} />
                {tHome('stats.profilesSuffix')}
              </p>
              <p className="mt-1.5 text-xs font-medium text-muted-foreground">
                {tHome('stats.profilesSub')}
              </p>
            </div>
            <div className="flex flex-col gap-2 border-t border-border/60 pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Clock className="h-3.5 w-3.5 text-primary" /> {tHome('stats.countdownLabel')}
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
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {tHome('latestJobs.title')}
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">{tHome('latestJobs.subtitle')}</p>
          </div>
          <Link
            href="/emplois"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            {tHome('latestJobs.allCta')}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {jobs.length === 0 ? (
          <Card className="mt-8 p-10 text-center text-sm text-muted-foreground">
            {tHome('latestJobs.emptyPrefix')}
            <Link href="/emplois" className="font-semibold text-primary underline">
              {tHome('latestJobs.emptyLink')}
            </Link>
            {tHome('latestJobs.emptySuffix')}
          </Card>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {jobs.map((job) => (
              <Card
                key={job._id}
                className="group flex flex-col justify-between p-6 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="secondary">{tCommon(`modes.${job.mode}`)}</Badge>
                    <span className="text-xs font-bold text-primary">
                      {job.tjmMin}–{job.tjmMax} {tCommon('perDay')}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold tracking-tight group-hover:text-primary transition-colors">
                    {job.title}
                  </h3>
                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" />
                    {job.location}
                  </p>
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
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
                >
                  {tHome('latestJobs.viewMission')}
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Qualiopi Disclaimer */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3.5 rounded-2xl border border-amber-500/25 bg-amber-500/10 p-4 sm:p-5 text-sm font-medium text-amber-950 dark:text-amber-200">
          <ShieldAlert className="h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300" />
          <span>{tCommon('disclaimer')}</span>
          <CheckCircle2 className="ml-auto hidden h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300 sm:block" />
        </div>
      </section>
    </div>
  );
}
