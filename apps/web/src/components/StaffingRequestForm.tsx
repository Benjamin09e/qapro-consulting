'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  JOB_DURATIONS,
  JOB_DURATION_LABELS,
  JOB_MODES,
  JOB_MODE_LABELS,
  QA_ROLES,
  QA_ROLE_LABELS,
  SKILLS,
  staffingRequestCreateSchema,
  type StaffingRequestCreateInput,
} from '@qapro/shared';
import { apiFetch } from '@/lib/api';
import { TurnstileField } from '@/components/TurnstileField';

export function StaffingRequestForm() {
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
      toast.success('Votre demande de renfort a bien été enregistrée. Nous vous répondons sous 24 h.');
      reset();
      setSelectedSkills(['Playwright']);
      setTurnstileResetKey((k) => k + 1);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur lors de l’envoi');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <input type="text" tabIndex={-1} autoComplete="off" className="hidden" {...register('website')} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium">Entreprise *</label>
          <input
            {...register('companyName')}
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            placeholder="Ex: FinTech Paris"
          />
          {errors.companyName && <p className="mt-1 text-xs text-rose-500">{errors.companyName.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium">Contact *</label>
          <input
            {...register('contactName')}
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            placeholder="Prénom Nom"
          />
          {errors.contactName && <p className="mt-1 text-xs text-rose-500">{errors.contactName.message}</p>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium">E-mail professionnel *</label>
          <input
            type="email"
            {...register('email')}
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            placeholder="nom@entreprise.fr"
          />
          {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium">Téléphone</label>
          <input
            {...register('phone')}
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            placeholder="+33 6 ..."
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-sm font-medium">Profil recherché *</label>
          <select
            {...register('roleNeeded')}
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          >
            {QA_ROLES.map((r) => (
              <option key={r} value={r}>{QA_ROLE_LABELS[r]}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium">Durée *</label>
          <select
            {...register('duration')}
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          >
            {JOB_DURATIONS.map((d) => (
              <option key={d} value={d}>{JOB_DURATION_LABELS[d]}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium">Mode *</label>
          <select
            {...register('mode')}
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          >
            {JOB_MODES.map((m) => (
              <option key={m} value={m}>{JOB_MODE_LABELS[m]}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium">Date de début souhaitée *</label>
          <input
            {...register('startDate')}
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            placeholder="Ex: Dès que possible / 15 janvier"
          />
          {errors.startDate && <p className="mt-1 text-xs text-rose-500">{errors.startDate.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium">Localisation</label>
          <input
            {...register('location')}
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
            placeholder="Paris, Lyon, Remote..."
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium">Compétences clés *</label>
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
        <label className="block text-sm font-medium">Contexte du projet *</label>
        <textarea
          rows={4}
          {...register('context')}
          className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          placeholder="Stack technique, taille de l’équipe, enjeux qualité..."
        />
        {errors.context && <p className="mt-1 text-xs text-rose-500">{errors.context.message}</p>}
      </div>

      <TurnstileField
        onToken={(token) => setValue('turnstileToken', token)}
        resetKey={turnstileResetKey}
      />

      <label className="flex items-start gap-2 text-xs text-muted-foreground">
        <input type="checkbox" {...register('rgpdConsent')} className="mt-0.5 rounded" />
        <span>
          J’accepte que mes données soient traitées par QA Pro Consulting pour répondre à ma demande
          (conservation 36 mois, conformément à la politique RGPD).
        </span>
      </label>
      {errors.rgpdConsent && <p className="text-xs text-rose-500">{errors.rgpdConsent.message}</p>}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
      >
        {isSubmitting ? 'Envoi en cours…' : 'Envoyer la demande de renfort'}
      </button>
    </form>
  );
}
