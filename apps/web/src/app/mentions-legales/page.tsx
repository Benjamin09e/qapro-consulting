import type { Metadata } from 'next';
import Link from 'next/link';
import { COMPANY, QUALIOPI_DISCLAIMER } from '@qapro/shared';

export const metadata: Metadata = {
  title: 'Mentions légales',
  description: `Mentions légales et informations réglementaires de ${COMPANY.name}.`,
};

export default function MentionsLegalesPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold">Mentions légales</h1>

      <section className="space-y-2 text-sm text-muted-foreground">
        <h2 className="text-lg font-bold text-foreground">1. Éditeur du site</h2>
        <p>
          Le présent site est édité par <strong>{COMPANY.name}</strong>.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Forme juridique &amp; capital social : [À compléter avant mise en production]</li>
          <li>SIRET / RCS : [À compléter avant mise en production]</li>
          <li>Siège social : [À compléter avant mise en production]</li>
          <li>Directeur de la publication : [À compléter avant mise en production]</li>
          <li>
            Contact : <strong>{COMPANY.email}</strong>
          </li>
        </ul>
      </section>

      <section className="space-y-2 text-sm text-muted-foreground">
        <h2 className="text-lg font-bold text-foreground">2. Hébergement</h2>
        <p>
          Interface web hébergée sur Vercel Inc. (440 N Barranca Ave #4133, Covina, CA 91723, USA) ;
          API et base de données hébergées sur infrastructure cloud sécurisée en Union européenne.
        </p>
      </section>

      <section className="space-y-2 text-sm text-muted-foreground">
        <h2 className="text-lg font-bold text-foreground">3. Propriété intellectuelle</h2>
        <p>
          L’ensemble des contenus (textes, visuels, marque, éléments graphiques et structure) est la
          propriété exclusive de {COMPANY.name}. Toute reproduction sans autorisation préalable est
          interdite.
        </p>
      </section>

      <section className="space-y-2 text-sm text-muted-foreground">
        <h2 className="text-lg font-bold text-foreground">4. Accompagnement Qualiopi</h2>
        <p>{QUALIOPI_DISCLAIMER}</p>
      </section>

      <section className="space-y-2 text-sm text-muted-foreground">
        <h2 className="text-lg font-bold text-foreground">5. Données personnelles &amp; cookies</h2>
        <p>
          Pour consulter nos engagements sur la protection des données et la gestion des cookies,
          reportez-vous à notre{' '}
          <Link href="/rgpd" className="font-semibold text-primary underline">
            politique RGPD
          </Link>{' '}
          et à notre{' '}
          <Link href="/cookies" className="font-semibold text-primary underline">
            politique de cookies
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
