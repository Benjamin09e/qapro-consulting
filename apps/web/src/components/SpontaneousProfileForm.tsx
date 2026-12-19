'use client';

import * as React from 'react';
import { toast } from 'sonner';
import {
  JOB_MODES,
  JOB_MODE_LABELS,
  QA_ROLES,
  QA_ROLE_LABELS,
  SKILLS,
} from '@qapro/shared';
import { Button, Input } from '@qapro/ui';
import { API_URL } from '@/lib/api';
import { TurnstileField } from '@/components/TurnstileField';

export function SpontaneousProfileForm() {
  const [selectedSkills, setSelectedSkills] = React.useState<string[]>(['Playwright']);
  const [turnstileToken, setTurnstileToken] = React.useState('');
  const [turnstileResetKey, setTurnstileResetKey] = React.useState(0);
  const [submitting, setSubmitting] = React.useState(false);

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill],
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (selectedSkills.length === 0) {
      toast.error('Sélectionnez au moins une compétence.');
      return;
    }

    const form = e.currentTarget;
    const formData = new FormData(form);
    formData.set('skills', selectedSkills.join(','));
    if (turnstileToken) {
      formData.set('turnstileToken', turnstileToken);
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/profiles`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Erreur lors de l’envoi du profil');
      }
      toast.success('Profil spontané enregistré ! Notre équipe vous recontactera.');
      form.reset();
      setSelectedSkills(['Playwright']);
      setTurnstileToken('');
      setTurnstileResetKey((k) => k + 1);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur lors de l’envoi');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium">Nom complet *</label>
          <Input name="fullName" required minLength={2} className="mt-1" placeholder="Prénom Nom" />
        </div>
        <div>
          <label className="block text-sm font-medium">E-mail *</label>
          <Input
            name="email"
            type="email"
            required
            className="mt-1"
            placeholder="consultant@email.fr"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-sm font-medium">Profil QA *</label>
          <select
            name="role"
            defaultValue="automation_engineer"
            className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
          >
            {QA_ROLES.map((r) => (
              <option key={r} value={r}>
                {QA_ROLE_LABELS[r]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium">Localisation *</label>
          <Input
            name="location"
            required
            minLength={2}
            className="mt-1"
            placeholder="Paris, Lyon, Remote…"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Mode souhaité *</label>
          <select
            name="mode"
            defaultValue="hybrid"
            className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
          >
            {JOB_MODES.map((m) => (
              <option key={m} value={m}>
                {JOB_MODE_LABELS[m]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-sm font-medium">TJM souhaité (€/j)</label>
          <Input name="tjmExpected" type="number" min={150} max={3000} className="mt-1" />
        </div>
        <div>
          <label className="block text-sm font-medium">Disponibilité</label>
          <Input name="availability" className="mt-1" placeholder="Immédiate, 1 mois…" />
        </div>
        <div>
          <label className="block text-sm font-medium">LinkedIn</label>
          <Input
            name="linkedinUrl"
            type="url"
            className="mt-1"
            placeholder="https://linkedin.com/in/..."
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium">Compétences clés *</label>
        <div className="mt-2 flex flex-wrap gap-2">
          {SKILLS.slice(0, 16).map((skill) => {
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
      </div>

      <div>
        <label className="block text-sm font-medium">CV (PDF optionnel, max 5 Mo)</label>
        <input
          name="cv"
          type="file"
          accept="application/pdf"
          className="mt-1 block w-full text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-primary"
        />
      </div>

      <div>
        <label className="block text-sm font-medium">Présentation / missions recherchées</label>
        <textarea
          name="summary"
          rows={3}
          maxLength={2000}
          className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          placeholder="Expériences clés, secteurs souhaités, certifications ISTQB…"
        />
      </div>

      <TurnstileField onToken={setTurnstileToken} resetKey={turnstileResetKey} />

      <label className="flex items-start gap-2 text-xs text-muted-foreground">
        <input type="checkbox" name="rgpdConsent" value="true" required className="mt-0.5 rounded" />
        <span>
          J’accepte la conservation de mon profil et de mon CV pendant 24 mois et mon droit de
          suppression sur simple demande (RGPD).
        </span>
      </label>

      <Button type="submit" disabled={submitting} size="lg" className="w-full">
        {submitting ? 'Envoi en cours…' : 'Déposer mon profil spontané'}
      </Button>
    </form>
  );
}
