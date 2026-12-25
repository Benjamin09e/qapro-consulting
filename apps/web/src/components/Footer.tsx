import Image from 'next/image';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { COMPANY } from '@qapro/shared';

export async function Footer() {
  const t = await getTranslations('footer');
  return (
    <footer className="border-t border-border/60 bg-card/60 text-card-foreground backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <Image
                src="/logo.jpeg"
                alt={COMPANY.name}
                width={32}
                height={32}
                className="h-8 w-8 rounded-lg object-cover ring-1 ring-border/80"
              />
              <span className="text-lg font-extrabold tracking-tight">{COMPANY.name}</span>
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
              {t('description')}
            </p>
            <div className="mt-5 inline-block rounded-xl border border-amber-500/25 bg-amber-500/10 px-3.5 py-2.5 text-xs font-medium text-amber-900 dark:text-amber-300">
              {t('disclaimer')}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-foreground">
              {t('pathways')}
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/entreprises" className="transition-colors hover:text-primary">
                  {t('companiesLink')}
                </Link>
              </li>
              <li>
                <Link href="/emplois" className="transition-colors hover:text-primary">
                  {t('jobsLink')}
                </Link>
              </li>
              <li>
                <Link href="/qualiopi" className="transition-colors hover:text-primary">
                  {t('qualiopiLink')}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-primary">
                  {t('contactLink')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-foreground">
              {t('legal')}
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/mentions-legales" className="transition-colors hover:text-primary">
                  {t('legalNotice')}
                </Link>
              </li>
              <li>
                <Link href="/rgpd" className="transition-colors hover:text-primary">
                  {t('gdpr')}
                </Link>
              </li>
              <li>
                <Link href="/cookies" className="transition-colors hover:text-primary">
                  {t('cookies')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-border/60 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <span>
            © {new Date().getFullYear()} {COMPANY.name}. {t('rights')}
          </span>
          <a
            href={`mailto:${COMPANY.email}`}
            className="font-medium transition-colors hover:text-primary"
          >
            {COMPANY.email}
          </a>
        </div>
      </div>
    </footer>
  );
}
