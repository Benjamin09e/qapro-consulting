import type { Metadata } from 'next';
import { QA_ROLES, QA_ROLE_LABELS } from '@qapro/shared';
import { Card } from '@qapro/ui';
import { FadeIn } from '@/components/MotionPrimitives';
import { StaffingRequestForm } from '@/components/StaffingRequestForm';

export const metadata: Metadata = {
  title: 'Entreprises – Renfort QA & Test Logiciel',
  description:
    'Testeur fonctionnel, automaticien, test lead, QA manager, performance et sécurité : demandez un consultant QA qualifié.',
};

const ROLE_DESCRIPTIONS: Record<(typeof QA_ROLES)[number], string> = {
  functional_tester: 'Stratégie de recette, conception de cahiers de tests, exécution et suivi des anomalies.',
  automation_engineer: 'Playwright, Cypress, Selenium, API REST Assured, intégration CI/CD.',
  test_lead: 'Pilotage de la qualité produit, coordination des campagnes et reporting DSI.',
  qa_manager: 'Gouvernance QA, transformation agile, outillage et indicateurs de maturité.',
  performance_engineer: 'Tests de charge et de résilience sous k6, JMeter et Gatling.',
  security_tester: 'Tests d’intrusion applicatifs, OWASP Top 10, audits Burp Suite / ZAP.',
};

export default function EntreprisesPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
      <FadeIn className="max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Renfort en test et qualité logicielle
        </h1>
        <p className="mt-3 text-base text-muted-foreground">
          Mobilisez rapidement des consultants QA seniors adaptés à votre stack et à votre rythme de
          livraison.
        </p>
      </FadeIn>

      <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {QA_ROLES.map((role) => (
          <Card key={role} className="p-6">
            <h2 className="text-lg font-bold">{QA_ROLE_LABELS[role]}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{ROLE_DESCRIPTIONS[role]}</p>
          </Card>
        ))}
      </section>

      <section id="demande" className="mx-auto max-w-3xl">
        <Card className="p-6 sm:p-8">
          <h2 className="text-2xl font-bold">Demande de renfort consultant</h2>
          <p className="mt-1 mb-6 text-sm text-muted-foreground">
            Enregistrement immédiat et notification de notre équipe.
          </p>
          <StaffingRequestForm />
        </Card>
      </section>
    </div>
  );
}
