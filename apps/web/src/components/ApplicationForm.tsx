'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { API_URL } from '@/lib/api';
import { TurnstileField } from '@/components/TurnstileField';

export function ApplicationForm({ jobId }: { jobId: string }) {
  const [submitting, setSubmitting] = React.useState(false);
  const [turnstileToken, setTurnstileToken] = React.useState('');
  const [turnstileResetKey, setTurnstileResetKey] = React.useState(0);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    if (turnstileToken) {
      formData.set('turnstileToken', turnstileToken);
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/jobs/${jobId}/applications`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Erreur lors de la candidature');
      }
      toast.success('Candidature envoyée avec succès !');
      form.reset();
      setTurnstileToken('');
      setTurnstileResetKey((k) => k + 1);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur lors de l’envoi');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium">Nom complet *</label>
          <input
            name="fullName"
            required
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">E-mail *</label>
          <input
            name="email"
            type="email"
            required
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium">Téléphone</label>
          <input
            name="phone"
            placeholder="+33 6 …"
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Profil LinkedIn</label>
          <input
            name="linkedinUrl"
            type="url"
            placeholder="https://linkedin.com/in/..."
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium">TJM souhaité (€/j)</label>
          <input
            name="tjmExpected"
            type="number"
            min={150}
            max={3000}
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Disponibilité</label>
          <input
            name="availability"
            placeholder="Immédiate, 1 mois…"
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium">CV (PDF uniquement, max 5 Mo) *</label>
        <input
          name="cv"
          type="file"
          accept="application/pdf"
          required
          className="mt-1 block w-full text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-primary"
        />
      </div>

      <div>
        <label className="block text-sm font-medium">Message</label>
        <textarea
          name="message"
          rows={3}
          className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
        />
      </div>

      <TurnstileField onToken={setTurnstileToken} resetKey={turnstileResetKey} />

      <label className="flex items-start gap-2 text-xs text-muted-foreground">
        <input type="checkbox" name="rgpdConsent" value="true" required className="mt-0.5 rounded" />
        <span>
          J’accepte la conservation de mon CV pendant 24 mois et le droit de suppression sur simple
          demande (RGPD).
        </span>
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
      >
        {submitting ? 'Envoi en cours…' : 'Postuler à cette mission'}
      </button>
    </form>
  );
}
