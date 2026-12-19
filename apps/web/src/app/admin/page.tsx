'use client';

import * as React from 'react';
import { toast } from 'sonner';
import {
  APPLICATION_STATUSES,
  JOB_DURATIONS,
  JOB_DURATION_LABELS,
  JOB_MODES,
  JOB_MODE_LABELS,
  LEAD_STATUSES,
  MESSAGE_STATUSES,
  QA_ROLE_LABELS,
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
  const [authenticated, setAuthenticated] = React.useState(false);
  const [checkingAuth, setCheckingAuth] = React.useState(true);
  const [email, setEmail] = React.useState('admin@qapro-consulting.fr');
  const [password, setPassword] = React.useState('');
  const [tab, setTab] = React.useState<
    'dashboard' | 'jobs' | 'applications' | 'profiles' | 'audits' | 'leads' | 'messages'
  >('dashboard');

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
    location: 'Paris / Hybride',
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
      toast.error(err instanceof Error ? err.message : 'Session expirée');
      setAuthenticated(false);
    }
  }, []);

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
        throw new Error(body.error || `Erreur téléchargement (${res.status})`);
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
      toast.error(err instanceof Error ? err.message : 'Erreur lors du téléchargement');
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
      toast.success('Connexion réussie');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Identifiants invalides');
    }
  };

  const handleLogout = async () => {
    await apiFetch('/auth/logout', { method: 'POST' }).catch(() => undefined);
    setAuthenticated(false);
    toast.success('Déconnecté');
  };

  const handleRgpdPurge = async () => {
    if (!window.confirm('Lancer la purge RGPD des données expirées (12 / 24 / 36 mois) ?')) return;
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
      toast.success(`Purge RGPD terminée : ${total} enregistrement(s) expiré(s) supprimé(s).`);
      void loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur lors de la purge RGPD');
    } finally {
      setPurging(false);
    }
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(jobForm.tjmMax) < Number(jobForm.tjmMin)) {
      toast.error('Le TJM maximum doit être supérieur ou égal au TJM minimum.');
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
      toast.success('Offre publiée avec succès');
      void loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur lors de la création');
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
      toast.success(`Statut mis à jour : ${nextStatus}`);
      void loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur lors de la mise à jour');
    }
  };

  const handleDeleteJob = async (job: JobDTO) => {
    if (!window.confirm(`Supprimer définitivement l’offre « ${job.title} » ?`)) return;
    try {
      await apiFetch(`/admin/jobs/${job._id}`, { method: 'DELETE' });
      setJobs((prev) => prev.filter((j) => j._id !== job._id));
      toast.success('Offre supprimée');
      void loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur lors de la suppression');
    }
  };

  const handleApplicationStatus = async (id: string, status: ApplicationStatus) => {
    try {
      await apiFetch(`/admin/applications/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setApplications((prev) => prev.map((a) => (a._id === id ? { ...a, status } : a)));
      toast.success('Statut de candidature mis à jour');
      void loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur de mise à jour');
    }
  };

  const handleDeleteApplication = async (app: PopulatedApplication) => {
    if (!window.confirm(`Supprimer la candidature et le CV de ${app.fullName} (RGPD) ?`)) return;
    try {
      await apiFetch(`/admin/applications/${app._id}`, { method: 'DELETE' });
      setApplications((prev) => prev.filter((a) => a._id !== app._id));
      toast.success('Candidature et CV supprimés');
      void loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur lors de la suppression');
    }
  };

  const handleDeleteProfile = async (profile: ProfileDTO) => {
    if (!window.confirm(`Supprimer le profil spontané de ${profile.fullName} (RGPD) ?`)) return;
    try {
      await apiFetch(`/admin/profiles/${profile._id}`, { method: 'DELETE' });
      setProfiles((prev) => prev.filter((p) => p._id !== profile._id));
      toast.success('Profil supprimé');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur lors de la suppression');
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
      toast.success(
        payload.sendReport ? 'Relevé marqué livré et envoyé par e-mail' : 'Relevé mis à jour',
      );
      void loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur lors de la mise à jour');
    }
  };

  const handleLeadStatus = async (id: string, status: LeadStatus) => {
    try {
      await apiFetch(`/admin/staffing-requests/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setLeads((prev) => prev.map((l) => (l._id === id ? { ...l, status } : l)));
      toast.success('Statut de la demande mis à jour');
      void loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur de mise à jour');
    }
  };

  const handleMessageStatus = async (id: string, status: MessageStatus) => {
    try {
      await apiFetch(`/admin/messages/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setMessages((prev) => prev.map((m) => (m._id === id ? { ...m, status } : m)));
      toast.success('Statut du message mis à jour');
      void loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erreur de mise à jour');
    }
  };

  if (checkingAuth) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center text-sm text-muted-foreground">
        Vérification de la session…
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <Card className="p-6 sm:p-8">
          <h1 className="text-2xl font-bold">Back-office Admin</h1>
          <p className="mt-1 mb-6 text-sm text-muted-foreground">
            Connectez-vous pour gérer les offres, candidatures et relevés Qualiopi 48 h.
          </p>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium">E-mail</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1"
              />
            </div>
            <div>
              <label className="block text-sm font-medium">Mot de passe</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="mt-1"
              />
            </div>
            <Button type="submit" className="w-full" size="lg">
              Se connecter
            </Button>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold">Back-office QA Pro Consulting</h1>
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ['applications', 'CSV Candidatures'],
              ['staffing-requests', 'CSV Renforts'],
              ['site-audits', 'CSV Relevés 48h'],
              ['profiles', 'CSV Profils'],
            ] as const
          ).map(([resource, label]) => (
            <Button
              key={resource}
              size="sm"
              variant="outline"
              disabled={exporting === resource}
              onClick={() =>
                downloadAuthenticatedFile(`/admin/export/${resource}`, `${resource}.csv`, resource)
              }
            >
              {exporting === resource ? 'Export…' : label}
            </Button>
          ))}
          <Button
            size="sm"
            variant="outline"
            onClick={handleLogout}
            className="text-rose-600 hover:bg-rose-500/10"
          >
            Déconnexion
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ['dashboard', 'Tableau de bord'],
            ['audits', `Relevés 48h (${audits.length})`],
            ['jobs', `Offres (${jobs.length})`],
            ['applications', `Candidatures (${applications.length})`],
            ['profiles', `Profils spontanés (${profiles.length})`],
            ['leads', `Renforts (${leads.length})`],
            ['messages', `Messages (${messages.length})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
              tab === id ? 'bg-primary text-primary-foreground' : 'border border-border hover:bg-muted'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'dashboard' && dashboard && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Card className="p-4">
              <p className="text-xs text-muted-foreground">Offres publiées</p>
              <p className="mt-1 text-2xl font-bold">{dashboard.kpis.jobsPublished}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted-foreground">Nouvelles candidatures</p>
              <p className="mt-1 text-2xl font-bold">{dashboard.kpis.applicationsNew}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted-foreground">Demandes renfort</p>
              <p className="mt-1 text-2xl font-bold">{dashboard.kpis.staffingNew}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted-foreground">Relevés 48h en attente</p>
              <p className="mt-1 text-2xl font-bold text-amber-600">{dashboard.kpis.auditsPending}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted-foreground">Messages non lus</p>
              <p className="mt-1 text-2xl font-bold">{dashboard.kpis.messagesNew}</p>
            </Card>
          </div>

          <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <h2 className="text-sm font-bold">Conformité RGPD — Purge des données expirées</h2>
              <p className="text-xs text-muted-foreground">
                Supprime les CV/profils &gt; 24 mois, leads/audits &gt; 36 mois et messages &gt; 12 mois.
              </p>
            </div>
            <Button size="sm" variant="outline" disabled={purging} onClick={handleRgpdPurge}>
              {purging ? 'Purge en cours…' : 'Exécuter la purge RGPD'}
            </Button>
          </Card>

          {dashboard.auditsUrgent.length > 0 && (
            <Card className="border-rose-500/40 bg-rose-500/5 p-5">
              <h2 className="text-sm font-bold text-rose-700 dark:text-rose-300">
                Alerte échéance 48 h ({dashboard.auditsUrgent.length})
              </h2>
              <ul className="mt-2 space-y-1 text-xs">
                {dashboard.auditsUrgent.map((a) => (
                  <li key={a._id}>
                    <strong>{a.organizationName}</strong> ({a.websiteUrl}) — Échéance :{' '}
                    {new Date(a.dueAt).toLocaleString('fr-FR')}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}

      {tab === 'audits' && (
        <div className="space-y-4">
          {audits.map((a) => {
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
                      • {a.email} • Échéance : {new Date(a.dueAt).toLocaleString('fr-FR')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={a.status === 'delivered' ? 'success' : 'warning'}>{a.status}</Badge>
                    <select
                      aria-label={`Statut du relevé ${a.organizationName}`}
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
                  placeholder="Rédigez le compte-rendu du relevé Qualiopi V10 à envoyer à l’organisme…"
                  className="w-full rounded-xl border border-border bg-background p-2.5 text-xs"
                />

                <div className="flex flex-wrap justify-end gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleUpdateAudit(a, { reportSummary: draftReport })}
                  >
                    Enregistrer le brouillon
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
                    Marquer livré & envoyer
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
            <h2 className="text-lg font-bold">Gestion des offres</h2>
            <Button size="sm" onClick={() => setShowJobForm((v) => !v)}>
              {showJobForm ? 'Fermer' : '+ Nouvelle offre'}
            </Button>
          </div>

          {showJobForm && (
            <Card className="p-5">
              <form onSubmit={handleCreateJob} className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium">Titre du poste *</label>
                  <Input
                    required
                    minLength={3}
                    placeholder="Ex: Lead QA Automation Playwright"
                    value={jobForm.title}
                    onChange={(e) => setJobForm((p) => ({ ...p, title: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Localisation *</label>
                  <Input
                    required
                    value={jobForm.location}
                    onChange={(e) => setJobForm((p) => ({ ...p, location: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    Compétences (séparées par des virgules) *
                  </label>
                  <Input
                    required
                    value={jobForm.skills}
                    onChange={(e) => setJobForm((p) => ({ ...p, skills: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Durée</label>
                  <select
                    className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
                    value={jobForm.duration}
                    onChange={(e) =>
                      setJobForm((p) => ({ ...p, duration: e.target.value as JobDuration }))
                    }
                  >
                    {JOB_DURATIONS.map((d) => (
                      <option key={d} value={d}>
                        {JOB_DURATION_LABELS[d]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Mode</label>
                  <select
                    className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm"
                    value={jobForm.mode}
                    onChange={(e) =>
                      setJobForm((p) => ({ ...p, mode: e.target.value as JobMode }))
                    }
                  >
                    {JOB_MODES.map((m) => (
                      <option key={m} value={m}>
                        {JOB_MODE_LABELS[m]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">TJM Min (€/j)</label>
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
                  <label className="mb-1 block text-xs font-medium">TJM Max (€/j)</label>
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
                  <label className="mb-1 block text-xs font-medium">
                    Description (min 20 caractères) *
                  </label>
                  <textarea
                    required
                    minLength={20}
                    rows={4}
                    className="w-full rounded-xl border border-border bg-background p-3 text-sm"
                    placeholder="Contexte de la mission, responsabilités QA, stack technique..."
                    value={jobForm.description}
                    onChange={(e) => setJobForm((p) => ({ ...p, description: e.target.value }))}
                  />
                </div>
                <div className="sm:col-span-2 flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setShowJobForm(false)}>
                    Annuler
                  </Button>
                  <Button type="submit" disabled={jobSubmitting}>
                    {jobSubmitting ? 'Publication...' : 'Publier l’offre'}
                  </Button>
                </div>
              </form>
            </Card>
          )}

          <div className="space-y-3">
            {jobs.map((j) => (
              <Card key={j._id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                <div>
                  <p className="font-bold">{j.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {j.location} • {JOB_MODE_LABELS[j.mode]} • {j.tjmMin}–{j.tjmMax} €/j
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={j.status === 'published' ? 'success' : 'secondary'}>
                    {j.status}
                  </Badge>
                  <Button size="sm" variant="outline" onClick={() => handleToggleJobStatus(j)}>
                    {j.status === 'published' ? 'Passer en brouillon' : 'Publier'}
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => handleDeleteJob(j)}>
                    Supprimer
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === 'applications' && (
        <div className="space-y-3">
          {applications.map((app) => {
            const jobTitle =
              app.jobId && typeof app.jobId === 'object' ? app.jobId.title : app.jobTitle;
            return (
              <Card key={app._id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                <div className="space-y-1">
                  <p className="font-bold">
                    {app.fullName}{' '}
                    {jobTitle ? (
                      <span className="font-normal text-muted-foreground">— {jobTitle}</span>
                    ) : null}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {app.email}
                    {app.tjmExpected ? ` • TJM : ${app.tjmExpected} €/j` : ''}
                    {app.availability ? ` • Dispo : ${app.availability}` : ''} • CV :{' '}
                    {app.cvOriginalName}
                  </p>
                  {app.message && <p className="text-xs text-foreground/80">{app.message}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={`Statut candidature ${app.fullName}`}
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
                    {exporting === `cv-${app._id}` ? 'Téléchargement…' : 'Télécharger CV'}
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => handleDeleteApplication(app)}>
                    Supprimer (RGPD)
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
              Aucun profil spontané enregistré pour le moment.
            </Card>
          ) : (
            profiles.map((p) => (
              <Card key={p._id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                <div className="space-y-1">
                  <p className="font-bold">
                    {p.fullName}{' '}
                    <span className="font-normal text-muted-foreground">
                      — {QA_ROLE_LABELS[p.role as QaRole] ?? p.role}
                    </span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {p.email} • {p.location} • {JOB_MODE_LABELS[p.mode as JobMode] ?? p.mode}
                    {p.tjmExpected ? ` • TJM : ${p.tjmExpected} €/j` : ''}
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
                      {exporting === `profile-cv-${p._id}` ? 'Téléchargement…' : 'Télécharger CV'}
                    </Button>
                  )}
                  <Button size="sm" variant="danger" onClick={() => handleDeleteProfile(p)}>
                    Supprimer (RGPD)
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {tab === 'leads' && (
        <div className="space-y-3">
          {leads.map((l) => (
            <Card key={l._id} className="space-y-2 p-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold">
                    {l.companyName} ({l.contactName})
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {l.email} • {QA_ROLE_LABELS[l.roleNeeded as QaRole] ?? l.roleNeeded} • Démarrage
                    : {l.startDate}
                    {l.location ? ` • ${l.location}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge>{l.status}</Badge>
                  <select
                    aria-label={`Statut renfort ${l.companyName}`}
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
          {messages.map((m) => (
            <Card key={m._id} className="space-y-2 p-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold">{m.subject}</p>
                  <p className="text-xs text-muted-foreground">
                    {m.fullName} ({m.email}) • Profil : {m.profile}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge>{m.status}</Badge>
                  <select
                    aria-label={`Statut message ${m.subject}`}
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
    </div>
  );
}
