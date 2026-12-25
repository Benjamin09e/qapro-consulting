import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import type { JobDTO, PaginatedResponse } from '@qapro/shared';
import { Card } from '@qapro/ui';
import { API_URL } from '@/lib/api';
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
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">{t('title')}</h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
          {t('subtitle')}
        </p>
      </div>

      <JobsExplorer initialData={initialData} />

      <section id="profil-spontane" className="mx-auto max-w-3xl">
        <Card className="p-7 sm:p-10">
          <h2 className="text-2xl font-extrabold tracking-tight">{t('spontaneousTitle')}</h2>
          <p className="mt-1.5 mb-7 text-sm text-muted-foreground">{t('spontaneousSubtitle')}</p>
          <SpontaneousProfileForm />
        </Card>
      </section>
    </div>
  );
}
