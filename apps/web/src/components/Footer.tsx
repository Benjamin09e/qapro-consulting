import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { COMPANY } from '@qapro/shared';

export async function Footer() {
  const t = await getTranslations('footer');
  return (
    <footer className="border-t border-border bg-card text-card-foreground">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <p className="text-lg font-bold">{COMPANY.name}</p>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              {t('description')}
            </p>
            <p className="mt-4 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
              {t('disclaimer')}
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold">{t('pathways')}</p>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li><Link href="/entreprises" className="hover:text-primary">{t('companiesLink')}</Link></li>
              <li><Link href="/emplois" className="hover:text-primary">{t('jobsLink')}</Link></li>
              <li><Link href="/qualiopi" className="hover:text-primary">{t('qualiopiLink')}</Link></li>
              <li><Link href="/contact" className="hover:text-primary">{t('contactLink')}</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold">{t('legal')}</p>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li><Link href="/mentions-legales" className="hover:text-primary">{t('legalNotice')}</Link></li>
              <li><Link href="/rgpd" className="hover:text-primary">{t('gdpr')}</Link></li>
              <li><Link href="/cookies" className="hover:text-primary">{t('cookies')}</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-border pt-6 text-xs text-muted-foreground flex flex-col sm:flex-row justify-between gap-2">
          <span>© {new Date().getFullYear()} {COMPANY.name}. {t('rights')}</span>
          <span>{COMPANY.email}</span>
        </div>
      </div>
    </footer>
  );
}
