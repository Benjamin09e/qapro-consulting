'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { JOB_MODES, QA_ROLES, SKILLS } from '@qapro/shared';
import { Button, Input } from '@qapro/ui';
import { API_URL } from '@/lib/api';
import { TurnstileField } from '@/components/TurnstileField';

export function SpontaneousProfileForm({ onSuccess }: { onSuccess?: () => void } = {}) {
  const t = useTranslations('jobs.spontaneousForm');
  const tCommon = useTranslations('common');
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
      toast.error(t('skillsRequiredError'));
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
        throw new Error(body.error || t('errorFallback'));
      }
      toast.success(t('successToast'));
      form.reset();
      setSelectedSkills(['Playwright']);
      setTurnstileToken('');
      setTurnstileResetKey((k) => k + 1);
      onSuccess?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : tCommon('genericError'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium">{t('fullNameLabel')}</label>
          <Input
            name="fullName"
            required
            minLength={2}
            className="mt-1"
            placeholder={t('fullNamePlaceholder')}
          />
        </div>
        <div>
          <label className="block text-sm font-medium">{t('emailLabel')}</label>
          <Input
            name="email"
            type="email"
            required
            className="mt-1"
            placeholder={t('emailPlaceholder')}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-sm font-medium">{t('roleLabel')}</label>
          <select
            name="role"
            defaultValue="automation_engineer"
            className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
          >
            {QA_ROLES.map((r) => (
              <option key={r} value={r}>
                {tCommon(`roles.${r}`)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium">{t('locationLabel')}</label>
          <Input
            name="location"
            required
            minLength={2}
            className="mt-1"
            placeholder={t('locationPlaceholder')}
          />
        </div>
        <div>
          <label className="block text-sm font-medium">{t('modeLabel')}</label>
          <select
            name="mode"
            defaultValue="hybrid"
            className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
          >
            {JOB_MODES.map((m) => (
              <option key={m} value={m}>
                {tCommon(`modes.${m}`)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-sm font-medium">{t('tjmLabel')}</label>
          <Input name="tjmExpected" type="number" min={150} max={3000} className="mt-1" />
        </div>
        <div>
          <label className="block text-sm font-medium">{t('availabilityLabel')}</label>
          <Input name="availability" className="mt-1" placeholder={t('availabilityPlaceholder')} />
        </div>
        <div>
          <label className="block text-sm font-medium">{t('linkedinLabel')}</label>
          <Input
            name="linkedinUrl"
            type="url"
            className="mt-1"
            placeholder="https://linkedin.com/in/..."
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium">{t('skillsLabel')}</label>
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
        <label className="block text-sm font-medium">{t('cvLabel')}</label>
        <input
          name="cv"
          type="file"
          accept="application/pdf"
          className="mt-1 block w-full text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-primary"
        />
      </div>

      <div>
        <label className="block text-sm font-medium">{t('summaryLabel')}</label>
        <textarea
          name="summary"
          rows={3}
          maxLength={2000}
          className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
          placeholder={t('summaryPlaceholder')}
        />
      </div>

      <TurnstileField onToken={setTurnstileToken} resetKey={turnstileResetKey} />

      <label className="flex items-start gap-2 text-xs text-muted-foreground">
        <input type="checkbox" name="rgpdConsent" value="true" required className="mt-0.5 rounded" />
        <span>{t('rgpd')}</span>
      </label>

      <Button type="submit" disabled={submitting} size="lg" className="w-full">
        {submitting ? tCommon('sending') : t('submit')}
      </Button>
    </form>
  );
}
