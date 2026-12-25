import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { COMPANY, type JobDTO } from '@qapro/shared';
import { Badge, Card } from '@qapro/ui';
import { API_URL, SITE_URL } from '@/lib/api';
import { ApplicationForm } from '@/components/ApplicationForm';

async function getJob(slug: string): Promise<JobDTO | null> {
  try {
    const res = await fetch(`${API_URL}/jobs/${slug}`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    return (await res.json()) as JobDTO;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const [{ slug }, t] = await Promise.all([params, getTranslations('jobs.detail')]);
  const job = await getJob(slug);
  if (!job) return { title: t('notFoundTitle') };
  return {
    title: job.title,
    description: job.description.slice(0, 155),
  };
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, t, tCommon] = await Promise.all([
    params,
    getTranslations('jobs.detail'),
    getTranslations('common'),
  ]);
  const job = await getJob(slug);
  if (!job) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: job.description,
    datePosted: job.createdAt,
    employmentType: 'CONTRACTOR',
    hiringOrganization: {
      '@type': 'Organization',
      name: COMPANY.name,
      sameAs: SITE_URL,
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: job.location,
        addressCountry: 'FR',
      },
    },
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-14 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Link
        href="/emplois"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
      >
        {t('backToJobs')}
      </Link>

      <Card className="p-7 sm:p-10">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{tCommon(`modes.${job.mode}`)}</Badge>
          <Badge variant="outline">{tCommon(`durations.${job.duration}`)}</Badge>
          <span className="ml-auto text-sm font-bold text-primary">
            {job.tjmMin}–{job.tjmMax} {tCommon('perDay')}
          </span>
        </div>

        <h1 className="mt-5 text-2xl font-extrabold tracking-tight sm:text-4xl">{job.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {job.location} {job.startDate ? `• ${t('startDatePrefix')}${job.startDate}` : ''}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {job.skills.map((s) => (
            <Badge key={s} variant="outline">
              {s}
            </Badge>
          ))}
        </div>

        <div className="mt-6 whitespace-pre-line text-sm leading-relaxed text-foreground/90">
          {job.description}
        </div>
      </Card>

      <Card className="p-6 sm:p-8">
        <h2 className="text-xl font-bold">{t('applyTitle')}</h2>
        <p className="mt-1 mb-6 text-sm text-muted-foreground">{t('applySubtitle')}</p>
        <ApplicationForm jobId={job._id} />
      </Card>
    </div>
  );
}
