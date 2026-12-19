'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  CONTACT_PROFILES,
  CONTACT_PROFILE_LABELS,
  contactCreateSchema,
  type ContactCreateInput,
} from '@qapro/shared';
import { Card } from '@qapro/ui';
import { apiFetch } from '@/lib/api';
import { TurnstileField } from '@/components/TurnstileField';

export default function ContactPage() {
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
      toast.success('Message envoyé ! Nous vous répondrons rapidement.');
      reset();
      setTurnstileResetKey((k) => k + 1);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur lors de l’envoi');
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Contact</h1>
      <p className="mt-2 text-base text-muted-foreground">
        Une question sur un renfort QA, une mission ou l’audit Qualiopi V10 ?
      </p>

      <Card className="mt-8 p-6 sm:p-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <input type="text" tabIndex={-1} autoComplete="off" className="hidden" {...register('website')} />

          <div>
            <label className="block text-sm font-medium">Votre profil *</label>
            <select
              {...register('profile')}
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            >
              {CONTACT_PROFILES.map((p) => (
                <option key={p} value={p}>{CONTACT_PROFILE_LABELS[p]}</option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium">Nom complet *</label>
              <input
                {...register('fullName')}
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
              />
              {errors.fullName && <p className="mt-1 text-xs text-rose-500">{errors.fullName.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium">E-mail *</label>
              <input
                type="email"
                {...register('email')}
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
              />
              {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium">Objet *</label>
            <input
              {...register('subject')}
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
            {errors.subject && <p className="mt-1 text-xs text-rose-500">{errors.subject.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium">Message *</label>
            <textarea
              rows={5}
              {...register('message')}
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
            {errors.message && <p className="mt-1 text-xs text-rose-500">{errors.message.message}</p>}
          </div>

          <TurnstileField
            onToken={(token) => setValue('turnstileToken', token)}
            resetKey={turnstileResetKey}
          />

          <label className="flex items-start gap-2 text-xs text-muted-foreground">
            <input type="checkbox" {...register('rgpdConsent')} className="mt-0.5 rounded" />
            <span>J’accepte le traitement de mes données pour le suivi de ma demande (RGPD).</span>
          </label>
          {errors.rgpdConsent && <p className="text-xs text-rose-500">{errors.rgpdConsent.message}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
          >
            {isSubmitting ? 'Envoi en cours…' : 'Envoyer le message'}
          </button>
        </form>
      </Card>
    </div>
  );
}
