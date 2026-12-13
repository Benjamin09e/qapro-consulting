import Link from 'next/link';
import { COMPANY, QUALIOPI_DISCLAIMER } from '@qapro/shared';

export function Footer() {
  return (
    <footer className="border-t border-border bg-card text-card-foreground">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <p className="text-lg font-bold">{COMPANY.name}</p>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              Cabinet de conseil en qualité logicielle (QA/Test) et accompagnement à la mise en
              conformité Qualiopi V10 pour organismes de formation et CFA.
            </p>
            <p className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-800 dark:text-amber-300">
              {QUALIOPI_DISCLAIMER}
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold">Parcours</p>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li><Link href="/entreprises" className="hover:text-primary">Entreprises (Renfort QA)</Link></li>
              <li><Link href="/emplois" className="hover:text-primary">Consultants & Offres</Link></li>
              <li><Link href="/qualiopi" className="hover:text-primary">Audit Qualiopi V10</Link></li>
              <li><Link href="/contact" className="hover:text-primary">Contact</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold">Conformité & Légal</p>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li><Link href="/mentions-legales" className="hover:text-primary">Mentions légales</Link></li>
              <li><Link href="/rgpd" className="hover:text-primary">Politique RGPD</Link></li>
              <li><Link href="/cookies" className="hover:text-primary">Politique de cookies</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-border pt-6 text-xs text-muted-foreground flex flex-col sm:flex-row justify-between gap-2">
          <span>© {new Date().getFullYear()} {COMPANY.name}. Tous droits réservés.</span>
          <span>{COMPANY.email}</span>
        </div>
      </div>
    </footer>
  );
}
