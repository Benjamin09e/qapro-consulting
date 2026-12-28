'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import {
  JOB_DURATIONS,
  JOB_MODES,
  QA_ROLES,
  SKILLS,
  staffingRequestCreateSchema,
  type StaffingRequestCreateInput,
} from '@qapro/shared';
import { apiFetch } from '@/lib/api';
import { TurnstileField } from '@/components/TurnstileField';

export function StaffingRequestForm({ onSuccess }: { onSuccess?: () => void } = {}) {
  const t = useTranslations('companies.form');
  const tCommon = useTranslations('common');
  const [selectedSkills, setSelectedSkills] = React.useState<string[]>(['Playwright']);
  const [turnstileResetKey, setTurnstileResetKey] = React.useState(0);
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<StaffingRequestCreateInput>({
    resolver: zodResolver(staffingRequestCreateSchema),
    defaultValues: {
      roleNeeded: 'automation_engineer',
      duration: '6to12m',
      mode: 'hybrid',
      skills: ['Playwright'],
      website: '',
    },
  });

  const toggleSkill = (skill: string) => {
    const next = selectedSkills.includes(skill)
      ? selectedSkills.filter((s) => s !== skill)
      : [...selectedSkills, skill];
    setSelectedSkills(next);
    setValue('skills', next, { shouldValidate: true });
  };

  const onSubmit = async (data: StaffingRequestCreateInput) => {
    try {
      await apiFetch('/staffing-requests', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      toast.success(t('successToast'));
      reset();
      setSelectedSkills(['Playwright']);
      setTurnstileResetKey((k) => k + 1);
      onSuccess?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : tCommon('genericError'));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <input type="text" tabIndex={-1} autoComplete="off" className="hidden" {...register('website')} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium">{t('companyLabel')}</label>
          <input
            {...register('companyName')}
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            placeholder={t('companyPlaceholder')}
          />
          {errors.companyName && <p className="mt-1 text-xs text-rose-500">{errors.companyName.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium">{t('contactLabel')}</label>
          <input
            {...register('contactName')}
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            placeholder={t('contactPlaceholder')}
          />
          {errors.contactName && <p className="mt-1 text-xs text-rose-500">{errors.contactName.message}</p>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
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
        <div>
          <label className="block text-sm font-medium">{t('phoneLabel')}</label>
          <input
            {...register('phone')}
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            placeholder={t('phonePlaceholder')}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-sm font-medium">{t('roleLabel')}</label>
          <select
            {...register('roleNeeded')}
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          >
            {QA_ROLES.map((r) => (
              <option key={r} value={r}>
                {tCommon(`roles.${r}`)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium">{t('durationLabel')}</label>
          <select
            {...register('duration')}
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          >
            {JOB_DURATIONS.map((d) => (
              <option key={d} value={d}>
                {tCommon(`durations.${d}`)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium">{t('modeLabel')}</label>
          <select
            {...register('mode')}
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          >
            {JOB_MODES.map((m) => (
              <option key={m} value={m}>
                {tCommon(`modes.${m}`)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium">{t('startDateLabel')}</label>
          <input
            {...register('startDate')}
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            placeholder={t('startDatePlaceholder')}
          />
          {errors.startDate && <p className="mt-1 text-xs text-rose-500">{errors.startDate.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium">{t('locationLabel')}</label>
          <input
            {...register('location')}
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            placeholder={t('locationPlaceholder')}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium">{t('skillsLabel')}</label>
        <div className="mt-2 flex flex-wrap gap-2">
          {SKILLS.slice(0, 14).map((skill) => {
            const active = selectedSkills.includes(skill);
            return (
              <button
                key={skill}
                type="button"
                onClick={() => toggleSkill(skill)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-background hover:bg-muted'
                }`}
              >
                {skill}
              </button>
            );
          })}
        </div>
        {errors.skills && <p className="mt-1 text-xs text-rose-500">{errors.skills.message}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium">{t('contextLabel')}</label>
        <textarea
          rows={4}
          {...register('context')}
          className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          placeholder={t('contextPlaceholder')}
        />
        {errors.context && <p className="mt-1 text-xs text-rose-500">{errors.context.message}</p>}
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
