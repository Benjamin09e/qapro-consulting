import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { CheckCircle2 } from 'lucide-react';
import { QA_ROLES } from '@qapro/shared';
import { Card } from '@qapro/ui';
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
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:px-6 lg:px-8">
      <FadeIn className="max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">{t('title')}</h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
          {t('subtitle')}
        </p>
      </FadeIn>

      <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {QA_ROLES.map((role) => (
          <Card
            key={role}
            className="group p-6 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
              <h2 className="text-lg font-bold tracking-tight">{tCommon(`roles.${role}`)}</h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {t(`roleDescriptions.${role}`)}
            </p>
          </Card>
        ))}
      </section>

      <section id="demande" className="mx-auto max-w-3xl">
        <Card className="p-7 sm:p-10">
          <h2 className="text-2xl font-extrabold tracking-tight">{t('formTitle')}</h2>
          <p className="mt-1.5 mb-7 text-sm text-muted-foreground">{t('formSubtitle')}</p>
          <StaffingRequestForm />
        </Card>
      </section>
    </div>
  );
}
