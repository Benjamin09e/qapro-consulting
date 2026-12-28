'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import {
  Award,
  Building2,
  Clock,
  GraduationCap,
  Loader2,
  Mail,
  MessageCircle,
  MessageSquare,
  Send,
  ShieldCheck,
  User,
  UserCheck,
} from 'lucide-react';
import {
  CONTACT_PROFILES,
  contactCreateSchema,
  type ContactCreateInput,
} from '@qapro/shared';
import { Card } from '@qapro/ui';
import { apiFetch } from '@/lib/api';
import { TurnstileField } from '@/components/TurnstileField';

const PROFILE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  company: Building2,
  consultant: UserCheck,
  training_org: GraduationCap,
  other: MessageSquare,
};

const inputBaseClass =
  'w-full rounded-xl border border-border/70 bg-background/60 px-4 text-sm text-foreground placeholder:text-muted-foreground/60 transition-all duration-200 focus-visible:border-primary focus-visible:bg-background focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/10';

export default function ContactPage() {
  const t = useTranslations('contact');
  const tCommon = useTranslations('common');
  const [turnstileResetKey, setTurnstileResetKey] = React.useState(0);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactCreateInput>({
    resolver: zodResolver(contactCreateSchema),
    defaultValues: { profile: 'company', website: '' },
  });

  const selectedProfile = watch('profile');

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

  const highlights = [
    {
      icon: Clock,
      title: t('highlights.responseTitle'),
      desc: t('highlights.responseDesc'),
    },
    {
      icon: Award,
      title: t('highlights.expertiseTitle'),
      desc: t('highlights.expertiseDesc'),
    },
    {
      icon: ShieldCheck,
      title: t('highlights.privacyTitle'),
      desc: t('highlights.privacyDesc'),
    },
  ];

  return (
    <div className="relative overflow-hidden">
      {/* Subtle ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-64"
      >
        <div className="relative left-1/2 aspect-[1155/678] w-[42rem] -translate-x-1/2 rotate-[24deg] bg-gradient-to-tr from-primary/20 via-primary/5 to-transparent opacity-60 sm:w-[72rem]" />
      </div>

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-14">
          {/* Left column: Editorial header & trust highlights */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="lg:col-span-5 lg:sticky lg:top-24"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-primary">
              <MessageCircle className="h-3.5 w-3.5" />
              <span>{t('badge')}</span>
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl">
              {t('title')}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
              {t('subtitle')}
            </p>

            <div className="mt-9 space-y-4">
              {highlights.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="group flex items-start gap-4 rounded-2xl border border-border/60 bg-card/50 p-4 backdrop-blur-sm transition-colors hover:border-primary/30 hover:bg-card/80"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform duration-200 group-hover:scale-105">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-sm font-semibold text-foreground">{item.title}</h2>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 rounded-2xl border border-border/60 bg-muted/30 p-5">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-foreground">
                <Mail className="h-4 w-4 text-primary" />
                <span>{t('directTitle')}</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                {t('directDesc')}{' '}
                <a
                  href="mailto:contact@qapro.fr"
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  contact@qapro.fr
                </a>
              </p>
            </div>
          </motion.div>

          {/* Right column: Elevated glassmorphic form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: 'easeOut' }}
            className="lg:col-span-7"
          >
            <Card className="rounded-3xl border-border/60 bg-card/85 p-6 shadow-2xl shadow-primary/5 backdrop-blur-xl sm:p-10">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
                {/* Honeypot */}
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  {...register('website')}
                />

                {/* Interactive Profile Selector */}
                <div>
                  <label className="block text-sm font-semibold text-foreground">
                    {t('profileLabel')}
                  </label>
                  <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {CONTACT_PROFILES.map((profile) => {
                      const Icon = PROFILE_ICONS[profile] ?? MessageSquare;
                      const isActive = selectedProfile === profile;
                      return (
                        <button
                          key={profile}
                          type="button"
                          onClick={() =>
                            setValue('profile', profile, { shouldValidate: true })
                          }
                          className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-sm font-medium transition-all duration-200 ${
                            isActive
                              ? 'border-primary bg-primary/10 text-primary shadow-sm ring-2 ring-primary/20'
                              : 'border-border/70 bg-background/50 text-muted-foreground hover:border-border hover:bg-background hover:text-foreground'
                          }`}
                        >
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              isActive ? 'text-primary' : 'text-muted-foreground'
                            }`}
                          />
                          <span className="truncate">{tCommon(`contactProfiles.${profile}`)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Full name & Email */}
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                      <User className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>{t('fullNameLabel')}</span>
                    </label>
                    <input
                      {...register('fullName')}
                      placeholder={t('fullNamePlaceholder')}
                      className={`${inputBaseClass} mt-2 h-11 ${
                        errors.fullName
                          ? 'border-rose-500/70 focus-visible:border-rose-500 focus-visible:ring-rose-500/15'
                          : ''
                      }`}
                    />
                    {errors.fullName && (
                      <p className="mt-1.5 text-xs font-medium text-rose-500">
                        {errors.fullName.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                      <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>{t('emailLabel')}</span>
                    </label>
                    <input
                      type="email"
                      {...register('email')}
                      placeholder={t('emailPlaceholder')}
                      className={`${inputBaseClass} mt-2 h-11 ${
                        errors.email
                          ? 'border-rose-500/70 focus-visible:border-rose-500 focus-visible:ring-rose-500/15'
                          : ''
                      }`}
                    />
                    {errors.email && (
                      <p className="mt-1.5 text-xs font-medium text-rose-500">
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Subject */}
                <div>
                  <label className="block text-sm font-semibold text-foreground">
                    {t('subjectLabel')}
                  </label>
                  <input
                    {...register('subject')}
                    placeholder={t('subjectPlaceholder')}
                    className={`${inputBaseClass} mt-2 h-11 ${
                      errors.subject
                        ? 'border-rose-500/70 focus-visible:border-rose-500 focus-visible:ring-rose-500/15'
                        : ''
                    }`}
                  />
                  {errors.subject && (
                    <p className="mt-1.5 text-xs font-medium text-rose-500">
                      {errors.subject.message}
                    </p>
                  )}
                </div>

                {/* Message */}
                <div>
                  <label className="block text-sm font-semibold text-foreground">
                    {t('messageLabel')}
                  </label>
                  <textarea
                    rows={5}
                    {...register('message')}
                    placeholder={t('messagePlaceholder')}
                    className={`${inputBaseClass} mt-2 resize-y py-3 ${
                      errors.message
                        ? 'border-rose-500/70 focus-visible:border-rose-500 focus-visible:ring-rose-500/15'
                        : ''
                    }`}
                  />
                  {errors.message && (
                    <p className="mt-1.5 text-xs font-medium text-rose-500">
                      {errors.message.message}
                    </p>
                  )}
                </div>

                {/* Turnstile */}
                <TurnstileField
                  onToken={(token) => setValue('turnstileToken', token)}
                  resetKey={turnstileResetKey}
                />

                {/* GDPR Consent */}
                <div>
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border/60 bg-muted/25 p-3.5 text-xs leading-relaxed text-muted-foreground transition-colors hover:bg-muted/40">
                    <input
                      type="checkbox"
                      {...register('rgpdConsent')}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-border text-primary focus:ring-primary/30"
                    />
                    <span>{t('rgpd')}</span>
                  </label>
                  {errors.rgpdConsent && (
                    <p className="mt-1.5 text-xs font-medium text-rose-500">
                      {errors.rgpdConsent.message}
                    </p>
                  )}
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95 hover:shadow-xl hover:shadow-primary/25 active:translate-y-0 disabled:pointer-events-none disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>{tCommon('sending')}</span>
                    </>
                  ) : (
                    <>
                      <span>{t('submit')}</span>
                      <Send className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </>
                  )}
                </button>
              </form>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
