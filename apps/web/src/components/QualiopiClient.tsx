'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import {
  QUALIOPI_CRITERIA,
  QUALIOPI_INDICATORS_SEED,
  computeSelfAssessmentScore,
  siteAuditCreateSchema,
  type QualiopiIndicatorSeed,
  type SelfAssessmentAnswer,
  type SiteAuditCreateInput,
} from '@qapro/shared';
import { Badge, Card } from '@qapro/ui';
import { apiFetch } from '@/lib/api';
import { TurnstileField } from '@/components/TurnstileField';

export function IndicatorsExplorer({ indicators }: { indicators: QualiopiIndicatorSeed[] }) {
  const t = useTranslations('qualiopi.explorer');
  const [criterion, setCriterion] = React.useState<number | 'all'>('all');
  const [selected, setSelected] = React.useState<QualiopiIndicatorSeed | null>(
    indicators[0] ?? null,
  );

  const filtered =
    criterion === 'all' ? indicators : indicators.filter((i) => i.criterion === criterion);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCriterion('all')}
          className={`rounded-full border px-3 py-1 text-xs font-medium ${
            criterion === 'all'
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border'
          }`}
        >
          {t('all', { count: indicators.length })}
        </button>
        {QUALIOPI_CRITERIA.map((c) => (
          <button
            key={c.number}
            type="button"
            onClick={() => setCriterion(c.number)}
            className={`rounded-full border px-3 py-1 text-xs font-medium ${
              criterion === c.number
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border'
            }`}
          >
            {t('criterion', { number: c.number })}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="max-h-[460px] space-y-2 overflow-y-auto pr-1 lg:col-span-1">
          {filtered.map((ind) => (
            <button
              key={ind.number}
              type="button"
              onClick={() => setSelected(ind)}
              className={`w-full rounded-xl border p-3 text-left text-sm transition-colors ${
                selected?.number === ind.number
                  ? 'border-primary bg-primary/10'
                  : 'border-border bg-card hover:bg-muted'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-primary">
                  {t('indicator', { number: ind.number })}
                </span>
                {ind.cfaSpecific && <Badge variant="warning">{t('cfaBadge')}</Badge>}
              </div>
              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{ind.title}</p>
            </button>
          ))}
        </div>

        <Card className="p-6 lg:col-span-2">
          {selected ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge>{t('criterion', { number: selected.criterion })}</Badge>
                <Badge variant="outline">{t('indicator', { number: selected.number })}</Badge>
                {selected.cfaSpecific && <Badge variant="warning">{t('cfaSpecific')}</Badge>}
              </div>
              <h3 className="text-xl font-bold">{selected.title}</h3>
              <p className="text-sm text-muted-foreground">{selected.description}</p>
              <div className="rounded-xl bg-primary/5 p-4 text-sm">
                <p className="font-semibold text-primary">{t('v10Changes')}</p>
                <p className="mt-1 text-muted-foreground">{selected.v10Changes}</p>
              </div>
              <div>
                <p className="text-sm font-semibold">{t('expectedProofs')}</p>
                <ul className="mt-1 list-disc pl-5 text-sm text-muted-foreground">
                  {selected.expectedProofs.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                <strong>{t('watchOut')}</strong> {selected.nonConformityRisks}
              </div>
            </div>
          ) : null}
        </Card>
      </div>
    </div>
  );
}

export function SelfAssessmentWidget({
  indicators = QUALIOPI_INDICATORS_SEED,
}: {
  indicators?: QualiopiIndicatorSeed[];
}) {
  const t = useTranslations('qualiopi.assessment');
  const tExplorer = useTranslations('qualiopi.explorer');
  const [answers, setAnswers] = React.useState<Record<string, SelfAssessmentAnswer>>({});
  const [activeCriterion, setActiveCriterion] = React.useState<number | 'all'>('all');
  const [saving, setSaving] = React.useState(false);
  const [organizationName, setOrganizationName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [rgpdConsent, setRgpdConsent] = React.useState(false);
  const [turnstileToken, setTurnstileToken] = React.useState('');
  const [turnstileResetKey, setTurnstileResetKey] = React.useState(0);

  const { overallScore, byCriterion } = React.useMemo(
    () => computeSelfAssessmentScore(answers),
    [answers],
  );

  const visibleIndicators =
    activeCriterion === 'all'
      ? indicators
      : indicators.filter((ind) => ind.criterion === activeCriterion);

  const answeredCount = Object.keys(answers).length;

  const saveAssessment = async () => {
    const trimmedEmail = email.trim();
    if (trimmedEmail && !rgpdConsent) {
      toast.error(t('rgpdRequiredError'));
      return;
    }
    setSaving(true);
    try {
      await apiFetch('/qualiopi/self-assessment', {
        method: 'POST',
        body: JSON.stringify({
          organizationName: organizationName.trim() || undefined,
          email: trimmedEmail || undefined,
          rgpdConsent: trimmedEmail ? rgpdConsent : undefined,
          turnstileToken: turnstileToken || undefined,
          answers,
          website: '',
        }),
      });
      toast.success(t('successToast', { score: overallScore }));
      setTurnstileToken('');
      setTurnstileResetKey((k) => k + 1);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('errorFallback'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              {t('scoreLabel', { answered: answeredCount, total: indicators.length })}
            </p>
            <p className="text-3xl font-extrabold text-primary">{overallScore} %</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
              placeholder={t('orgPlaceholder')}
              className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('emailPlaceholder')}
              className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={saveAssessment}
              disabled={saving || answeredCount === 0}
              className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
            >
              {saving ? t('saving') : t('save')}
            </button>
          </div>
        </div>

        {email.trim().length > 0 && (
          <label className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={rgpdConsent}
              onChange={(e) => setRgpdConsent(e.target.checked)}
              className="mt-0.5 rounded"
            />
            <span>{t('rgpdLabel')}</span>
          </label>
        )}

        <TurnstileField onToken={setTurnstileToken} resetKey={turnstileResetKey} />

        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {byCriterion.map((c) => {
            const isNaOnly = c.answered > 0 && c.applicable === 0;
            return (
              <div key={c.criterion} className="rounded-xl border border-border p-3 text-xs">
                <div className="flex justify-between font-semibold">
                  <span>
                    {tExplorer('criterion', { number: c.criterion })} ({c.answered}/{c.total})
                  </span>
                  <span className="text-primary">{isNaOnly ? 'N/A' : `${c.score} %`}</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{ width: `${isNaOnly ? 0 : c.score}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveCriterion('all')}
          className={`rounded-full border px-3 py-1 text-xs font-medium ${
            activeCriterion === 'all'
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border'
          }`}
        >
          {tExplorer('all', { count: indicators.length })}
        </button>
        {QUALIOPI_CRITERIA.map((c) => (
          <button
            key={c.number}
            type="button"
            onClick={() => setActiveCriterion(c.number)}
            className={`rounded-full border px-3 py-1 text-xs font-medium ${
              activeCriterion === c.number
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border'
            }`}
          >
            {tExplorer('criterion', { number: c.number })}
          </button>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {visibleIndicators.map((ind) => (
          <Card key={ind.number} className="flex flex-col justify-between p-4">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold">
                {ind.number}. {ind.title}
              </p>
              {ind.cfaSpecific && <Badge variant="warning">{tExplorer('cfaBadge')}</Badge>}
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {(
                [
                  ['yes', t('answerYes')],
                  ['partial', t('answerPartial')],
                  ['no', t('answerNo')],
                  ['na', t('answerNa')],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [String(ind.number)]: val }))}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                    answers[String(ind.number)] === val
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border hover:bg-muted'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function SiteAuditForm() {
  const t = useTranslations('qualiopi.auditForm');
  const tCommon = useTranslations('common');
  const [turnstileResetKey, setTurnstileResetKey] = React.useState(0);
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SiteAuditCreateInput>({
    resolver: zodResolver(siteAuditCreateSchema),
    defaultValues: { website: '' },
  });

  const onSubmit = async (data: SiteAuditCreateInput) => {
    try {
      await apiFetch('/qualiopi/audits-site', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      toast.success(t('successToast'));
      reset();
      setTurnstileResetKey((k) => k + 1);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('errorFallback'));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <input type="text" tabIndex={-1} autoComplete="off" className="hidden" {...register('website')} />
      <div>
        <label className="block text-sm font-medium">{t('orgLabel')}</label>
        <input
          {...register('organizationName')}
          className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          placeholder={t('orgPlaceholder')}
        />
        {errors.organizationName && (
          <p className="mt-1 text-xs text-rose-500">{errors.organizationName.message}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium">{t('urlLabel')}</label>
          <input
            type="url"
            {...register('websiteUrl')}
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            placeholder={t('urlPlaceholder')}
          />
          {errors.websiteUrl && (
            <p className="mt-1 text-xs text-rose-500">{errors.websiteUrl.message}</p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium">{t('emailLabel')}</label>
          <input
            type="email"
            {...register('email')}
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            placeholder={t('emailPlaceholder')}
          />
          {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email.message}</p>}
        </div>
      </div>

      <TurnstileField
        onToken={(token) => setValue('turnstileToken', token)}
        resetKey={turnstileResetKey}
      />

      <label className="flex items-start gap-2 text-xs text-muted-foreground">
        <input type="checkbox" {...register('rgpdConsent')} className="mt-0.5 rounded" />
        <span>{t('rgpd')}</span>
      </label>
      {errors.rgpdConsent && <p className="text-xs text-rose-500">{errors.rgpdConsent.message}</p>}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
      >
        {isSubmitting ? tCommon('sending') : t('submit')}
      </button>
    </form>
  );
}
