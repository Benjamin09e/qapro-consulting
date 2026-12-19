import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { COMPANY, RETENTION_MONTHS } from '@qapro/shared';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('legal.rgpd');
  return { title: t('metaTitle') };
}

export default async function RgpdPage() {
  const t = await getTranslations('legal.rgpd');

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold">{t('title')}</h1>
      <p className="text-sm text-muted-foreground">{t('intro', { company: COMPANY.name })}</p>
      <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
        <li>{t('cvRetention', { months: RETENTION_MONTHS.cv })}</li>
        <li>{t('leadsRetention', { months: RETENTION_MONTHS.leads })}</li>
        <li>{t('messagesRetention', { months: RETENTION_MONTHS.messages })}</li>
      </ul>
      <p className="text-sm text-muted-foreground">
        {t('rightsPrefix')}
        <strong>{COMPANY.email}</strong>.
      </p>
    </div>
  );
}
