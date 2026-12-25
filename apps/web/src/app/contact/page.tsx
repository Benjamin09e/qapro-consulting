'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import {
  CONTACT_PROFILES,
  contactCreateSchema,
  type ContactCreateInput,
} from '@qapro/shared';
import { Card } from '@qapro/ui';
import { apiFetch } from '@/lib/api';
import { TurnstileField } from '@/components/TurnstileField';

export default function ContactPage() {
  const t = useTranslations('contact');
  const tCommon = useTranslations('common');
  const [turnstileResetKey, setTurnstileResetKey] = React.useState(0);
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactCreateInput>({
    resolver: zodResolver(contactCreateSchema),
    defaultValues: { profile: 'company', website: '' },
  });

  const onSubmit = async (data: ContactCreateInput) => {
    try {
      await apiFetch('/contact', { method: 'POST', body: JSON.stringify(data) });
      toast.success(t('successToast'));
      reset();
      setTurnstileResetKey((k) => k + 1);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : tCommon('genericError'));
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">{t('title')}</h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
          {t('subtitle')}
        </p>
      </div>

      <Card className="mt-10 p-7 sm:p-10">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <input type="text" tabIndex={-1} autoComplete="off" className="hidden" {...register('website')} />

          <div>
            <label className="block text-sm font-semibold">{t('profileLabel')}</label>
            <select
              {...register('profile')}
              className="mt-1.5 h-11 w-full rounded-xl border border-border/80 bg-background/80 px-3.5 py-2 text-sm transition-all focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
            >
              {CONTACT_PROFILES.map((p) => (
                <option key={p} value={p}>
                  {tCommon(`contactProfiles.${p}`)}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold">{t('fullNameLabel')}</label>
              <input
                {...register('fullName')}
                className="mt-1.5 h-11 w-full rounded-xl border border-border/80 bg-background/80 px-3.5 py-2 text-sm transition-all focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
              />
              {errors.fullName && <p className="mt-1 text-xs text-rose-500">{errors.fullName.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold">{t('emailLabel')}</label>
              <input
                type="email"
                {...register('email')}
                className="mt-1.5 h-11 w-full rounded-xl border border-border/80 bg-background/80 px-3.5 py-2 text-sm transition-all focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
              />
              {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold">{t('subjectLabel')}</label>
            <input
              {...register('subject')}
              className="mt-1.5 h-11 w-full rounded-xl border border-border/80 bg-background/80 px-3.5 py-2 text-sm transition-all focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
            />
            {errors.subject && <p className="mt-1 text-xs text-rose-500">{errors.subject.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold">{t('messageLabel')}</label>
            <textarea
              rows={5}
              {...register('message')}
              className="mt-1.5 w-full rounded-xl border border-border/80 bg-background/80 px-3.5 py-2.5 text-sm transition-all focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
            />
            {errors.message && <p className="mt-1 text-xs text-rose-500">{errors.message.message}</p>}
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
      </Card>
    </div>
  );
}
