import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ArrowDownRight, Building2, CheckCircle2, Sparkles } from 'lucide-react';
import { QA_ROLES } from '@qapro/shared';
import { Badge, Card } from '@qapro/ui';
import { FadeIn } from '@/components/MotionPrimitives';
import { StaffingRequestForm } from '@/components/StaffingRequestForm';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('companies');
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  };
}

export default async function EntreprisesPage() {
  const [t, tCommon] = await Promise.all([
    getTranslations('companies'),
    getTranslations('common'),
  ]);

  return (
    <div className="pb-24">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border/60 bg-grid-pattern py-16 sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-36 -z-10 flex justify-center overflow-hidden blur-3xl"
        >
          <div className="h-[320px] w-[640px] rounded-full bg-gradient-to-tr from-primary/25 via-sky-400/15 to-indigo-500/20 opacity-70" />
        </div>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn className="max-w-3xl">
            <Badge variant="default" className="mb-4 px-3.5 py-1 text-xs shadow-sm">
              <Building2 className="h-3.5 w-3.5" />
              QA Pro Consulting
            </Badge>
            <h1 className="bg-gradient-to-b from-foreground to-foreground/80 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-5xl sm:leading-[1.1]">
              {t('title')}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
              {t('subtitle')}
            </p>
            <div className="mt-7">
              <a
                href="#demande"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm shadow-primary/20 transition-all hover:brightness-110 active:scale-[0.98]"
              >
                {t('formTitle')}
                <ArrowDownRight className="h-4 w-4" />
              </a>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Roles Grid */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {QA_ROLES.map((role, idx) => (
            <Card
              key={role}
              className="group relative overflow-hidden p-7 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/15 to-primary/5 text-primary ring-1 ring-primary/20">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <span className="text-xs font-bold tracking-widest text-muted-foreground/60">
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </div>
              <h2 className="mt-5 text-lg font-bold tracking-tight transition-colors group-hover:text-primary">
                {tCommon(`roles.${role}`)}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                {t(`roleDescriptions.${role}`)}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* Staffing Request Form */}
      <section id="demande" className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Card className="relative overflow-hidden border-primary/25 bg-gradient-to-b from-primary/[0.03] to-card p-7 sm:p-10">
          <div className="mb-7 flex items-start justify-between gap-4 border-b border-border/60 pb-6">
            <div>
              <Badge variant="outline" className="mb-2.5">
                <Sparkles className="h-3 w-3 text-primary" />
                48h
              </Badge>
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                {t('formTitle')}
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground">{t('formSubtitle')}</p>
            </div>
          </div>
          <StaffingRequestForm />
        </Card>
      </section>
    </div>
  );
}
