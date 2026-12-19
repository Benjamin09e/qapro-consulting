import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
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
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
      <FadeIn className="max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t('title')}</h1>
        <p className="mt-3 text-base text-muted-foreground">{t('subtitle')}</p>
      </FadeIn>

      <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {QA_ROLES.map((role) => (
          <Card key={role} className="p-6">
            <h2 className="text-lg font-bold">{tCommon(`roles.${role}`)}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{t(`roleDescriptions.${role}`)}</p>
          </Card>
        ))}
      </section>

      <section id="demande" className="mx-auto max-w-3xl">
        <Card className="p-6 sm:p-8">
          <h2 className="text-2xl font-bold">{t('formTitle')}</h2>
          <p className="mt-1 mb-6 text-sm text-muted-foreground">{t('formSubtitle')}</p>
          <StaffingRequestForm />
        </Card>
      </section>
    </div>
  );
}
