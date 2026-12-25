import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ArrowDownRight, Briefcase, Sparkles } from 'lucide-react';
import type { JobDTO, PaginatedResponse } from '@qapro/shared';
import { Badge, Card } from '@qapro/ui';
import { API_URL } from '@/lib/api';
import { FadeIn } from '@/components/MotionPrimitives';
import { JobsExplorer } from '@/components/JobsExplorer';
import { SpontaneousProfileForm } from '@/components/SpontaneousProfileForm';

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('jobs');
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  };
}

async function getInitialJobs(): Promise<PaginatedResponse<JobDTO>> {
  try {
    const res = await fetch(`${API_URL}/jobs?limit=12`, { next: { revalidate: 60 } });
    if (!res.ok) throw new Error('API error');
    return (await res.json()) as PaginatedResponse<JobDTO>;
  } catch {
    return { items: [], total: 0, page: 1, limit: 12, totalPages: 1 };
  }
}

export default async function EmploisPage() {
  const [t, initialData] = await Promise.all([getTranslations('jobs'), getInitialJobs()]);

  return (
    <div className="pb-24">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border/60 bg-grid-pattern py-16 sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-36 -z-10 flex justify-center overflow-hidden blur-3xl"
        >
          <div className="h-[320px] w-[640px] rounded-full bg-gradient-to-tr from-primary/25 via-sky-400/15 to-indigo-500/20 opacity-70" />
        </div>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn className="max-w-3xl">
            <Badge variant="default" className="mb-4 px-3.5 py-1 text-xs shadow-sm">
              <Briefcase className="h-3.5 w-3.5" />
              Missions QA
            </Badge>
            <h1 className="bg-gradient-to-b from-foreground to-foreground/80 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-5xl sm:leading-[1.1]">
              {t('title')}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
              {t('subtitle')}
            </p>
            <div className="mt-7">
              <a
                href="#profil-spontane"
                className="inline-flex items-center gap-2 rounded-xl border border-border/80 bg-card/80 px-5 py-3 text-sm font-semibold text-foreground shadow-sm backdrop-blur-sm transition-all hover:border-primary/40 hover:bg-muted"
              >
                {t('spontaneousTitle')}
                <ArrowDownRight className="h-4 w-4 text-primary" />
              </a>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Explorer */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <JobsExplorer initialData={initialData} />
      </section>

      {/* Spontaneous Profile */}
      <section id="profil-spontane" className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Card className="relative overflow-hidden border-primary/25 bg-gradient-to-b from-primary/[0.03] to-card p-7 sm:p-10">
          <div className="mb-7 border-b border-border/60 pb-6">
            <Badge variant="outline" className="mb-2.5">
              <Sparkles className="h-3 w-3 text-primary" />
              QA Pro Talent
            </Badge>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {t('spontaneousTitle')}
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">{t('spontaneousSubtitle')}</p>
          </div>
          <SpontaneousProfileForm />
        </Card>
      </section>
    </div>
  );
}
