import type { MetadataRoute } from 'next';
import type { JobDTO, PaginatedResponse } from '@qapro/shared';
import { API_URL, SITE_URL } from '@/lib/api';

async function getPublishedJobs(): Promise<JobDTO[]> {
  try {
    const res = await fetch(`${API_URL}/jobs?limit=50`, { next: { revalidate: 300 } });
    if (!res.ok) return [];
    const data = (await res.json()) as PaginatedResponse<JobDTO>;
    return data.items ?? [];
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    '',
    '/entreprises',
    '/emplois',
    '/qualiopi',
    '/contact',
    '/mentions-legales',
    '/rgpd',
    '/cookies',
  ];

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '/emplois' ? 'daily' : 'weekly',
    priority: route === '' ? 1 : 0.8,
  }));

  const jobs = await getPublishedJobs();
  const jobEntries: MetadataRoute.Sitemap = jobs.map((job) => ({
    url: `${SITE_URL}/emplois/${job.slug}`,
    lastModified: new Date(job.updatedAt || job.createdAt),
    changeFrequency: 'daily',
    priority: 0.7,
  }));

  return [...staticEntries, ...jobEntries];
}
