import type { Metadata } from 'next';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { COMPANY } from '@qapro/shared';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('legal.mentions');
  return {
    title: t('metaTitle'),
    description: t('metaDescription', { company: COMPANY.name }),
  };
}

export default async function MentionsLegalesPage() {
  const [t, tCommon] = await Promise.all([
    getTranslations('legal.mentions'),
    getTranslations('common'),
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold">{t('title')}</h1>

      <section className="space-y-2 text-sm text-muted-foreground">
        <h2 className="text-lg font-bold text-foreground">{t('s1Title')}</h2>
        <p>
          {t('s1Intro')} <strong>{COMPANY.name}</strong>.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>{t('s1LegalForm')}</li>
          <li>{t('s1Siret')}</li>
          <li>{t('s1Address')}</li>
          <li>{t('s1Director')}</li>
          <li>
            {t('s1Contact')} <strong>{COMPANY.email}</strong>
          </li>
        </ul>
      </section>

      <section className="space-y-2 text-sm text-muted-foreground">
        <h2 className="text-lg font-bold text-foreground">{t('s2Title')}</h2>
        <p>{t('s2Text')}</p>
      </section>

      <section className="space-y-2 text-sm text-muted-foreground">
        <h2 className="text-lg font-bold text-foreground">{t('s3Title')}</h2>
        <p>{t('s3Text', { company: COMPANY.name })}</p>
      </section>

      <section className="space-y-2 text-sm text-muted-foreground">
        <h2 className="text-lg font-bold text-foreground">{t('s4Title')}</h2>
        <p>{tCommon('disclaimer')}</p>
      </section>

      <section className="space-y-2 text-sm text-muted-foreground">
        <h2 className="text-lg font-bold text-foreground">{t('s5Title')}</h2>
        <p>
          {t('s5Prefix')}
          <Link href="/rgpd" className="font-semibold text-primary underline">
            {t('s5Link')}
          </Link>
          {t('s5Middle')}
          <Link href="/cookies" className="font-semibold text-primary underline">
            {t('s5CookiesLink')}
          </Link>
          {t('s5Suffix')}
        </p>
      </section>
    </div>
  );
}
