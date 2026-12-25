import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import {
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

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('qualiopi');
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  };
}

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

export default async function QualiopiPage() {
  const [t, tCommon, indicators] = await Promise.all([
    getTranslations('qualiopi'),
    getTranslations('common'),
    getIndicators(),
  ]);

  return (
    <div className="mx-auto max-w-7xl space-y-20 px-4 py-14 sm:px-6 lg:px-8">
      {/* Header & Regulatory Context */}
      <section className="space-y-5">
        <Badge variant="default">{t('badge')}</Badge>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">{t('title')}</h1>
        <p className="max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          {t('regulatoryContext', { decree: QUALIOPI_V10.decree, order: QUALIOPI_V10.order })}
        </p>
        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/10 p-4 sm:p-5 text-sm font-semibold text-amber-950 dark:text-amber-200">
          {tCommon('disclaimer')}
        </div>
      </section>

      {/* 3-Step Method */}
      <section className="grid gap-6 md:grid-cols-3">
        {[
          {
            step: t('steps.step1Badge'),
            title: t('steps.step1Title'),
            desc: t('steps.step1Desc'),
          },
          {
            step: t('steps.step2Badge'),
            title: t('steps.step2Title'),
            desc: t('steps.step2Desc'),
          },
          {
            step: t('steps.step3Badge'),
            title: t('steps.step3Title'),
            desc: t('steps.step3Desc'),
          },
        ].map((item) => (
          <Card key={item.step} className="p-7 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
            <Badge variant="outline">{item.step}</Badge>
            <h2 className="mt-4 text-lg font-bold tracking-tight">{item.title}</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
          </Card>
        ))}
      </section>

      {/* 33 Indicators */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">
          {t('indicatorsHeading', { count: indicators.length })}
        </h2>
        <IndicatorsExplorer indicators={indicators} />
      </section>

      {/* Interactive Self-Assessment */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">{t('selfAssessmentHeading')}</h2>
        <p className="text-sm text-muted-foreground">
          {t('selfAssessmentSubtitle', { count: indicators.length })}
        </p>
        <SelfAssessmentWidget indicators={indicators} />
      </section>

      {/* Free 48h Site Review */}
      <section id="releve" className="mx-auto max-w-3xl">
        <Card className="p-6 sm:p-8">
          <Badge variant="success">{t('reviewBadge')}</Badge>
          <h2 className="mt-3 text-2xl font-bold">{t('reviewTitle')}</h2>
          <p className="mt-1 mb-6 text-sm text-muted-foreground">{t('reviewSubtitle')}</p>
          <SiteAuditForm />
        </Card>
      </section>
    </div>
  );
}
