import type { Metadata } from 'next';
import {
  QUALIOPI_DISCLAIMER,
  QUALIOPI_INDICATORS_SEED,
  QUALIOPI_V10,
  type QualiopiIndicatorSeed,
} from '@qapro/shared';
import { Badge, Card } from '@qapro/ui';
import { API_URL } from '@/lib/api';
import {
  IndicatorsExplorer,
  SelfAssessmentWidget,
  SiteAuditForm,
} from '@/components/QualiopiClient';

export const revalidate = 60;

async function getIndicators(): Promise<QualiopiIndicatorSeed[]> {
  try {
    const res = await fetch(`${API_URL}/qualiopi/indicators`, { next: { revalidate: 60 } });
    if (!res.ok) return QUALIOPI_INDICATORS_SEED;
    const data = (await res.json()) as QualiopiIndicatorSeed[];
    return Array.isArray(data) && data.length > 0 ? data : QUALIOPI_INDICATORS_SEED;
  } catch {
    return QUALIOPI_INDICATORS_SEED;
  }
}

export const metadata: Metadata = {
  title: 'Qualiopi V10 – 33 indicateurs, Auto-évaluation & Relevé 48h',
  description:
    'Préparez l’audit Qualiopi V10 (1er janvier 2027) : 33 indicateurs, méthode en 3 étapes, auto-évaluation interactive et relevé gratuit de votre site sous 48 h.',
};

export default async function QualiopiPage() {
  const indicators = await getIndicators();

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
      {/* Header & Regulatory Context */}
      <section className="space-y-4">
        <Badge variant="secondary">Qualiopi V10 • Audit obligatoire 1er janvier 2027</Badge>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Accompagnement Qualiopi V10 pour Organismes de Formation & CFA
        </h1>
        <p className="max-w-3xl text-base text-muted-foreground">
          Cadre réglementaire : {QUALIOPI_V10.decree} ; {QUALIOPI_V10.order}.
        </p>
        <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm font-semibold text-amber-900 dark:text-amber-200">
          {QUALIOPI_DISCLAIMER}
        </div>
      </section>

      {/* 3-Step Method */}
      <section className="grid gap-6 md:grid-cols-3">
        {[
          {
            step: 'Étape 1',
            title: 'Diagnostic écrit indicateur par indicateur',
            desc: 'Analyse de vos pratiques et de votre site web face aux 33 indicateurs V10.',
          },
          {
            step: 'Étape 2',
            title: 'Modèles de preuves au format V10',
            desc: 'Fourniture de trames conformes (programmes, positionnement, veille, sous-traitance).',
          },
          {
            step: 'Étape 3',
            title: 'Audit blanc en conditions réelles',
            desc: 'Simulation complète avec plan d’actions correctives avant le passage du certificateur.',
          },
        ].map((item) => (
          <Card key={item.step} className="p-6">
            <Badge variant="outline">{item.step}</Badge>
            <h2 className="mt-3 text-lg font-bold">{item.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{item.desc}</p>
          </Card>
        ))}
      </section>

      {/* 33 Indicators */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Les {indicators.length} indicateurs Qualiopi V10</h2>
        <IndicatorsExplorer indicators={indicators} />
      </section>

      {/* Interactive Self-Assessment */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Auto-évaluation interactive</h2>
        <p className="text-sm text-muted-foreground">
          Évaluez votre niveau de préparation par critère sur l’ensemble des {indicators.length} indicateurs et obtenez un score immédiat.
        </p>
        <SelfAssessmentWidget indicators={indicators} />
      </section>

      {/* Free 48h Site Review */}
      <section id="releve" className="mx-auto max-w-3xl">
        <Card className="p-6 sm:p-8">
          <Badge variant="success">Gratuit • Engagement 48 h</Badge>
          <h2 className="mt-3 text-2xl font-bold">Relevé gratuit de votre site</h2>
          <p className="mt-1 mb-6 text-sm text-muted-foreground">
            Indiquez l’URL de votre site vitrine et votre e-mail : nous vérifions les mentions
            obligatoires Qualiopi V10 sous 48 h ouvrées.
          </p>
          <SiteAuditForm />
        </Card>
      </section>
    </div>
  );
}
