import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/api';

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ['', '/entreprises', '/emplois', '/qualiopi', '/contact', '/mentions-legales', '/rgpd', '/cookies'];
  return routes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '/emplois' ? 'daily' : 'weekly',
    priority: route === '' ? 1 : 0.8,
  }));
}
