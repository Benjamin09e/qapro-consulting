'use client';

import * as React from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Eye, EyeOff, Lock, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import {
  APPLICATION_STATUSES,
  JOB_DURATIONS,
  JOB_MODES,
  LEAD_STATUSES,
  MESSAGE_STATUSES,
  SITE_AUDIT_STATUSES,
  type ApplicationDTO,
  type ApplicationStatus,
  type ContactMessageDTO,
  type JobDTO,
  type JobDuration,
  type JobMode,
  type JobStatus,
  type LeadStatus,
  type MessageStatus,
  type ProfileDTO,
  type QaRole,
  type SiteAuditDTO,
  type SiteAuditStatus,
  type StaffingRequestDTO,
} from '@qapro/shared';
import { Badge, Button, Card, Input } from '@qapro/ui';
import {
  Briefcase,
  Building2,
  FileText,
  Mail,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { AdminSidebar, type AdminTab } from '@/components/admin/AdminSidebar';
import { AdminDashboardCharts } from '@/components/admin/AdminDashboardCharts';
import { API_URL, apiFetch } from '@/lib/api';

interface DashboardData {
  kpis: {
    jobsPublished: number;
    applicationsNew: number;
    staffingNew: number;
    messagesNew: number;
    auditsPending: number;
  };
  auditsUrgent: SiteAuditDTO[];
  recentAudits: SiteAuditDTO[];
}

type PopulatedApplication = Omit<ApplicationDTO, 'jobId'> & {
  jobId: string | { _id: string; title?: string; slug?: string } | null;
};

export default function AdminPage() {
  const t = useTranslations('admin');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const dateLocale = locale === 'en' ? 'en-US' : 'fr-FR';

  const [authenticated, setAuthenticated] = React.useState(false);
  const [checkingAuth, setCheckingAuth] = React.useState(true);
  const [email, setEmail] = React.useState('admin@qapro-consulting.fr');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [tab, setTab] = React.useState<AdminTab>('dashboard');
  const [searchQuery, setSearchQuery] = React.useState('');

  React.useEffect(() => {
    const handler = (e: Event) => {
      const next = (e as CustomEvent<AdminTab>).detail;
      if (next) setTab(next);
    };
    window.addEventListener('admin:tab', handler);
    return () => window.removeEventListener('admin:tab', handler);
  }, []);

  const matchesSearch = (values: Array<string | undefined | null>) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return values.some((v) => v?.toLowerCase().includes(q));
  };

  const [dashboard, setDashboard] = React.useState<DashboardData | null>(null);
  const [jobs, setJobs] = React.useState<JobDTO[]>([]);
  const [applications, setApplications] = React.useState<PopulatedApplication[]>([]);
  const [profiles, setProfiles] = React.useState<ProfileDTO[]>([]);
  const [audits, setAudits] = React.useState<SiteAuditDTO[]>([]);
  const [auditReports, setAuditReports] = React.useState<Record<string, string>>({});
  const [leads, setLeads] = React.useState<StaffingRequestDTO[]>([]);
  const [messages, setMessages] = React.useState<ContactMessageDTO[]>([]);
  const [showJobForm, setShowJobForm] = React.useState(false);
  const [jobSubmitting, setJobSubmitting] = React.useState(false);
  const [exporting, setExporting] = React.useState<string | null>(null);
  const [purging, setPurging] = React.useState(false);
  const [jobForm, setJobForm] = React.useState<{
    title: string;
    location: string;
    duration: JobDuration;
    mode: JobMode;
    tjmMin: number;
    tjmMax: number;
    skills: string;
    description: string;
    status: JobStatus;
  }>({
    title: '',
    location: 'Paris / Hybrid',
    duration: JOB_DURATIONS[1],
    mode: JOB_MODES[1],
    tjmMin: 500,
    tjmMax: 650,
    skills: 'Playwright, TypeScript, CI/CD',
    description: '',
    status: 'published',
  });

  const loadAll = React.useCallback(async () => {
    try {
      const [dash, j, apps, profs, aud, ld, msg] = await Promise.all([
        apiFetch<DashboardData>('/admin/dashboard'),
        apiFetch<JobDTO[]>('/admin/jobs'),
        apiFetch<PopulatedApplication[]>('/admin/applications'),
        apiFetch<ProfileDTO[]>('/admin/profiles'),
        apiFetch<SiteAuditDTO[]>('/admin/site-audits'),
        apiFetch<StaffingRequestDTO[]>('/admin/staffing-requests'),
        apiFetch<ContactMessageDTO[]>('/admin/messages'),
      ]);
      setDashboard(dash);
      setJobs(j);
      setApplications(apps);
      setProfiles(profs);
      setAudits(aud);
      setAuditReports((prev) => {
        const next: Record<string, string> = {};
        for (const audit of aud) {
          next[audit._id] = prev[audit._id] ?? audit.reportSummary ?? '';
        }
        return next;
      });
      setLeads(ld);
      setMessages(msg);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('sessionExpired'));
      setAuthenticated(false);
    }
  }, [t]);

  React.useEffect(() => {
    apiFetch('/auth/me')
      .then(() => {
        setAuthenticated(true);
      })
      .catch(() => {
        setAuthenticated(false);
      })
      .finally(() => {
        setCheckingAuth(false);
      });
  }, []);

  React.useEffect(() => {
    if (authenticated) {
      void loadAll();
    }
  }, [authenticated, loadAll]);

  const downloadAuthenticatedFile = async (path: string, filename: string, key?: string) => {
    setExporting(key ?? path);
    try {
      const res = await fetch(`${API_URL}${path}`, {
        credentials: 'include',
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Error (${res.status})`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : tCommon('genericError'));
    } finally {
      setExporting(null);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setPassword('');
      setAuthenticated(true);
      toast.success(t('loginSuccess'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('loginError'));
    }
  };

  const handleLogout = async () => {
    await apiFetch('/auth/logout', { method: 'POST' }).catch(() => undefined);
    setAuthenticated(false);
    toast.success(t('loggedOut'));
  };

  const handleRgpdPurge = async () => {
    if (!window.confirm(t('rgpdPurge.confirm'))) return;
    setPurging(true);
    try {
      const res = await apiFetch<{
        purged: {
          applications: number;
          profiles: number;
          staffingRequests: number;
          siteAudits: number;
          messages: number;
        };
      }>('/admin/rgpd/purge', { method: 'POST' });
      const total = Object.values(res.purged).reduce((a, b) => a + b, 0);
      toast.success(t('rgpdPurge.success', { total }));
      void loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : tCommon('genericError'));
    } finally {
      setPurging(false);
    }
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(jobForm.tjmMax) < Number(jobForm.tjmMin)) {
      toast.error(t('jobs.tjmError'));
      return;
    }
    setJobSubmitting(true);
    try {
      const skills = jobForm.skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const created = await apiFetch<JobDTO>('/admin/jobs', {
        method: 'POST',
        body: JSON.stringify({
          ...jobForm,
          skills,
          tjmMin: Number(jobForm.tjmMin),
          tjmMax: Number(jobForm.tjmMax),
        }),
      });
      setJobs((prev) => [created, ...prev]);
      setShowJobForm(false);
      setJobForm((prev) => ({ ...prev, title: '', description: '' }));
      toast.success(t('jobs.createdToast'));
      void loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : tCommon('genericError'));
    } finally {
      setJobSubmitting(false);
    }
  };

  const handleToggleJobStatus = async (job: JobDTO) => {
    const nextStatus: JobStatus = job.status === 'published' ? 'draft' : 'published';
    try {
      const updated = await apiFetch<JobDTO>(`/admin/jobs/${job._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      setJobs((prev) => prev.map((j) => (j._id === updated._id ? updated : j)));
      toast.success(t('jobs.statusToast', { status: nextStatus }));
      void loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : tCommon('genericError'));
    }
  };

  const handleDeleteJob = async (job: JobDTO) => {
    if (!window.confirm(t('jobs.deleteConfirm', { title: job.title }))) return;
    try {
      await apiFetch(`/admin/jobs/${job._id}`, { method: 'DELETE' });
      setJobs((prev) => prev.filter((j) => j._id !== job._id));
      toast.success(t('jobs.deletedToast'));
      void loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : tCommon('genericError'));
    }
  };

  const handleApplicationStatus = async (id: string, status: ApplicationStatus) => {
    try {
      await apiFetch(`/admin/applications/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setApplications((prev) => prev.map((a) => (a._id === id ? { ...a, status } : a)));
      toast.success(t('applications.statusToast'));
      void loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : tCommon('genericError'));
    }
  };

  const handleDeleteApplication = async (app: PopulatedApplication) => {
    if (!window.confirm(t('applications.deleteConfirm', { name: app.fullName }))) return;
    try {
      await apiFetch(`/admin/applications/${app._id}`, { method: 'DELETE' });
      setApplications((prev) => prev.filter((a) => a._id !== app._id));
      toast.success(t('applications.deletedToast'));
      void loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : tCommon('genericError'));
    }
  };

  const handleDeleteProfile = async (profile: ProfileDTO) => {
    if (!window.confirm(t('profiles.deleteConfirm', { name: profile.fullName }))) return;
    try {
      await apiFetch(`/admin/profiles/${profile._id}`, { method: 'DELETE' });
      setProfiles((prev) => prev.filter((p) => p._id !== profile._id));
      toast.success(t('profiles.deletedToast'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : tCommon('genericError'));
    }
  };

  const handleUpdateAudit = async (
    audit: SiteAuditDTO,
    payload: { status?: SiteAuditStatus; reportSummary?: string; sendReport?: boolean },
  ) => {
    try {
      await apiFetch(`/admin/site-audits/${audit._id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      toast.success(payload.sendReport ? t('audits.deliveredToast') : t('audits.updatedToast'));
      void loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : tCommon('genericError'));
    }
  };

  const handleLeadStatus = async (id: string, status: LeadStatus) => {
    try {
      await apiFetch(`/admin/staffing-requests/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setLeads((prev) => prev.map((l) => (l._id === id ? { ...l, status } : l)));
      toast.success(t('leads.statusToast'));
      void loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : tCommon('genericError'));
    }
  };

  const handleMessageStatus = async (id: string, status: MessageStatus) => {
    try {
      await apiFetch(`/admin/messages/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setMessages((prev) => prev.map((m) => (m._id === id ? { ...m, status } : m)));
      toast.success(t('messages.statusToast'));
      void loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : tCommon('genericError'));
    }
  };

  if (checkingAuth) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center text-sm text-muted-foreground">
        {t('checkingSession')}
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="relative flex min-h-[80vh] items-center justify-center px-4 py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-10 -z-10 flex justify-center blur-3xl"
        >
          <div className="h-64 w-96 rounded-full bg-gradient-to-tr from-primary/25 via-primary/10 to-transparent opacity-70" />
        </div>
        <Card className="w-full max-w-md rounded-3xl border-border/60 bg-card/85 p-8 shadow-2xl shadow-primary/5 backdrop-blur-xl sm:p-10">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <Lock className="h-3.5 w-3.5" />
            <span>Back-office</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{t('loginTitle')}</h1>
          <p className="mt-2 mb-7 text-sm leading-relaxed text-muted-foreground">
            {t('loginSubtitle')}
          </p>
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold">{t('emailLabel')}</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1.5 h-11 rounded-xl bg-background/60"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold">{t('passwordLabel')}</label>
              <div className="relative mt-1.5">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-11 rounded-xl bg-background/60 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground transition-colors hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <Button type="submit" className="h-11 w-full rounded-xl shadow-lg shadow-primary/20" size="lg">
              {t('loginSubmit')}
            </Button>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 -top-40 -z-10 flex justify-center blur-3xl"
      >
        <div className="h-72 w-[48rem] rounded-full bg-gradient-to-tr from-primary/15 via-primary/5 to-transparent opacity-60" />
      </div>

      <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          <AdminSidebar
            title={t('title')}
            tab={tab}
            onTabChange={setTab}
            counts={{
              audits: audits.length,
              jobs: jobs.length,
              applications: applications.length,
              profiles: profiles.length,
              leads: leads.length,
              messages: messages.length,
            }}
            labels={{
              dashboard: t('tabs.dashboard'),
              audits: t('tabs.audits', { count: audits.length }).replace(/\s*\(\d+\)\s*$/, ''),
              jobs: t('tabs.jobs', { count: jobs.length }).replace(/\s*\(\d+\)\s*$/, ''),
              applications: t('tabs.applications', { count: applications.length }).replace(/\s*\(\d+\)\s*$/, ''),
              profiles: t('tabs.profiles', { count: profiles.length }).replace(/\s*\(\d+\)\s*$/, ''),
              leads: t('tabs.leads', { count: leads.length }).replace(/\s*\(\d+\)\s*$/, ''),
              messages: t('tabs.messages', { count: messages.length }).replace(/\s*\(\d+\)\s*$/, ''),
              account: locale === 'en' ? 'Account' : 'Compte',
              logout: t('logout'),
              exporting: t('exporting'),
              exports: {
                applications: t('exports.applications'),
                staffingRequests: t('exports.staffingRequests'),
                siteAudits: t('exports.siteAudits'),
                profiles: t('exports.profiles'),
              },
            }}
            exporting={exporting}
            onExport={(resource, filename) =>
              downloadAuthenticatedFile(`/admin/export/${resource}`, filename, resource)
            }
            onLogout={handleLogout}
          />

          <div className="min-w-0 flex-1 space-y-6">
            {/* Top Context Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border/60 bg-card/80 px-5 py-4 shadow-sm backdrop-blur-xl">
              <div>
                <h1 className="text-lg font-extrabold tracking-tight sm:text-xl">
                  {tab === 'dashboard'
                    ? t('tabs.dashboard')
                    : tab === 'account'
                      ? locale === 'en'
                        ? 'Account'
                        : 'Compte'
                      : t(`tabs.${tab}` as 'tabs.dashboard')}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {tab !== 'dashboard' && tab !== 'account' && (
                  <div className="relative min-w-[220px] sm:w-72">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={
                        locale === 'en'
                          ? 'Filter by keyword...'
                          : 'Filtrer par mot-clé...'
                      }
                      className="h-9 rounded-xl bg-background/60 pl-9 text-xs"
                    />
                  </div>
                )}
                {searchQuery && tab !== 'dashboard' && tab !== 'account' && (
                  <Button variant="ghost" size="sm" onClick={() => setSearchQuery('')}>
                    {locale === 'en' ? 'Clear' : 'Effacer'}
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void loadAll()}
                  className="h-9 rounded-xl gap-1.5 text-xs"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">
                    {locale === 'en' ? 'Refresh' : 'Actualiser'}
                  </span>
                </Button>
              </div>
            </div>
          {tab === 'dashboard' && dashboard && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                <Card className="relative overflow-hidden p-5 hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-muted-foreground">{t('kpis.jobsPublished')}</p>
                    <span className="rounded-xl bg-violet-500/10 p-2.5 text-violet-600 ring-1 ring-violet-500/20 dark:text-violet-400">
                      <Briefcase className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 text-3xl font-extrabold tracking-tight">{dashboard.kpis.jobsPublished}</p>
                </Card>
                <Card className="relative overflow-hidden p-5 hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-muted-foreground">{t('kpis.applicationsNew')}</p>
                    <span className="rounded-xl bg-indigo-500/10 p-2.5 text-indigo-600 ring-1 ring-indigo-500/20 dark:text-indigo-400">
                      <FileText className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 text-3xl font-extrabold tracking-tight">{dashboard.kpis.applicationsNew}</p>
                </Card>
                <Card className="relative overflow-hidden p-5 hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-muted-foreground">{t('kpis.staffingNew')}</p>
                    <span className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-600 ring-1 ring-emerald-500/20 dark:text-emerald-400">
                      <Building2 className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 text-3xl font-extrabold tracking-tight">{dashboard.kpis.staffingNew}</p>
                </Card>
                <Card className="relative overflow-hidden p-5 hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-muted-foreground">{t('kpis.auditsPending')}</p>
                    <span className="rounded-xl bg-amber-500/10 p-2.5 text-amber-600 ring-1 ring-amber-500/20 dark:text-amber-400">
                      <ShieldAlert className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 text-3xl font-extrabold tracking-tight text-amber-600 dark:text-amber-400">{dashboard.kpis.auditsPending}</p>
                </Card>
                <Card className="relative overflow-hidden p-5 hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-muted-foreground">{t('kpis.messagesNew')}</p>
                    <span className="rounded-xl bg-pink-500/10 p-2.5 text-pink-600 ring-1 ring-pink-500/20 dark:text-pink-400">
                      <Mail className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 text-3xl font-extrabold tracking-tight">{dashboard.kpis.messagesNew}</p>
                </Card>
              </div>

              <AdminDashboardCharts
                locale={locale}
                applications={applications}
                leads={leads}
                audits={audits}
                messages={messages}
                profilesCount={profiles.length}
                jobsCount={jobs.length}
              />

              <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div>
                  <h2 className="text-sm font-bold">{t('rgpdPurge.title')}</h2>
                  <p className="text-xs text-muted-foreground">{t('rgpdPurge.description')}</p>
                </div>
                <Button size="sm" variant="outline" disabled={purging} onClick={handleRgpdPurge}>
                  {purging ? t('rgpdPurge.running') : t('rgpdPurge.button')}
                </Button>
              </Card>

              {dashboard.auditsUrgent.length > 0 && (
                <Card className="border-rose-300 bg-rose-50 p-5 dark:border-rose-500/40 dark:bg-rose-500/10">
                  <h2 className="text-sm font-bold text-rose-900 dark:text-rose-300">
                    {t('urgentAlert', { count: dashboard.auditsUrgent.length })}
                  </h2>
                  <ul className="mt-2 space-y-1 text-xs">
                    {dashboard.auditsUrgent.map((a) => (
                      <li key={a._id}>
                        <strong>{a.organizationName}</strong> ({a.websiteUrl}) - {t('dueLabel')}{' '}
                        {new Date(a.dueAt).toLocaleString(dateLocale)}
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </div>
          )}

      {tab === 'audits' && (
        <div className="space-y-4">
          {audits
            .filter((a) => matchesSearch([a.organizationName, a.websiteUrl, a.email, a.status]))
            .map((a) => {
            const draftReport = auditReports[a._id] ?? '';
            return (
              <Card key={a._id} className="space-y-3 p-4 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-bold">{a.organizationName}</p>
                    <p className="text-xs text-muted-foreground">
                      <a
                        href={a.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-primary"
                      >
                        {a.websiteUrl}
                      </a>{' '}
                      • {a.email} • {t('dueLabel')} {new Date(a.dueAt).toLocaleString(dateLocale)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={a.status === 'delivered' ? 'success' : 'warning'}>{a.status}</Badge>
                    <select
                      aria-label={a.organizationName}
                      value={a.status}
                      onChange={(e) =>
                        handleUpdateAudit(a, { status: e.target.value as SiteAuditStatus })
                      }
                      className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs"
                    >
                      {SITE_AUDIT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <textarea
                  rows={3}
                  value={draftReport}
                  onChange={(e) =>
                    setAuditReports((prev) => ({ ...prev, [a._id]: e.target.value }))
                  }
                  placeholder={t('audits.placeholder')}
                  className="w-full rounded-xl border border-border bg-background p-2.5 text-xs"
                />

                <div className="flex flex-wrap justify-end gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleUpdateAudit(a, { reportSummary: draftReport })}
                  >
                    {t('audits.saveDraft')}
                  </Button>
                  <Button
                    size="sm"
                    disabled={!draftReport.trim()}
                    onClick={() =>
                      handleUpdateAudit(a, {
                        status: 'delivered',
                        reportSummary: draftReport.trim(),
                        sendReport: true,
                      })
                    }
                  >
                    {t('audits.deliverAndSend')}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {tab === 'jobs' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">{t('jobs.heading')}</h2>
            <Button size="sm" onClick={() => setShowJobForm((v) => !v)}>
              {showJobForm ? t('jobs.close') : t('jobs.newJob')}
            </Button>
          </div>

          {showJobForm && (
            <Card className="p-5">
              <form onSubmit={handleCreateJob} className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium">{t('jobs.titleLabel')}</label>
                  <Input
                    required
                    minLength={3}
                    placeholder={t('jobs.titlePlaceholder')}
                    value={jobForm.title}
                    onChange={(e) => setJobForm((p) => ({ ...p, title: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">{t('jobs.locationLabel')}</label>
                  <Input
                    required
                    value={jobForm.location}
                    onChange={(e) => setJobForm((p) => ({ ...p, location: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">{t('jobs.skillsLabel')}</label>
                  <Input
                    required
                    value={jobForm.skills}
                    onChange={(e) => setJobForm((p) => ({ ...p, skills: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">{t('jobs.durationLabel')}</label>
                  <select
                    className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
                    value={jobForm.duration}
                    onChange={(e) =>
                      setJobForm((p) => ({ ...p, duration: e.target.value as JobDuration }))
                    }
                  >
                    {JOB_DURATIONS.map((d) => (
                      <option key={d} value={d}>
                        {tCommon(`durations.${d}`)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">{t('jobs.modeLabel')}</label>
                  <select
                    className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
                    value={jobForm.mode}
                    onChange={(e) =>
                      setJobForm((p) => ({ ...p, mode: e.target.value as JobMode }))
                    }
                  >
                    {JOB_MODES.map((m) => (
                      <option key={m} value={m}>
                        {tCommon(`modes.${m}`)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">{t('jobs.tjmMinLabel')}</label>
                  <Input
                    type="number"
                    min={150}
                    max={3000}
                    required
                    value={jobForm.tjmMin}
                    onChange={(e) => setJobForm((p) => ({ ...p, tjmMin: Number(e.target.value) }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">{t('jobs.tjmMaxLabel')}</label>
                  <Input
                    type="number"
                    min={150}
                    max={3000}
                    required
                    value={jobForm.tjmMax}
                    onChange={(e) => setJobForm((p) => ({ ...p, tjmMax: Number(e.target.value) }))}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium">{t('jobs.descLabel')}</label>
                  <textarea
                    required
                    minLength={20}
                    rows={4}
                    className="w-full rounded-xl border border-border bg-background p-3 text-sm"
                    placeholder={t('jobs.descPlaceholder')}
                    value={jobForm.description}
                    onChange={(e) => setJobForm((p) => ({ ...p, description: e.target.value }))}
                  />
                </div>
                <div className="sm:col-span-2 flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setShowJobForm(false)}>
                    {t('jobs.cancel')}
                  </Button>
                  <Button type="submit" disabled={jobSubmitting}>
                    {jobSubmitting ? t('jobs.publishing') : t('jobs.publish')}
                  </Button>
                </div>
              </form>
            </Card>
          )}

          <div className="space-y-3">
            {jobs
              .filter((j) => matchesSearch([j.title, j.location, j.status, ...(j.skills || [])]))
              .map((j) => (
              <Card key={j._id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                <div>
                  <p className="font-bold">{j.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {j.location} • {tCommon(`modes.${j.mode}`)} • {j.tjmMin}–{j.tjmMax}{' '}
                    {tCommon('perDay')}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={j.status === 'published' ? 'success' : 'secondary'}>
                    {j.status}
                  </Badge>
                  <Button size="sm" variant="outline" onClick={() => handleToggleJobStatus(j)}>
                    {j.status === 'published' ? t('jobs.toDraft') : t('jobs.toPublish')}
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => handleDeleteJob(j)}>
                    {t('jobs.delete')}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === 'applications' && (
        <div className="space-y-3">
          {applications
            .filter((app) =>
              matchesSearch([
                app.fullName,
                app.email,
                app.status,
                typeof app.jobId === 'object' ? app.jobId?.title : undefined,
              ]),
            )
            .map((app) => {
            const jobTitle =
              app.jobId && typeof app.jobId === 'object' ? app.jobId.title : app.jobTitle;
            return (
              <Card key={app._id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                <div className="space-y-1">
                  <p className="font-bold">
                    {app.fullName}{' '}
                    {jobTitle ? (
                      <span className="font-normal text-muted-foreground">- {jobTitle}</span>
                    ) : null}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {app.email}
                    {app.tjmExpected
                      ? ` • ${t('applications.tjmPrefix')} ${app.tjmExpected} ${tCommon('perDay')}`
                      : ''}
                    {app.availability
                      ? ` • ${t('applications.availabilityPrefix')} ${app.availability}`
                      : ''}{' '}
                    • {t('applications.cvPrefix')} {app.cvOriginalName}
                  </p>
                  {app.message && <p className="text-xs text-foreground/80">{app.message}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={app.fullName}
                    value={app.status}
                    onChange={(e) =>
                      handleApplicationStatus(app._id, e.target.value as ApplicationStatus)
                    }
                    className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs"
                  >
                    {APPLICATION_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={exporting === `cv-${app._id}`}
                    onClick={() =>
                      downloadAuthenticatedFile(
                        `/admin/applications/${app._id}/cv`,
                        app.cvOriginalName || 'cv.pdf',
                        `cv-${app._id}`,
                      )
                    }
                  >
                    {exporting === `cv-${app._id}`
                      ? t('applications.downloading')
                      : t('applications.downloadCv')}
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => handleDeleteApplication(app)}>
                    {t('applications.deleteRgpd')}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {tab === 'profiles' && (
        <div className="space-y-3">
          {profiles.length === 0 ? (
            <Card className="p-6 text-center text-sm text-muted-foreground">
              {t('profiles.empty')}
            </Card>
          ) : (
            profiles
              .filter((p) => matchesSearch([p.fullName, p.email, p.role, ...(p.skills || [])]))
              .map((p) => (
              <Card key={p._id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                <div className="space-y-1">
                  <p className="font-bold">
                    {p.fullName}{' '}
                    <span className="font-normal text-muted-foreground">
                      - {tCommon(`roles.${p.role as QaRole}`)}
                    </span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {p.email} • {p.location} • {tCommon(`modes.${p.mode as JobMode}`)}
                    {p.tjmExpected
                      ? ` • ${t('applications.tjmPrefix')} ${p.tjmExpected} ${tCommon('perDay')}`
                      : ''}
                  </p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {p.skills.map((s) => (
                      <Badge key={s} variant="outline">
                        {s}
                      </Badge>
                    ))}
                  </div>
                  {p.summary && <p className="text-xs text-foreground/80">{p.summary}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {p.cvOriginalName && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={exporting === `profile-cv-${p._id}`}
                      onClick={() =>
                        downloadAuthenticatedFile(
                          `/admin/profiles/${p._id}/cv`,
                          p.cvOriginalName || 'cv.pdf',
                          `profile-cv-${p._id}`,
                        )
                      }
                    >
                      {exporting === `profile-cv-${p._id}`
                        ? t('applications.downloading')
                        : t('applications.downloadCv')}
                    </Button>
                  )}
                  <Button size="sm" variant="danger" onClick={() => handleDeleteProfile(p)}>
                    {t('applications.deleteRgpd')}
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {tab === 'leads' && (
        <div className="space-y-3">
          {leads
            .filter((l) => matchesSearch([l.companyName, l.contactName, l.email, l.status]))
            .map((l) => (
            <Card key={l._id} className="space-y-2 p-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold">
                    {l.companyName} ({l.contactName})
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {l.email} • {tCommon(`roles.${l.roleNeeded as QaRole}`)} •{' '}
                    {t('leads.startPrefix')} {l.startDate}
                    {l.location ? ` • ${l.location}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge>{l.status}</Badge>
                  <select
                    aria-label={l.companyName}
                    value={l.status}
                    onChange={(e) => handleLeadStatus(l._id, e.target.value as LeadStatus)}
                    className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs"
                  >
                    {LEAD_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <p className="text-xs text-foreground/80">{l.context}</p>
            </Card>
          ))}
        </div>
      )}

      {tab === 'messages' && (
        <div className="space-y-3">
          {messages
            .filter((m) => matchesSearch([m.fullName, m.email, m.subject, m.profile, m.status]))
            .map((m) => (
            <Card key={m._id} className="space-y-2 p-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold">{m.subject}</p>
                  <p className="text-xs text-muted-foreground">
                    {m.fullName} ({m.email}) • {t('messages.profilePrefix')} {m.profile}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge>{m.status}</Badge>
                  <select
                    aria-label={m.subject}
                    value={m.status}
                    onChange={(e) => handleMessageStatus(m._id, e.target.value as MessageStatus)}
                    className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs"
                  >
                    {MESSAGE_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <p className="whitespace-pre-line text-xs text-foreground/80">{m.message}</p>
            </Card>
          ))}
        </div>
      )}
          {tab === 'account' && (
            <Card className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/60 pb-5">
                <div>
                  <h2 className="text-xl font-extrabold tracking-tight">
                    {locale === 'en' ? 'Admin Account' : 'Compte Administrateur'}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {locale === 'en'
                      ? 'Manage your active back-office session.'
                      : 'Gérez votre session active sur le back-office.'}
                  </p>
                </div>
                <Badge variant="success">
                  {locale === 'en' ? 'Active session' : 'Session active'}
                </Badge>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-border/60 bg-muted/40 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {t('emailLabel')}
                  </p>
                  <p className="mt-1 text-sm font-semibold">{email}</p>
                </div>
                <div className="rounded-xl border border-border/60 bg-muted/40 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {locale === 'en' ? 'Role' : 'Rôle'}
                  </p>
                  <p className="mt-1 text-sm font-semibold">Super Admin</p>
                </div>
              </div>
              <div className="mt-6 flex justify-end">
                <Button variant="danger" onClick={handleLogout}>
                  {t('logout')}
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}
