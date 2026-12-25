import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ArrowDownRight, GraduationCap, ShieldAlert, Sparkles } from 'lucide-react';
import {
  QUALIOPI_INDICATORS_SEED,
  QUALIOPI_V10,
  type QualiopiIndicatorSeed,
} from '@qapro/shared';
import { Badge, Card } from '@qapro/ui';
import { API_URL } from '@/lib/api';
import { FadeIn } from '@/components/MotionPrimitives';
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
    <div className="pb-24">
      {/* Hero & Regulatory Context */}
      <section className="relative overflow-hidden border-b border-border/60 bg-grid-pattern py-16 sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-36 -z-10 flex justify-center overflow-hidden blur-3xl"
        >
          <div className="h-[320px] w-[640px] rounded-full bg-gradient-to-tr from-primary/25 via-sky-400/15 to-indigo-500/20 opacity-70" />
        </div>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn className="max-w-3xl space-y-5">
            <Badge variant="default" className="px-3.5 py-1 text-xs shadow-sm">
              <GraduationCap className="h-3.5 w-3.5" />
              {t('badge')}
            </Badge>
            <h1 className="bg-gradient-to-b from-foreground to-foreground/80 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-5xl sm:leading-[1.1]">
              {t('title')}
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
              {t('regulatoryContext', { decree: QUALIOPI_V10.decree, order: QUALIOPI_V10.order })}
            </p>
            <div className="flex items-start gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/10 p-4 text-sm font-medium text-amber-950 dark:text-amber-200">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300" />
              <span>{tCommon('disclaimer')}</span>
            </div>
            <div className="pt-2">
              <a
                href="#releve"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm shadow-primary/20 transition-all hover:brightness-110 active:scale-[0.98]"
              >
                {t('reviewTitle')}
                <ArrowDownRight className="h-4 w-4" />
              </a>
            </div>
          </FadeIn>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-20 px-4 pt-16 sm:px-6 lg:px-8">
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
          ].map((item, idx) => (
            <Card
              key={item.step}
              className="group p-7 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <Badge variant="outline">{item.step}</Badge>
                <span className="text-xs font-bold tracking-widest text-muted-foreground/60">
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </div>
              <h2 className="mt-4 text-lg font-bold tracking-tight transition-colors group-hover:text-primary">
                {item.title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
            </Card>
          ))}
        </section>

        {/* 33 Indicators */}
        <section className="space-y-5">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {t('indicatorsHeading', { count: indicators.length })}
          </h2>
          <IndicatorsExplorer indicators={indicators} />
        </section>

        {/* Interactive Self-Assessment */}
        <section className="space-y-5">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {t('selfAssessmentHeading')}
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {t('selfAssessmentSubtitle', { count: indicators.length })}
            </p>
          </div>
          <SelfAssessmentWidget indicators={indicators} />
        </section>

        {/* Free 48h Site Review */}
        <section id="releve" className="mx-auto max-w-3xl">
          <Card className="relative overflow-hidden border-primary/25 bg-gradient-to-b from-primary/[0.03] to-card p-7 sm:p-10">
            <div className="mb-7 border-b border-border/60 pb-6">
              <Badge variant="success" className="mb-2.5">
                <Sparkles className="h-3 w-3" />
                {t('reviewBadge')}
              </Badge>
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                {t('reviewTitle')}
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">{t('reviewSubtitle')}</p>
            </div>
            <SiteAuditForm />
          </Card>
        </section>
      </div>
    </div>
  );
}
