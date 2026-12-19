import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('legal.cookies');
  return { title: t('metaTitle') };
}

export default async function CookiesPage() {
  const t = await getTranslations('legal.cookies');

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold">{t('title')}</h1>
      <p className="text-sm text-muted-foreground">{t('text')}</p>
    </div>
  );
}
